/* ═══════════════════════════════════════════════════════════════
   loot — seeded random weapons and armor with quality tiers and curses

   Quality tiers are a Diablo-style layer on top of the real rules; they
   are NOT Pathfinder's rarity trait (which every item still carries):
     mundane    a base weapon or armor, no runes
     magic      fundamental runes only (potency, striking / resilient)
     rare       fundamentals plus property runes, up to the potency limit
     legendary  a published specific magic weapon or armor

   Everything except the homebrew curse table is built from the item data:
   prices are summed from the runes' own prices, the item level is the
   highest component level, and the rarity is the rarest component.
   ═══════════════════════════════════════════════════════════════ */
"use strict";

PF.LOOT_TIERS = {
  mundane: { label: "Mundane", w: 35 },
  magic: { label: "Magic", w: 35 },
  rare: { label: "Rare", w: 22 },
  legendary: { label: "Legendary", w: 8 },
};
PF.LOOT_KIND_W = { weapon: 65, armor: 35 };
PF.LOOT_CURSE_CHANCE = { off: 0, some: 0.25, always: 1 };
PF.RARITY_RANK = { common: 0, uncommon: 1, rare: 2, unique: 3 };
PF.LOOT_RARITY_MAX = { common: 0, uncommon: 1, rare: 2, any: 3 };
/** GM Core: DCs by level (0–25). */
PF.LEVEL_DC = [14, 15, 16, 18, 19, 20, 22, 23, 24, 26, 27, 28, 30, 31, 32, 34, 35, 36, 38, 39, 40, 42, 44, 46, 48, 50];
PF.METAL_ARMOR_GROUPS = ["chain", "plate", "composite"];

/* ── pools, built once from the data ─────────────────────────── */
PF.lootPools = function () {
  if (PF._loot && PF._loot.D === PF.D) return PF._loot;
  const items = PF.D.items;
  const ok = (x) => x.level <= 20 && !x.traits.includes("mythic");
  // one entry per name: prefer the Remaster version where both exist
  const dedupe = (arr) => {
    const by = new Map();
    for (const x of arr) { const k = x.name.toLowerCase(); if (!by.has(k) || (x.rm && !by.get(k).rm)) by.set(k, x); }
    return [...by.values()];
  };
  const fundamental = /^(Weapon Potency|Striking|Armor Potency|Resilient|Reinforcing)\b/;
  const runes = items.filter((x) => x.usage.startsWith("etched-onto-") && x.rm && ok(x) && !fundamental.test(x.name) && x.rarity !== "unique");
  const specific = (x) => x.level > 0 && x.traits.includes("magical") && ok(x)
    && !x.traits.includes("staff") && !/barding/.test(x.id);
  PF._loot = {
    D: PF.D,
    weapons: dedupe(items.filter((x) => x.type === "weapon" && x.w && !x.traits.includes("magical") && x.base === x.id)),
    armors: dedupe(items.filter((x) => x.type === "armor" && x.a && !x.traits.includes("magical") && x.base === x.id)),
    weaponRunes: runes.filter((x) => /weapon|clan-dagger/.test(x.usage)),
    armorRunes: runes.filter((x) => /armor/.test(x.usage)),
    specific: dedupe(items.filter((x) => (x.type === "weapon" ? x.w : x.type === "armor" ? x.a : false) && specific(x) && !x.traits.includes("cursed"))),
    cursed: dedupe(items.filter((x) => (x.type === "weapon" ? x.w : x.type === "armor" ? x.a : false) && x.traits.includes("cursed") && ok(x))),
  };
  return PF._loot;
};

/* ── rune legality ───────────────────────────────────────────── */
PF.weaponDamageTypes = function (base) {
  const t = new Set([base.w.dtype[0]]);
  for (const tr of base.traits) { const m = tr.match(/^versatile-([bps])$/); if (m) t.add(m[1]); }
  return t;
};
PF.isMeleeWeapon = (base) => !base.w.range;
PF.isMetalArmor = (base) => PF.METAL_ARMOR_GROUPS.includes(base.a.group);

