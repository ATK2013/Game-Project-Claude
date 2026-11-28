// =====================================================================
//  ECHO — map.js
//  Hold M (or tap MAP on mobile) to see a map of the mine — but only
//  the tunnels you've walked through or lit up with your own claps.
//  It also marks tuning forks you've seen, the elevator, levers, carts
//  and your glow sticks.
// =====================================================================
import { CONFIG } from './config.js';

const MC = CONFIG.map;

export class MineMap {
  constructor(game) {
    this.game = game;
    this.canvas = document.getElementById('mapCanvas');
    this.view = document.getElementById('mapView');
    this.ctx = this.canvas.getContext('2d');
    this.visible = false;
    this.reset(null);
  }

  // A new mine: forget everything.
  reset(level) {
    this.level = level;
    this.seen = level ? new Uint8Array(level.size * level.size) : null;
    this.glows = [];
    this.timer = 0;
  }

  isSeen(x, z) { return this.seen && this.seen[x + z * this.level.size] === 1; }

  // Everything within r cells of a world position counts as explored.
  revealAround(pos, r) {
    const lv = this.level;
    const [cx, cz] = lv.toCell(pos.x, pos.z);
    for (let z = cz - r; z <= cz + r; z++) {
      for (let x = cx - r; x <= cx + r; x++) {
        if (x >= 0 && z >= 0 && x < lv.size && z < lv.size) this.seen[x + z * lv.size] = 1;
      }
    }
  }

  // Your clap lights up the open tunnels you can see from where you stand.
  revealFromClap(pos) {
    if (!this.level) return;
    const lv = this.level, r = MC.clapReveal;
    const [cx, cz] = lv.toCell(pos.x, pos.z);
    for (let z = cz - r; z <= cz + r; z++) {
      for (let x = cx - r; x <= cx + r; x++) {
        if (!lv.isOpen(x, z)) continue;
        if (lv.rockBetween(pos, lv.toWorld(x, z)) === 0) this.seen[x + z * lv.size] = 1;
      }
    }
  }

  markGlow(pos) { this.glows.push(pos.clone()); }

  // Called every frame while you play.
  update(dt) {
    if (!this.level || (this.timer -= dt) > 0) return;
    this.timer = 0.25;
    this.revealAround(this.game.player.position, MC.exploreRadius);
  }

  setVisible(on) {
    if (on === this.visible) return;
    this.visible = on;
    this.view.classList.toggle('hidden', !on);
  }

  // ------------------------------------------------------------------
  // Drawing
  // ------------------------------------------------------------------
  draw() {
    if (!this.visible || !this.level) return;
    const lv = this.level, g = this.game, ctx = this.ctx;
    const px = Math.max(4, Math.floor(Math.min(innerWidth, innerHeight) * 0.8 / lv.size));
    const side = px * lv.size;
    if (this.canvas.width !== side) { this.canvas.width = this.canvas.height = side; }
    ctx.clearRect(0, 0, side, side);
    const at = (wx, wz) => [(wx / lv.cell) * px, (wz / lv.cell) * px];
    // explored tunnels
    for (let z = 0; z < lv.size; z++) {
      for (let x = 0; x < lv.size; x++) {
        if (!lv.isOpen(x, z) || !this.isSeen(x, z)) continue;
        const f = lv.cellFeature.get(`${x},${z}`);
        ctx.fillStyle = f && f.type === 'pit' ? 'rgba(10, 20, 30, 0.95)' : 'rgba(90, 190, 220, 0.32)';
        ctx.fillRect(x * px, z * px, px, px);
        if (f && f.type === 'pit') { ctx.strokeStyle = 'rgba(255,90,70,0.6)'; ctx.strokeRect(x * px + 1, z * px + 1, px - 2, px - 2); }
      }
    }
    const dot = (wx, wz, color, r = px * 0.28) => {
      const [x, y] = at(wx, wz);
      ctx.fillStyle = color;
      ctx.beginPath(); ctx.arc(x, y, Math.max(2, r), 0, Math.PI * 2); ctx.fill();
    };
    const seenAt = (w) => this.isSeen(...lv.toCell(w.x, w.z));
    // things you've seen
    const items = g.items;
    if (items) {
      for (const gate of items.mech.gates) if (seenAt(gate.pos)) dot(gate.pos.x, gate.pos.z, gate.open ? 'rgba(160,160,160,0.6)' : '#ff9a50', px * 0.22);
      for (const l of items.mech.levers) if (seenAt(l.pos)) dot(l.pos.x, l.pos.z, '#ff7a3a', px * 0.16);
      for (const c of items.carts) if (seenAt(c.pos)) dot(c.pos.x, c.pos.z, '#9aa4a8', px * 0.22);
      for (const f of items.forks) if (!f.taken && seenAt(f.pos)) dot(f.pos.x, f.pos.z, '#ffc35a', px * 0.3);
      const e = items.elevatorPos;
      if (seenAt(e)) {
        const [x, y] = at(e.x, e.z);
        ctx.fillStyle = g.elevatorPowered ? '#9dff9d' : 'rgba(120,200,120,0.6)';
        ctx.fillRect(x - px * 0.35, y - px * 0.35, px * 0.7, px * 0.7);
      }
    }
    for (const p of this.glows) dot(p.x, p.z, '#6dff9a', px * 0.15);
    // friends (multiplayer)
    if (g.net) {
      for (const [id, r] of g.net.remotes) if (!r.out) dot(r.pos.x, r.pos.z, colorCss(g.net.colorOf(id)), px * 0.25);
    }
    this.drawPlayer(at, px);
  }

  // You: an arrow pointing where you're looking.
  drawPlayer(at, px) {
    const p = this.game.player, ctx = this.ctx;
    const [x, y] = at(p.position.x, p.position.z);
    const ang = Math.atan2(-Math.cos(p.yaw), -Math.sin(p.yaw)); // facing direction on the map
    const s = Math.max(5, px * 0.55);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(ang);
    ctx.fillStyle = '#e6fbff';
    ctx.beginPath(); ctx.moveTo(s, 0); ctx.lineTo(-s * 0.6, s * 0.55); ctx.lineTo(-s * 0.6, -s * 0.55); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
}

function colorCss([r, g, b]) {
  return `rgb(${Math.round(r * 255)}, ${Math.round(g * 255)}, ${Math.round(b * 255)})`;
}
