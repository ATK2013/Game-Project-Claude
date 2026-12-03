// =====================================================================
//  ECHO — behaviors.js
//  What makes each creature species special (the numbers live in
//  CONFIG.species). A species can have:
//    BRAINS[name]   – its own way of thinking and moving (else: the Listener's)
//    POSES[name]    – how it holds its body
//    SOUNDS[kind]   – sounds/lights it makes (ambient noises, alarms...)
//    TOUCHES[name]  – what happens when it reaches you, if it isn't deadly
// =====================================================================
import * as THREE from 'three';
import { CONFIG } from './config.js';

const C = CONFIG.creature;
const RED = () => CONFIG.pulse.creatureColor;
const rand = ([min, max]) => min + Math.random() * (max - min);
const flat = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);

// Base speed for the creature's current state.
function stateSpeed(c) {
  return { WANDER: C.wanderSpeed, INVESTIGATE: C.investigateSpeed, HUNT: C.huntSpeed }[c.state] || C.wanderSpeed;
}

// Head toward the nearest player (re-planning the route now and then).
function pursue(c, dt, speed) {
  if ((c.repathTimer -= dt) <= 0) {
    c.repathTimer = 0.6;
    const prey = c.nearestPrey(Infinity, false);
    if (prey) c.goTo(prey); else c.path = [];
  }
  return c.followPath(dt, speed);
}

// =====================================================================
// BRAINS: return how many metres the creature moved this frame
// =====================================================================
export const BRAINS = {
  // Barely moves, fakes sounds to lure you in, lunges when you're close.
  mimic(c, dt) {
    if ((c.mimicTimer -= dt) <= 0) {
      c.mimicTimer = rand(c.sp.mimicEvery);
      const fakes = ['fake-clap', 'fake-steps', 'fake-hum'];
      c.fx(fakes[Math.floor(Math.random() * fakes.length)], c.headPosition());
    }
    return BRAINS.lantern(c, dt);
  },

  // Drifts slowly; lunges at anyone who comes close.
  lantern(c, dt) {
    c.lungeCooldown -= dt;
    if (c.lungeLeft > 0) return c.continueLunge(dt);
    if (c.lungeCooldown <= 0 && c.nearestPrey(c.sp.lunge.range)) return c.startLunge(dt);
    c.think(dt);
    return c.followPath(dt, stateSpeed(c) * c.diff.creatureSpeed * c.sp.speed);
  },

  // Always knows where the nearest player is. Slow, silent, relentless.
  stalker(c, dt) {
    c.state = c.nearestPrey(Infinity, false) ? 'HUNT' : 'WANDER';
    if (c.state === 'WANDER') { c.think(dt); return c.followPath(dt, C.wanderSpeed * c.diff.creatureSpeed); }
    return pursue(c, dt, c.sp.followSpeed * c.diff.creatureSpeed);
  },

  // Creeps toward you only while it hears nothing. (onHear freezes it.)
  still(c, dt) {
    if (c.game.time < c.frozenUntil) { c.state = 'INVESTIGATE'; return 0; }
    if (!c.nearestPrey(Infinity, false)) { c.state = 'WANDER'; c.think(dt); return c.followPath(dt, C.wanderSpeed * c.diff.creatureSpeed); }
    c.state = 'HUNT';
    return pursue(c, dt, c.sp.creepSpeed * c.diff.creatureSpeed);
  },

  // Never moves (the Dangler on the ceiling, the Deep One in a crevice, the Shrieker).
  stationary() { return 0; },
  shrieker() { return 0; },

  // A tiny flyer: flits about the tunnels (never too fast).
  flutter(c, dt) {
    c.think(dt);
    if (c.fleeLeft > 0) c.fleeLeft -= dt;
    return c.followPath(dt, Math.min(3.4, stateSpeed(c) * c.sp.speed) * c.diff.creatureSpeed);
  },

  // Moves in straight lines, right through solid rock.
  burrow(c, dt) {
    const g = c.game;
    if (c.state === 'HUNT' && g.time - c.lastHeard > C.loseTrackTime) c.loseTrack();
    if (!c.goalPos || flat(c.position, c.goalPos) < 0.4) {
      if (c.state === 'INVESTIGATE' && (c.linger -= dt) > 0) return 0;
      c.state = 'WANDER';
      const [cx, cz] = c.cell();
      const all = c.level.openCells();
      const near = all.filter(([x, z]) => Math.abs(x - cx) + Math.abs(z - cz) < 10);
      const pool = near.length ? near : all;  // (somehow far from any tunnel: head anywhere)
      const cell = pool[Math.floor(Math.random() * pool.length)];
      c.goalPos = c.level.toWorld(cell[0], cell[1]);
    }
    const dx = c.goalPos.x - c.position.x, dz = c.goalPos.z - c.position.z, d = Math.hypot(dx, dz);
    const step = Math.min(d, stateSpeed(c) * c.diff.creatureSpeed * c.sp.speed * dt);
    c.position.x += (dx / d) * step;
    c.position.z += (dz / d) * step;
    c.turnToward(Math.atan2(dx, dz), dt);
    return step;
  },
};