/** Can this property rune be etched onto this base weapon or armor? */
PF.runeFits = function (rune, base) {
  const u = rune.usage.replace(/^etched-onto-/, "");
  if (base.w) {
    const melee = PF.isMeleeWeapon(base), dt = PF.weaponDamageTypes(base);
    switch (u) {
      case "a-weapon": case "weapon-wo-holy-rune": case "weapon-wo-unholy-rune": return true;
      case "melee-weapon": return melee;
      case "melee-weapon-monk": return melee && base.traits.includes("monk");
      case "thrown-weapon": return base.traits.some((t) => t === "thrown" || t.startsWith("thrown-"));
      case "piercing-or-slashing-melee-weapon": return melee && (dt.has("p") || dt.has("s"));
      case "piercing-or-slashing-weapon": return dt.has("p") || dt.has("s");
      case "bludgeoning-weapon": return dt.has("b");
      case "slashing-melee-weapon": return melee && dt.has("s");
      case "clan-dagger": return base.base === "clan-dagger";
      default: return false;
    }
  }
  if (base.a) {
    const c = base.a.cat, metal = PF.isMetalArmor(base);
    switch (u) {
      case "armor": return true;
      case "light-armor": return c === "light";
      case "heavy-armor": return c === "heavy";
      case "med-heavy-armor": return c === "medium" || c === "heavy";
      case "metal-armor": return metal;
      case "medium-heavy-metal-armor": return (c === "medium" || c === "heavy") && metal;
      case "lm-nonmetal-armor": return (c === "light" || c === "medium") && !metal;
      default: return false;
    }
  }
  return false;
};
/** "Flaming (Greater)" and "Flaming" are the same rune family: only one per item. */
PF.runeFamily = (r) => r.name.replace(/\s*\(.*\)\s*$/, "");

/* ── fundamental runes ───────────────────────────────────────── */
PF.fundamentalsAt = function (kind, level) {
  const R = PF.RUNES;
  const best = (table) => { let n = 0; for (const k of [1, 2, 3]) if (table[k] && table[k].level <= level) n = k; return n; };
  return kind === "weapon"
    ? { potency: best(R.weaponPotency), striking: best(R.striking) }
    : { potency: best(R.armorPotency), resilient: best(R.resilient) };
};
PF.fundamentalRows = function (kind, f) {
  const R = PF.RUNES, rows = [];
  if (f.potency) rows.push((kind === "weapon" ? R.weaponPotency : R.armorPotency)[f.potency]);
  if (f.striking) rows.push(R.striking[f.striking]);
  if (f.resilient) rows.push(R.resilient[f.resilient]);
  return rows;
};

/** Which tiers can exist for this kind at this item level? */
PF.lootTierPossible = function (tier, kind, level, rarityMax) {
  const P = PF.lootPools();
  const f = PF.fundamentalsAt(kind, level);
  const rOk = (x) => PF.RARITY_RANK[x.rarity] <= rarityMax;
  if (tier === "mundane") return true;
  if (tier === "magic") return f.potency > 0 || (f.striking || f.resilient || 0) > 0;
  if (tier === "rare") return f.potency > 0 && (kind === "weapon" ? P.weaponRunes : P.armorRunes).some((r) => r.level <= level && rOk(r));
  if (tier === "legendary") return P.specific.some((x) => x.type === kind && x.level <= level && rOk(x));
  return false;
};

/* ── homebrew curses ─────────────────────────────────────────────
   Not from a Paizo book. Written in Remaster terms so they slot into play:
   every number scales from the item's level. {hold} is "wield" or "wear". */
