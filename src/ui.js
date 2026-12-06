// =====================================================================
//  ECHO — ui.js
//  HUD (cooldown ring, gems, pebbles, noise meter), captions,
//  screen overlays and red flash / fear vignette effects.
//  All the HTML lives in index.html; this file just updates it.
// =====================================================================
import { CONFIG } from './config.js';

const $ = (id) => document.getElementById(id);
const SCREENS = ['login', 'title', 'pause', 'gameover', 'win', 'mpmenu', 'lobby', 'journal', 'shop'];
const SOLO_TITLES = { win: 'YOU ESCAPED', gameover: 'IT HEARD YOU' };
const RING_LENGTH = 2 * Math.PI * 16; // circumference of the cooldown circle (r = 16)

export class UI {
  constructor() {
    this.captionsOn = CONFIG.ui.captions;
    this.captionBox = $('captions');
    this.arc = $('cooldownArc');
    this.arc.style.strokeDasharray = RING_LENGTH;
    $('optCaptions').checked = this.captionsOn;
    $('optCaptions2').checked = this.captionsOn;
    for (const id of ['optCaptions', 'optCaptions2']) {
      $(id).addEventListener('change', (e) => this.setCaptions(e.target.checked));
    }
  }

  setCaptions(on) {
    this.captionsOn = on;
    $('optCaptions').checked = on;
    $('optCaptions2').checked = on;
    if (!on) this.captionBox.innerHTML = '';
  }

  // Show one screen (or null for none = in-game HUD).
  show(name) {
    for (const s of SCREENS) $(s).classList.toggle('hidden', s !== name);
    $('hud').classList.toggle('hidden', name !== null);
    $('spectate').classList.add('hidden');
    if (name !== null) {
      this.captionBox.innerHTML = '';
      this.hideSpawnInfo();
      this.hideFloorCard();
    }
  }

  // "IN THE MINE TONIGHT": which creatures are in this run.
  // list = [{ name, blurb, rare, fresh, boss }]. head = the title line.
  // Fades out after a few seconds.
  showSpawnInfo(list, head = 'IN THE MINE TONIGHT') {
    const box = $('spawnInfo');
    box.innerHTML = `<div class="head">${escapeHtml(head)}</div>` + list.map((c) =>
      `<div class="who${c.boss ? ' boss' : ''}"><b>${escapeHtml(c.name.toUpperCase())}</b> — ${escapeHtml(c.blurb)}${c.boss ? ' <span class="rare bosstag">· BOSS</span>' : c.rare ? ' <span class="rare">· RARE</span>' : ''}${c.fresh ? ' <span class="rare" style="color:#9dff9d">· NEW</span>' : ''}</div>`).join('');
    box.classList.remove('hidden', 'fade');
    clearTimeout(this.spawnTimer);
    this.spawnTimer = setTimeout(() => box.classList.add('fade'), CONFIG.ui.creatureIntroTime * 1000);
  }

  hideSpawnInfo() {
    clearTimeout(this.spawnTimer);
    $('spawnInfo').classList.add('hidden');
  }

  // fraction: 0 = just used, 1 = ready
  setCooldown(fraction) {
    this.arc.style.strokeDashoffset = RING_LENGTH * (1 - fraction);
    $('cooldown').classList.toggle('ready', fraction >= 1);
  }

  // "FLOOR 2/4" in the corner
  setFloor(n, total) { $('floor').textContent = `FLOOR ${n}/${total}`; }

  // The Warden's health bar at the top: one block per dart still needed.
  // left = null hides it.
  setBoss(left, total) {
    const bar = $('bossBar');
    bar.classList.toggle('hidden', left === null);
    if (left === null) return;
    const html = `THE WARDEN <span class="pips">${'◆'.repeat(left)}<span class="gone">${'◇'.repeat(total - left)}</span></span>`;
    if (bar.innerHTML !== html) bar.innerHTML = html;
  }

  // The black card shown while the elevator goes down to the next floor.
  showFloorCard(title, sub) {
    $('floorTitle').textContent = title;
    $('floorSub').textContent = sub;
    $('floorCard').classList.remove('hidden');
  }
  hideFloorCard() { $('floorCard').classList.add('hidden'); }

  setForks(n, total) {
    this.forkText = [n, total];
    const bank = this.gemBank > 0 ? `  ·  ◆ ${this.gemBank} to spend` : '';
    $('forks').textContent = `TUNING GEMS  ${n}/${total}${bank}`;
  }
  // gems saved up from earlier floors (spent in the elevator shop)
  setGemBank(n) {
    this.gemBank = n;
    if (this.forkText) this.setForks(...this.forkText);
  }

