// Headless tests for the rules engine, validator and generator.
//   node tools/test.mjs            everything
//   node tools/test.mjs quick      skip the big generation sweep
import { loadEngine } from "./load.mjs";

const PF = loadEngine();
const quick = process.argv.includes("quick");
let pass = 0, fail = 0;
const failures = [];
function eq(actual, expected, what) {
  if (JSON.stringify(actual) === JSON.stringify(expected)) pass++;
  else { fail++; failures.push(`${what}: expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`); }
}
function ok(cond, what) { if (cond) pass++; else { fail++; failures.push(what); } }
const section = (t) => console.log(`\n${t}`);

/* ── a hand-built fighter, every number computed by hand ─────── */
section("rules: hand-computed level-1 fighter");
function fighter(level = 1) {
  const b = PF.newBuild();
  Object.assign(b, { level, ancestry: "human", heritage: "versatile-human", background: "farmhand", class: "fighter", keyAttr: "str" });
  b.boosts.ancestry = ["str", "con"]; b.boosts.background = ["con", "str"]; b.boosts.free = ["str", "dex", "con", "wis"];
  b.choices.class = { fighterSkill: "athletics" };
  b.skills.picks = ["intimidation", "acrobatics", "survival"];
  b.gear = [{ id: "longsword", qty: 1 }, { id: "chain-mail", qty: 1 }, { id: "steel-shield", qty: 1 }];
  return b;
}
{
  const s = PF.derive(fighter());
  eq(s.attrs, { str: 4, dex: 1, con: 3, int: 0, wis: 1, cha: 0 }, "attributes");
  eq(s.hp.total, 8 + (10 + 3), "HP = human 8 + (fighter 10 + Con 3) x 1");
  eq(s.ac.total, 10 + 1 + 3 + 4, "AC = 10 + Dex 1 (cap 1) + trained 3 + chain mail 4");
  eq(s.saves.fortitude.total, 3 + 5, "Fort = Con 3 + expert 5");
  eq(s.saves.reflex.total, 1 + 5, "Ref = Dex 1 + expert 5");
  eq(s.saves.will.total, 1 + 3, "Will = Wis 1 + trained 3");
  eq(s.perception.total, 1 + 5, "Perception = Wis 1 + expert 5");
  eq(s.classDC.total, 10 + 4 + 3, "class DC = 10 + Str 4 + trained 3");
  eq(s.speed.total, 25, "chain mail Speed penalty waived (Str 4 >= 3)");
  eq(s.skills.athletics.total, 4 + 3, "Athletics (fighter choice) trained");
  eq(s.skills.acrobatics.total, 1 + 3, "no armor check penalty when Str requirement met");
  const ls = s.strikes.find((x) => x.name === "Longsword");
  eq(ls.attack, 4 + 5, "Longsword +9 (Str 4 + expert 5)");
  eq(ls.damage, "1d8+4 S", "Longsword damage");
  eq(ls.map, [9, 4, -1], "multiple attack penalty");
  eq(s.ac.shield, 2, "steel shield +2 when raised");
  ok(PF.validate(fighter(), s).complete === false, "fighter without feats is not complete");
}
section("rules: fighter advancement");
{
  const b = fighter(5); b.choices["cf:fighter-weapon-mastery"] = { fighterWeaponMastery: "sword" };
  const s5 = PF.derive(b);
  eq(s5.strikes.find((x) => x.name === "Longsword").attack, 4 + 5 + 6, "L5 weapon mastery: sword group master");
  eq(s5.strikes.find((x) => x.name === "Fist").attack, 4 + 5 + 4, "L5 fist stays expert");
  b.level = 7;
  const s7 = PF.derive(b);
  eq(s7.ranks.perception, 3, "L7 Battlefield Surveyor: master Perception");
  eq(s7.strikes.find((x) => x.name === "Longsword").damage, "1d8+7 S", "L7 weapon specialization +3 at master");
  b.level = 9; eq(PF.derive(b).ranks["save:fortitude"], 3, "L9 Battle Hardened");
  b.level = 15; eq(PF.derive(b).ranks["save:reflex"], 3, "L15 Tempered Reflexes");
  b.level = 19; eq(PF.derive(b).ranks["attack:martial"], 4, "L19 Versatile Legend");
}
section("rules: partial boosts above +4");
{
  const b = fighter(10);
  b.boosts[5] = ["str", "dex", "con", "wis"]; b.boosts[10] = ["str", "dex", "con", "wis"];
  const s = PF.derive(b);
  eq(s.attrs.str, 5, "Str +4 -> +5 after two partial boosts (L5 + L10)");
  eq(s.attrs.dex, 3, "Dex +1 -> +3");
  b.level = 5;
  const s5 = PF.derive(b);
  eq([s5.attrs.str, s5.partial.str], [4, true], "Str at L5 is +4 with a banked partial boost");
}
section("rules: ancestry flaws, free boosts, wizard spellcasting");
{
  const b = PF.newBuild();
  Object.assign(b, { level: 1, ancestry: "elf", heritage: "cavern-elf", background: "scholar", class: "wizard", keyAttr: "int" });
  b.boosts.ancestry = ["wis"]; b.boosts.background = ["int", "dex"]; b.boosts.free = ["int", "dex", "con", "wis"];
  b.sub.arcaneSchool = "school-of-battle-magic"; b.sub.arcaneThesis = "spell-blending";
  const s = PF.derive(b);
  eq(s.attrs.con, 0, "elf Con flaw -1 offset by free boost");
  eq(s.attrs.int, 4, "Int +4");
  eq(s.hp.total, 6 + 6 + 0, "elf 6 + wizard 6 + Con 0");
  eq(s.speed.total, 30, "elf Speed 30");
  ok(s.senses.some((x) => x.name === "darkvision") && !s.senses.some((x) => x.name === "low-light-vision"), "cavern elf darkvision replaces low-light vision");
  eq(s.spellcasting.dc, 10 + 4 + 3, "spell DC 17");
  eq(s.spellcasting.tradition, "arcane", "wizard tradition");
  eq(s.spellcasting.slots.slice(0, 2), [2, 0], "level-1 wizard: two 1st-rank slots (AoN table)");
  b.boosts.ancestryMode = "free"; b.boosts.ancestry = ["int", "dex"];
  eq(PF.derive(b).attrs.con, 1, "free-boost option drops the elf flaw");
}
section("rules: toughness and canny acumen rule elements");
{
  const b = fighter(3); b.feats["general-3"] = "toughness";
  eq(PF.derive(b).hp.total, 8 + 3 * 13 + 3, "Toughness adds level to HP");
  b.feats["general-3"] = "canny-acumen"; b.choices["feat:general-3"] = { cannyAcumen: "save:will" };
  eq(PF.derive(b).ranks["save:will"], 2, "Canny Acumen: Will to expert");
  b.level = 17; eq(PF.derive(b).ranks["save:will"], 3, "Canny Acumen: master at 17");
}