PF.LOOT_CURSES = [
  { id: "bloodthirsty", name: "Bloodthirsty", kinds: ["weapon"], text: (c) => `If a day passes without this weapon dealing damage to a creature, you become drained 1 at your next daily preparations, increasing by 1 each further day (to a maximum of drained ${c.cond + 1}). Only dealing damage with the weapon removes this drained condition.` },
  { id: "treacherous", name: "Treacherous", kinds: ["weapon"], text: () => `When you critically fail a Strike with this weapon, it twists in your grip: you take the Strike's normal damage yourself.` },
  { id: "clinging", name: "Clinging", text: (c) => `Once you ${c.hold} it, you can't willingly ${c.release} it unless you succeed at a Will save against DC ${c.dc}. If you're separated from it by more than a mile, it's back in your possession at your next daily preparations.` },
  { id: "craven", name: "Craven", text: (c) => `When you roll initiative, attempt a Will save against DC ${c.dc}. On a failure you're frightened 1 (frightened 2 on a critical failure). This is an emotion, fear and mental effect.` },
  { id: "hungering", name: "Hungering", kinds: ["weapon"], text: (c) => `At the end of each encounter in which this weapon didn't reduce a creature to 0 Hit Points, it feeds on you: you take ${Math.max(1, c.level)} void damage that can't be reduced or prevented.` },
  { id: "ill-starred", name: "Ill-Starred", text: (c) => `Once per day, when you succeed at a check involving this item (a Strike with it, or a saving throw while you ${c.hold} it), the GM can make you reroll and use the worse result. This is a misfortune effect.` },
  { id: "clamorous", name: "Clamorous", text: () => `It hums, rattles and mutters constantly. You take a −2 status penalty to Stealth checks, and you can't Avoid Notice by sneaking.` },
  { id: "leaden", name: "Leaden", text: (c) => `It weighs on you like a sin. Its Bulk is 2 higher for you alone, and while you ${c.hold} it you're clumsy 1.`, bulk: 2 },
  { id: "enfeebling", name: "Enfeebling", text: (c) => `It draws strength from your limbs. While you ${c.hold} it, you're enfeebled ${c.cond}.` },
  { id: "dulling", name: "Dulling", text: (c) => `It fills your head with fog. While you carry it, you're stupefied ${c.cond}.` },
  { id: "doom-bond", name: "Doom-Bonded", text: (c) => `The first time you ${c.hold} it each day, attempt a DC 11 flat check. On a failure you become doomed 1 until your next daily preparations.` },
  { id: "moonbound", name: "Moonbound", needs: "magic", text: (c) => `Its magic wakes only at night. In daylight its runes and abilities are suppressed and it functions as a non-magical ${c.baseName}.` },
  { id: "fools-gold", name: "Fool's Gold", needs: "props", text: (c) => `Its ${c.fake} rune is a sophisticated illusion: it has no effect, and the item's true value is ${c.truePrice}. Identify Magic reveals the deception only on a critical success.` },
  { id: "shattering", name: "Shattering", text: (c) => c.kind === "weapon" ? `When you critically fail a Strike with it, it becomes broken.` : `When you're critically hit while wearing it, it becomes broken.` },
  { id: "sleepless", name: "Sleepless", text: (c) => `While it's in your possession you regain no Hit Points from resting overnight, and at each daily preparations you must succeed at a Will save against DC ${c.dc} or be fatigued until your next daily preparations.` },
  { id: "jealous", name: "Jealous", kinds: ["weapon"], text: (c) => `If you wield another weapon, attempt a Will save against DC ${c.dc} at the start of each of your turns. On a failure you drop the other weapon.` },
  { id: "haunted", name: "Haunted", text: () => `A previous owner's spirit is bound to it, and undead within 60 feet can sense it. Once per session the GM can have the spirit whisper at a bad moment: you're stupefied 1 for 1 minute.` },
  { id: "turncoat", name: "Turncoat", kinds: ["weapon"], text: (c) => `When an enemy critically hits you, attempt a Will save against DC ${c.dc}. On a failure the weapon leaps from your hand and lands in that enemy's space.` },
  { id: "beacon", name: "Beacon", text: () => `It sheds dim light in a 10-foot radius that can't be covered or suppressed, and fiends and undead within a mile always know the direction to it.` },
  { id: "weeping", name: "Weeping", kinds: ["armor"], text: (c) => `When you're critically hit while wearing it, you also take ${c.dice}d4 persistent bleed damage.` },
  { id: "stifling", name: "Stifling", kinds: ["armor"], text: () => `It squeezes your chest. You can speak only in a whisper, and when you Cast a Spell you must succeed at a DC 5 flat check or the spell is lost.` },
  { id: "smothering", name: "Smothering", kinds: ["armor"], text: (c) => `After each hour of strenuous activity in it (a forced march, a long fight), attempt a Fortitude save against DC ${c.dc}. On a failure you're fatigued.` },
];
PF.curseContext = function (item) {
  const level = Math.max(1, item.level);
  return {
    level, kind: item.kind,
    dc: PF.LEVEL_DC[Math.min(level, 25)],
    cond: level >= 12 ? 2 : 1,
    dice: Math.max(1, Math.floor((level + 2) / 4)),
    hold: item.kind === "weapon" ? "wield" : "wear",
    release: item.kind === "weapon" ? "Release or Stow" : "Remove",
    baseName: (item.baseItem || item.item || {}).name || "item",
  };
};
/** Counteracting a curse: its counteract rank is half its level, rounded up. */
PF.curseRemoval = (level) => ({ rank: Math.max(1, Math.ceil(Math.max(1, level) / 2)), dc: PF.LEVEL_DC[Math.min(Math.max(1, level), 25)] });