  // The shop in the elevator.
  // shop = { title, sub, gems, items: [{ id, name, blurb, cost, have, max }] }
  renderShop(shop) {
    $('shopTitle').textContent = shop.title;
    $('shopSub').textContent = shop.sub;
    $('shopWallet').textContent = `◆ ${shop.gems} ${shop.gems === 1 ? 'GEM' : 'GEMS'}`;
    $('shopList').innerHTML = shop.items.map((it) => {
      const full = it.have >= it.max, poor = shop.gems < it.cost;
      const label = full ? 'FULL' : `BUY · ${it.cost} ◆`;
      return `<div class="item"><div class="what"><b>${escapeHtml(it.name)}</b><span>${escapeHtml(it.blurb)}</span>` +
        `<span class="have">you have ${it.have}/${it.max}</span></div>` +
        `<button data-buy="${escapeHtml(it.id)}"${full || poor ? ' disabled' : ''}>${label}</button></div>`;
    }).join('');
  }
  // multiplayer: "the elevator drops in 12 s" (null = alone, no timer)
  setShopTimer(secs) {
    $('shopTimer').textContent = secs === null ? '' : `the elevator drops in ${secs} s`;
  }
  setPebbles(n) { $('pebbles').textContent = `PEBBLES  ${n}`; }
  setGlows(n) {
    $('glows').textContent = `GLOW STICKS  ${n}`;
    $('glows').classList.toggle('has', n > 0);
  }

  // Win screen: "NEW RECORD!" or your best time.
  setRecord(text, isNew) {
    $('winRecord').textContent = text;
    $('winRecord').classList.toggle('new', !!isNew);
  }

  // The little records line on the title screen.
  setRecordsLine(text) { $('records').textContent = text; }

  // The Field Journal: entries = [{ name, blurb, odds, rare, seen }]
  renderJournal(entries) {
    const met = entries.filter((e) => e.seen).length;
    $('journalCount').textContent = `You have met ${met} of ${entries.length} creatures.`;
    $('journalList').innerHTML = entries.map((e) => e.seen
      ? `<div class="entry"><b>${escapeHtml(e.name.toUpperCase())}</b><div class="blurb">${escapeHtml(e.blurb)}</div><div class="odds">${escapeHtml(e.odds)}${e.rare ? ' · <span class="rare">RARE</span>' : ''}</div></div>`
      : `<div class="entry locked"><b>???</b><div class="blurb">not met yet</div><div class="odds">${escapeHtml(e.odds)}${e.rare ? ' · <span class="rare">RARE</span>' : ''}</div></div>`).join('');
  }

  setDarts(n) {
    $('darts').textContent = `DARTS  ${n}`;
    $('darts').classList.toggle('has', n > 0);
  }

  // level: 0..1
  setNoise(level) {
    $('noiseFill').style.width = `${Math.round(level * 100)}%`;
    $('noiseFill').style.background = level > 0.66 ? '#ff4433' : level > 0.33 ? '#ffbb44' : '#9fe8ff';
  }

  // Show a caption line for a few seconds.
  // On computers captions stack (up to 4). On phones/tablets each new caption
  // replaces the last one, so they never cover the screen.
  caption(text, important = false) {
    if (!this.captionsOn) return;
    if (document.body.classList.contains('mobile')) {
      const now = performance.now();
      // an important warning stays at least 1.5 s before a routine message can replace it
      const warningShowing = this.captionBox.firstChild && now - (this.lastWarningAt || 0) < 1500;
      if (!important && warningShowing) return;
      if (important) this.lastWarningAt = now;
      this.captionBox.innerHTML = '';
    }
    const line = document.createElement('div');
    line.className = important ? 'caption important' : 'caption';
    line.textContent = text;
    this.captionBox.appendChild(line);
    while (this.captionBox.children.length > 4) this.captionBox.firstChild.remove();
    setTimeout(() => line.classList.add('fade'), CONFIG.ui.captionTime * 1000);
    setTimeout(() => line.remove(), CONFIG.ui.captionTime * 1000 + 600);
  }

  // A quick full-screen colour flash.
  flash(color = 'rgba(255,0,0,0.85)', ms = 600) {
    const f = $('flash');
    f.style.transition = 'none';
    f.style.background = color;
    f.style.opacity = 1;
    requestAnimationFrame(() => {
      f.style.transition = `opacity ${ms}ms ease-out`;
      f.style.opacity = 0;
    });
  }

