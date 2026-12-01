// Level-1 audit: every generated 1st-level character must match the real
// Pathfinder 2e (Remaster) starting rules.
//
//   node tools/test-level1.mjs          full sweep (every class x every ancestry, plus random rolls)
//   node tools/test-level1.mjs quick    a smaller sweep
//   node tools/test-level1.mjs verbose  list every problem group, not just the first 60
//   node tools/test-level1.mjs dump     print every character that has a problem
//
// This file deliberately does NOT reuse the engine's rules helpers
// (PF.attributes, PF.boostSteps, PF.featSlots, PF.featFitsSlot, PF.skillPickCount,
// PF.spellKnownTargets, PF.validate...). It re-does the level-1 arithmetic from the
// raw data so that a bug shared by derive() and validate() still shows up here.
// It only uses PF.D (the compiled data, indexed by id) and PF.ref (an id lookup); the
// mutation tests at the end call PF.derive only to build sheets they then break.
import { loadEngine } from "./load.mjs";

const PF = loadEngine();
const D = PF.D;
const quick = process.argv.includes("quick");

const ATTRS = ["str", "dex", "con", "int", "wis", "cha"];
const SAVE_ATTR = { fortitude: "con", reflex: "dex", will: "wis" };
const prof = (rank) => (rank > 0 ? 1 + 2 * rank : 0); // level 1: level + 2 x rank, untrained adds nothing
const BUDGET_CP = 1500; // 15 gp
const COMMON_LANGS = ["common", "draconic", "dwarven", "elven", "fey", "gnomish", "goblin", "halfling", "jotun", "orcish", "sakvroth"];
const REGIONAL_LANGS = ["kelish", "mwangi", "osiriani", "shoanti", "skald", "tien", "varisian", "vudrani", "hallit", "taldane"];

/* ── Reference: each class's level-1 starting block ────────────────
   Transcribed from Player Core / Player Core 2 and each class's own book,
   independently of the Foundry data. U=0 T=1 E=2.
   hp: Hit Points per level; key: key attribute options; per: Perception;
   saves: [Fort, Ref, Will]; armor: [unarmored, light, medium, heavy];
   weapons: [unarmed, simple, martial, advanced]; skills: [fixed trained skills, additional + Int];
   feat1: gets a class feat at 1st level; skillFeat1: also a skill feat at 1st level (rogue). */
const T = 1, E = 2, U = 0;
const REF = {
  alchemist:    { hp: 8,  key: ["int"],        per: T, saves: [E, E, T], armor: [T, T, T, U], weapons: [T, T, U, U], skills: [["crafting"], 3], feat1: true },
  animist:      { hp: 8,  key: ["wis"],        per: T, saves: [T, T, E], armor: [T, T, T, U], weapons: [T, T, U, U], skills: [["religion"], 2], feat1: false },
  barbarian:    { hp: 12, key: ["str"],        per: E, saves: [E, T, E], armor: [T, T, T, U], weapons: [T, T, T, U], skills: [["athletics"], 3], feat1: true },
  bard:         { hp: 8,  key: ["cha"],        per: E, saves: [T, T, E], armor: [T, T, U, U], weapons: [T, T, T, U], skills: [["occultism", "performance"], 4], feat1: false },
  champion:     { hp: 10, key: ["str", "dex"], per: T, saves: [E, T, E], armor: [T, T, T, T], weapons: [T, T, T, U], skills: [["religion"], 2], feat1: true },
  cleric:       { hp: 8,  key: ["wis"],        per: T, saves: [T, T, E], armor: [T, U, U, U], weapons: [T, T, U, U], skills: [["religion"], 2], feat1: false },
  commander:    { hp: 8,  key: ["int"],        per: E, saves: [T, E, E], armor: [T, T, T, T], weapons: [T, T, T, U], skills: [["society"], 2], feat1: true },
  druid:        { hp: 8,  key: ["wis"],        per: T, saves: [T, T, E], armor: [T, T, T, U], weapons: [T, T, U, U], skills: [["nature"], 2], feat1: false },
  exemplar:     { hp: 10, key: ["str", "dex"], per: T, saves: [E, T, E], armor: [T, T, T, U], weapons: [T, T, T, U], skills: [["religion"], 3], feat1: true },
  fighter:      { hp: 10, key: ["str", "dex"], per: E, saves: [E, E, T], armor: [T, T, T, T], weapons: [E, E, E, T], skills: [[], 3], feat1: true },
  guardian:     { hp: 12, key: ["str"],        per: T, saves: [E, T, E], armor: [T, T, T, T], weapons: [T, T, T, U], skills: [["athletics"], 3], feat1: true },
  gunslinger:   { hp: 8,  key: ["dex"],        per: E, saves: [E, E, T], armor: [T, T, T, U], weapons: [T, T, T, U], skills: [[], 3], feat1: true },
  inventor:     { hp: 8,  key: ["int"],        per: T, saves: [E, T, E], armor: [T, T, T, U], weapons: [T, T, T, U], skills: [["crafting"], 3], feat1: true },
  investigator: { hp: 8,  key: ["int"],        per: E, saves: [T, E, E], armor: [T, T, U, U], weapons: [T, T, T, U], skills: [["society"], 4], feat1: true },
  kineticist:   { hp: 8,  key: ["con"],        per: T, saves: [E, E, T], armor: [T, T, U, U], weapons: [T, T, U, U], skills: [["nature"], 3], feat1: true },
  magus:        { hp: 8,  key: ["str", "dex"], per: T, saves: [E, T, E], armor: [T, T, T, U], weapons: [T, T, T, U], skills: [["arcana"], 2], feat1: false },
  monk:         { hp: 10, key: ["str", "dex"], per: T, saves: [E, E, E], armor: [E, U, U, U], weapons: [T, T, U, U], skills: [[], 4], feat1: true },
  necromancer:  { hp: 8,  key: ["int"],        per: T, saves: [E, T, T], armor: [T, T, U, U], weapons: [T, T, U, U], skills: [["occultism"], 2], feat1: false },
  oracle:       { hp: 8,  key: ["cha"],        per: T, saves: [T, T, E], armor: [T, T, U, U], weapons: [T, T, U, U], skills: [["religion"], 3], feat1: false },
  psychic:      { hp: 6,  key: ["int", "cha"], per: T, saves: [T, T, E], armor: [T, U, U, U], weapons: [T, T, U, U], skills: [["occultism"], 3], feat1: false },
  ranger:       { hp: 10, key: ["str", "dex"], per: E, saves: [E, E, T], armor: [T, T, T, U], weapons: [T, T, T, U], skills: [["survival"], 4], feat1: true },
  rogue:        { hp: 8,  key: ["dex"],        per: E, saves: [T, E, E], armor: [T, T, U, U], weapons: [T, T, T, U], skills: [["stealth"], 7], feat1: true, skillFeat1: true },
  runesmith:    { hp: 8,  key: ["int"],        per: T, saves: [E, T, E], armor: [T, T, T, U], weapons: [T, T, T, U], skills: [["crafting"], 2], feat1: true },
  sorcerer:     { hp: 6,  key: ["cha"],        per: T, saves: [T, T, E], armor: [T, U, U, U], weapons: [T, T, U, U], skills: [[], 2], feat1: false },
  summoner:     { hp: 10, key: ["cha"],        per: T, saves: [E, T, E], armor: [T, U, U, U], weapons: [T, T, U, U], skills: [[], 3], feat1: false },
  swashbuckler: { hp: 10, key: ["dex"],        per: E, saves: [T, E, E], armor: [T, T, U, U], weapons: [T, T, T, U], skills: [["acrobatics"], 4], feat1: true },
  thaumaturge:  { hp: 8,  key: ["cha"],        per: E, saves: [E, T, E], armor: [T, T, T, U], weapons: [T, T, T, U], skills: [["arcana", "nature", "occultism", "religion"], 3], feat1: true },
  witch:        { hp: 6,  key: ["int"],        per: T, saves: [T, T, E], armor: [T, U, U, U], weapons: [T, T, U, U], skills: [[], 3], feat1: false },
  wizard:       { hp: 6,  key: ["int"],        per: T, saves: [T, T, E], armor: [T, U, U, U], weapons: [T, T, U, U], skills: [["arcana"], 2], feat1: false },
};
/* Level-1 spellcasting for the classes whose 1st-level table is beyond doubt:
   cantrips prepared/known and 1st-rank slots. Other casters are checked against
   the AoN table in data/core.json (see below). */