/* ── names for rare items ───────────────────────────────────── */
PF.LOOT_WORDS = {
  fire: ["Ember", "Pyre", "Cinder", "Kiln", "Ashen"], cold: ["Rime", "Winter", "Frost", "Hoar", "Glacier"],
  electricity: ["Storm", "Spark", "Levin", "Tempest"], acid: ["Caustic", "Gall", "Bile", "Etching"],
  sonic: ["Thunder", "Knell", "Clarion", "Echo"], void: ["Grave", "Hollow", "Wane", "Barrow"],
  spirit: ["Ghost", "Wraith", "Soul", "Astral"], force: ["Hammerfall", "Iron", "Comet"], fear: ["Dread", "Terror", "Nightmare"],
  mental: ["Dream", "Whisper", "Mind"], holy: ["Saint", "Dawn", "Halo", "Oath"], unholy: ["Fiend", "Sin", "Hell"],
  plant: ["Thorn", "Briar", "Root"], wood: ["Oak", "Heartwood"], water: ["Tide", "Brine", "Deep"],
  any: ["Dusk", "Oath", "Raven", "Gloam", "Widow", "Lantern", "Thorn", "Wyrm", "Ashen", "Crown", "Hollow", "Vigil", "Moth", "Silver", "Grim", "Wolf"],
};
PF.LOOT_NOUNS = {
  sword: ["Fang", "Edge", "Song", "Oath", "Tongue"], axe: ["Bite", "Cleaver", "Reaver", "Hewer"], knife: ["Sting", "Needle", "Kiss", "Thorn"],
  club: ["Maul", "Knell", "Mace", "Cudgel"], hammer: ["Knell", "Anvil", "Maul"], flail: ["Scourge", "Lash", "Flail"],
  polearm: ["Reach", "Gibbet", "Halberd", "Scythe"], spear: ["Lance", "Pike", "Spire", "Talon"], pick: ["Spike", "Beak", "Talon"],
  bow: ["Whisper", "Reach", "Wing", "String"], crossbow: ["Bolt", "Quarrel", "Arbalest"], firearm: ["Thunder", "Roar", "Bark", "Smoke"],
  dart: ["Sting", "Flight", "Quill"], sling: ["Stone", "Cast", "Slinger"], brawling: ["Fist", "Knuckle", "Grip"], shield: ["Boss", "Ward"],
  armor: ["Ward", "Mantle", "Shell", "Bulwark", "Aegis", "Carapace", "Shroud", "Hauberk"],
};

