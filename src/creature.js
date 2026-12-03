// =====================================================================
//  ECHO — creature.js
//  All the creatures in the mine. The Listener is always there; up to
//  18 other species may appear too (numbers in CONFIG.species, special
//  behaviours in behaviors.js).
//  The Listener: tall, thin, eyeless. Invisible unless an echo pulse
//  washes over it. It hunts purely by sound and clicks to echolocate.
//
//  AI states:
//    WANDER      – roams to random places
//    INVESTIGATE – walks to where it heard a sound, listens, gives up
//    HUNT        – heard YOU close by; chases your last heard position
//    STUNNED     – hit by a tranquilizer dart: down for a while, deaf and harmless
//    DEFEATED    – the Warden (the boss) after its last dart: down for good
// =====================================================================
import * as THREE from 'three';
import { CONFIG } from './config.js';
import { makeEchoObject } from './pulse.js';
import { BRAINS, ON_HEAR, POSES, TOUCHES, applySpeciesFx } from './behaviors.js';

const C = CONFIG.creature;
export const WANDER = 'WANDER', INVESTIGATE = 'INVESTIGATE', HUNT = 'HUNT', STUNNED = 'STUNNED', DEFEATED = 'DEFEATED';

const rand = ([min, max]) => min + Math.random() * (max - min);

// What makes each species different. The Listener uses the plain values.
const LISTENER = { name: 'the Listener', blurb: 'hunts by sound', size: 1, speed: 1, hearing: 1, clickEvery: 1, eyeSize: 1, silent: false };
export const ALL_TYPES = () => ['listener', ...Object.keys(CONFIG.species)];
export function speciesOf(type) {
  return { ...LISTENER, ...(type === 'listener' ? {} : CONFIG.species[type]) };
}
const VOID = new THREE.MeshBasicMaterial({ color: 0x000000, side: THREE.DoubleSide }); // pitch black

// ---------------------------------------------------------------------
// Body: pitch black, no outline. You only ever see its silhouette
// blotting out the glowing walls behind it... and its white eyes.
// ---------------------------------------------------------------------

// A box whose pivot is at its top (so it swings like a limb) or bottom.
function limb(w, h, d, hangDown = true) {
  const g = new THREE.BoxGeometry(w, h, d);
  g.translate(0, hangDown ? -h / 2 : h / 2, 0);
  return g;
}

// mats = { surface, line }. line can be null (no outline).
function part(geom, mats, x = 0, y = 0, z = 0) {
  const obj = makeEchoObject(geom, mats.surface, mats.line, 20);
  obj.position.set(x, y, z);
  return obj;
}

// Two glowing points, one per eye (see the 'eye' shader in pulse.js).
function buildEyes(eyeMat) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute([-0.062, 0.29, 0.21, 0.062, 0.29, 0.21], 3));
  g.setAttribute('aSide', new THREE.Float32BufferAttribute([-1, 1], 1));
  const eyes = new THREE.Points(g, eyeMat);
  eyes.layers.set(1);            // skipped by the depth pre-pass (see main.js)
  eyes.frustumCulled = false;    // tiny object: never let it pop out of view
  return eyes;
}

// Build the head separately: the jumpscare re-uses it.
export function buildHead(mats, eyeMat, mouthOpen = 0) {
  const head = new THREE.Group();
  const skull = new THREE.SphereGeometry(1, 7, 6);
  skull.scale(0.16, 0.31, 0.2);
  skull.translate(0, 0.24, 0);
  head.add(part(skull, mats));
  // a thin mouth slit (opens into a gaping black void for the jumpscare)
  const jawH = 0.012 + mouthOpen * 0.2;
  head.add(part(new THREE.BoxGeometry(0.12, jawH, 0.03), { surface: VOID, line: mats.line }, 0, 0.1 - jawH / 2, 0.17));
  if (mouthOpen > 0) {
    // rows of thin needle teeth around the open mouth
    for (let i = 0; i < 9; i++) {
      const tooth = new THREE.ConeGeometry(0.006, 0.05, 3);
      const x = -0.052 + i * 0.013;
      head.add(part(tooth.clone().rotateX(Math.PI), mats, x, 0.085, 0.185));
      head.add(part(tooth, mats, x, 0.1 - jawH + 0.02, 0.185));
    }
  }
  head.add(buildEyes(eyeMat));
  return head;
}