const REF_CASTING = {
  bard: { cantrips: 5, slots: 2, tradition: "occult", attr: "cha" },
  cleric: { cantrips: 5, slots: 2, tradition: "divine", attr: "wis" },
  druid: { cantrips: 5, slots: 2, tradition: "primal", attr: "wis" },
  wizard: { cantrips: 5, slots: 2, tradition: "arcane", attr: "int" },
  sorcerer: { cantrips: 5, slots: 3, attr: "cha" },
  magus: { cantrips: 5, slots: 1, tradition: "arcane", attr: "int" },
  summoner: { cantrips: 5, slots: 1, attr: "cha" },
};

/* ── tiny harness ────────────────────────────────────────────────── */
let pass = 0, fail = 0;
const failures = [];
const section = (t) => console.log(`\n${t}`);
function ok(cond, what) { if (cond) pass++; else { fail++; failures.push(what); } }

/* ── 1. the class data matches the reference starting blocks ─────── */
section("class data vs. the published level-1 starting blocks");
{
  eq(D.classes.map((c) => c.id).sort(), Object.keys(REF).sort(), "every class has a reference block (add new classes to REF)");
  for (const c of D.classes) {
    const r = REF[c.id];
    if (!r) continue;
    const got = {
      hp: c.hp, key: c.keys.slice().sort(), per: c.perception,
      saves: [c.saves.fort, c.saves.refl, c.saves.will],
      armor: [c.defenses.unarmored, c.defenses.light, c.defenses.medium, c.defenses.heavy],
      weapons: [c.attacks.unarmed, c.attacks.simple, c.attacks.martial, c.attacks.advanced],
      skills: [c.skills.fixed.slice().sort(), c.skills.additional],
      feat1: c.levels.class.includes(1),
      skillFeat1: c.levels.skill.includes(1),
    };
    const want = { skillFeat1: false, ...r, key: r.key.slice().sort(), skills: [r.skills[0].slice().sort(), r.skills[1]] };
    for (const k of Object.keys(want)) eq(got[k], want[k], `${c.name} ${k}`);
    ok(c.levels.ancestry[0] === 1 && c.levels.general[0] === 3, `${c.name}: ancestry feat at 1, general feat at 3`);
    // rogues and investigators get skill feats / increases every level; everyone else on the usual ladder
    const fast = ["rogue", "investigator"].includes(c.id);
    ok(!c.levels.skill.includes(1) || r.skillFeat1, `${c.name}: no skill feat at 1st level`);
    ok(c.levels.skillIncrease[0] === (fast ? 2 : 3), `${c.name}: first skill increase at ${fast ? 2 : 3}`);
  }
  for (const [id, r] of Object.entries(REF_CASTING)) {
    const t = D.casting[id];
    ok(!!t, `${id} has a spellcasting table`);
    if (!t) continue;
    eq([t.cantrips[0], t.slots[0][0], t.slots[0].slice(1).every((n) => n === 0)], [r.cantrips, r.slots, true], `${id} level-1 cantrips and slots`);
    if (r.tradition) eq(t.tradition, r.tradition, `${id} tradition`);
    eq(t.attr, r.attr, `${id} spellcasting attribute`);
  }
  for (const [id, t] of Object.entries(D.casting)) ok(t.slots[0].slice(1).every((n) => n === 0) && t.slots[0][0] >= 1, `${id}: level 1 has only 1st-rank slots`);
  eq(D.wealth["1"].lump, 15, "level-1 starting wealth is 15 gp");
}
function eq(actual, expected, what) {
  if (JSON.stringify(actual) === JSON.stringify(expected)) pass++;
  else { fail++; failures.push(`${what}: expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`); }
}