/* ── the generator ───────────────────────────────────────────── */
/** spec: { seed, level 0–20, kind "weapon"|"armor"|"any", tiers ["mundane",…],
 *          curse "off"|"some"|"always", rarity "common"|"uncommon"|"rare"|"any",
 *          rerolls { base, runes, curse, name } } */
PF.rollLoot = function (spec) {
  const P = PF.lootPools();
  const level = Math.max(0, Math.min(20, spec.level | 0));
  const rarityMax = PF.LOOT_RARITY_MAX[spec.rarity] ?? 0;
  const rOk = (x) => PF.RARITY_RANK[x.rarity] <= rarityMax;
  const rr = spec.rerolls || {};
  const rng = (part) => PF.rng(spec.seed, `loot:${part}`, part === "tier" ? 0 : rr[part] || 0);
  const kinds = spec.kind === "weapon" || spec.kind === "armor" ? [spec.kind] : ["weapon", "armor"];
  const tiers = (spec.tiers && spec.tiers.length ? spec.tiers : ["mundane"]).filter((t) => PF.LOOT_TIERS[t]);

  // 1. kind × tier, among the combinations that can exist at this level
  const combos = [];
  for (const k of kinds) for (const t of tiers) if (PF.lootTierPossible(t, k, level, rarityMax)) combos.push({ kind: k, tier: t, w: PF.LOOT_KIND_W[k] * PF.LOOT_TIERS[t].w });
  if (!combos.length) return { seed: spec.seed, failure: `No ${tiers.map((t) => PF.LOOT_TIERS[t].label.toLowerCase()).join(" or ")} ${kinds.join(" or ")} exists at item level ${level} or lower with these rarity settings. Raise the level or allow more tiers.` };
  const { kind, tier } = rng("tier").weighted(combos);
  const cursed = rng("curse").chance(PF.LOOT_CURSE_CHANCE[spec.curse] || 0);
  const near = (x) => Math.pow(2, -(level - x.level) / 3); // prefer items close to the target level

  const out = { seed: spec.seed, kind, tier, level: 0, price: 0, bulk: 0, rarity: "common", traits: [], runes: [], fundamentals: {}, curse: null };

  // 2. legendary: a published specific item (or a published cursed one)
  if (tier === "legendary") {
    const rb = rng("base");
    const cursedPool = P.cursed.filter((x) => x.type === kind && x.level <= level && rOk(x));
    let it;
    if (cursed && cursedPool.length && rb.chance(0.5)) {
      it = rb.weighted(cursedPool, near);
      out.curse = { published: true, name: it.name, id: it.id };
    } else {
      it = rb.weighted(P.specific.filter((x) => x.type === kind && x.level <= level && rOk(x)), near);
    }
    Object.assign(out, { item: it, baseItem: it.base ? PF.D.item[it.base] || null : null, name: it.name, formal: it.name,
      level: it.level, price: it.price, bulk: it.bulk, rarity: it.rarity, traits: it.traits.slice(), stats: it.w || it.a, src: it.src });
    out.fundamentals = it.w ? { potency: it.w.potency, striking: it.w.striking } : { potency: it.a.potency, resilient: it.a.resilient };
  } else {
    // 3. base weapon or armor
    const pool = (kind === "weapon" ? P.weapons : P.armors).filter((x) => x.level <= level && rOk(x));
    const base = rng("base").pick(pool);
    Object.assign(out, { baseItem: base, level: base.level, price: base.price, bulk: base.bulk, rarity: base.rarity, traits: base.traits.slice(), src: base.src });
    out.stats = PF.deepClone(base.w || base.a);

    // 4. runes
    if (tier === "magic" || tier === "rare") {
      const rr2 = rng("runes");
      const f = PF.fundamentalsAt(kind, level);
      // a third of the time, step one fundamental rune down a grade for variety
      // (never below +1 potency on a rare item, never down to no runes at all)
      const live = Object.values(f).filter((v) => v > 0).length;
      const keys = Object.keys(f).filter((k) => k === "potency" && tier === "rare" ? f[k] > 1 : f[k] > 1 || (f[k] === 1 && live > 1));
      if (keys.length && rr2.chance(1 / 3)) f[rr2.pick(keys)]--;
      out.fundamentals = f;
      for (const row of PF.fundamentalRows(kind, f)) out.runes.push({ fundamental: true, id: row.id, name: row.name, level: row.level, price: row.price, rarity: "common" });
      if (tier === "rare") {
        const avail = (kind === "weapon" ? P.weaponRunes : P.armorRunes).filter((r) => r.level <= level && rOk(r) && PF.runeFits(r, base));
        const n = rr2.int(1, f.potency);
        const taken = new Set();
        for (let i = 0; i < n; i++) {
          const left = avail.filter((r) => !taken.has(PF.runeFamily(r)) && !(PF.runeFamily(r) === "Holy" && taken.has("Unholy")) && !(PF.runeFamily(r) === "Unholy" && taken.has("Holy")));
          if (!left.length) break;
          const r = rr2.weighted(left, near);
          taken.add(PF.runeFamily(r));
          out.runes.push({ id: r.id, name: r.name, level: r.level, price: r.price, rarity: r.rarity, traits: r.traits });
        }
      }
      for (const r of out.runes) {
        out.level = Math.max(out.level, r.level);
        out.price += r.price;
        if (PF.RARITY_RANK[r.rarity] > PF.RARITY_RANK[out.rarity]) out.rarity = r.rarity;
      }
      if (!out.traits.includes("magical")) out.traits.push("magical");
      if (kind === "weapon") Object.assign(out.stats, { potency: f.potency, striking: f.striking || 0, bonus: f.potency });
      else Object.assign(out.stats, { potency: f.potency, resilient: f.resilient || 0 });
    }
    out.formal = PF.lootFormalName(out);
    out.name = tier === "rare" ? PF.lootRareName(out, rng("name")) : out.formal;
  }

  // 5. homebrew curse (unless it already is a published cursed item)
  if (cursed && !out.curse) {
    const ctx = PF.curseContext(out);
    const props = out.runes.filter((r) => !r.fundamental);
    const fits = PF.LOOT_CURSES.filter((c) => (!c.kinds || c.kinds.includes(kind))
      && (c.needs !== "magic" || tier !== "mundane") && (c.needs !== "props" || props.length));
    const rc = rng("curse");
    rc.float(); // the first draw decided whether the item is cursed at all
    const c = rc.pick(fits);
    if (c.id === "fools-gold") {
      const fake = rc.pick(props);
      fake.fake = true;
      Object.assign(ctx, { fake: fake.name.toLowerCase(), truePrice: PF.price(out.price - fake.price) });
    }
    out.curse = { id: c.id, name: c.name, text: c.text(ctx), removal: PF.curseRemoval(out.level), homebrew: true };
    if (c.bulk) out.curseBulk = c.bulk;
    if (!out.traits.includes("magical")) out.traits.push("magical");
  }
  if (out.curse && !out.traits.includes("cursed")) out.traits.push("cursed");
  return out;
};