// A leg that bends backwards at the knee, like an animal's hind leg.
function buildLeg(mats, x) {
  const thigh = part(limb(0.075, 0.72, 0.075), mats, x, 0, 0);
  thigh.rotation.x = -0.35;
  const shin = part(limb(0.055, 0.78, 0.055), mats, 0, -0.72, 0);
  shin.rotation.x = 0.7;            // knee bends the "wrong" way
  shin.add(part(new THREE.BoxGeometry(0.06, 0.04, 0.22), mats, 0, -0.78, 0.07)); // long foot
  thigh.add(shin);
  return thigh;
}

// A long arm with a bent elbow and long, thin fingers.
function buildArm(mats, x) {
  const upper = part(limb(0.045, 0.7, 0.045), mats, x, 0.8, 0);
  const fore = part(limb(0.035, 0.72, 0.035), mats, 0, -0.7, 0);
  fore.rotation.x = -0.3;
  for (let f = -1.5; f <= 1.5; f++) {
    const finger = part(limb(0.012, 0.34, 0.012), mats, f * 0.018, -0.72, 0);
    finger.rotation.x = -0.15 - Math.abs(f) * 0.05;
    fore.add(finger);
  }
  upper.add(fore);
  return upper;
}

// size: 1 = the Listener's full height (CONFIG.creature.height)
export function buildCreatureBody(mats, eyeMat, size = 1) {
  const root = new THREE.Group();
  const hips = new THREE.Group();
  hips.position.y = 1.32;
  root.add(hips);
  const legL = buildLeg(mats, -0.1);
  const legR = buildLeg(mats, 0.1);
  hips.add(legL, legR);
  const torso = new THREE.Group();
  torso.rotation.x = 0.25; // hunched forward
  hips.add(torso);
  // tapered chest: wide shoulders, starved thin waist
  const chest = new THREE.CylinderGeometry(0.19, 0.07, 0.85, 4).rotateY(Math.PI / 4).scale(1, 1, 0.45).translate(0, 0.42, 0);
  torso.add(part(chest, mats));
  const armL = buildArm(mats, -0.2);
  const armR = buildArm(mats, 0.2);
  torso.add(armL, armR);
  torso.add(part(limb(0.045, 0.32, 0.045, false), mats, 0, 0.82, 0)); // long neck
  const head = buildHead(mats, eyeMat);
  head.position.y = 1.12;
  torso.add(head);
  root.scale.setScalar((C.height / 3.0) * size);
  return { root, legL, legR, armL, armR, torso, head };
}

// The Double: a body just like a player's, glowing in the player colour.
function buildDoubleBody(mats) {
  const root = new THREE.Group();
  root.add(makeEchoObject(new THREE.CylinderGeometry(0.2, 0.15, 1.15, 6).translate(0, 0.62, 0), mats.surface, mats.line));
  const head = makeEchoObject(new THREE.IcosahedronGeometry(0.15, 0).translate(0, 1.42, 0), mats.surface, mats.line);
  head.add(makeEchoObject(new THREE.BoxGeometry(0.14, 0.05, 0.1).translate(0, 1.45, 0.14), mats.surface, mats.line));
  root.add(head);
  return { root, head, simple: true };
}

