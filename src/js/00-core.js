/* ═══════════════════════════════════════════════════════════════
   core — namespace, seeded RNG streams, small utilities
   ═══════════════════════════════════════════════════════════════ */
"use strict";
const PF = (typeof window !== "undefined" ? (window.PF = window.PF || {}) : (globalThis.PF = globalThis.PF || {}));

PF.VERSION = "1.0.0";
PF.ATTRS = ["str", "dex", "con", "int", "wis", "cha"];
PF.ATTR_NAME = { str: "Strength", dex: "Dexterity", con: "Constitution", int: "Intelligence", wis: "Wisdom", cha: "Charisma" };
PF.RANKS = ["Untrained", "Trained", "Expert", "Master", "Legendary"];
PF.RANK_ABBR = ["U", "T", "E", "M", "L"];
PF.TRADITIONS = ["arcane", "divine", "occult", "primal"];
PF.SAVES = { fortitude: "con", reflex: "dex", will: "wis" };
PF.SIZE_NAME = { tiny: "Tiny", sm: "Small", med: "Medium", lg: "Large", huge: "Huge", grg: "Gargantuan" };

/* ── hashing & RNG ───────────────────────────────────────────── */
// cyrb53: fast, well-distributed 53-bit string hash
PF.hash = function (str, seed = 0) {
  let h1 = 0xdeadbeef ^ seed, h2 = 0x41c6ce57 ^ seed;
  for (let i = 0, ch; i < str.length; i++) {
    ch = str.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return 4294967296 * (2097151 & h2) + (h1 >>> 0);
};

/** A deterministic stream: PF.rng(seed, "npc:skills", rerollCount).
 *  Every random choice comes from a named stream so rerolling one part of a
 *  character never moves the numbers of another part. */
PF.rng = function (seed, ns = "", counter = 0) {
  let a = PF.hash(`${seed}|${ns}|${counter}`) >>> 0;
  const next = () => { // mulberry32
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const r = {
    float: next,
    int: (lo, hi) => lo + Math.floor(next() * (hi - lo + 1)),
    pick: (arr) => arr.length ? arr[Math.floor(next() * arr.length)] : undefined,
    chance: (p) => next() < p,
    shuffle: (arr) => {
      const a2 = arr.slice();
      for (let i = a2.length - 1; i > 0; i--) { const j = Math.floor(next() * (i + 1)); [a2[i], a2[j]] = [a2[j], a2[i]]; }
      return a2;
    },
    /** weighted pick: items [{w, v}] or (arr, weightFn) */
    weighted: (arr, wf) => {
      const ws = arr.map((x) => Math.max(0, wf ? wf(x) : x.w));
      const tot = ws.reduce((s, w) => s + w, 0);
      if (tot <= 0) return r.pick(arr);
      let x = next() * tot;
      for (let i = 0; i < arr.length; i++) { x -= ws[i]; if (x <= 0) return arr[i]; }
      return arr[arr.length - 1];
    },
    sample: (arr, n) => r.shuffle(arr).slice(0, n),
  };
  return r;
};

PF.randomSeed = function () {
  const A = ["amber", "ashen", "bright", "copper", "crimson", "dusk", "ember", "gilded", "hollow", "iron", "jade", "lantern",
    "mossy", "night", "oaken", "pale", "quiet", "raven", "salt", "silver", "storm", "thorn", "umber", "velvet", "wild", "willow"];
  const B = ["anvil", "badger", "candle", "crown", "falcon", "fox", "harrow", "heron", "lotus", "mantle", "moth", "otter",
    "quill", "ram", "rune", "sable", "serpent", "sparrow", "spire", "stag", "tower", "veil", "warden", "wyvern"];
  const n = Math.floor(Math.random() * 9000) + 1000;
  return `${A[Math.floor(Math.random() * A.length)]}-${B[Math.floor(Math.random() * B.length)]}-${n}`;
};

/* ── formatting ──────────────────────────────────────────────── */
PF.sign = (n) => (n >= 0 ? `+${n}` : `−${Math.abs(n)}`);
PF.cap = (s) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : "");
PF.title = (s) => String(s || "").replace(/[-_]/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
PF.esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
PF.ord = (n) => { const s = ["th", "st", "nd", "rd"], v = n % 100; return n + (s[(v - 20) % 10] || s[v] || s[0]); };
PF.price = function (cp) {
  if (!cp) return "—";
  const gp = Math.floor(cp / 100), sp = Math.floor((cp % 100) / 10), c = cp % 10;
  const parts = [];
  if (gp) parts.push(`${gp.toLocaleString()} gp`);
  if (sp) parts.push(`${sp} sp`);
  if (c) parts.push(`${c} cp`);
  return parts.join(" ");
};
PF.bulk = (b) => (b === 0 ? "—" : b < 1 ? "L" : String(b));
PF.actions = function (a) {
  // drawn by CSS from data-a: 1/2/3 actions, R reaction, F free action
  if (!a) return "";
  const t = { 1: "One action", 2: "Two actions", 3: "Three actions", R: "Reaction", F: "Free action" }[a];
  if (t) return `<span class="ag" data-a="${a}" role="img" aria-label="${t}" title="${t}"></span>`;
  return `<span class="cast">${PF.esc(a)}</span>`;
};
PF.castTime = function (t) {
  if (!t) return "";
  if (/^[123]$/.test(t)) return PF.actions(t);
  if (t === "reaction") return PF.actions("R");
  if (t === "free") return PF.actions("F");
  const m = t.match(/^(\d) to (\d)$/);
  if (m) return `${PF.actions(m[1])}–${PF.actions(m[2])}`;
  return PF.esc(t);
};

PF.deepClone = (o) => JSON.parse(JSON.stringify(o));
PF.uniq = (arr) => [...new Set(arr)];
PF.by = (key) => (a, b) => (a[key] < b[key] ? -1 : a[key] > b[key] ? 1 : 0);

/* ── tiny expression evaluator for rule-element values ───────── */
// Supports numbers, @actor.level, + - * /, comparisons via gte/gt/lte/lt/eq,
// ternary(cond,a,b), max, min, floor, ceil.
PF.evalExpr = function (src, ctx) {
  if (typeof src === "number") return src;
  if (src && typeof src === "object" && "expr" in src) src = src.expr;
  if (typeof src !== "string") return 0;
  const toks = src.match(/@[\w.]+|\d+(?:\.\d+)?|[A-Za-z_]+|[()+\-*/,]/g) || [];
  let i = 0;
  const peek = () => toks[i], eat = () => toks[i++];
  const fns = {
    ternary: (c, a, b) => (c ? a : b), gte: (a, b) => a >= b, gt: (a, b) => a > b, lte: (a, b) => a <= b,
    lt: (a, b) => a < b, eq: (a, b) => a === b, max: Math.max, min: Math.min, floor: Math.floor, ceil: Math.ceil,
  };
  function atom() {
    const t = eat();
    if (t === undefined) return 0;
    if (t === "(") { const v = expr(); eat(); return v; }
    if (t === "-") return -atom();
    if (/^\d/.test(t)) return parseFloat(t);
    if (t.startsWith("@")) {
      if (t === "@actor.level" || t === "@actor.system.details.level.value") return ctx.level || 1;
      if (t === "@item.level") return ctx.itemLevel || ctx.level || 1;
      const am = t.match(/@actor\.(?:system\.)?abilities\.(\w+)\.mod/);
      if (am) return (ctx.attrs || {})[am[1]] || 0;
      return 0;
    }
    if (fns[t] && peek() === "(") {
      eat();
      const args = [];
      while (peek() !== ")" && peek() !== undefined) { args.push(expr()); if (peek() === ",") eat(); }
      eat();
      return fns[t](...args);
    }
    return 0;
  }
  function term() { let v = atom(); while (peek() === "*" || peek() === "/") { const o = eat(); const r = atom(); v = o === "*" ? v * r : v / r; } return v; }
  function expr() { let v = term(); while (peek() === "+" || peek() === "-") { const o = eat(); const r = term(); v = o === "+" ? v + r : v - r; } return v; }
  try { const v = expr(); return typeof v === "boolean" ? (v ? 1 : 0) : v; } catch (e) { return 0; }
};
