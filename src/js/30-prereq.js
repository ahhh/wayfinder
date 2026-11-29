/* ═══════════════════════════════════════════════════════════════
   prereq — check a feat's prerequisites against a derived sheet.

   Each prerequisite string resolves to "ok", "fail" or "unknown".
   "unknown" is honest: the text describes something this tool cannot
   verify mechanically (membership in an organisation, a deity, an age).
   The creator shows it as "check with your GM"; the random generator
   never picks a feat with an unknown prerequisite.
   ═══════════════════════════════════════════════════════════════ */
"use strict";

PF.prereqContext = function (sh) {
  const D = PF.D;
  const names = new Set();
  const subNames = new Set();
  for (const s of sh.sources) {
    names.add(s.obj.name.toLowerCase());
    if (s.kind === "subclass") {
      subNames.add(s.obj.name.toLowerCase());
      // "Bloodline: Draconic" -> "draconic bloodline"
      const m = s.obj.name.match(/^(.+?):\s*(.+)$/);
      if (m) subNames.add(`${m[2]} ${m[1]}`.toLowerCase());
    }
  }
  if (sh.her) names.add(sh.her.name.toLowerCase());
  const b = sh.build;
  if (b.sub && b.sub.deity && D.deity[b.sub.deity]) names.add(`worshipper of ${D.deity[b.sub.deity].name}`.toLowerCase());
  return {
    sh, level: sh.level, names, subNames,
    ancestry: sh.anc ? sh.anc.name.toLowerCase() : "",
    heritage: sh.her ? sh.her.name.toLowerCase() : "",
    className: sh.cls ? sh.cls.name.toLowerCase() : "",
    senses: new Set(sh.senses.map((s) => s.name)),
    focus: sh.spellcasting && sh.spellcasting.focusSpells && sh.spellcasting.focusSpells.length > 0,
    slots: !!(sh.spellcasting && sh.spellcasting.slots && sh.spellcasting.slots.some((x) => x > 0)),
    cantrips: !!(sh.spellcasting && (sh.spellcasting.cantrips || sh.spellcasting.innate?.some((x) => PF.D.spell[x.id]?.cantrip))),
  };
};

const RANKW = { trained: 1, expert: 2, master: 3, legendary: 4 };
const ATTRW = { strength: "str", dexterity: "dex", constitution: "con", intelligence: "int", wisdom: "wis", charisma: "cha" };

/** Check one prerequisite string. */
PF.checkPrereq = function (text, ctx) {
  const s = String(text).trim().toLowerCase().replace(/\s+/g, " ").replace(/[.;]$/, "");
  const sh = ctx.sh;
  let m;

  // alternatives: "A or B", "A, B, or C"
  if (/ or /.test(s) && !/^(trained|expert|master|legendary) in [a-z' ]+ or [a-z' ]+$/.test(s) || /, or /.test(s)) {
    const rk = s.match(/^(trained|expert|master|legendary) in (.+)$/);
    if (rk) {
      const parts = rk[2].split(/,\s*(?:or\s+)?|\s+or\s+/).map((x) => `${rk[1]} in ${x.trim()}`);
      return PF._any(parts, ctx);
    }
    const parts = s.split(/,\s*(?:or\s+)?|\s+or\s+/).map((x) => x.trim()).filter(Boolean);
    if (parts.length > 1) return PF._any(parts, ctx);
  }
  if ((m = s.match(/^(trained|expert|master|legendary) in (.+)$/))) {
    const need = RANKW[m[1]];
    const what = m[2].replace(/^the /, "");
    const have = PF._rankOf(what, sh);
    if (have === null) {
      if (/^(trained|expert|master|legendary) in (at least|a|an|one)/.test(s)) return PF._rankAny(what, need, sh);
      return "unknown";
    }
    return have >= need ? "ok" : "fail";
  }
  if ((m = s.match(/^(strength|dexterity|constitution|intelligence|wisdom|charisma) ([+-]\d)$/))) {
    return sh.attrs[ATTRW[m[1]]] >= parseInt(m[2], 10) ? "ok" : "fail";
  }
  if ((m = s.match(/^(?:at least )?(\d+)(?:st|nd|rd|th) level$/))) return ctx.level >= +m[1] ? "ok" : "fail";
  if (s === "ability to cast focus spells" || s === "focus pool") return ctx.focus ? "ok" : "fail";
  if (s === "ability to cast spells from spell slots" || s === "spellcasting class feature") return ctx.slots ? "ok" : "fail";
  if (s === "ability to cast spells") return ctx.slots || ctx.focus || ctx.cantrips ? "ok" : "fail";
  if (s === "low-light vision") return ctx.senses.has("low-light-vision") || ctx.senses.has("darkvision") ? "ok" : "fail";
  if (s === "darkvision") return ctx.senses.has("darkvision") ? "ok" : "fail";
  if (s === "an animal companion" || s === "a familiar") return ctx.names.has(s.replace(/^an? /, "")) ? "ok" : "unknown";

  // feats, class features, subclass names
  const bare = s.replace(/^the /, "");
  if (ctx.names.has(bare)) return "ok";
  if (ctx.subNames.has(bare)) return "ok";
  if ((m = bare.match(/^(.+) (muse|order|instinct|innovation|racket|mystery|patron|bloodline|doctrine|methodology|way|style|hybrid study|research field|implement|cause|conscious mind|subconscious mind|school|gate|edge|practice)$/))) {
    for (const n of ctx.subNames) if (n.includes(m[1])) return "ok";
    return ctx.sh.cls ? "fail" : "unknown";
  }
  if ((m = bare.match(/^(.+) heritage$/))) return ctx.heritage === m[1] || ctx.heritage.includes(m[1]) ? "ok" : "fail";
  if (/dedication$/.test(bare)) return ctx.names.has(bare) ? "ok" : "fail";
  if (PF.D.featByName[bare]) return "fail"; // a real feat the character does not have
  for (const f of Object.values(PF.D.features)) if (f.name.toLowerCase() === bare) return "fail";
  return "unknown";
};