// ---------------------------------------------------------------------
// The Creature
// ---------------------------------------------------------------------
export class Creature {
  // type: 'listener' | 'crawler' | 'mimic' | 'shade'. index: its number in game.creatures.
  constructor(game, { type = 'listener', cell = game.level.creatureSpawn, index = 0 } = {}) {
    this.game = game;
    this.level = game.level;
    this.type = type;
    this.index = index;
    this.sp = speciesOf(type);
    this.position = this.level.toWorld(cell[0], cell[1]);
    // each creature needs its own eye material (each blinks and glows on its own)
    this.eyeMat = index === 0 ? game.mats.creatureEye
      : game.pulses.makeMaterial('eye', { eyeSize: C.eyeSize * this.sp.eyeSize });
    const sp = this.sp;
    this.body = sp.look === 'double'
      ? buildDoubleBody({ surface: game.mats.doubleSurface, line: game.mats.doubleLine })
      : buildCreatureBody({ surface: VOID, line: null }, this.eyeMat, sp.size);
    if (sp.width) this.body.root.scale.x *= sp.width;          // thin (Shade) or wide (Colossus)
    game.world.add(this.body.root);
    // how high its feet are: the ceiling (Dangler), mid-air (Flutter), a crevice floor (Deep One)
    this.baseY = sp.pose === 'hang' ? this.level.height : sp.pose === 'fly' ? 1.3
      : sp.place === 'pit' ? this.level.groundAt(this.position.x, this.position.z) : 0;
    this.mimicTimer = sp.mimicEvery ? rand(sp.mimicEvery) : 0;
    this.ambientTimer = sp.ambient ? rand(sp.ambient.every) : 0;
    this.lungeLeft = 0;          // Mimic / Lantern: seconds left in a lunge
    this.lungeCooldown = 0;
    this.frozenUntil = 0;        // Still One: frozen by your sounds until then
    this.alarmReady = 0;         // Shrieker: can scream again after this time
    this.touchReady = 0;         // Flutter / Magpie: can touch someone again after this time
    this.fleeLeft = 0;
    this.repathTimer = 0;
    this.howling = 0;
    this.gnawLeft = 0;           // Gnawer: seconds left chewing through a gate
    this.captionTimes = {};
    this.state = WANDER;
    this.path = [];
    this.target = null;          // where it is walking to (world position)
    this.lastHeard = -999;       // game time when it last heard the player (HUNT)
    this.linger = 0;             // seconds left listening at a spot
    this.clickTimer = rand(C.clickWander);
    this.stepLeft = this.sp.stepLength || C.stepLength;
    this.yaw = 0;
    this.walkPhase = 0;
    this.twitch = 0;
    this.lastStepCaption = -999;
    this.flare = 0;              // extra eye glow right after it clicks
    this.blinkTimer = rand(C.blinkEvery);
    this.blinkLeft = 0;          // seconds left in the current blink
    this.breathTimer = 1;
    this.lastBreathCaption = -999;
    this.feeding = 0;            // seconds left standing still after a catch
    this.stunLeft = 0;           // seconds left knocked out by a dart
    this.bossHits = 0;           // the Warden: darts that have hit it so far
    this.sink = 0;               // how far its body has slumped toward the floor
    // multiplayer friends don't run the AI: they copy the host's creature
    this.remote = !!(game.net && !game.net.isHost);
    this.netTarget = null;
    this.syncBody();
  }

  get diff() { return this.game.difficulty; }
  get isBoss() { return !!this.sp.boss; }
  get bossHitsLeft() { return Math.max(0, CONFIG.boss.darts - this.bossHits); }
  get defeated() { return this.state === DEFEATED; }
  // Out of action (can't hear, hunt or catch anyone)?
  get down() { return this.state === STUNNED || this.state === DEFEATED; }
  cell() { return this.level.toCell(this.position.x, this.position.z); }
  headPosition() {
    const y = this.sp.headY || this.baseY + C.height * 0.88 * this.sp.size;
    return new THREE.Vector3(this.position.x, y, this.position.z);
  }

  // Deadly to touch? (The Flutter and the Magpie aren't.)
  get lethal() { return !this.sp.touch; }
  get catchRadius() { return this.sp.catchRadius || C.catchRadius; }

  // A harmless creature reached a player. Returns true if it did something.
  touch(playerPos) {
    if (this.lethal || this.game.time < this.touchReady) return false;
    TOUCHES[this.sp.touch](this, playerPos);
    return true;
  }

  // Run away from a spot for a while.
  fleeFrom(pos) {
    this.fleeLeft = 6;
    const lv = this.level;
    const far = lv.openCells().filter(([x, z]) => {
      const w = lv.toWorld(x, z);
      return Math.hypot(w.x - pos.x, w.z - pos.z) > 18;
    });
    const cell = far[Math.floor(Math.random() * far.length)];
    if (cell) { this.state = 'WANDER'; this.goTo(lv.toWorld(cell[0], cell[1])); }
  }

  // A caption, but only when the player is near and not too often.
  captionNear(text, pos, maxDist, minGap) {
    const g = this.game;
    const d = Math.hypot(g.player.position.x - pos.x, g.player.position.z - pos.z);
    if (d > maxDist || g.time - (this.captionTimes[text] || -99) < minGap) return;
    this.captionTimes[text] = g.time;
    g.caption(text, pos);
  }

  // ------------------------------------------------------------------
  // Hearing — called by main.js for every sound in the world.
  // ev = { pos, loudness, fromPlayer }
  // ------------------------------------------------------------------
  hear(ev) {
    if (this.down) return false;              // out cold: hears nothing
    const dist = Math.hypot(ev.pos.x - this.position.x, ev.pos.z - this.position.z);
    const walls = this.level.rockBetween(this.position, ev.pos);
    const muffle = this.sp.wallMuffle ?? C.wallMuffle;
    const effective = dist + walls * muffle;           // walls make sounds "farther"
    const hearing = this.diff.hearing * this.sp.hearing;
    if (effective > ev.loudness * hearing) return false;
    const special = ON_HEAR[this.sp.brain];
    if (special && special(this, ev)) return true;     // some species react their own way

    const closePlayer = ev.fromPlayer && effective < C.huntDistance * hearing;
    if (closePlayer || (this.state === HUNT && ev.fromPlayer)) {
      this.startHunt(ev.pos);
    } else if (this.state !== HUNT || this.game.time - this.lastHeard > 1.5) {
      // a distraction (pebble, can...) can even pull it off a hunt
      this.investigate(ev.pos);
    }
    return true;
  }

