// =====================================================================
//  ECHO — progress.js
//  Things the game remembers between visits (saved in this browser):
//    • the Field Journal: which creatures you've met
//    • records: your best escape times, escapes and deaths
//    • Today's Mine: a daily map that's the same for everyone
// =====================================================================
const KEY = 'echo-progress-v1';

function load() {
  try {
    const data = JSON.parse(localStorage.getItem(KEY) || '{}');
    return { seen: [], best: {}, daily: {}, escapes: 0, deaths: 0, ...data };
  } catch (e) {
    return { seen: [], best: {}, daily: {}, escapes: 0, deaths: 0 };
  }
}

function save(data) {
  try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) { /* private mode: fine */ }
}

let data = load();

export function progress() { return data; }

// Remember creatures you've met. Returns the ones that are new.
export function markSeen(types) {
  const fresh = types.filter((t) => !data.seen.includes(t));
  if (fresh.length) { data.seen.push(...fresh); save(data); }
  return fresh;
}

export function hasSeen(type) { return data.seen.includes(type); }

// An escape. Returns { best, isRecord } for this difficulty (or today's mine).
export function recordWin(difficulty, time, daily) {
  data.escapes++;
  const key = daily ? todayKey() : difficulty;
  const table = daily ? data.daily : data.best;
  const old = table[key];
  const isRecord = old === undefined || time < old;
  if (isRecord) table[key] = time;
  save(data);
  return { best: table[key], isRecord, previous: old };
}

export function recordDeath() {
  data.deaths++;
  save(data);
}

export function bestTime(difficulty) { return data.best[difficulty]; }
export function dailyBest() { return data.daily[todayKey()]; }

// Today's date as text, e.g. "2026-11-28".
export function todayKey() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

// The same map seed for everyone today.
export function dailySeed() {
  let h = 2166136261;
  for (const ch of `echo-${todayKey()}`) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); }
  return Math.abs(h) % 1e9;
}

export function formatTime(t) {
  if (t === undefined) return '—';
  return `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
}