PF._any = function (parts, ctx) {
  let unknown = false;
  for (const p of parts) {
    const r = PF.checkPrereq(p, ctx);
    if (r === "ok") return "ok";
    if (r === "unknown") unknown = true;
  }
  return unknown ? "unknown" : "fail";
};

PF._rankOf = function (what, sh) {
  const w = what.replace(/ (saves?|saving throws?)$/, "").replace(/ skill$/, "").trim();
  if (PF.D.skills[w]) return sh.ranks[`skill:${w}`] || 0;
  if (w === "perception") return sh.ranks.perception || 0;
  if (["fortitude", "reflex", "will"].includes(w)) return sh.ranks[`save:${w}`] || 0;
  if (/ lore$/.test(w)) {
    const k = PF.loreKey(PF.title(w));
    return sh.ranks[`skill:${k}`] || 0;
  }
  if (/^(simple|martial|advanced) weapons$/.test(w)) return sh.ranks[`attack:${w.split(" ")[0]}`] || 0;
  if (w === "unarmed attacks") return sh.ranks["attack:unarmed"] || 0;
  if (/^(light|medium|heavy) armor$/.test(w)) return sh.ranks[`defense:${w.split(" ")[0]}`] || 0;
  if (w === "unarmored defense") return sh.ranks["defense:unarmored"] || 0;
  if (w === "spell attack modifier" || w === "spell dcs" || w === "spell attack modifier and spell dc" || w === "spell dc") return sh.ranks.spell || 0;
  if (w === "class dc") return sh.ranks.classdc || 0;
  return null;
};

PF._rankAny = function (what, need, sh) {
  // "trained in at least one skill", "master in a Recall Knowledge skill"...
  if (/recall knowledge/.test(what)) {
    const rk = ["arcana", "crafting", "medicine", "nature", "occultism", "religion", "society"];
    return rk.some((k) => (sh.ranks[`skill:${k}`] || 0) >= need) || Object.keys(sh.lores).some((k) => (sh.ranks[`skill:${k}`] || 0) >= need) ? "ok" : "fail";
  }
  if (/skill/.test(what)) return Object.keys(sh.skills).some((k) => sh.skills[k].rank >= need) ? "ok" : "fail";
  if (/lore/.test(what)) return Object.values(sh.lores).some((l) => l.rank >= need) ? "ok" : "fail";
  return "unknown";
};

/** Evaluate a feat's prerequisites: {status: ok|fail|unknown, detail:[{text, status}]} */
PF.featPrereqs = function (feat, ctx) {
  const detail = (feat.pre || []).map((t) => ({ text: t, status: PF.checkPrereq(t, ctx) }));
  const status = detail.some((d) => d.status === "fail") ? "fail" : detail.some((d) => d.status === "unknown") ? "unknown" : "ok";
  return { status, detail };
};

/** Is this feat a legal candidate for the slot? (ignores prerequisites) */
PF.featFitsSlot = function (feat, slotKind, slotLevel, b) {
  const D = PF.D;
  if (feat.level > slotLevel) return false;
  const traits = feat.traits;
  if (slotKind === "class") {
    if (feat.cat === "class") return traits.includes(b.class);
    if (feat.cat === "archetype") return slotLevel >= 2;
    return false;
  }
  if (slotKind === "archetype") return feat.cat === "archetype";
  if (slotKind === "ancestry") {
    if (feat.cat !== "ancestry") return false;
    const anc = D.anc[b.ancestry], her = D.her[b.heritage];
    const ok = new Set();
    if (anc) for (const t of anc.traits) ok.add(t);
    if (anc) ok.add(anc.id);
    if (her) { for (const t of her.traits) ok.add(t); ok.add(her.id); }
    return traits.some((t) => ok.has(t) && t !== "humanoid");
  }
  if (slotKind === "skill") return feat.cat === "skill";
  if (slotKind === "general") return feat.cat === "general" || feat.cat === "skill";
  return false;
};