// Optional: a species reacting to a heard sound in its own way.
// Return true to skip the normal reaction.
export const ON_HEAR = {
  // Any player sound freezes the Still One for a moment.
  still(c, ev) {
    if (ev.fromPlayer) c.frozenUntil = c.game.time + c.sp.freezeTime;
    return true;
  },
  // The Shrieker screams, and the scream tells everyone where you are.
  shrieker(c, ev) {
    if (!ev.fromPlayer || ev.alarm || c.game.time < c.alarmReady) return true;
    c.alarmReady = c.game.time + c.sp.alarmCooldown;
    c.fx('alarm', c.headPosition());
    c.game.emitSound({ pos: ev.pos.clone(), loudness: 70, fromPlayer: true, alarm: true });
    return true;
  },
  // Things that never move don't react at all.
  stationary() { return true; },
};

// =====================================================================
// POSES: called every frame after the walk cycle. s = walk-cycle sine.
// =====================================================================
export const POSES = {
  crawl(c, s) {
    const b = c.body;
    b.torso.rotation.x = 1.3;
    b.armL.rotation.x = -1.25 + s * 0.5;
    b.armR.rotation.x = -1.25 - s * 0.5;
    b.armL.rotation.z = -0.15;
    b.armR.rotation.z = 0.15;
    b.head.rotation.set(-1.0, 0, 0);
  },
  cocked(c) { c.body.head.rotation.set(0.15, 0, 0.55); },
  reach(c, s) {                       // arms held straight out in front
    const b = c.body;
    b.armL.rotation.x = -1.45 + s * 0.08;
    b.armR.rotation.x = -1.5 - s * 0.08;
    b.torso.rotation.x = 0.15;
    b.head.rotation.set(-0.1, 0, Math.sin(c.game.time * 0.7) * 0.15);
  },
  hang(c) {                           // upside down from the ceiling, swaying
    const b = c.body, t = c.game.time;
    b.torso.rotation.x = Math.sin(t * 0.6) * 0.08;
    b.armL.rotation.x = Math.sin(t * 0.9) * 0.15;
    b.armR.rotation.x = Math.sin(t * 0.8 + 1) * 0.15;
    b.legL.rotation.x = -0.1; b.legR.rotation.x = 0.1;
    b.head.rotation.set(-0.5, Math.sin(t * 0.3) * 0.6, 0);
  },
  fly(c) {                            // arms beating like wings
    const b = c.body, flap = Math.sin(c.game.time * 28);
    b.armL.rotation.z = -1.2 + flap * 0.7;
    b.armR.rotation.z = 1.2 - flap * 0.7;
    b.armL.rotation.x = b.armR.rotation.x = 0;
    b.legL.rotation.x = b.legR.rotation.x = 0.4;
    b.torso.rotation.x = 0.6;
  },
  hulk(c, s) {                        // huge, hunched, heavy arm swings
    const b = c.body;
    b.torso.rotation.x = 0.6;
    b.armL.rotation.x = -0.3 - s * 0.5;
    b.armR.rotation.x = -0.3 + s * 0.5;
    b.armL.rotation.z = -0.25; b.armR.rotation.z = 0.25;
  },
  tall(c) {                           // head thrown back while it howls
    if (c.howling > 0) c.body.head.rotation.set(-0.9, 0, 0);
  },
};