/* ── 2. audit a generated character ──────────────────────────────── */
/** Return a list of problems with a level-1 character (empty = matches the rules). */
function audit(out, spec) {
  const P = [];
  const bad = (msg) => P.push(msg);
  const b = out.build, s = out.sheet;
  if (!b || !s) return ["generator returned no character"];
  if (b.level !== 1) bad(`level is ${b.level}`);
  const cls = D.cls[b.class], anc = D.anc[b.ancestry], her = D.her[b.heritage], bg = D.bg[b.background];
  if (!cls || !anc || !her || !bg) return [`unknown class/ancestry/heritage/background ${b.class}/${b.ancestry}/${b.heritage}/${b.background}`];
  const ref = REF[cls.id];
  const strictRarity = (spec.rarity || "common") === "common";
  const common = (x) => !x.rarity || x.rarity === "common";

  /* identity ------------------------------------------------------ */
  if (her.ancestry && her.ancestry !== anc.id) bad(`heritage ${her.name} belongs to ${her.ancestry}, not ${anc.id}`);
  if (strictRarity && !common(her)) bad(`heritage ${her.name} is ${her.rarity}`);
  if (strictRarity && !common(bg)) bad(`background ${bg.name} is ${bg.rarity}`);
  if (strictRarity && !spec.ancestry && !common(anc)) bad(`ancestry ${anc.name} is ${anc.rarity}`);
  if (!cls.keys.includes(b.keyAttr)) bad(`key attribute ${b.keyAttr} is not one of ${cls.keys}`);
  for (const sc of cls.subclasses) {
    if (sc.level > 1) continue;
    const v = b.sub[sc.key];
    if (!v) { bad(`no ${sc.label}`); continue; }
    if (sc.deity) { if (!D.deity[v]) bad(`unknown deity ${v}`); continue; }
    if (sc.static) { if (!sc.static.some((o) => o.value === v)) bad(`${sc.label} "${v}" is not an option`); continue; }
    if (!sc.options.includes(v)) bad(`${sc.label} "${v}" is not a ${cls.name} option`);
    else if (strictRarity && !common(D.features[v])) bad(`${sc.label} ${D.features[v].name} is ${D.features[v].rarity}`);
  }
  const deity = D.deity[b.sub.deity];
  if (cls.id === "cleric" && deity && b.sub.divineFont && !deity.font.includes(b.sub.divineFont)) bad(`${deity.name} doesn't grant a ${b.sub.divineFont} font`);
  const causeSc = cls.subclasses.find((x) => /cause/i.test(x.label));
  if (causeSc && b.sub[causeSc.key] && deity) {
    const tags = D.features[b.sub[causeSc.key]].tags || [];
    for (const t of ["holy", "unholy"]) if (tags.includes(t) && !(deity.sanct && deity.sanct.what.includes(t))) bad(`${t} cause with ${deity.name}`);
  }

  /* attributes: recomputed from the boost rules ------------------- */
  const want = Object.fromEntries(ATTRS.map((a) => [a, 0]));
  const step = (label, picks, slots, exclude = []) => {
    picks = picks || [];
    if (picks.length !== slots.length) bad(`${label}: ${picks.length} boosts, should be ${slots.length}`);
    if (new Set([...picks, ...exclude]).size !== picks.length + exclude.length) bad(`${label}: two boosts to the same attribute`);
    // each pick must fit a distinct slot
    const used = slots.map(() => false);
    const fit = (i) => i === picks.length || slots.some((sl, j) => !used[j] && sl.includes(picks[i]) && (used[j] = true) && (fit(i + 1) || (used[j] = false)));
    if (!fit(0)) bad(`${label}: ${picks} don't fit ${JSON.stringify(slots)}`);
    for (const a of picks) want[a] += 1;
  };
  if (b.boosts.ancestryMode === "free") {
    step("ancestry (two free boosts)", b.boosts.ancestry, [ATTRS, ATTRS]);
  } else {
    const fixed = anc.boosts.filter((x) => x[0] !== "free").map((x) => x[0]);
    for (const a of fixed) want[a] += 1;
    for (const f of anc.flaws) want[f] -= 1;
    step(`ancestry ${anc.name}`, b.boosts.ancestry, anc.boosts.filter((x) => x[0] === "free").map(() => ATTRS), fixed);
  }
  for (const f of b.boosts.flaws || []) want[f] -= 1;
  const bgSlots = bg.boosts.length ? bg.boosts.map((x) => (x[0] === "free" ? ATTRS : x)) : [ATTRS, ATTRS];
  step(`background ${bg.name}`, b.boosts.background, bgSlots);
  want[b.keyAttr] += 1;
  step("four free boosts", b.boosts.free, [ATTRS, ATTRS, ATTRS, ATTRS]);
  for (const a of ATTRS) {
    if (s.attrs[a] !== want[a]) bad(`${a} is ${s.attrs[a]}, boosts give ${want[a]}`);
    if (want[a] > 4) bad(`${a} starts at +${want[a]}; the 1st-level maximum is +4`);
  }
  if (want[b.keyAttr] < 3) bad(`key attribute ${b.keyAttr} is only ${want[b.keyAttr]}`);
  const m = want;

  /* sources: everything that may legitimately change a number ----- */
  const srcIds = new Set(s.sources.map((x) => x.obj.id));
  for (const need of [anc.id, her.id, bg.id, cls.id, ...cls.features.filter((f) => f.level === 1 && f.id && D.features[f.id]).map((f) => f.id),
    ...Object.values(b.feats || {})]) if (!srcIds.has(need)) bad(`${need} is missing from the character's sources`);
  const fxAll = s.sources.flatMap((x) => x.fx.map((e) => ({ ...e, src: x.name })));
  const modsFor = (sel) => fxAll.filter((e) => e.t === "mod" && e.sel === sel);
  const raisedBy = (stat, rank) => fxAll.some((e) => e.t === "rank" && (e.stat === stat || e.stat === "@choice" || (stat.startsWith("skill:") && e.stat.startsWith("skill:") && (e.choice || e.stat === "skill:@")))
    && (typeof e.value !== "number" || e.value >= rank));

  /* proficiency ranks vs. the class block ------------------------- */
  const baseline = {
    perception: ref.per, "save:fortitude": ref.saves[0], "save:reflex": ref.saves[1], "save:will": ref.saves[2],
    "defense:unarmored": ref.armor[0], "defense:light": ref.armor[1], "defense:medium": ref.armor[2], "defense:heavy": ref.armor[3],
    "attack:unarmed": ref.weapons[0], "attack:simple": ref.weapons[1], "attack:martial": ref.weapons[2], "attack:advanced": ref.weapons[3],
  };
  for (const [stat, base] of Object.entries(baseline)) {
    const r = s.ranks[stat] || 0;
    if (r < base) bad(`${stat} is rank ${r}; ${cls.name} starts at ${base}`);
    if (r > base && !raisedBy(stat, r)) bad(`${stat} is rank ${r}, above ${cls.name}'s ${base}, and nothing grants it`);
  }
  for (const [stat, r] of Object.entries(s.ranks)) {
    if (r > 2) bad(`${stat} is rank ${r}: nothing is better than expert at 1st level`);
    if (stat.startsWith("skill:") && r > 1) bad(`${stat} is rank ${r}: skills can't pass trained at 1st level`);
  }

  /* hit points ---------------------------------------------------- */
  const hpBase = anc.hp + ref.hp + m.con;
  const hpMods = modsFor("hp").length + modsFor("hpPerLevel").length;
  if (hpMods ? s.hp.total < hpBase : s.hp.total !== hpBase) bad(`HP ${s.hp.total}, should be ${anc.name} ${anc.hp} + ${cls.name} ${ref.hp} + Con ${m.con} = ${hpBase}`);

  /* perception and saves ------------------------------------------ */
  const checkStat = (label, total, attr, rank, sels) => {
    const expect = m[attr] + prof(rank);
    if (sels.some((x) => modsFor(x).length) || s.armor?.item?.a?.resilient) return; // modified by a feat/feature/item; formula checked elsewhere
    if (total !== expect) bad(`${label} ${total}, should be ${attr} ${m[attr]} + proficiency ${prof(rank)} = ${expect}`);
  };
  checkStat("Perception", s.perception.total, "wis", s.ranks.perception || 0, ["perception"]);
  for (const [sv, at] of Object.entries(SAVE_ATTR)) checkStat(`${sv} save`, s.saves[sv].total, at, s.ranks[`save:${sv}`] || 0, [sv, "saves"]);

  /* class DC ------------------------------------------------------ */
  if (s.classDC.total !== 10 + m[b.keyAttr] + 3) bad(`class DC ${s.classDC.total}, should be 10 + ${m[b.keyAttr]} + 3`);

  /* armor class, speed and equipment ------------------------------ */
  const gear = (b.gear || []).map((g) => ({ ...g, item: D.item[g.id] }));
  let spent = 0, bulkTenths = 0;
  for (const g of gear) {
    if (!g.item) { bad(`unknown item ${g.id}`); continue; }
    const it = g.item, qty = g.qty || 1;
    if (it.level > 1) bad(`${it.name} is level ${it.level}`);
    if (g.potency || g.striking || g.resilient || g.runes || it.w?.potency || it.w?.striking || it.a?.potency || it.a?.resilient) bad(`${it.name} has runes at 1st level`);
    if (strictRarity && !common(it)) bad(`${it.name} is ${it.rarity}`);
    if (!(qty >= 1) || qty !== Math.floor(qty)) bad(`${it.name} quantity ${qty}`);
    const lots = it.type === "ammo" ? Math.ceil(qty / 10) : qty;
    spent += (it.price || 0) * lots;
    bulkTenths += Math.round((it.bulk || 0) * 10) * lots;
  }
  if (spent > BUDGET_CP) bad(`spent ${spent / 100} gp of 15 gp`);
  if (b.coins !== BUDGET_CP - spent) bad(`coins: left ${b.coins} cp, should be ${BUDGET_CP - spent} cp`);
  if (s.wealth.spent !== spent) bad(`sheet says ${s.wealth.spent} cp spent, items cost ${spent} cp`);
  if (Math.floor(bulkTenths / 10) > 10 + m.str) bad(`carrying ${bulkTenths / 10} Bulk, over the ${10 + m.str} limit`);
  if (!gear.length) bad("no equipment");

  const worn = gear.filter((g) => g.item && g.worn !== false);
  const armors = worn.filter((g) => g.item.type === "armor");
  if (armors.length > 1) bad(`wearing ${armors.length} suits of armor`);
  const armor = armors[0]?.item;
  const acat = armor ? armor.a.cat : "unarmored";
  const arank = s.ranks[`defense:${acat}`] || 0;
  if (armor && !arank) bad(`wears ${armor.name} (${acat}) without training`);
  const dexCap = armor && armor.a.dex != null ? armor.a.dex : 99;
  const acExpect = 10 + Math.min(m.dex, dexCap) + prof(arank) + (armor ? armor.a.ac : 0);
  if (!modsFor("ac").length && s.ac.total !== acExpect) bad(`AC ${s.ac.total}, should be ${acExpect}`);
  const meetsStr = !armor || m.str >= (armor.a.str || 0);
  const speedPen = armor ? Math.min(0, (armor.a.speed || 0) + (meetsStr && armor.a.speed ? 5 : 0)) : 0;
  if (!modsFor("speed").length && s.speed.total !== Math.max(5, anc.speed + speedPen)) bad(`Speed ${s.speed.total}, should be ${anc.speed + speedPen}`);
  const shields = worn.filter((g) => g.item.type === "shield");
  if (shields.length > 1) bad(`carrying ${shields.length} shields`);

  /* skills -------------------------------------------------------- */
  const checkPen = armor && !meetsStr ? armor.a.check || 0 : 0;
  for (const [k, at] of Object.entries(D.skills)) {
    const sk = s.skills[k], r = s.ranks[`skill:${k}`] || 0;
    if (modsFor(k).length) continue;
    const expect = m[at] + prof(r) + ((at === "str" || at === "dex") ? checkPen : 0);
    if (sk.total !== expect) bad(`${k} ${sk.total}, should be ${expect}`);
  }
  // Every source of training counts: when two sources train the same skill, the
  // rules give a free skill instead. So the number of distinct trained skills
  // equals (grants) + (class additional skills) + Int.
  const trained = Object.entries(s.ranks).filter(([k, r]) => k.startsWith("skill:") && r >= 1).map(([k]) => k.slice(6));
  for (const k of ref.skills[0]) if (!trained.includes(k)) bad(`${cls.name} is always trained in ${k}`);
  for (const k of bg.skills) if (!trained.includes(k)) bad(`${bg.name} trains ${k}`);
  if (cls.skills.lore && !trained.some((k) => k.toLowerCase() === `lore:${cls.skills.lore}`.toLowerCase())) bad(`${cls.name} trains ${cls.skills.lore}`);
  for (const l of bg.lore) if (!trained.some((k) => k.startsWith("lore:"))) bad(`${bg.name} trains ${l}`);
  {
    // the player's own picks: each must count, and none may repeat training from elsewhere
    const picks = b.skills.picks || [];
    if (new Set(picks).size !== picks.length) bad(`skill picks repeat a skill: ${picks}`);
    for (const k of picks) if (!trained.includes(k)) bad(`skill pick ${k} isn't trained on the sheet`);
    const elsewhere = new Map();
    const note = (k, why) => { if (k && !elsewhere.has(k)) elsewhere.set(k, why); };
    for (const k of ref.skills[0]) note(k, cls.name);
    for (const k of bg.skills) note(k, bg.name);
    if (cls.subclasses.some((x) => x.deity) && deity && deity.skill.length === 1) note(deity.skill[0], deity.name);
    for (const x of s.sources) for (const e of x.fx) {
      if (e.t !== "rank" || e.value !== 1 || e.pred) continue;
      let k = null;
      if (e.stat === "@choice") { const v = (b.choices[x.key] || {})[e.choice]; if (typeof v === "string" && v.startsWith("skill:")) k = v.slice(6); }
      else if (e.stat.startsWith("skill:")) k = e.choice || e.stat === "skill:@" ? (b.choices[x.key] || {})[e.choice] : e.stat.slice(6);
      if (typeof k === "string" && D.skills[k.replace(/^skill:/, "")]) note(k.replace(/^skill:/, ""), x.name);
    }
    for (const k of picks) if (elsewhere.has(k)) bad(`wasted skill pick: ${k} is already trained by ${elsewhere.get(k)}`);
  }
  {
    // Every grant of training, with who granted it. Overlaps follow the rules as written:
    //  - training from the class (class, subclass, class feature, deity skill) that you already have
    //    becomes a skill of your choice (Player Core, class skills);
    //  - a feat or heritage gives a replacement only if its own text says so
    //    ("...you become trained in a skill of your choice"); otherwise the overlap is simply lost.
    const events = []; // {k, by: "class" | "background" | "clause" | "plain"}
    const loreK = (name) => `lore:${String(name).replace(/\s+lore$/i, "")} Lore`.toLowerCase();
    for (const k of ref.skills[0]) events.push({ k, by: "class" });
    if (cls.skills.lore) events.push({ k: loreK(cls.skills.lore), by: "class" });
    for (const k of bg.skills) events.push({ k, by: "background" });
    for (const l of bg.lore) events.push({ k: loreK(l), by: "background" });
    if (cls.subclasses.some((x) => x.deity) && deity && deity.skill.length) {
      const ds = deity.skill.length > 1 ? (b.choices.deity || {}).skill || deity.skill[0] : deity.skill[0];
      events.push({ k: ds, by: "class" });
    }
    let exact = true;
    const rejected = [];
    // predicates we can decide here: "feature:x", {not: ...}, and lists of those
    const predOk = (p) => {
      if (typeof p === "string") { const mm = p.match(/^(?:feature|feat|heritage|ancestry|class):(.+)$/); if (!mm) throw 0; return srcIds.has(mm[1]); }
      if (Array.isArray(p)) return p.every(predOk);
      if (p && p.not) return !predOk(p.not);
      if (p && p.or) return p.or.some(predOk);
      throw 0;
    };
    const REPLACES = /skill of your choice|another skill|different skill|instead become trained/i;
    for (const x of s.sources) {
      const by = ["class", "subclass", "feature"].includes(x.kind) ? "class" : x.kind === "background" ? "background"
        : REPLACES.test(x.obj.desc || "") ? "clause" : "plain";
      const mine = new Set();
      const add = (k) => {
        if (typeof k !== "string" || !k) return;
        k = k.replace(/^skill:/, "").toLowerCase();
        if (mine.has(k)) bad(`duplicate choice: ${x.name} trains ${k} twice (two choices answered with the same skill)`);
        mine.add(k);
        events.push({ k, by });
      };
      for (const e of x.fx) {
        if (e.t === "rank" && e.stat === "@choice" && e.value === 1) {
          // a rank routed through a choice whose answer is a skill (mastermind's "skill:nature")
          const v = (b.choices[x.key] || {})[e.choice];
          if (typeof v === "string" && v.startsWith("skill:")) add(v);
          continue;
        }
        if (e.t === "choice" && e.options && e.options.some((o) => o.value && typeof o.value === "object" && o.value.skill)) {
          // an option that carries a skill (a summoner's eidolon tradition: "the skill associated with that tradition")
          const v = (b.choices[x.key] || {})[e.flag];
          if (v && v.skill) add(v.skill);
          continue;
        }
        if (e.t !== "rank" || !e.stat.startsWith("skill:")) continue;
        if (x.kind === "class" && ref.skills[0].includes(e.stat.slice(6))) continue; // already counted as a fixed class skill
        if (typeof e.value !== "number") { exact = false; continue; }
        if (e.value !== 1) continue;
        // a "choose a skill" with no ChoiceSet to answer is picked in play (e.g. Ageless Spirit's daily skill): not permanent training
        if (e.choice && !x.fx.some((c) => c.t === "choice" && c.flag === e.choice)) continue;
        if (e.pred) {
          let pass2;
          try { pass2 = predOk(e.pred); } catch { exact = false; continue; }
          if (!pass2) { rejected.push({ k: e.stat.slice(6), src: x.name, pred: e.pred }); continue; }
        }
        if (e.choice || e.stat === "skill:@") { const v = (b.choices[x.key] || {})[e.choice]; if (!v) { bad(`${x.name}: skill choice "${e.choice}" never made`); continue; } add(v); }
        else add(/lore$/i.test(e.stat) ? loreK(e.stat.slice(6).replace(/-/g, " ")) : e.stat.slice(6));
      }
    }
    // training whose condition fails must not appear unless something else grants it
    for (const r of rejected) if (trained.includes(r.k) && !events.some((ev) => ev.k === r.k) && !(b.skills.picks || []).includes(r.k))
      bad(`conditional training applied: ${r.k} from ${r.src} needs ${JSON.stringify(r.pred)}, which this character doesn't meet`);
    const groups = new Map();
    for (const ev of events) { if (!groups.has(ev.k)) groups.set(ev.k, []); groups.get(ev.k).push(ev); }
    // owed: replacements the rules clearly give. slack: overlaps no rule covers either way
    // (a heritage or feat without a replacement clause meeting a background), where we accept both readings.
    let owed = 0, slack = 0;
    for (const [, evs] of groups) {
      if (evs.length < 2) continue;
      if (evs.some((e) => e.by === "class" || e.by === "clause")) owed += evs.length - 1;
      else if (evs.some((e) => e.by === "background")) slack += evs.length - 1;
    }
    {
      const base = Math.max(0, cls.skills.additional + m.int);
      const n = (b.skills.picks || []).length;
      if (exact ? n > base + owed + slack : n > base + owed + slack + 2) bad(`too many skill picks: ${n}, the class allows ${cls.skills.additional} + Int ${m.int}${owed ? ` + ${owed} replacement` : ""}`);
    }
    if (exact) {
      const lores = (b.skills.lores || []).length;
      const expect = groups.size + owed + cls.skills.additional + m.int + lores;
      const dups = [...groups].filter(([, v]) => v.length > 1).map(([k, v]) => `${k}×${v.length}(${v.map((e) => e.by).join("/")})`);
      if (trained.length < expect || trained.length > expect + slack) bad(`skill count: ${trained.length} trained skills (${trained.join(", ")}), picks ${b.skills.picks}; expected ${groups.size} granted + ${owed} replacement${dups.length ? ` [${dups.join(", ")}]` : ""} + ${cls.name} ${cls.skills.additional} + Int ${m.int}${lores ? ` + ${lores} lore` : ""} = ${expect}`);
    }
  }

  /* strikes ------------------------------------------------------- */
  for (const g of worn.filter((x) => x.item.type === "weapon")) {
    const it = g.item, w = it.w;
    const st = s.strikes.find((x) => x.name === it.name);
    if (!st) { bad(`no Strike for ${it.name}`); continue; }
    const cat = it.traits.includes("unarmed") ? "unarmed" : w.cat;
    const catRank = s.ranks[`attack:${cat}`] || 0;
    if (st.rank < catRank) bad(`${it.name} uses rank ${st.rank}, below ${cat} weapons (${catRank})`);
    if (st.rank === 0) bad(`carries ${it.name} (${cat}) without training`);
    const thrown = it.traits.some((t) => t === "thrown" || t.startsWith("thrown-"));
    const ranged = !!w.range && !thrown;
    const atkAttr = ranged ? "dex" : it.traits.includes("finesse") ? (m.dex > m.str ? "dex" : "str") : "str";
    const atk = m[atkAttr] + prof(st.rank);
    if (st.attack !== atk) bad(`${it.name} attack ${st.attack}, should be ${atkAttr} ${m[atkAttr]} + ${prof(st.rank)} = ${atk}`);
    const step2 = it.traits.includes("agile") ? 4 : 5;
    if (JSON.stringify(st.map) !== JSON.stringify([atk, atk - step2, atk - 2 * step2])) bad(`${it.name} multiple attack penalty ${st.map}`);
    const dmod = !ranged ? m.str : it.traits.includes("propulsive") ? (m.str > 0 ? Math.floor(m.str / 2) : m.str) : 0;
    const dt = { slashing: "S", piercing: "P", bludgeoning: "B" }[w.dtype] || w.dtype;
    const dmg = `1${w.die}${dmod > 0 ? "+" + dmod : dmod < 0 ? dmod : ""} ${dt}`;
    if (st.damage.replace("−", "-") !== dmg) bad(`${it.name} damage ${st.damage}, should be ${dmg}`);
  }
  const fist = s.strikes.find((x) => x.name === "Fist");
  if (fist) {
    const fa = Math.max(m.str, m.dex) + prof(s.ranks["attack:unarmed"] || 0);
    if (fist.attack !== fa) bad(`Fist attack ${fist.attack}, should be ${fa}`);
  }

  /* feats --------------------------------------------------------- */
  const slots = ["ancestry-1", ...(ref.feat1 ? ["class-1"] : []), ...(ref.skillFeat1 ? ["skill-1"] : [])];
  for (const k of Object.keys(b.feats || {})) if (!slots.includes(k)) bad(`feat slot ${k} doesn't exist at 1st level`);
  const ancTraits = new Set([anc.id, ...anc.traits, her.id, ...(her.traits || [])]);
  ancTraits.delete("humanoid");
  const counts = {};
  for (const slot of slots) {
    const f = D.feat[b.feats[slot]];
    if (!f) { bad(`${slot} feat is empty`); continue; }
    counts[f.id] = (counts[f.id] || 0) + 1;
    if (f.level > 1) bad(`${f.name} is a level-${f.level} feat in a 1st-level slot`);
    if (strictRarity && !common(f)) bad(`${f.name} is ${f.rarity}`);
    if (f.traits.includes("dedication")) bad(`${f.name} is a dedication at 1st level`);
    if (slot.startsWith("ancestry") && !(f.cat === "ancestry" && f.traits.some((t) => ancTraits.has(t)))) bad(`${f.name} isn't a ${anc.name}/${her.name} ancestry feat`);
    if (slot.startsWith("class") && !(f.cat === "class" && f.traits.includes(cls.id))) bad(`${f.name} isn't a ${cls.name} feat`);
    if (slot.startsWith("skill") && f.cat !== "skill") bad(`${f.name} isn't a skill feat`);
  }
  for (const [id, n] of Object.entries(counts)) if (n > (D.feat[id].max || 1)) bad(`${D.feat[id].name} taken ${n} times`);
  for (const r of bg.feats || []) { const x = PF.ref(r); if (x && counts[x.id]) bad(`${x.obj.name} is already granted by ${bg.name}`); }

  /* languages ----------------------------------------------------- */
  const langs = b.languages || [];
  const langSlots = (anc.addLangCount || 0) + Math.max(0, m.int);
  if (langs.length !== langSlots) bad(`${langs.length} extra languages, should be ${langSlots} (Int ${m.int})`);
  if (new Set(langs).size !== langs.length) bad("the same language twice");
  for (const l of langs) {
    if (anc.langs.includes(l)) bad(`${l} is already an ancestry language`);
    else if (strictRarity && !anc.addLangs.includes(l) && !COMMON_LANGS.includes(l) && !REGIONAL_LANGS.includes(l)) bad(`${l} needs GM access`);
  }
  for (const l of anc.langs) if (!s.languages.includes(l)) bad(`missing ancestry language ${l}`);

  /* spellcasting -------------------------------------------------- */
  const tbl = D.casting[cls.id];
  const sc = s.spellcasting;
  if (tbl) {
    if (!sc || !sc.slots) { bad("caster without spellcasting"); }
    else {
      const rc = REF_CASTING[cls.id];
      const nCantrips = rc ? rc.cantrips : tbl.cantrips[0];
      const nSlots = rc ? rc.slots : tbl.slots[0][0];
      if (sc.slots[0] !== nSlots || sc.slots.slice(1).some((n) => n)) bad(`slots ${sc.slots}, should be ${nSlots} 1st-rank`);
      if (sc.cantrips !== nCantrips) bad(`${sc.cantrips} cantrips, should be ${nCantrips}`);
      const attr = tbl.attr || b.keyAttr;
      if (sc.rank !== 1) bad(`spellcasting rank ${sc.rank}, should be trained`);
      if (sc.dc !== 10 + m[attr] + 3 || sc.attack !== m[attr] + 3) bad(`spell DC ${sc.dc} / attack ${sc.attack}, should be ${10 + m[attr] + 3} / ${m[attr] + 3}`);
      const trad = tbl.tradition || sc.tradition;
      if (!trad) bad("no spell tradition");
      if (tbl.tradition && sc.tradition !== tbl.tradition) bad(`tradition ${sc.tradition}, should be ${tbl.tradition}`);
      // a choice that sets the tradition (a dragon eidolon's) must agree with the spells
      for (const x of s.sources) for (const e of x.fx) {
        if (e.t !== "choice" || !e.options || !e.options.some((o) => o.value && typeof o.value === "object" && o.value.tradition)) continue;
        const v = (b.choices[x.key] || {})[e.flag];
        if (v && v.tradition && v.tradition !== sc.tradition) bad(`tradition mismatch: ${x.name} chose ${v.tradition}, but spells are ${sc.tradition}`);
      }
      const granted = new Set((sc.granted || []).map((x) => x.id));
      const book = ["wizard", "magus", "necromancer", "witch"].includes(cls.id);
      const cantrips = b.spells.cantrips || [];
      const wantCantrips = book ? Math.max(10, nCantrips) : nCantrips;
      if (cantrips.length !== wantCantrips) bad(`${cantrips.length} cantrips chosen, should be ${wantCantrips}`);
      const known = b.spells.known || {};
      for (const [rk, ids] of Object.entries(known)) if (+rk !== 1 && ids.length) bad(`spells recorded at rank ${rk}`);
      const first = known[1] || [];
      const wantFirst = book ? 5 : nSlots;
      if (first.length !== wantFirst) bad(`${first.length} 1st-rank spells, should be ${wantFirst}`);
      const all = [...cantrips, ...first];
      if (new Set(all).size !== all.length) bad("the same spell recorded twice");
      for (const id of all) {
        const sp = D.spell[id];
        if (!sp) { bad(`unknown spell ${id}`); continue; }
        const isC = cantrips.includes(id);
        if (isC !== !!sp.cantrip) bad(`${sp.name} is ${sp.cantrip ? "a cantrip" : "not a cantrip"}`);
        if (!isC && sp.rank !== 1) bad(`${sp.name} is rank ${sp.rank}`);
        if (sp.focus || sp.traits.includes("focus")) bad(`${sp.name} is a focus spell`);
        if (trad && !sp.trad.includes(trad) && !granted.has(id)) bad(`${sp.name} is not on the ${trad} list`);
        if (strictRarity && !common(sp) && !granted.has(id)) bad(`${sp.name} is ${sp.rarity}`);
      }
    }
  }
  return P;
}