  startHunt(pos) {
    if (this.state !== HUNT) {
      this.game.stats.hunted++;
      this.fx('screech', this.headPosition());
      this.clickTimer = 0.3;
    }
    this.state = HUNT;
    this.lastHeard = this.game.time;
    this.goTo(pos);
  }

  investigate(pos) {
    this.state = INVESTIGATE;
    this.linger = C.investigateLinger;
    this.goTo(pos);
  }

  loseTrack() {
    this.state = WANDER;
    this.path = [];
    this.fx('lost', this.position);
  }

  // The Mimic's fake sounds: they look and sound like the real thing.
  applyMimicFx(kind, pos) {
    const g = this.game, P = CONFIG.pulse;
    if (kind === 'fake-clap') {
      g.pulses.emit({ origin: pos, radius: CONFIG.actions.clapRadius * 0.8, color: P.playerColor, strength: 1.1 });
      g.audio.clap(pos);
      g.caption('[someone claps — {dir}, {dist}]', pos);
    } else if (kind === 'fake-steps') {
      g.pulses.emit({ origin: new THREE.Vector3(pos.x, 0.1, pos.z), radius: 2, color: P.playerColor, strength: 0.7, fade: 1.2 });
      g.audio.fakeSteps(pos);
      g.caption('[footsteps — {dir}, {dist}]', pos);
    } else if (kind === 'fake-hum') {
      g.pulses.emit({ origin: pos, radius: CONFIG.goal.forkPulseRadius, color: P.gemColor, strength: 0.7, fade: 1.3 });
      g.audio.fakeHum(pos);
      g.caption('[a soft crystal hum — {dir}, {dist}]', pos);
    } else if (kind === 'lunge') {
      g.audio.creatureScreech(pos);
      g.caption('[something LUNGES out of the dark]', pos, true);
    }
  }

  // Multiplayer: after catching someone it stands still for a while.
  feed(seconds) {
    this.feeding = seconds;
    this.state = WANDER;
    this.path = [];
  }

  // ------------------------------------------------------------------
  // Effects (sound + light + caption). In multiplayer the host's creature
  // also sends each effect to the friends, who play it with applyFx().
  // ------------------------------------------------------------------
  fx(kind, pos) {
    this.applyFx(kind, pos);
    if (this.game.net) this.game.net.sendCreatureFx(kind, pos, this.index);
  }

  applyFx(kind, pos) {
    const g = this.game, red = CONFIG.pulse.creatureColor;
    if (kind.startsWith('fake') || kind === 'lunge') return this.applyMimicFx(kind, pos);
    if (applySpeciesFx(this, kind, pos)) return;        // species sounds (behaviors.js)
    if (kind === 'click') {
      g.pulses.emit({ origin: pos, radius: this.sp.clickRadius || C.clickRadius, color: red, strength: 0.9 });
      g.audio.creatureClick(pos);
      this.flare = 0.5; // its eyes flare as it clicks
      g.caption('[clicking — {dir}, {dist}]', pos);
    } else if (kind === 'step') {
      g.audio.creatureStep(pos);
      g.pulses.emit({ origin: pos, radius: 1.6, color: red, strength: 0.5, fade: 0.8 });
      const dist = Math.hypot(g.player.position.x - pos.x, g.player.position.z - pos.z);
      if (dist < CONFIG.ui.closeDistance + 2 && g.time - this.lastStepCaption > 4) {
        this.lastStepCaption = g.time;
        g.caption('[dragging footsteps — {dir}, {dist}]', pos);
      }
    } else if (kind === 'screech') {
      g.audio.creatureScreech(pos);
      g.caption(`[a piercing shriek — it is HUNTING${g.net ? '' : ' you'}]`, pos, true);
    } else if (kind === 'stunned') {
      g.audio.creatureHurt(pos);
      g.pulses.emit({ origin: pos, radius: 3, color: red, strength: 0.6, fade: 1 });
      g.caption('[the dart hits — it shrieks and crumples to the ground]', null, true);
    } else if (kind === 'stirring') {
      g.audio.creatureBreath(pos, 1);
      g.caption('[it twitches... it\'s waking up]', pos, true);
    } else if (kind === 'woke') {
      g.audio.creatureScreech(pos);
      g.caption('[it\'s awake — and it\'s coming for whoever shot it]', pos, true);
    } else if (kind === 'lost') {
      g.caption(`[the clicking slows... it has lost ${g.net ? 'its prey' : 'you'}]`, pos);
    }
  }