/* ── validator: illegal builds are caught ──────────────────────── */
section("validator: catches illegal builds");
{
  const errs = (b) => PF.validate(b).errors.map((e) => e.msg).join(" | ");
  let b = fighter(); b.boosts.free = ["str", "str", "dex", "con"];
  ok(/different attribute/.test(errs(b)), "duplicate boost in one step");
  b = fighter(); b.boosts.ancestryMode = "free"; b.boosts.ancestry = ["str", "dex"]; b.boosts.background = ["str", "con"]; b.boosts.free = ["str", "dex", "con", "wis"];
  b.feats = {}; ok(/maximum is \+4/.test(errs(b)) || PF.attributes(b, 1).mods.str <= 4, "level-1 cap at +4");
  b = fighter(); b.heritage = "cavern-elf"; ok(/not Human/.test(errs(b)), "heritage from another ancestry");
  b = fighter(); b.keyAttr = "int"; ok(/key attribute/.test(errs(b)), "wrong key attribute");
  b = fighter(); b.skills.picks = ["athletics", "acrobatics", "survival"]; ok(/already trained/.test(errs(b)), "skill pick duplicating automatic training");
  b = fighter(3); b.skills.increases = { 3: "athletics" }; ok(!/can't become/.test(errs(b)), "athletics to expert at 3 is legal");
  b = fighter(5); b.skills.increases = { 3: "athletics", 5: "athletics" }; ok(/can't become Master/.test(errs(b)), "master before 7 is illegal");
  b = fighter(); b.feats["class-1"] = "reactive-shield"; b.feats["ancestry-1"] = "elven-lore"; ok(/can't fill/.test(errs(b)), "elf feat in a human's ancestry slot");
  b = fighter(); b.gear.push({ id: "full-plate", qty: 1 }); b.gear.push({ id: "full-plate", qty: 1 }); ok(/budget/.test(errs(b)), "over the 15 gp budget");
  b = fighter(1); b.gear[0].potency = 1; ok(/runes are level/.test(errs(b)), "potency rune above level");
  b = PF.newBuild(); Object.assign(b, { level: 1, ancestry: "human", heritage: "versatile-human", background: "farmhand", class: "champion", keyAttr: "str" });
  b.sub.deity = "pharasma";
  const sc = PF.D.cls.champion.subclasses.find((s) => /cause/i.test(s.label)); b.sub[sc.key] = "redemption";
  ok(/holy cause/.test(errs(b)), "holy cause needs a deity that allows holy sanctification");
}
section("prerequisites");
{
  const s = PF.derive(fighter(3));
  const ctx = PF.prereqContext(s);
  eq(PF.checkPrereq("trained in Athletics", ctx), "ok", "trained in Athletics");
  eq(PF.checkPrereq("expert in Athletics", ctx), "fail", "expert in Athletics");
  eq(PF.checkPrereq("Strength +2", ctx), "ok", "Strength +2");
  eq(PF.checkPrereq("Intelligence +1", ctx), "fail", "Intelligence +1");
  eq(PF.checkPrereq("trained in Arcana, Nature, or Athletics", ctx), "ok", "or-list of skills");
  eq(PF.checkPrereq("Shield Block", ctx), "ok", "has Shield Block");
  eq(PF.checkPrereq("member of the Grey Gardeners", ctx), "unknown", "unverifiable prerequisite is unknown, not ok");
}

/* ── generator: legality, determinism, stream isolation ───────── */
section("generator: determinism and stream isolation");
{
  const a = PF.generate({ seed: "det-1", level: 7, class: "bard" });
  const b = PF.generate({ seed: "det-1", level: 7, class: "bard" });
  eq(JSON.stringify(a.build), JSON.stringify(b.build), "same seed -> identical build");
  const c = PF.generate({ seed: "det-1", level: 7, class: "bard", rerolls: { identity: 1 } });
  ok(c.build.name !== a.build.name || c.build.details.appearance !== a.build.details.appearance, "identity reroll changes identity");
  eq([c.sheet.hp.total, c.sheet.ac.total, c.build.feats, c.build.gear], [a.sheet.hp.total, a.sheet.ac.total, a.build.feats, a.build.gear], "identity reroll leaves mechanics untouched");
  const d = PF.generate({ seed: "det-1", level: 7, class: "bard", rerolls: { feats: 1 } });
  eq([d.build.ancestry, d.build.background, d.build.boosts, d.build.name], [a.build.ancestry, a.build.background, a.build.boosts, a.build.name], "feat reroll leaves ancestry, boosts and name");
}
section(`generator: sweep ${quick ? "(quick)" : "(all classes x levels 1-20)"}`);
{
  const levels = quick ? [1, 5, 12] : Array.from({ length: 20 }, (_, i) => i + 1);
  let n = 0, illegal = 0, incomplete = 0, retries = 0;
  const seen = { class: new Set(), ancestry: new Set() };
  for (const c of PF.D.classes) for (const L of levels) {
    const out = PF.generate({ seed: `sweep-${c.id}-${L}`, level: L, class: c.id });
    n++;
    if (!out.build || !out.validation.legal) { illegal++; failures.push(`illegal ${c.id} L${L}: ${out.validation ? out.validation.errors.map((e) => e.msg).join("; ") : out.failure?.message}`); continue; }
    if (out.validation.todo.length) { incomplete++; failures.push(`incomplete ${c.id} L${L}: ${out.validation.todo.map((e) => e.msg).join("; ")}`); }
    retries += out.attempt || 0;
    seen.class.add(out.build.class); seen.ancestry.add(out.build.ancestry);
  }
  for (const role of Object.keys(PF.ROLES)) for (let i = 0; i < (quick ? 3 : 10); i++) {
    const out = PF.generate({ seed: `role-${role}-${i}`, level: 1 + (i * 3) % 20, role });
    n++;
    if (!out.build || !out.validation.legal) { illegal++; failures.push(`illegal role ${role} #${i}`); }
    else seen.ancestry.add(out.build.ancestry);
  }
  eq(illegal, 0, `${n} generated characters are all legal`);
  eq(incomplete, 0, "and complete (no open choices)");
  eq(seen.class.size, PF.D.classes.length, "every class reachable");
  ok(seen.ancestry.size >= 8, `ancestry variety (${seen.ancestry.size} seen)`);
  console.log(`  ${n} characters, retries ${retries}`);
}
section("NPC Core: elite / weak adjustment");
{
  const n = PF.D.npc["gravedigger"];
  const e = PF.adjustNpc(n, "elite"), w = PF.adjustNpc(n, "weak");
  eq([e.level, e.ac, e.hp, e.perception], [n.level + 1, n.ac + 2, n.hp + 10, n.perception + 2], "elite level 1: +1 level, +2 AC/Perception, +10 HP");
  eq([w.level, w.ac, w.hp], [n.level - 2, n.ac - 2, n.hp - 10], "weak level 1: level -2, AC -2, HP -10");
  eq(e.strikes[0].dmg, n.strikes[0].dmg.replace("+4", "+6"), "elite Strike damage +2");
}
section("markdown export");
{
  const g = PF.generate({ seed: "md", level: 4, class: "cleric" });
  const md = PF.sheetMarkdown(g.sheet, g.validation);
  ok(md.startsWith(`# ${g.build.name}`) && /\*\*HP\*\* \d+/.test(md) && /ORC/.test(md), "markdown has name, stats and attribution");
}

section("loot: rune rules, prices, tiers and curses");
{
  const all = ["mundane", "magic", "rare", "legendary"];
  const a = PF.rollHoard({ seed: "loot-det", level: 12, kind: "any", tiers: all, curse: "some", rarity: "any", count: 5 });
  const b = PF.rollHoard({ seed: "loot-det", level: 12, kind: "any", tiers: all, curse: "some", rarity: "any", count: 5 });
  eq(a.map((x) => [x.name, x.price, x.curse && x.curse.id]), b.map((x) => [x.name, x.price, x.curse && x.curse.id]), "same seed, same hoard");
  const base = PF.rollLoot({ seed: "iso", level: 15, kind: "weapon", tiers: ["rare"], curse: "always", rarity: "common" });
  const rn = PF.rollLoot({ seed: "iso", level: 15, kind: "weapon", tiers: ["rare"], curse: "always", rarity: "common", rerolls: { name: 1 } });
  eq([rn.formal, rn.price, rn.curse.id], [base.formal, base.price, base.curse.id], "rerolling the name leaves runes, price and curse alone");

  const RANK = PF.RARITY_RANK;
  let n = 0, bad = [];
  const seen = { tier: new Set(), curse: new Set(), published: 0 };
  for (let level = 0; level <= 20; level++) for (const kind of ["weapon", "armor"]) for (const rarity of ["common", "uncommon", "any"]) for (let s = 0; s < 12; s++) {
    const it = PF.rollLoot({ seed: `sweep-${s}`, level, kind, tiers: all, curse: s % 2 ? "always" : "off", rarity });
    n++;
    const fail = (m) => bad.push(`${it.seed} L${level} ${kind} ${it.name}: ${m}`);
    if (it.failure) { fail(it.failure); continue; }
    seen.tier.add(it.tier);
    if (it.kind !== kind) fail("wrong kind");
    if (it.level > level) fail(`item level ${it.level} above ${level}`);
    if (RANK[it.rarity] > PF.LOOT_RARITY_MAX[rarity]) fail(`rarity ${it.rarity} not allowed`);
    if (s % 2 ? !it.curse : it.curse) fail("curse setting not respected");
    if (it.curse) { seen.curse.add(it.curse.id || "published"); if (it.curse.published) seen.published++; if (!it.traits.includes("cursed")) fail("cursed item lacks the cursed trait"); }
    if (it.tier === "legendary") { if (it.price !== it.item.price) fail("specific item price changed"); continue; }
    const props = it.runes.filter((r) => !r.fundamental);
    if (props.length > (it.fundamentals.potency || 0)) fail(`${props.length} property runes on +${it.fundamentals.potency}`);
    if (it.tier === "magic" && (props.length || !it.runes.length)) fail("magic tier must have fundamental runes only");
    if (it.tier === "rare" && !props.length) fail("rare tier without a property rune");
    if (it.tier === "mundane" && it.runes.length) fail("mundane item with runes");
    const fam = props.map((r) => PF.runeFamily(PF.D.item[r.id]));
    if (new Set(fam).size !== fam.length) fail("two runes of one family");
    if (fam.includes("Holy") && fam.includes("Unholy")) fail("holy and unholy together");
    for (const r of props) if (!PF.runeFits(PF.D.item[r.id], it.baseItem)) fail(`${r.name} can't go on ${it.baseItem.name}`);
    eq(it.price, it.baseItem.price + it.runes.reduce((t, r) => t + PF.D.item[r.id].price, 0), `${it.name}: price is base + runes`);
    eq(it.level, Math.max(it.baseItem.level, ...it.runes.map((r) => PF.D.item[r.id].level)), `${it.name}: level is the highest component`);
  }
  eq(bad.slice(0, 5), [], `${n} loot rolls follow the rune rules`);
  eq([...seen.tier].sort(), all.slice().sort(), "every quality tier reachable");
  ok(seen.curse.size >= 12 && seen.published > 0, `curse variety (${seen.curse.size} kinds, ${seen.published} published cursed items)`);

  // spot checks of rune usage restrictions
  const I = PF.D.item;
  ok(!PF.runeFits(I["vorpal"], I["warhammer"]) && PF.runeFits(I["vorpal"], I["longsword"]), "vorpal needs a slashing melee weapon");
  ok(!PF.runeFits(I["shifting"], I["longbow"]) && PF.runeFits(I["flaming"], I["longbow"]), "melee-only runes stay off bows");
  ok(PF.runeFits(I["returning"], I["dagger"]) && !PF.runeFits(I["returning"], I["longsword"]), "returning needs the thrown trait");
  ok(PF.runeFits(I["fortification"], I["full-plate"]) && !PF.runeFits(I["fortification"], I["leather-armor"]), "fortification needs medium or heavy armor");
  eq(PF.rollLoot({ seed: "x", level: 1, kind: "weapon", tiers: ["rare"], curse: "off", rarity: "common" }).failure !== undefined, true, "no rare weapon below level 3: reported, not faked");
  const md = PF.lootMarkdown([base]);
  ok(md.startsWith(`## ${base.name}`) && /Curse \(GM only\)/.test(md) && /counteracting a \d+(st|nd|rd|th)-rank curse/.test(md), "loot markdown has name and curse");
}

console.log(`\n${pass} passed, ${fail} failed`);
if (fail) { for (const f of failures.slice(0, 40)) console.log("  ✗ " + f); process.exit(1); }