/* ── 3. sweep ────────────────────────────────────────────────────── */
section(`generated level-1 characters ${quick ? "(quick)" : "(every class x every ancestry, plus random rolls)"}`);
{
  const specs = [];
  const ancestries = quick ? D.ancestries.filter((a) => a.rarity === "common") : D.ancestries;
  for (const c of D.classes) for (const a of ancestries) specs.push({ seed: `l1-${c.id}-${a.id}`, level: 1, class: c.id, ancestry: a.id });
  const nRandom = quick ? 100 : 600;
  for (let i = 0; i < nRandom; i++) specs.push({ seed: `l1-random-${i}`, level: 1, rarity: i % 4 === 3 ? "any" : "common" });
  for (const role of Object.keys(PF.ROLES)) for (let i = 0; i < (quick ? 2 : 8); i++) specs.push({ seed: `l1-role-${role}-${i}`, level: 1, role });

  const byProblem = new Map();
  let bad = 0;
  for (const spec of specs) {
    const out = PF.generate(spec);
    let probs;
    try { probs = audit(out, spec); } catch (e) { probs = [`audit crashed: ${e.stack}`]; }
    if (!out.validation?.legal) probs.push(`engine validator says illegal: ${(out.validation?.errors || []).map((e) => e.msg).join("; ") || out.failure?.message}`);
    if (out.validation?.todo?.length) probs.push(`open choices: ${out.validation.todo.map((e) => e.msg).join("; ")}`);
    if (probs.length) bad++;
    if (probs.length && process.argv.includes("dump")) console.log(`  ${spec.seed} ${out.build?.class}/${out.build?.ancestry}/${out.build?.background}: ${probs.join(" || ")}`);
    for (const p of probs) {
      // group by the problem's shape (numbers stripped; one group per "tag:" prefix) so one bug shows once
      const shape = /^[a-z ]+: /.test(p) ? p.split(":")[0] : p.replace(/-?\d+/g, "#");
      const g = byProblem.get(shape) || { n: 0, examples: [] };
      g.n++;
      if (g.examples.length < 3) g.examples.push(`${p}   [seed ${spec.seed}]`);
      byProblem.set(shape, g);
    }
  }
  eq(bad, 0, `${specs.length} level-1 characters match the starting rules`);
  console.log(`  ${specs.length} characters audited, ${bad} with problems`);
  for (const [, g] of [...byProblem].sort((x, y) => y[1].n - x[1].n)) failures.push(`  ×${g.n}  ${g.examples.join("\n          ")}`);
}

