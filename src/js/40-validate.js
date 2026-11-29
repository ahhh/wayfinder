/* ═══════════════════════════════════════════════════════════════
   validate — independent legality check of a build.

   Shares no code with the generator. It reads the recorded choices,
   re-derives what it needs, and reports:
     errors    the build breaks a rule (illegal, must be fixed)
     todo      a required choice is still empty
     warnings  legal but worth a look (uncommon access, unverifiable
               prerequisite, over budget, rule automation gaps)
   ═══════════════════════════════════════════════════════════════ */
"use strict";

PF.validate = function (b, sh) {
  const D = PF.D;
  sh = sh || PF.derive(b);
  const R = { errors: [], todo: [], warnings: [], ok: [] };
  const err = (area, msg) => R.errors.push({ area, msg });
  const todo = (area, msg) => R.todo.push({ area, msg });
  const warn = (area, msg) => R.warnings.push({ area, msg });
  const L = b.level;
  const cls = D.cls[b.class], anc = D.anc[b.ancestry], her = D.her[b.heritage], bg = D.bg[b.background];

  if (!(L >= 1 && L <= 20)) err("Level", "Level must be between 1 and 20.");

  /* core choices ----------------------------------------------- */
  if (!anc) todo("Ancestry", "Choose an ancestry.");
  if (!her) todo("Heritage", "Choose a heritage.");
  else if (her.ancestry && anc && her.ancestry !== anc.id) err("Heritage", `${her.name} is a ${PF.title(her.ancestry)} heritage, not ${anc.name}.`);
  if (!bg) todo("Background", "Choose a background.");
  if (!cls) todo("Class", "Choose a class.");
  for (const [what, x] of [["Ancestry", anc], ["Heritage", her], ["Background", bg], ["Class", cls]]) {
    if (x && x.rarity && x.rarity !== "common") warn(what, `${x.name} is ${x.rarity}: it needs GM access.`);
  }

  /* subclass & deity ------------------------------------------- */
  if (cls) {
    for (const sc of cls.subclasses) {
      if (sc.level > L) continue;
      const v = b.sub[sc.key];
      if (!v) { todo("Class", `Choose your ${sc.label.toLowerCase()}.`); continue; }
      if (sc.deity) { if (!D.deity[v]) err("Class", `Unknown deity “${v}”.`); }
      else if (sc.static) { if (!sc.static.some((o) => o.value === v)) err("Class", `“${v}” is not a ${sc.label} option.`); }
      else if (!sc.options.includes(v)) err("Class", `${D.features[v] ? D.features[v].name : v} is not a ${cls.name} ${sc.label.toLowerCase()}.`);
      else if (D.features[v].rarity && D.features[v].rarity !== "common") warn("Class", `${D.features[v].name} is ${D.features[v].rarity}.`);
    }
    const causeSc = cls.subclasses.find((s) => /cause/i.test(s.label));
    if (causeSc && b.sub[causeSc.key] && D.features[b.sub[causeSc.key]] && b.sub.deity) {
      const cz = D.features[b.sub[causeSc.key]], d = D.deity[b.sub.deity];
      for (const t of ["holy", "unholy"]) if (cz.tags.includes(t) && !(d && d.sanct && d.sanct.what.includes(t)))
        err("Class", `${cz.name} is a ${t} cause, but ${d ? d.name : "your deity"} doesn't allow ${t} sanctification.`);
    }
    if (D.casting[cls.id] && !D.casting[cls.id].tradition && sh.spellcasting && !sh.spellcasting.tradition) todo("Class", "Choose your spell tradition.");
  }

  /* attribute boosts ------------------------------------------- */
  if (cls) {
    if (!b.keyAttr) todo("Attributes", "Choose a key attribute.");
    else if (cls.keys.length && !cls.keys.includes(b.keyAttr)) err("Attributes", `${PF.ATTR_NAME[b.keyAttr]} is not a ${cls.name} key attribute.`);
    if (cls.id === "psychic" && b.keyAttr) {
      const sub = D.features[b.sub.subconsciousMind || b.sub[cls.subclasses.find((s) => /subconscious/i.test(s.label))?.key]];
      if (sub && sub.meta && sub.meta.key && sub.meta.key !== b.keyAttr) err("Attributes", `${sub.name} makes ${PF.ATTR_NAME[sub.meta.key]} your key attribute.`);
    }
  }
  for (const step of PF.boostSteps(b)) {
    if (step.key === "class") continue;
    const picks = (b.boosts[step.key] || []).filter(Boolean);
    if (picks.length < step.slots.length) todo("Attributes", `${step.label}: ${step.slots.length - picks.length} boost${step.slots.length - picks.length > 1 ? "s" : ""} left to assign.`);
    if (picks.length > step.slots.length) err("Attributes", `${step.label}: too many boosts.`);
    const all = step.fixed.concat(picks);
    if (new Set(all).size !== all.length) err("Attributes", `${step.label}: each boost in a step must go to a different attribute.`);
    // match picks to allowed slots (bipartite, tiny)
    if (picks.length && !PF._assignable(picks, step.slots)) err("Attributes", `${step.label}: ${picks.map((p) => PF.ATTR_NAME[p]).join(", ")} doesn't fit the allowed choices.`);
  }
  const l1 = PF.attributes(b, 1).mods;
  for (const a of PF.ATTRS) if (l1[a] > 4) err("Attributes", `${PF.ATTR_NAME[a]} would start at ${PF.sign(l1[a])}; the 1st-level maximum is +4.`);
  if ((b.boosts.flaws || []).length && b.boosts.ancestryMode === "free") warn("Attributes", "Voluntary flaws were recorded with the free-boost ancestry option.");

  /* skills ------------------------------------------------------ */
  if (cls) {
    const auto = sh.autoTrained;
    const need = PF.skillPickCount(b, { mods: sh.attrs }, auto);
    const picks = b.skills.picks || [];
    if (picks.length < need) todo("Skills", `Pick ${need - picks.length} more trained skill${need - picks.length > 1 ? "s" : ""}.`);
    if (picks.length > need) err("Skills", `Too many skill picks (${picks.length} of ${need}).`);
    for (const k of picks) {
      if (auto.trained.includes(k)) err("Skills", `${PF.skillName(k)} is already trained from another source; pick a different skill.`);
      if (!D.skills[k] && !PF.isLore(k)) err("Skills", `Unknown skill “${k}”.`);
    }
    if (new Set(picks).size !== picks.length) err("Skills", "The same skill was picked twice.");
    // class rule-element choices (fighter's Acrobatics/Athletics, etc.)
    for (const s of sh.sources) for (const e of s.fx) {
      if (e.t !== "choice" || !(e.options || e.config) || e.tags) continue;
      if (cls.subclasses.some((sc) => `cf:${sc.feature}` === s.key && sc.key === e.flag)) continue; // recorded as a subclass
      if (s.kind === "feat" || s.kind === "background" || s.kind === "class" || s.kind === "subclass" || s.kind === "feature" || s.kind === "heritage") {
        if (e.config && !["skills", "weaponGroups", "attributes", "languages"].includes(e.config)) continue;
        const v = (b.choices[s.key] || {})[e.flag];
        if (v === undefined || v === null || v === "") todo(s.kind === "feat" ? "Feats" : PF.cap(s.kind === "feature" ? "Class" : s.kind), `${s.name}: choose ${PF.choiceLabel(e).toLowerCase()}.`);
        else if (e.options && !e.options.some((o) => o.value === v)) err("Skills", `${s.name}: “${v}” is not an allowed choice.`);
      }
    }
    // skill increases
    for (const lv of cls.levels.skillIncrease) {
      if (lv > L) continue;
      const k = (b.skills.increases || {})[lv];
      if (!k) { todo("Skills", `Level ${lv} skill increase not assigned.`); continue; }
    }
    // re-derive skill ranks one level at a time to check caps
    const counts = {};
    for (const [lv, k] of Object.entries(b.skills.increases || {})) {
      if (+lv > L) continue;
      if (!cls.levels.skillIncrease.includes(+lv)) err("Skills", `${cls.name} has no skill increase at level ${lv}.`);
      counts[k] = (counts[k] || 0) + 1;
    }
    // rebuild the skill's rank at each increase's own level (features may raise skills too),
    // counting only the increases taken before it
    for (const [lvS, k] of Object.entries(b.skills.increases || {})) {
      const lv = +lvS;
      if (lv > L || !k) continue;
      const before = Object.fromEntries(Object.entries(b.skills.increases).filter(([x]) => +x < lv));
      const at = PF.derive({ ...b, level: lv, skills: { ...b.skills, increases: before } });
      const r = at.ranks[`skill:${k}`] || 0;
      const cap = PF.maxSkillRank(lv);
      if (r >= 4) err("Skills", `Level ${lv}: ${PF.skillName(k)} is already legendary.`);
      else if (r + 1 > cap) err("Skills", `Level ${lv}: ${PF.skillName(k)} can't become ${PF.RANKS[r + 1]} until level ${r + 1 >= 4 ? 15 : 7}.`);
    }
  }

  /* languages --------------------------------------------------- */
  const lang = b.languages || [];
  if (lang.length < sh.languageSlots) warn("Languages", `${sh.languageSlots - lang.length} additional language${sh.languageSlots - lang.length > 1 ? "s" : ""} not chosen.`);
  if (lang.length > sh.languageSlots) err("Languages", `Too many additional languages (${lang.length} of ${sh.languageSlots}).`);
  if (anc) for (const l of lang) {
    if (anc.langs.includes(l)) err("Languages", `${PF.cap(l)} is already granted by your ancestry.`);
    else if (!anc.addLangs.includes(l) && !PF.COMMON_LANGUAGES.includes(l) && !PF.REGIONAL_LANGUAGES.includes(l)) warn("Languages", `${PF.cap(l)} is not on your ancestry's list or a common language: it needs GM access.`);
  }

  /* feats ------------------------------------------------------- */
  const slots = PF.featSlots(b);
  const slotSet = new Set(slots.map((s) => s.slot));
  const taken = {};
  const ctx = PF.prereqContext(sh);
  for (const s of slots) {
    const fid = b.feats[s.slot];
    if (!fid) { todo("Feats", `${PF.slotLabel(s.slot)} is empty.`); continue; }
    const f = D.feat[fid];
    if (!f) { err("Feats", `Unknown feat “${fid}”.`); continue; }
    if (!PF.featFitsSlot(f, s.kind, s.level, b)) err("Feats", `${f.name} (level ${f.level} ${f.cat}) can't fill the ${PF.slotLabel(s.slot).toLowerCase()}.`);
    taken[fid] = (taken[fid] || 0) + 1;
    const pr = PF.featPrereqs(f, ctx);
    for (const d of pr.detail) {
      if (d.status === "fail") err("Feats", `${f.name}: prerequisite not met — ${d.text}.`);
      else if (d.status === "unknown") warn("Feats", `${f.name}: check “${d.text}” with your GM.`);
    }
    if (f.rarity !== "common") warn("Feats", `${f.name} is ${f.rarity}: it needs access.`);
    if (f.manual) warn("Feats", `${f.name} has effects this tool doesn't automate; apply them by hand.`);
  }
  for (const k of Object.keys(b.feats || {})) if (!slotSet.has(k) && PF.slotLevel(k) <= L) err("Feats", `${k} is not a feat slot this character has.`);
  for (const [fid, n] of Object.entries(taken)) {
    const f = D.feat[fid];
    // background-granted skill feat counts too
    const max = f && f.max ? f.max : 1;
    if (n > max) err("Feats", `${f ? f.name : fid} taken ${n} times; it can be taken ${max === 1 ? "once" : max + " times"}.`);
  }
  if (bg) for (const r of bg.feats || []) {
    const x = PF.ref(r);
    if (x && taken[x.id]) warn("Feats", `${x.obj.name} is already granted by your background; the slot is wasted.`);
  }

  /* spells ------------------------------------------------------ */
  const sc = sh.spellcasting;
  if (sc && sc.slots) {
    const tgt = PF.spellKnownTargets(sc, L);
    const cantrips = b.spells.cantrips || [];
    const trad = sc.tradition;
    const onList = (sp) => !trad || sp.trad.includes(trad) || (sc.granted || []).some((g) => g.id === sp.id);
    if (cantrips.length < tgt.cantrips) todo("Spells", `Choose ${tgt.cantrips - cantrips.length} more cantrip${tgt.cantrips - cantrips.length > 1 ? "s" : ""}.`);
    if (cantrips.length > tgt.cantrips) err("Spells", `Too many cantrips (${cantrips.length} of ${tgt.cantrips}).`);
    for (const id of cantrips) {
      const sp = D.spell[id];
      if (!sp) { err("Spells", `Unknown spell “${id}”.`); continue; }
      if (!sp.cantrip) err("Spells", `${sp.name} is not a cantrip.`);
      if (!onList(sp)) err("Spells", `${sp.name} is not on the ${trad} list.`);
      if (sp.rarity !== "common") warn("Spells", `${sp.name} is ${sp.rarity}.`);
    }
    const known = b.spells.known || {};
    let bookTotal = 0;
    for (let r = 1; r <= 10; r++) {
      const ids = known[r] || [];
      bookTotal += ids.length;
      const cap = tgt.ranks[r] || 0;
      if (!tgt.book) {
        if (ids.length < cap) todo("Spells", `Choose ${cap - ids.length} more ${PF.ord(r)}-rank spell${cap - ids.length > 1 ? "s" : ""}.`);
        if (ids.length > cap) err("Spells", `Too many ${PF.ord(r)}-rank spells (${ids.length} of ${cap}).`);
      } else if (ids.length && r > sc.maxRank) err("Spells", `You can't learn ${PF.ord(r)}-rank spells yet.`);
      for (const id of ids) {
        const sp = D.spell[id];
        if (!sp) { err("Spells", `Unknown spell “${id}”.`); continue; }
        if (sp.cantrip) err("Spells", `${sp.name} is a cantrip, not a ${PF.ord(r)}-rank spell.`);
        if (sp.rank > r) err("Spells", `${sp.name} is rank ${sp.rank}; it can't be recorded at rank ${r}.`);
        if (r > sc.maxRank) err("Spells", `You have no ${PF.ord(r)}-rank slots.`);
        if (!onList(sp)) err("Spells", `${sp.name} is not on the ${trad} list.`);
        if (sp.rarity !== "common") warn("Spells", `${sp.name} is ${sp.rarity}.`);
      }
    }
    if (tgt.book && bookTotal < tgt.total) todo("Spells", `${sc.familiar ? "Your familiar" : "Your spellbook"} should hold ${tgt.total} spells of 1st rank or higher (${bookTotal} recorded).`);
    if (tgt.book && bookTotal > tgt.total) warn("Spells", `${bookTotal} spells recorded; the class grants ${tgt.total} by level ${L} (extra spells must be learned or bought).`);
  }

  /* equipment --------------------------------------------------- */
  const w = sh.wealth;
  if (w.spent > w.budget) err("Equipment", `Spent ${PF.price(w.spent)} of a ${PF.price(w.budget)} budget.`);
  for (const g of b.gear || []) {
    const it = D.item[g.id];
    if (!it) { err("Equipment", `Unknown item “${g.id}”.`); continue; }
    if (it.level > L) err("Equipment", `${it.name} is level ${it.level}, above your level.`);
    const rl = PF.runeLevel({ ...g, item: it });
    if (rl > L) err("Equipment", `${it.name}'s runes are level ${rl}, above your level.`);
    if (it.rarity !== "common") warn("Equipment", `${it.name} is ${it.rarity}.`);
    if (it.type === "armor" && g.worn !== false) {
      const r = sh.ranks[`defense:${it.a.cat}`] || 0;
      if (!r) warn("Equipment", `You aren't trained in ${it.a.cat} armor: ${it.name} uses your untrained proficiency.`);
      if (it.a.str && sh.attrs.str < it.a.str) warn("Equipment", `${it.name} needs Strength ${PF.sign(it.a.str)} to avoid its check and Speed penalties.`);
    }
    if (it.type === "weapon" && g.worn !== false) {
      const cat = it.traits.includes("unarmed") ? "unarmed" : it.w.cat;
      const st = sh.strikes.find((x) => x.name === it.name);
      if (st && st.rank === 0) warn("Equipment", `You aren't trained with ${it.name} (${cat}).`);
    }
  }
  if (sh.bulk.total > sh.bulk.max) err("Equipment", `Carrying ${sh.bulk.total} Bulk; the absolute limit is ${sh.bulk.max}.`);
  else if (sh.bulk.total > sh.bulk.encumbered) warn("Equipment", `Carrying ${sh.bulk.total} Bulk: encumbered (clumsy 1, −10 ft Speed).`);
  if (!(b.gear || []).length) todo("Equipment", "No equipment chosen yet.");

  /* automation gaps (honest notes) ------------------------------ */
  for (const n of PF.uniq(sh.manual)) if (!R.warnings.some((w2) => w2.msg.startsWith(n))) warn("Rules", `${n}: some effects aren't automated; check the text.`);

  R.legal = R.errors.length === 0;
  R.complete = R.legal && R.todo.length === 0;
  return R;
};

PF.choiceLabel = (e) => (e.prompt && !/^prompt$/i.test(e.prompt) ? e.prompt : PF.title(String(e.flag || "option").replace(/([a-z])([A-Z])/g, "$1 $2")));

/** Can picks be matched one-to-one to slots (each slot an allowed list)? */
PF._assignable = function (picks, slots) {
  const used = new Array(slots.length).fill(false);
  const go = (i) => {
    if (i === picks.length) return true;
    for (let j = 0; j < slots.length; j++) {
      if (!used[j] && slots[j].includes(picks[i])) { used[j] = true; if (go(i + 1)) return true; used[j] = false; }
    }
    return false;
  };
  return go(0);
};