/** The rules-style name: "+2 greater striking flaming longsword". */
PF.lootFormalName = function (it) {
  const f = it.fundamentals || {};
  const grade = ["", "", "greater ", "major "];
  const bits = [];
  if (f.potency) bits.push(`+${f.potency}`);
  if (f.striking) bits.push(`${grade[f.striking]}striking`);
  if (f.resilient) bits.push(`${grade[f.resilient]}resilient`);
  for (const r of it.runes.filter((x) => !x.fundamental)) {
    const m = r.name.match(/^(.*?)\s*\((.+)\)$/);
    bits.push((m ? `${m[2]} ${m[1]}` : r.name).toLowerCase());
  }
  if (!bits.length) return it.baseItem.name;
  bits.push(it.baseItem.name.toLowerCase());
  return bits.join(" ");
};

/** A two-word name for a rare item, flavoured by its runes' traits. */
PF.lootRareName = function (it, r) {
  const traits = PF.uniq(it.runes.filter((x) => !x.fundamental).flatMap((x) => x.traits || []).concat(it.runes.filter((x) => /^(Holy|Unholy)$/.test(x.name)).map((x) => x.name.toLowerCase())));
  const flavoured = traits.filter((t) => PF.LOOT_WORDS[t]);
  const first = r.pick(PF.LOOT_WORDS[flavoured.length ? r.pick(flavoured) : "any"]);
  const nouns = it.kind === "armor" ? PF.LOOT_NOUNS.armor : PF.LOOT_NOUNS[it.baseItem.w.group] || PF.LOOT_NOUNS.sword;
  let second = r.pick(nouns);
  if (second === first) second = r.pick(nouns.filter((n) => n !== first)) || second;
  return `${first} ${second}`;
};