  // Multiplayer: the line at the top while you watch a friend.
  setSpectate(why, name) {
    const head = why === 'caught' ? 'YOU WERE CAUGHT' : why === 'elevator' ? 'IN THE ELEVATOR' : 'YOU ESCAPED';
    const who = name ? `watching ${name}` : 'waiting for the others…';
    const keys = document.body.classList.contains('mobile') ? 'NEXT: next player · II: menu' : 'SPACE: next player · ESC: menu';
    const html = `${head} — ${who}<small>${keys}</small>`;
    if ($('spectate').innerHTML !== html) $('spectate').innerHTML = html;
    $('spectate').classList.remove('hidden');
  }

  // Multiplayer end screens list who escaped and who was caught.
  // result = null puts back the single-player text.
  setTeamResult(screen, result) {
    const title = document.querySelector(`#${screen} h2`);
    if (!result) {
      title.textContent = SOLO_TITLES[screen];
      $(`${screen}Team`).innerHTML = '';
      return;
    }
    const total = result.escaped.length + result.caught.length;
    title.textContent = result.escaped.length ? `${result.escaped.length} OF ${total} ESCAPED` : 'NOBODY ESCAPED';
    const line = (label, names) => (names.length ? `<div><span>${label}:</span> ${names.map(escapeHtml).join(', ')}</div>` : '');
    $(`${screen}Team`).innerHTML = line('Escaped', result.escaped) + line('Caught', result.caught);
  }

  // A short hint at the bottom of the screen (e.g. "E — PULL THE LEVER"). '' hides it.
  setPrompt(text) {
    const el = $('prompt');
    if (el.textContent !== text) el.textContent = text;
    el.classList.toggle('hidden', !text);
  }

  // Hide or show the in-game HUD and captions.
  setHud(on) {
    $('hud').classList.toggle('hidden', !on);
    if (!on) { this.captionBox.innerHTML = ''; this.hideSpawnInfo(); }
  }

  // Instantly cover the screen in black (true), or fade the black away (false).
  setBlack(on) {
    const f = $('flash');
    f.style.transition = on ? 'none' : 'opacity 900ms ease-out';
    if (on) f.style.background = '#000';
    f.style.opacity = on ? 1 : 0;
  }

  // Make a screen's title shudder (restarts the CSS animation).
  shudder(screen) {
    const h = document.querySelector(`#${screen} h2`);
    h.classList.remove('shudder');
    void h.offsetWidth; // forces the browser to restart the animation
    h.classList.add('shudder');
  }

  // Red vignette that creeps in as the creature gets closer. amount 0..1
  setFear(amount) { $('vignette').style.opacity = amount.toFixed(3); }

  // "The Listener found you in the dark." (or a Crawler, the Mimic...)
  setCaughtBy(name) {
    const line = `${name.charAt(0).toUpperCase()}${name.slice(1)} found you in the dark.`;
    document.querySelector('#gameover .pitch').textContent = line;
  }

  setStats(screen, stats) {
    const m = Math.floor(stats.time / 60), s = Math.floor(stats.time % 60);
    const time = `${m}:${String(s).padStart(2, '0')}`;
    $(`${screen}Stats`).innerHTML =
      `<div><span>Time</span><b>${time}</b></div>` +
      `<div><span>Claps used</span><b>${stats.claps}</b></div>` +
      `<div><span>Times hunted</span><b>${stats.hunted}</b></div>` +
      `<div><span>Tuning gems</span><b>${stats.forks}/${stats.forkTotal || CONFIG.goal.forkCount}</b></div>` +
      `<div><span>Deepest floor</span><b>${stats.floor || 1}/${CONFIG.floors.count}</b></div>` +
      (stats.boss ? `<div><span>The Warden</span><b>${stats.boss}</b></div>` : '');
  }
}

// Describe where a sound is compared to where the player is looking.
// Returns { dir: 'behind you', dist: 'close' } etc.
export function describeDirection(player, pos) {
  const tx = pos.x - player.position.x, tz = pos.z - player.position.z;
  const f = player.forward(), r = player.right();
  const ahead = tx * f.x + tz * f.z, side = tx * r.x + tz * r.z;
  const angle = Math.atan2(side, ahead) * 180 / Math.PI;
  let dir = 'behind you';
  if (Math.abs(angle) < 45) dir = 'ahead';
  else if (angle >= 45 && angle <= 135) dir = 'to your right';
  else if (angle <= -45 && angle >= -135) dir = 'to your left';
  const d = Math.hypot(tx, tz);
  const dist = d < CONFIG.ui.closeDistance ? 'close' : d < CONFIG.ui.nearDistance ? 'nearby' : 'distant';
  return { dir, dist };
}

function escapeHtml(text) {
  return String(text).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