  // Plan a route (BFS on the grid) to a world position.
  // (Closed gates block it: then it walks right up to the bars and waits.)
  goTo(pos) {
    const goal = this.level.toCell(pos.x, pos.z);
    const path = this.level.findPath(this.cell(), goal);
    if (!path) return;
    this.path = path;
    this.goalPos = pos.clone();
    const end = path.length ? path[path.length - 1] : this.cell();
    const reaches = end[0] === goal[0] && end[1] === goal[1];
    this.target = reaches ? pos.clone() : null; // can't reach it: stop at the closest cell
  }

  // A gate opened or closed: plan the route again.
  replan() {
    if (!this.remote && this.goalPos) this.goTo(this.goalPos);
  }

  // A random destination; once the elevator runs, it tends to stay near it.
  pickWanderTarget() {
    const lv = this.level;
    let cell;
    if (this.game.elevatorPowered && Math.random() < 0.5) {
      const [ex, ez] = lv.elevator;
      const near = lv.openCells().filter(([x, z]) => Math.abs(x - ex) + Math.abs(z - ez) < 6);
      cell = near[Math.floor(Math.random() * near.length)];
    } else {
      const [cx, cz] = this.cell();
      const near = lv.openCells().filter(([x, z]) => Math.abs(x - cx) + Math.abs(z - cz) < 12);
      cell = near[Math.floor(Math.random() * near.length)];
    }
    if (cell) this.goTo(lv.toWorld(cell[0], cell[1]));
  }

  // ------------------------------------------------------------------
  // Per-frame update
  // ------------------------------------------------------------------
  update(dt) {
    const moved = this.remote ? this.followNetwork(dt) : this.updateBrain(dt);
    this.updateBreathing(dt);
    this.animate(dt, moved);
    this.updateEyes(dt);
    this.syncBody();
  }

  // The thinking part: only runs alone or on the multiplayer host.
  updateBrain(dt) {
    if (this.state === DEFEATED) return 0;
    if (this.state === STUNNED) { this.updateStun(dt); return 0; }
    if (this.feeding > 0) { this.feeding -= dt; return 0; }
    this.updateAmbient(dt);
    const brain = BRAINS[this.sp.brain];
    if (brain) {
      const moved = brain(this, dt);
      this.updateSteps(moved);
      return moved;
    }
    this.think(dt);
    const speed = { WANDER: C.wanderSpeed, INVESTIGATE: C.investigateSpeed, HUNT: C.huntSpeed }[this.state];
    const moved = this.followPath(dt, speed * this.diff.creatureSpeed * this.sp.speed);
    this.updateSteps(moved);
    this.updateClicks(dt);
    return moved;
  }

  // A sound some species keep making (a howl, a rattle, digging...).
  updateAmbient(dt) {
    if (!this.sp.ambient || (this.ambientTimer -= dt) > 0) return;
    this.ambientTimer = rand(this.sp.ambient.every);
    this.fx(this.sp.ambient.kind, this.headPosition());
  }

  // ------------------------------------------------------------------
  // Lunges (the Mimic and the Lantern)
  // ------------------------------------------------------------------
  startLunge(dt) {
    this.lungeLeft = this.sp.lunge.time;
    this.state = HUNT;
    this.fx('lunge', this.headPosition());
    return this.continueLunge(dt);
  }

  // Charge straight at the nearest player for a moment.
  continueLunge(dt) {
    this.lungeLeft -= dt;
    const prey = this.nearestPrey(this.sp.lunge.range + 4);
    if (this.lungeLeft <= 0 || !prey) {
      this.lungeLeft = 0;
      this.lungeCooldown = 4;
      this.state = WANDER;
      this.path = [];
      return 0;
    }
    const dx = prey.x - this.position.x, dz = prey.z - this.position.z;
    const d = Math.hypot(dx, dz);
    const step = Math.min(d, this.sp.lunge.speed * this.diff.creatureSpeed * dt);
    const next = this.position.clone();
    next.x += (dx / d) * step;
    next.z += (dz / d) * step;
    if (!this.level.isPassable(...this.level.toCell(next.x, next.z))) return 0; // no lunging through walls
    this.position.copy(next);
    this.turnToward(Math.atan2(dx, dz), dt);
    return step;
  }