// =====================================================================
// SOUNDS: effects shown/played on every player's machine (applyFx)
// Return true if handled.
// =====================================================================
export function applySpeciesFx(c, kind, pos) {
  const g = c.game, a = g.audio;
  switch (kind) {
    case 'howl':
      c.howling = 2.5;
      g.pulses.emit({ origin: pos, radius: 22, color: RED(), strength: 1.1, fade: 2.6 });
      a.howl(pos);
      g.caption('[a long, rising HOWL — {dir}, {dist}]', pos, true);
      return true;
    case 'dig':
      a.dig(pos);
      c.captionNear('[something digging through the rock — {dir}, {dist}]', pos, 16, 7);
      return true;
    case 'flutter':
      a.flutter(pos);
      g.pulses.emit({ origin: pos, radius: 1.2, color: RED(), strength: 0.4, fade: 0.6 });
      c.captionNear('[leathery wings flapping — {dir}, {dist}]', pos, 12, 8);
      return true;
    case 'drip': {                     // looks and sounds just like real water
      const floor = new THREE.Vector3(pos.x, 0.05, pos.z);
      a.drip(floor);
      g.pulses.emit({ origin: floor, radius: 0.9, color: CONFIG.pulse.playerColor, strength: 0.5, fade: 1, speed: 3 });
      return true;
    }
    case 'sniff':
      a.sniff(pos);
      c.captionNear('[sniffing — {dir}, {dist}]', pos, 12, 7);
      return true;
    case 'rattle':
      a.rattle(pos);
      g.pulses.emit({ origin: pos, radius: 2, color: RED(), strength: 0.5, fade: 0.8 });
      c.captionNear('[a dry rattling — {dir}, {dist}]', pos, 22, 8);
      return true;
    case 'cackle':
      a.cackle(pos);
      c.captionNear('[a chattering cackle — {dir}, {dist}]', pos, 18, 8);
      return true;
    case 'gurgle':
      a.gurgle(pos);
      c.captionNear('[something gurgles deep in a crevice — {dir}, {dist}]', pos, 14, 9);
      return true;
    case 'alarm':
      a.alarmScream(pos);
      g.pulses.emit({ origin: pos, radius: 10, color: RED(), strength: 1, fade: 1.5 });
      g.caption('[a piercing SCREAM — it\'s calling the others to you]', pos, true);
      return true;
    case 'stolen':
      a.cackle(pos);
      return true;
    case 'roar': {                     // the Warden: its roar lights up a huge area
      a.bossRoar(pos);
      g.pulses.emit({ origin: pos, radius: 26, color: CONFIG.pulse.bossColor, strength: 1.2, fade: 2.8 });
      const d = flat(pos, g.player.position);
      if (d < 30) g.quake(0.08 * (1 - d / 30));
      g.caption('[a deafening ROAR shakes the mine — {dir}, {dist}]', pos, true);
      return true;
    }
    case 'bossHit':
      a.bossHurt(pos);
      g.pulses.emit({ origin: pos, radius: 8, color: CONFIG.pulse.bossColor, strength: 1, fade: 1.5 });
      g.quake(0.06);
      g.caption(`[the dart sinks in — THE WARDEN staggers! ${c.bossHitsLeft} more ${c.bossHitsLeft === 1 ? 'dart' : 'darts'} to bring it down]`, null, true);
      return true;
    case 'bossDown':
      a.bossDown(pos);
      g.pulses.emit({ origin: pos, radius: 30, color: CONFIG.pulse.bossColor, strength: 1.4, fade: 3 });
      g.quake(0.15);
      g.caption('[THE WARDEN crashes to the ground... and does not get up]', null, true);
      g.onBossDefeated && g.onBossDefeated(c);
      return true;
    case 'gnaw':
      a.gnaw(pos);
      c.captionNear('[something gnawing at iron bars — {dir}, {dist}]', pos, 20, 4);
      return true;
    case 'step':
      if (c.sp.quake) {                // the Colossus: the ground shakes
        a.stomp(pos);
        g.pulses.emit({ origin: pos, radius: 4, color: RED(), strength: 0.7, fade: 1 });
        const d = flat(pos, g.player.position);
        if (d < 16) g.quake(0.05 * (1 - d / 16));
        c.captionNear('[heavy, thudding footsteps — {dir}, {dist}]', pos, 16, 6);
        return true;
      }
      if (c.sp.look === 'double') {    // footsteps just like a player's
        a.footstep('walk', pos);
        g.pulses.emit({ origin: pos, radius: CONFIG.actions.stepRadiusWalk, color: CONFIG.pulse.playerColor, strength: 0.75, fade: 1.2 });
        return true;
      }
      if (c.sp.pose === 'crawl') {     // many small, quick feet
        a.crawlerStep(pos);
        g.pulses.emit({ origin: pos, radius: 1.0, color: RED(), strength: 0.4, fade: 0.6 });
        c.captionNear('[something skittering — {dir}, {dist}]', pos, CONFIG.ui.closeDistance + 2, 4);
        return true;
      }
      return false;
    case 'click':
      if (c.sp.pose === 'crawl') {
        g.pulses.emit({ origin: pos, radius: c.sp.clickRadius || 6, color: RED(), strength: 0.8 });
        a.crawlerClick(pos);
        c.flare = 0.4;
        g.caption('[rapid skittering clicks — {dir}, {dist}]', pos);
        return true;
      }
      return false;
    default:
      return false;
  }
}

// =====================================================================
// TOUCHES: harmless creatures reaching a player (runs on the host / alone)
// =====================================================================
export const TOUCHES = {
  // The Flutter: screeches where you are, so everything comes, then flees.
  alarm(c, playerPos) {
    c.touchReady = c.game.time + 12;
    c.fx('alarm', c.headPosition());
    c.game.emitSound({ pos: playerPos.clone(), loudness: 55, fromPlayer: true, alarm: true });
    c.fleeFrom(playerPos);
  },
  // The Magpie: steals a found tuning gem and hides it somewhere else.
  steal(c, playerPos) {
    c.touchReady = c.game.time + 20;
    c.fx('stolen', c.headPosition());
    c.game.magpieSteal(c);
    c.fleeFrom(playerPos);
  },
};