/** Generate a hoard: count items, each with its own seed. */
PF.rollHoard = function (spec) {
  const n = Math.max(1, spec.count | 0), out = [];
  for (let i = 0; i < n; i++) {
    const seed = n > 1 ? `${spec.seed}#${i + 1}` : spec.seed;
    out.push(PF.rollLoot({ ...spec, seed, rerolls: (spec.rerolls || {})[i] || {} }));
  }
  return out;
};

/* ── plain-text / markdown ───────────────────────────────────── */
PF.lootStatLine = function (it) {
  const s = it.stats || {};
  if (it.kind === "weapon") {
    const dice = (s.dice || 1) + (s.striking || 0);
    const bits = [`**Damage** ${dice}${s.die} ${s.dtype}`];
    if (s.bonus) bits.push(`**Attack** +${s.bonus} item bonus`);
    bits.push(`**Category** ${s.cat}`, `**Group** ${s.group}`);
    if (s.range) bits.push(`**Range** ${s.range} ft`);
    return bits.join("; ");
  }
  const bits = [`**AC bonus** +${(s.ac || 0) + (s.potency || 0)}`];
  if (s.resilient) bits.push(`**Saves** +${s.resilient} item bonus`);
  bits.push(`**Category** ${s.cat}`, `**Dex cap** ${s.dex ?? "—"}`, `**Check penalty** ${s.check || "—"}`, `**Speed penalty** ${s.speed ? s.speed + " ft" : "—"}`, `**Strength** ${s.str ? "+" + s.str : "—"}`);
  return bits.join("; ");
};

PF.lootMarkdown = function (list) {
  return list.filter((it) => !it.failure).map((it) => {
    const lines = [`## ${it.name}`, `*${PF.LOOT_TIERS[it.tier].label} ${it.kind} · Item ${it.level}${it.name !== it.formal ? ` · ${it.formal}` : ""}*`, ""];
    const tr = [it.rarity !== "common" ? it.rarity : null, ...it.traits.filter((t) => t !== "cursed")].filter(Boolean);
    if (tr.length) lines.push(`**Traits** ${tr.map(PF.traitLabel).join(", ")}`, "");
    lines.push(`**Price** ${PF.price(it.price)}; **Bulk** ${PF.bulk(it.bulk)}`, "", PF.lootStatLine(it), "");
    const props = it.runes.filter((r) => !r.fundamental);
    if (props.length) lines.push(`**Property runes** ${props.map((r) => r.name).join(", ")}`, "");
    if (it.curse) {
      lines.push(`**Curse (GM only): ${it.curse.name}**${it.curse.homebrew ? " *(homebrew)*" : ""}`);
      lines.push(it.curse.published ? `A published cursed item; see its description.` : `${it.curse.text} Removing it means counteracting a ${PF.ord(it.curse.removal.rank)}-rank curse (DC ${it.curse.removal.dc}).`, "");
    }
    lines.push(`*${it.src || ""}*`);
    return lines.join("\n");
  }).join("\n\n---\n\n");
};