  // The closest living (and not hidden) player within 'range' metres.
  // needSight: only count players with no rock in between.
  nearestPrey(range, needSight = true) {
    let best = null, bestD = range;
    for (const p of this.game.livePlayers()) {
      const d = Math.hypot(p.x - this.position.x, p.z - this.position.z);
      if (d < bestD && (!needSight || this.level.rockBetween(this.position, p) === 0)) { best = p; bestD = d; }
    }
    return best;
  }

  // ------------------------------------------------------------------
  // Tranquilizer darts
  // ------------------------------------------------------------------
  // Hit by a dart (fromPos = where it was fired from). Multiplayer friends
  // only start a timer for the animation; the host's creature does the rest.
  stun(fromPos) {
    if (this.isBoss) return this.bossHit(fromPos);
    if (this.remote) { this.stunLeft = CONFIG.darts.stunTime; return; }
    if (this.state === STUNNED) return;
    this.state = STUNNED;
    this.stunLeft = CONFIG.darts.stunTime;
    this.stirred = false;
    this.path = [];
    this.stunFrom = fromPos ? fromPos.clone() : null;
    this.fx('stunned', this.headPosition());
  }

  // The Warden shrugs off a single dart: each hit only makes it stagger for a
  // few seconds. The last one (CONFIG.boss.darts) brings it down for good.
  // (Runs on every machine, so everyone's health bar agrees.)
  bossHit(fromPos) {
    if (this.defeated) return;
    this.bossHits++;
    const last = this.bossHits >= CONFIG.boss.darts;
    this.stunLeft = last ? Infinity : CONFIG.boss.staggerTime;
    if (this.remote) return;                  // the host sends the state and effects
    this.state = last ? DEFEATED : STUNNED;
    this.stirred = true;                      // no "it's waking up" warning: it's too angry
    this.path = [];
    this.stunFrom = fromPos ? fromPos.clone() : null;
    this.fx(last ? 'bossDown' : 'bossHit', this.headPosition());
  }

  updateStun(dt) {
    this.stunLeft -= dt;
    if (!this.stirred && this.stunLeft < 3) {
      this.stirred = true;
      this.fx('stirring', this.headPosition()); // a warning: 3 seconds left
    }
    if (this.stunLeft > 0) return;
    this.state = WANDER;
    this.fx('woke', this.headPosition());
    if (this.stunFrom) this.investigate(this.stunFrom); // it remembers where the dart came from
  }

  // Multiplayer friends: the host tells us where the creature is.
  setNetState(x, z, yaw, state) {
    this.netTarget = { x, z, yaw };
    this.state = state;
  }

  // Glide toward the host's position. Returns metres moved (for the walk animation).
  followNetwork(dt) {
    const t = this.netTarget;
    if (!t) return 0;
    const dx = t.x - this.position.x, dz = t.z - this.position.z;
    const d = Math.hypot(dx, dz);
    const k = d > 5 ? 1 : Math.min(1, dt * CONFIG.multiplayer.smoothing);
    this.position.x += dx * k;
    this.position.z += dz * k;
    this.turnToward(t.yaw, dt);
    return d * k;
  }

  distanceToPlayer() {
    const p = this.game.player.position;
    return Math.hypot(p.x - this.position.x, p.z - this.position.z);
  }

  // Decide what to do next based on the current state.
  think(dt) {
    const arrived = this.path.length === 0;
    if (this.state === HUNT) {
      if (this.game.time - this.lastHeard > (this.sp.loseTrackTime || C.loseTrackTime) * (this.diff.loseTrack || 1)) this.loseTrack();
    } else if (this.state === INVESTIGATE) {
      if (arrived && (this.linger -= dt) <= 0) this.state = WANDER;
    } else if (arrived) {
      this.pickWanderTarget();
    }
  }

  // Walk along the path, cell centre by cell centre. Returns metres moved.
  followPath(dt, speed) {
    if (!this.path.length) return 0;
    const [cx, cz] = this.path[0];
    if (!this.level.isPassable(cx, cz)) {
      if (this.sp.breaksGates) return this.gnaw(dt, cx, cz); // the Gnawer chews through
      this.path = []; return 0;                              // a gate shut in its face
    }
    const last = this.path.length === 1;
    const goal = last && this.target ? this.target : this.level.toWorld(cx, cz);
    const dx = goal.x - this.position.x, dz = goal.z - this.position.z;
    const d = Math.hypot(dx, dz);
    if (d < 0.15) { this.path.shift(); return 0; }
    const step = Math.min(d, speed * dt);
    this.position.x += (dx / d) * step;
    this.position.z += (dz / d) * step;
    this.turnToward(Math.atan2(dx, dz), dt);
    return step;
  }