/* ── 4. the audit itself catches broken sheets ───────────────────── */
section("the audit catches deliberately broken characters");
{
  const clone = (x) => JSON.parse(JSON.stringify(x));
  // start from a generated character, break one thing, re-derive, expect the audit to object
  const base = (cls, seed = "mut") => PF.generate({ seed: `${seed}-${cls}`, level: 1, class: cls });
  const mutant = (cls, what, breakIt, { tamperSheet = false, seed } = {}) => {
    const out = base(cls, seed);
    const b = clone(out.build);
    let sheet;
    if (tamperSheet) { sheet = PF.derive(b); breakIt(b, sheet); }
    else { breakIt(b); sheet = PF.derive(b); }
    const probs = audit({ build: b, sheet }, { rarity: "common" });
    ok(probs.length > 0, `audit flags: ${what}`);
  };
  const otherAttr = (b, not) => ["str", "dex", "con", "int", "wis", "cha"].find((a) => !not.includes(a));
  mutant("fighter", "the same attribute twice in the free boosts", (b) => { b.boosts.free[1] = b.boosts.free[0]; });
  mutant("fighter", "a key attribute starting above +4", (b) => { b.boosts.ancestryMode = "free"; b.boosts.ancestry = [b.keyAttr, otherAttr(b, [b.keyAttr])]; b.boosts.background[1] = b.keyAttr; b.boosts.background[0] = otherAttr(b, [b.keyAttr]); b.boosts.free[0] = b.keyAttr; });
  mutant("wizard", "an attribute boost missing", (b) => { b.boosts.free.pop(); });
  mutant("rogue", "a key attribute the class doesn't allow", (b) => { b.keyAttr = "int"; });
  mutant("cleric", "a heritage from another ancestry", (b) => { b.heritage = b.ancestry === "elf" ? "rock-dwarf" : "cavern-elf"; });
  mutant("fighter", "a level-2 class feat at 1st level", (b) => { b.feats["class-1"] = D.feats.find((f) => f.cat === "class" && f.level === 2 && f.traits.includes("fighter")).id; });
  mutant("fighter", "another class's feat", (b) => { b.feats["class-1"] = D.feats.find((f) => f.cat === "class" && f.level === 1 && f.traits.includes("wizard") && !f.traits.includes("fighter")).id; });
  mutant("fighter", "another ancestry's feat", (b) => { b.feats["ancestry-1"] = D.feats.find((f) => f.cat === "ancestry" && f.level === 1 && f.traits.includes(b.ancestry === "elf" ? "dwarf" : "elf")).id; });
  mutant("fighter", "a general feat slot at 1st level", (b) => { b.feats["general-1"] = "toughness"; });
  mutant("fighter", "an empty ancestry feat slot", (b) => { delete b.feats["ancestry-1"]; });
  mutant("fighter", "spending over 15 gp", (b) => { b.gear.push({ id: "full-plate", qty: 1 }, { id: "full-plate", qty: 1 }); });
  mutant("fighter", "coins that don't add up", (b) => { b.coins += 100; });
  mutant("fighter", "a level-3 item", (b) => { const it = D.items.find((i) => i.level === 3 && i.price <= 0); b.gear.push({ id: (it || D.items.find((i) => i.level === 3)).id, qty: 1 }); });
  mutant("fighter", "a weapon with a potency rune", (b) => { const w = b.gear.find((g) => D.item[g.id].type === "weapon"); w.potency = 1; });
  mutant("wizard", "armor the class isn't trained in", (b) => { b.gear = b.gear.filter((g) => D.item[g.id].type !== "armor"); b.gear.push({ id: "leather-armor", qty: 1 }); b.coins -= D.item["leather-armor"].price; });
  mutant("wizard", "a weapon the class isn't trained in", (b) => { b.gear.push({ id: "longsword", qty: 1 }); b.coins -= D.item.longsword.price; });
  mutant("rogue", "a skill pick missing", (b) => { b.skills.picks.pop(); });
  mutant("rogue", "an extra skill pick", (b) => { b.skills.picks.push(Object.keys(D.skills).find((k) => !b.skills.picks.includes(k) && !["stealth"].includes(k))); });
  mutant("wizard", "a 1st-rank spell from another tradition", (b) => { b.spells.known[1][0] = D.spells.find((sp) => !sp.cantrip && sp.rank === 1 && sp.trad.includes("divine") && !sp.trad.includes("arcane") && sp.rarity === "common").id; });
  mutant("wizard", "a 2nd-rank spell at 1st level", (b) => { b.spells.known[2] = [D.spells.find((sp) => !sp.cantrip && sp.rank === 2 && sp.trad.includes("arcane")).id]; });
  mutant("bard", "a cantrip too many", (b) => { b.spells.cantrips.push(D.spells.find((sp) => sp.cantrip && sp.trad.includes("occult") && !b.spells.cantrips.includes(sp.id) && sp.rarity === "common").id); });
  mutant("wizard", "an extra language beyond Int", (b) => { b.languages.push(["draconic", "dwarven", "elven", "gnomish", "goblin"].find((l) => !b.languages.includes(l) && !D.anc[b.ancestry].langs.includes(l))); });
  mutant("cleric", "a divine font the deity doesn't grant", (b) => { b.sub.deity = "pharasma"; b.sub.divineFont = "harm"; });
  mutant("fighter", "a sheet whose HP is off by one", (b, sh) => { sh.hp.total += 1; }, { tamperSheet: true });
  mutant("fighter", "a sheet whose AC is off by one", (b, sh) => { sh.ac.total += 1; }, { tamperSheet: true });
  mutant("fighter", "a sheet whose Reflex is off by one", (b, sh) => { sh.saves.reflex.total -= 1; }, { tamperSheet: true });
  mutant("fighter", "a sheet whose class DC is off by one", (b, sh) => { sh.classDC.total += 1; }, { tamperSheet: true });
  mutant("wizard", "Perception raised to expert with nothing granting it", (b, sh) => { sh.ranks.perception = 2; sh.perception.total += 2; }, { tamperSheet: true });
  mutant("fighter", "a skill at expert at 1st level", (b, sh) => { const k = Object.keys(sh.ranks).find((x) => x.startsWith("skill:")); sh.ranks[k] = 2; }, { tamperSheet: true });
  mutant("fighter", "a Strike attack off by one", (b, sh) => { const st = sh.strikes.find((x) => x.name !== "Fist"); st.attack += 1; st.map = st.map.map((v) => v + 1); }, { tamperSheet: true });
  mutant("fighter", "a Strike with the wrong damage", (b, sh) => { const st = sh.strikes.find((x) => x.name !== "Fist"); st.damage = st.damage.replace(/d\d+/, "d12"); }, { tamperSheet: true });
  mutant("wizard", "a spell DC off by one", (b, sh) => { sh.spellcasting.dc += 1; }, { tamperSheet: true });
  mutant("sorcerer", "the wrong number of spell slots", (b, sh) => { sh.spellcasting.slots[0] = 2; }, { tamperSheet: true });
}

console.log(`\n${pass} passed, ${fail} failed`);
const show = process.argv.includes("verbose") ? failures.length : 60;
if (fail) { for (const f of failures.slice(0, show)) console.log("  ✗ " + f); if (failures.length > show) console.log(`  … ${failures.length - show} more (add "verbose" to see all)`); process.exit(1); }