  // The Gnawer chewing through a closed gate (takes a few seconds).
  gnaw(dt, cx, cz) {
    if (this.gnawLeft <= 0) {
      this.gnawLeft = 3;
      this.fx('gnaw', this.level.toWorld(cx, cz, 1));
    }
    if ((this.gnawLeft -= dt) <= 0) this.game.creatureOpensGate([cx, cz]);
    return 0;
  }

  turnToward(angle, dt) {
    let diff = angle - this.yaw;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    this.yaw += diff * Math.min(1, dt * 6);
  }

  // Dragging footsteps (sound + a tiny red ripple at its feet).
  updateSteps(moved) {
    this.stepLeft -= moved;
    if (this.stepLeft > 0) return;
    this.stepLeft = this.sp.stepLength || C.stepLength;
    if (this.sp.silent) return; // the Shade makes no sound at all
    this.fx('step', new THREE.Vector3(this.position.x, 0.1, this.position.z));
  }

  // Every few seconds: click, sending out a RED echolocation pulse.
  updateClicks(dt) {
    this.clickTimer -= dt;
    if (this.clickTimer > 0) return;
    if (this.sp.silent || this.sp.brain === 'mimic') return; // silent ones never click; the Mimic fakes sounds instead
    const range = { WANDER: C.clickWander, INVESTIGATE: C.clickInvestigate, HUNT: C.clickHunt }[this.state];
    this.clickTimer = rand(range) * this.sp.clickEvery;
    this.fx('click', this.headPosition());
  }

  // Swing limbs while walking; stare at you, or twitch the head.
  animate(dt, moved) {
    const b = this.body;
    if (this.remote && this.stunLeft > 0) this.stunLeft -= dt;
    this.howling = Math.max(0, this.howling - dt);
    if (b.simple) { this.animateSimple(dt, moved); return; } // the Double
    // slump to the floor when stunned, get back up afterwards
    const down = this.down;
    const sinkTo = this.state === DEFEATED ? -1.6 : -0.85;     // the defeated Warden sprawls flat
    this.sink += ((down ? sinkTo : 0) - this.sink) * Math.min(1, dt * (down ? 5 : 2));
    if (down) { this.animateStunned(dt); return; }
    this.walkPhase += moved * 2.2;
    const s = Math.sin(this.walkPhase);
    b.legL.rotation.x = -0.35 + s * 0.4;
    b.legR.rotation.x = -0.35 - s * 0.4;
    b.armL.rotation.x = -s * 0.3 + 0.1;
    b.armR.rotation.x = s * 0.3 + 0.1;
    b.armL.rotation.z = -0.06 + Math.sin(this.game.time * 1.3) * 0.04;
    b.armR.rotation.z = 0.06 - Math.sin(this.game.time * 1.1) * 0.04;
    b.torso.rotation.x = this.state === HUNT ? 0.5 : 0.25;
    b.torso.rotation.z = Math.sin(this.walkPhase * 0.5) * 0.06;
    const pose = POSES[this.sp.pose];
    if (pose) { pose(this, s, dt); if (this.sp.pose !== 'tall' || this.howling > 0) return; }
    if (this.shouldStare()) this.stareAtPlayer(dt);
    else this.twitchHead(dt);
  }

  // The Double just bobs along like a walking player.
  animateSimple(dt, moved) {
    this.walkPhase += moved * 4.2;
    this.body.head.position.y = Math.abs(Math.sin(this.walkPhase)) * 0.03;
  }

  // Knocked out: on its knees, slumped forward, head hanging. Twitches before waking.
  animateStunned(dt) {
    const b = this.body, k = Math.min(1, dt * 5);
    const waking = this.stunLeft < 3;
    const jerk = waking && Math.random() < 0.15 ? (Math.random() - 0.5) * 0.8 : 0;
    b.torso.rotation.x += (1.05 - b.torso.rotation.x) * k;
    b.torso.rotation.z += (0.15 + jerk * 0.3 - b.torso.rotation.z) * k;
    b.head.rotation.x += (0.75 - b.head.rotation.x) * k;
    b.head.rotation.y += (jerk - b.head.rotation.y) * k;
    b.armL.rotation.x += (0.15 - b.armL.rotation.x) * k;
    b.armR.rotation.x += (0.15 - b.armR.rotation.x) * k;
  }

  // It turns its head toward you when it is close and paying attention.
  shouldStare() {
    const d = this.distanceToPlayer();
    return d < C.stareDistance && (this.state !== WANDER || d < C.stareDistance / 3);
  }

  stareAtPlayer(dt) {
    const head = this.body.head, p = this.game.player.position;
    let rel = Math.atan2(p.x - this.position.x, p.z - this.position.z) - this.yaw;
    while (rel > Math.PI) rel -= Math.PI * 2;
    while (rel < -Math.PI) rel += Math.PI * 2;
    rel = Math.max(-1.4, Math.min(1.4, rel));
    // look down at your eyes (its head is far above yours), minus the hunch
    const down = Math.atan2(C.height - CONFIG.player.eyeHeight, this.distanceToPlayer()) - this.body.torso.rotation.x;
    const k = Math.min(1, dt * 5);
    head.rotation.y += (rel - head.rotation.y) * k;
    head.rotation.x += (down - head.rotation.x) * k;
    head.rotation.z += (0.3 - head.rotation.z) * k * 0.3; // slowly cocks its head
  }

  twitchHead(dt) {
    if ((this.twitch -= dt) > 0) return;
    // creepy sudden head jerk
    this.twitch = 0.6 + Math.random() * 2.5;
    this.body.head.rotation.set((Math.random() - 0.4) * 0.6, (Math.random() - 0.5) * 1.2, (Math.random() - 0.5) * 0.7);
  }

  // Eyes: faint glow when near you (stronger when hunting), a flare after
  // each click, and blinks — except while hunting: then it never blinks.
  updateEyes(dt) {
    if (this.state === DEFEATED) { this.eyeMat.uniforms.uOpen.value = 0; return; }
    if (this.state === STUNNED) {
      // eyes shut; they flicker open as it starts to wake
      const flicker = this.stunLeft < 3 && Math.random() < 0.25;
      this.eyeMat.uniforms.uOpen.value = flicker ? 1 : 0;
      this.eyeMat.uniforms.uStare.value = flicker ? 0.5 : 0;
      return;
    }
    const d = this.distanceToPlayer();
    let stare = 0;
    if (d < C.eyeGlowDistance) {
      const near = Math.min(1, (1 - d / C.eyeGlowDistance) * 1.6);
      stare = (this.state === HUNT ? C.eyeGlowHunting : C.eyeGlow) * near;
    }
    if (this.sp.silent) stare = this.sp.eyeGlow || 0;           // silent ones' eyes barely glow, if at all
    if (this.sp.lunge) stare = this.lungeLeft > 0 || this.state === HUNT ? 1 : 0; // eyes only show when it lunges
    if (this.sp.brain === 'still') stare = this.state === HUNT && this.game.time >= this.frozenUntil ? 0.5 : 0;
    if (this.sp.eyesAlwaysOn) stare = Math.max(stare, 0.9);    // the Lantern: always shining
    if (this.sp.noEyes) { this.eyeMat.uniforms.uOpen.value = 0; return; }
    this.flare = Math.max(0, this.flare - dt * 1.5);
    if (this.state !== HUNT && this.sp.brain !== 'still' && (this.blinkTimer -= dt) <= 0) {
      this.blinkTimer = rand(C.blinkEvery);
      this.blinkLeft = 0.15;
    }
    this.blinkLeft -= dt;
    this.eyeMat.uniforms.uStare.value = stare + this.flare;
    this.eyeMat.uniforms.uOpen.value = this.blinkLeft > 0 ? 0 : 1;
  }

  // Close by, you can hear it breathe. Slow, wet, rattling breaths.
  updateBreathing(dt) {
    if (this.state === DEFEATED) return;
    if (this.sp.silent || this.sp.lunge || this.sp.look === 'double') return;
    const d = this.distanceToPlayer();
    if (d > C.breathDistance || (this.breathTimer -= dt) > 0) return;
    this.breathTimer = this.state === HUNT ? 1.5 : 2.6 + Math.random();
    this.game.audio.creatureBreath(this.headPosition(), 1 - d / C.breathDistance);
    if (this.game.time - this.lastBreathCaption > 8) {
      this.lastBreathCaption = this.game.time;
      this.game.caption('[slow, rattling breaths — {dir}, very close]', this.position, true);
    }
  }

  syncBody() {
    const bob = this.sp.pose === 'fly' ? Math.sin(this.game.time * 3 + this.index) * 0.25 : 0;
    this.body.root.position.set(this.position.x, this.baseY + this.sink + bob, this.position.z);
    this.body.root.rotation.set(0, this.yaw, this.sp.pose === 'hang' ? Math.PI : 0); // the Dangler hangs upside down
  }
}
