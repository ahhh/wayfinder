/* ═══════════════════════════════════════════════════════════════
   rules — derive every statistic from a build's recorded choices.

   A build stores *choices only* (ancestry, boosts, skill picks, feats,
   gear...). derive(build) turns them into a sheet. Nothing here is random,
   and nothing here decides legality: that is PF.validate's job.
   ═══════════════════════════════════════════════════════════════ */
"use strict";

PF.newBuild = function () {
  return {
    v: 1, name: "", level: 1,
    ancestry: null, heritage: null, background: null, class: null,
    keyAttr: null, sub: {}, tradition: null,
    boosts: { ancestryMode: "standard", ancestry: [], flaws: [], background: [], free: [], 5: [], 10: [], 15: [], 20: [] },
    skills: { picks: [], increases: {}, lores: [] },
    choices: {}, feats: {},
    spells: { cantrips: [], known: {} },
    languages: [], gear: [], coins: null,
    details: {},
  };
};

PF.BOOST_LEVELS = [5, 10, 15, 20];
PF.profBonus = (rank, level) => (rank > 0 ? level + 2 * rank : 0);

/* ── attributes ──────────────────────────────────────────────── */
/** Ordered list of boost steps for a build, each {key, label, level, slots}.
 *  slots: array of allowed-attribute arrays ("free" = any). */
PF.boostSteps = function (b) {
  const D = PF.D, steps = [];
  const anc = D.anc[b.ancestry], bg = D.bg[b.background], cls = D.cls[b.class];
  if (anc) {
    if (b.boosts.ancestryMode === "free") steps.push({ key: "ancestry", label: "Ancestry (two free boosts)", level: 1, slots: [PF.ATTRS, PF.ATTRS], fixed: [], flaws: [] });
    else {
      const fixed = anc.boosts.filter((x) => x[0] !== "free").map((x) => x[0]);
      const free = anc.boosts.filter((x) => x[0] === "free").map(() => PF.ATTRS.filter((a) => !fixed.includes(a)));
      steps.push({ key: "ancestry", label: `${anc.name}`, level: 1, slots: free, fixed, flaws: anc.flaws.slice() });
    }
  }
  if (bg) {
    const sl = bg.boosts.map((x) => (x[0] === "free" ? PF.ATTRS : x));
    steps.push({ key: "background", label: `${bg.name}`, level: 1, slots: sl.length ? sl : [PF.ATTRS, PF.ATTRS], fixed: [], flaws: [] });
  }
  if (cls) steps.push({ key: "class", label: `${cls.name} key attribute`, level: 1, slots: [cls.keys.length ? cls.keys : PF.ATTRS], fixed: [], flaws: [] });
  steps.push({ key: "free", label: "Four free boosts", level: 1, slots: [PF.ATTRS, PF.ATTRS, PF.ATTRS, PF.ATTRS], fixed: [], flaws: [] });
  for (const L of PF.BOOST_LEVELS) if (b.level >= L) steps.push({ key: String(L), label: `Level ${L} boosts`, level: L, slots: [PF.ATTRS, PF.ATTRS, PF.ATTRS, PF.ATTRS], fixed: [], flaws: [] });
  return steps;
};

PF.stepPicks = function (b, step) {
  if (step.key === "class") return b.keyAttr ? [b.keyAttr] : [];
  return (b.boosts[step.key] || []).slice(0, step.slots.length);
};

/** Compute attribute modifiers, applying partial boosts above +4 after 1st level. */
PF.attributes = function (b, atLevel = b.level) {
  const mods = Object.fromEntries(PF.ATTRS.map((a) => [a, 0]));
  const partial = Object.fromEntries(PF.ATTRS.map((a) => [a, false]));
  const log = Object.fromEntries(PF.ATTRS.map((a) => [a, []]));
  for (const step of PF.boostSteps(b)) {
    if (step.level > atLevel) continue;
    for (const f of step.flaws) { mods[f] -= 1; log[f].push(`${step.label} flaw −1`); }
    const picks = step.fixed.concat(PF.stepPicks(b, step));
    for (const a of picks) {
      if (!a || !(a in mods)) continue;
      if (step.level > 1 && mods[a] >= 4) {
        if (partial[a]) { mods[a] += 1; partial[a] = false; log[a].push(`${step.label} (partial, completes) +1`); }
        else { partial[a] = true; log[a].push(`${step.label} (partial boost)`); }
      } else { mods[a] += 1; log[a].push(`${step.label} +1`); }
    }
    if (step.key === "ancestry") for (const f of b.boosts.flaws || []) { mods[f] -= 1; log[f].push("voluntary flaw −1"); }
  }
  return { mods, partial, log };
};

/* ── predicates on rule elements ─────────────────────────────── */
PF.testPredicate = function (pred, ctx) {
  if (!pred) return true;
  const atom = (p) => {
    if (typeof p === "string") {
      let m;
      if ((m = p.match(/^class:(.+)$/))) return ctx.classId === m[1];
      if ((m = p.match(/^feat:(.+)$/))) return ctx.featIds.has(m[1]);
      // class features and subclass options (e.g. "feature:vindicator"); unknown when the context can't tell
      if ((m = p.match(/^feature:(.+)$/))) return ctx.objIds ? ctx.objIds.has(m[1]) : null;
      if ((m = p.match(/^self:level:(\d+)$/))) return ctx.level >= +m[1];
      if ((m = p.match(/^(?:self:)?ancestry:(.+)$/))) return ctx.ancestryId === m[1];
      if ((m = p.match(/^(?:self:)?heritage:(.+)$/))) return ctx.heritageId === m[1];
      return null; // unknown atom
    }
    if (Array.isArray(p)) return p.every((x) => atom(x) === true);
    if (p.not !== undefined) { const v = atom(p.not); return v === null ? true : !v; }
    if (p.and) return p.and.every((x) => atom(x) === true);
    if (p.or) return p.or.some((x) => atom(x) === true);
    if (p.nor) return !p.nor.some((x) => atom(x) === true);
    if (p.gte && p.gte[0] === "self:level") return ctx.level >= p.gte[1];
    if (p.lte && p.lte[0] === "self:level") return ctx.level <= p.lte[1];
    return null;
  };
  return (Array.isArray(pred) ? pred : [pred]).every((p) => atom(p) === true);
};

/* ── sources: everything that can carry effects ──────────────── */
/** Collect the active sources at the build's level:
 *  [{key, kind, name, level, obj, fx, origin}] in level order. */
PF.collectSources = function (b) {
  const D = PF.D, L = b.level, out = [];
  const cls = D.cls[b.class], anc = D.anc[b.ancestry], her = D.her[b.heritage], bg = D.bg[b.background];
  const seen = new Set();
  const seenObj = new Set();
  const add = (key, kind, obj, level, origin) => {
    if (!obj || seen.has(key)) return;
    const ok = `${kind}:${obj.id}`;
    // the same feat/feature reached twice (e.g. a background lists a feat *and* grants it) counts once,
    // except feats in slots, which the validator checks for duplicates itself
    if (seenObj.has(ok) && !key.startsWith("feat:")) return;
    seen.add(key);
    seenObj.add(ok);
    out.push({ key, kind, name: obj.name, level, obj, fx: obj.fx || [], origin });
  };
  if (anc) {
    add("ancestry", "ancestry", anc, 1, "Ancestry");
    for (const r of anc.features || []) { const x = PF.ref(r); if (x) add(r, x.kind, x.obj, 1, anc.name); }
  }
  if (her) add("heritage", "heritage", her, 1, "Heritage");
  if (bg) add("background", "background", bg, 1, "Background");
  if (cls) {
    add("class", "class", cls, 1, "Class");
    const flagMaps = {};
    // subclass options first (they set flag maps used by later features)
    for (const sc of cls.subclasses) {
      if (sc.level > L) continue;
      const v = b.sub[sc.key];
      if (!v || sc.deity || sc.static) continue;
      const f = D.features[v];
      if (!f) continue;
      add(`sub:${sc.key}`, "subclass", f, sc.level, sc.label);
      for (const e of f.fx || []) if (e.t === "flags") Object.assign(flagMaps, { [e.cls]: Object.assign(flagMaps[e.cls] || {}, e.map) });
    }
    for (const it of cls.features) {
      if (it.level > L || !it.id) continue;
      const f = D.features[it.id];
      if (!f) continue;
      add(`cf:${it.id}`, "feature", f, it.level, cls.name);
      for (const e of f.fx || []) {
        if (e.t === "grantFlag") {
          const ref = (flagMaps[e.cls] || {})[e.key];
          const x = PF.ref(ref);
          if (x) add(ref, x.kind, x.obj, it.level, f.name);
        }
      }
    }
  }
  // feats in slots taken at or below level
  for (const [slot, fid] of Object.entries(b.feats || {})) {
    const lv = PF.slotLevel(slot);
    if (lv > L || !fid) continue;
    const f = D.feat[fid];
    if (f) add(`feat:${slot}`, "feat", f, lv, PF.slotLabel(slot));
  }
  // background-granted feats
  if (bg) for (const r of bg.feats || []) { const x = PF.ref(r); if (x) add(`bgfeat:${r}`, x.kind, x.obj, 1, `${bg.name} background`); }

  // chase grants (one pass per depth, with predicates and level gates)
  const ctx = { classId: b.class, ancestryId: b.ancestry, heritageId: b.heritage, level: L, featIds: new Set() };
  for (let depth = 0; depth < 4; depth++) {
    ctx.featIds = new Set(out.filter((s) => s.kind === "feat").map((s) => s.obj.id));
    ctx.objIds = new Set(out.map((s) => s.obj.id));
    const before = out.length;
    for (const s of out.slice()) {
      for (const e of s.fx) {
        if (e.t === "grant") {
          if (e.pred && !PF.testPredicate(e.pred, ctx)) continue;
          const x = PF.ref(e.ref);
          if (!x || x.kind === "spell") continue;
          const lv = Math.max(s.level, x.obj.level || 1);
          if (x.kind === "feature" && (x.obj.level || 1) > L) continue;
          add(`${s.key}>${e.ref}`, x.kind, x.obj, lv, s.name);
        } else if (e.t === "grantChoice") {
          // a subclass picked through this feature is recorded in b.sub, not b.choices
          const sc = cls && cls.subclasses.find((x) => `cf:${x.feature}` === s.key && x.key === e.choice);
          if (sc && !sc.static) continue;
          const val = sc ? b.sub[sc.key] : ((b.choices[s.key] || {})[e.choice]);
          const x = PF.ref(val);
          if (x && x.kind !== "spell") add(`${s.key}>${val}`, x.kind, x.obj, s.level, s.name);
        }
      }
    }
    if (out.length === before) break;
  }
  out.sort((a, c) => a.level - c.level);
  return out;
};

PF.slotLevel = (slot) => +String(slot).split("-").pop() || 1;
PF.slotKind = (slot) => String(slot).split("-")[0];
PF.slotLabel = function (slot) {
  const k = PF.slotKind(slot), lv = PF.slotLevel(slot);
  return { ancestry: "Ancestry feat", class: "Class feat", skill: "Skill feat", general: "General feat", bonus: "Bonus feat", archetype: "Free archetype feat" }[k] + ` (level ${lv})`;
};

/** All feat slots a build has at its level. */
PF.featSlots = function (b) {
  const cls = PF.D.cls[b.class];
  const slots = [];
  if (!cls) return slots;
  const add = (kind, lv) => { if (lv <= b.level) slots.push({ slot: `${kind}-${lv}`, kind, level: lv }); };
  for (const lv of cls.levels.ancestry) add("ancestry", lv);
  for (const lv of cls.levels.class) add("class", lv);
  for (const lv of cls.levels.skill) add("skill", lv);
  for (const lv of cls.levels.general) add("general", lv);
  if (b.details && b.details.freeArchetype) for (let lv = 2; lv <= 20; lv += 2) add("archetype", lv);
  slots.sort((a, c) => a.level - c.level || a.kind.localeCompare(c.kind));
  return slots;
};

/* ── skills ──────────────────────────────────────────────────── */
/** Training granted automatically, before the player's own picks. */
PF.autoTraining = function (b, sources) {
  const D = PF.D, cls = D.cls[b.class], bg = D.bg[b.background];
  const trained = [], log = {}, by = {};
  // Overlapping training at 1st level:
  //  - training from your class (class, subclass, class feature, deity skill) that you already have
  //    becomes a skill of your choice (Player Core);
  //  - a feat or heritage gives a replacement only when its text says so ("...a skill of your choice");
  //  - background vs. a feat/heritage without that clause isn't covered by a rule; we keep the long-standing
  //    generous reading and give the replacement.
  let dup = 0;
  const grant = (k, why, kind) => {
    if (!k) return;
    if (trained.includes(k)) {
      const all = [...by[k], kind];
      const owed = all.includes("class") || all.includes("clause") || all.includes("background");
      if (owed) dup++;
      (log[k] = log[k] || []).push(`${why} (${owed ? "duplicate: pick another skill" : "already trained"})`);
      by[k].push(kind);
      return;
    }
    trained.push(k); (log[k] = log[k] || []).push(why); by[k] = [kind];
  };
  if (cls) {
    for (const s of cls.skills.fixed) grant(s, cls.name, "class");
    if (cls.skills.lore) grant(PF.loreKey(cls.skills.lore), cls.name, "class");
    // deity skill for cleric / champion and other deity-bound classes
    const dsc = cls.subclasses.find((s) => s.deity);
    if (dsc && b.sub.deity && D.deity[b.sub.deity]) {
      const ds = D.deity[b.sub.deity].skill;
      const pick = ds.length > 1 ? ((b.choices["deity"] || {}).skill || ds[0]) : ds[0];
      if (pick) grant(pick, `${D.deity[b.sub.deity].name} (deity skill)`, "class");
    }
  }
  if (bg) {
    for (const s of bg.skills) grant(s, `${bg.name} background`, "background");
    for (const l of bg.lore) grant(PF.loreKey(l), `${bg.name} background`, "background");
  }
  // rank-1 grants from rule elements (class choice, subclass, heritage, background choice, 1st-level feats...)
  const ctx = PF._predCtx(b, sources);
  const REPLACES = /skill of your choice|another skill|different skill|instead become trained/i;
  for (const s of sources) {
    if (s.kind === "feat" && s.level > 1) continue; // later feats are applied in level order by derive()
    const kind = ["class", "subclass", "feature"].includes(s.kind) ? "class" : s.kind === "background" ? "background"
      : REPLACES.test(s.obj.desc || "") ? "clause" : "plain";
    for (const e of s.fx) {
      if (e.t === "rank" && e.stat === "@choice") {
        // a rank routed through a choice whose answer is a skill (e.g. mastermind's "skill:nature")
        const v = (b.choices[s.key] || {})[e.choice];
        if (typeof v === "string" && v.startsWith("skill:") && PF.evalExpr(e.value, { level: b.level }) === 1 && D.skills[v.slice(6)]) grant(v.slice(6), s.name, kind);
        continue;
      }
      if (e.t === "choice" && e.options && e.options.some((o) => o.value && typeof o.value === "object" && o.value.skill)) {
        // an option that carries a skill: a dragon eidolon's or draconic bloodline's tradition skill
        const v = (b.choices[s.key] || {})[e.flag];
        if (v && v.skill && D.skills[v.skill]) grant(v.skill, s.name, kind);
        continue;
      }
      if (e.t !== "rank" || !e.stat.startsWith("skill:")) continue;
      if (e.pred && !PF.testPredicate(e.pred, ctx)) continue;
      const v = PF.evalExpr(e.value, { level: b.level });
      if (v !== 1) continue;
      const k = PF._resolveSkill(b, s, e);
      if (k) grant(k, s.name, kind);
    }
  }
  return { trained, dup, log };
};

PF._predCtx = (b, sources) => ({
  classId: b.class, ancestryId: b.ancestry, heritageId: b.heritage, level: b.level,
  featIds: new Set(sources.filter((s) => s.kind === "feat").map((s) => s.obj.id)),
  objIds: new Set(sources.map((s) => s.obj.id)),
});

PF._resolveSkill = function (b, s, e) {
  let k = e.stat.slice(6);
  if (k === "@" || e.choice) {
    k = (b.choices[s.key] || {})[e.choice];
    if (!k) return null;
    if (k.startsWith("skill:")) k = k.slice(6);
  }
  if (PF.D.skills[k]) return k;
  if (/lore$/i.test(k) || k.startsWith("lore:")) return k.startsWith("lore:") ? k : PF.loreKey(PF.title(k.replace(/-lore$/, "")));
  return null;
};

/** How many free skill picks the class grants (additional + INT, + duplicates). */
PF.skillPickCount = function (b, attrs, auto) {
  const cls = PF.D.cls[b.class];
  if (!cls) return 0;
  return Math.max(0, cls.skills.additional + attrs.mods.int + (auto ? auto.dup : 0));
};

PF.maxSkillRank = (level) => (level >= 15 ? 4 : level >= 7 ? 3 : level >= 2 ? 2 : 1);

/* ── the derivation ──────────────────────────────────────────── */
PF.derive = function (b) {
  const D = PF.D;
  const L = b.level;
  const cls = D.cls[b.class], anc = D.anc[b.ancestry], her = D.her[b.heritage], bg = D.bg[b.background];
  const sources = PF.collectSources(b);
  const attrs = PF.attributes(b);
  const m = attrs.mods;
  const pctx = PF._predCtx(b, sources);
  const sh = {
    build: b, level: L, sources, attrs: m, attrLog: attrs.log, partial: attrs.partial,
    cls, anc, her, bg, notes: [], situational: [], manual: [],
  };

  /* ranks ------------------------------------------------------ */
  const ranks = {};
  const rlog = {};
  const setRank = (stat, v, why) => {
    if ((ranks[stat] || 0) < v) { ranks[stat] = v; (rlog[stat] = rlog[stat] || []).push(`${PF.RANKS[v]} — ${why}`); }
  };
  if (cls) {
    setRank("perception", cls.perception, cls.name);
    setRank("save:fortitude", cls.saves.fort, cls.name);
    setRank("save:reflex", cls.saves.refl, cls.name);
    setRank("save:will", cls.saves.will, cls.name);
    for (const [k, v] of Object.entries(cls.attacks)) if (v) setRank(`attack:${k}`, v, cls.name);
    for (const [k, v] of Object.entries(cls.defenses)) if (v) setRank(`defense:${k}`, v, cls.name);
    setRank("classdc", 1, cls.name);
    if (cls.caster) setRank("spell", 1, cls.name);
  }
  const auto = PF.autoTraining(b, sources);
  sh.autoTrained = auto;
  for (const k of auto.trained) setRank(`skill:${k}`, 1, (auto.log[k] || []).join(", "));
  const picks = (b.skills.picks || []).slice(0, PF.skillPickCount(b, attrs, auto));
  for (const k of picks) setRank(`skill:${k}`, 1, "class skill pick");
  for (const l of b.skills.lores || []) setRank(`skill:${PF.loreKey(l)}`, 1, "lore pick");

  // features and feats, in level order, with skill increases interleaved
  const incLevels = cls ? cls.levels.skillIncrease.filter((x) => x <= L) : [];
  const steps = [];
  for (const s of sources) steps.push({ level: s.level, src: s });
  for (const lv of incLevels) steps.push({ level: lv, inc: lv, order: 1 });
  steps.sort((a, c) => a.level - c.level || (a.order || 0) - (c.order || 0));
  const caster = cls && D.casting[cls.id];
  for (const st of steps) {
    if (st.inc) {
      const k = (b.skills.increases || {})[st.inc];
      if (!k) continue;
      const cur = ranks[`skill:${k}`] || 0;
      const cap = PF.maxSkillRank(st.inc);
      if (cur < cap) { ranks[`skill:${k}`] = cur + 1; (rlog[`skill:${k}`] = rlog[`skill:${k}`] || []).push(`${PF.RANKS[cur + 1]} — skill increase (level ${st.inc})`); }
      continue;
    }
    const s = st.src;
    for (const e of s.fx) {
      if (e.t !== "rank") continue;
      if (e.pred && !PF.testPredicate(e.pred, pctx)) continue;
      let stat = e.stat;
      const v = Math.round(PF.evalExpr(e.value, { level: L, attrs: m }));
      if (!v) continue;
      if (stat === "@choice") { stat = (b.choices[s.key] || {})[e.choice]; if (!stat) continue; }
      else if (stat.startsWith("skill:")) {
        const k = PF._resolveSkill(b, s, e);
        if (!k) continue;
        stat = `skill:${k}`;
      }
      if (stat.startsWith("classdc:")) stat = "classdc";
      if (stat === "spell" && !caster && !cls?.caster) {
        // non-caster classes still track a spell rank for focus/innate magic
      }
      setRank(stat, v, s.name);
    }
  }
  sh.ranks = ranks;
  sh.rankLog = rlog;
  const rank = (k) => ranks[k] || 0;
  const pb = (k) => PF.profBonus(rank(k), L);

  /* modifiers from feats/features (untyped stack, typed take max) */
  const mods = {};
  for (const s of sources) {
    for (const e of s.fx) {
      if (e.t === "mod") {
        if (e.pred && !PF.testPredicate(e.pred, pctx)) continue;
        const v = Math.round(PF.evalExpr(e.value, { level: L, attrs: m }));
        if (!v) continue;
        const bucket = (mods[e.sel] = mods[e.sel] || { untyped: 0, typed: {}, log: [] });
        if (!e.type || e.type === "untyped") bucket.untyped += v;
        else bucket.typed[e.type] = v > 0 ? Math.max(bucket.typed[e.type] || 0, v) : Math.min(bucket.typed[e.type] || 0, v);
        bucket.log.push(`${s.name} ${PF.sign(v)}${e.type && e.type !== "untyped" ? ` ${e.type}` : ""}`);
      } else if (e.t === "situational") {
        sh.situational.push({ src: s.name, sel: e.sel, value: e.value, type: e.type });
      }
    }
    if (s.obj.manual) sh.manual.push(s.name);
  }
  const modv = (sel) => { const x = mods[sel]; if (!x) return 0; return x.untyped + Object.values(x.typed).reduce((a, c) => a + c, 0); };
  const modlog = (sel) => (mods[sel] ? mods[sel].log : []);
  sh.mods = mods;

  /* equipment --------------------------------------------------- */
  const gear = (b.gear || []).map((g) => ({ ...g, item: D.item[g.id] })).filter((g) => g.item);
  const armorG = gear.find((g) => g.item.type === "armor" && g.worn !== false);
  const shieldG = gear.find((g) => g.item.type === "shield" && g.worn !== false);
  const armor = armorG ? armorG.item : null;
  sh.armor = armorG || null;
  sh.shield = shieldG || null;
  const armorCat = armor ? armor.a.cat : "unarmored";
  const strReq = armor ? (armor.a.str || 0) : 0;
  const meetsStr = !armor || m.str >= strReq;
  const potency = armorG ? Math.max(armorG.potency || 0, armor.a.potency || 0) : 0;
  const resilient = armorG ? Math.max(armorG.resilient || 0, armor.a.resilient || 0) : 0;
  const checkPenalty = armor && !meetsStr ? (armor.a.check || 0) : 0;
  const speedPenalty = armor ? Math.min(0, (armor.a.speed || 0) + (meetsStr && armor.a.speed ? 5 : 0)) : 0;

  /* attributes-dependent statistics ----------------------------- */
  const dexCap = armor && armor.a.dex !== null && armor.a.dex !== undefined ? armor.a.dex : 99;
  const acDex = Math.min(m.dex, dexCap);
  const acProf = pb(`defense:${armorCat}`);
  const acItem = armor ? (armor.a.ac || 0) + potency : 0;
  sh.ac = { total: 10 + acDex + acProf + acItem + modv("ac"),
    parts: [["base", 10], [`Dex${dexCap < 99 ? ` (cap ${PF.sign(dexCap)})` : ""}`, acDex],
      [`${PF.RANKS[rank(`defense:${armorCat}`)]} in ${armorCat === "unarmored" ? "unarmored defense" : armorCat + " armor"}`, acProf],
      ...(armor ? [[`${armor.name}${potency ? ` +${potency}` : ""}`, acItem]] : []),
      ...modlog("ac").map((x) => [x, null])] };
  if (shieldG) sh.ac.shield = shieldG.item.s.ac;

  const saveItem = resilient;
  sh.saves = {};
  for (const [sv, at] of Object.entries(PF.SAVES)) {
    const r = rank(`save:${sv}`);
    const total = m[at] + pb(`save:${sv}`) + saveItem + modv(sv) + modv("saves");
    sh.saves[sv] = { total, rank: r, parts: [[PF.ATTR_NAME[at], m[at]], [PF.RANKS[r], pb(`save:${sv}`)], ...(saveItem ? [[`resilient`, saveItem]] : []), ...modlog(sv).concat(modlog("saves")).map((x) => [x, null])] };
  }
  const pr = rank("perception");
  sh.perception = { total: m.wis + pb("perception") + modv("perception"), rank: pr,
    parts: [["Wisdom", m.wis], [PF.RANKS[pr], pb("perception")], ...modlog("perception").map((x) => [x, null])] };
  sh.initiative = { total: sh.perception.total + modv("initiative"), parts: modlog("initiative") };

  /* hit points -------------------------------------------------- */
  const hpAnc = anc ? anc.hp : 0, hpCls = cls ? cls.hp : 0;
  sh.hp = { total: hpAnc + L * (hpCls + m.con) + modv("hp") + L * modv("hpPerLevel"),
    parts: [[`${anc ? anc.name : "Ancestry"}`, hpAnc], [`${cls ? cls.name : "Class"} ${hpCls} + Con ${PF.sign(m.con)} × ${L}`, L * (hpCls + m.con)],
      ...modlog("hp").map((x) => [x, null]), ...modlog("hpPerLevel").map((x) => [`${x} per level`, null])] };

  /* speed, senses, size ----------------------------------------- */
  const baseSpeed = anc ? anc.speed : 25;
  sh.speed = { total: Math.max(5, baseSpeed + modv("speed") + speedPenalty), base: baseSpeed,
    parts: [[`${anc ? anc.name : ""}`, baseSpeed], ...modlog("speed").map((x) => [x, null]), ...(speedPenalty ? [[`${armor.name}`, speedPenalty]] : [])], other: [] };
  const senses = {};
  if (anc && anc.vision && anc.vision !== "normal") senses[anc.vision] = { name: anc.vision };
  for (const s of sources) for (const e of s.fx) {
    if (e.t === "sense" && e.name) {
      if (e.name === "darkvision") delete senses["low-light-vision"];
      if (e.name === "low-light-vision" && senses.darkvision) continue;
      senses[e.name] = { name: e.name, range: e.range ? PF.evalExpr(e.range, { level: L }) : null, acuity: e.acuity };
    }
    if (e.t === "speed" && e.kind) sh.speed.other.push({ kind: e.kind, value: PF.evalExpr(e.value, { level: L, attrs: m }) || baseSpeed, src: s.name });
    if (["resistance", "immunity", "weakness"].includes(e.t)) (sh[e.t] = sh[e.t] || []).push({ type: e.type, value: e.value ? PF.evalExpr(e.value, { level: L, attrs: m }) : null, src: s.name });
  }
  sh.senses = Object.values(senses);
  sh.size = anc ? anc.size : "med";

  /* skills ------------------------------------------------------ */
  sh.skills = {};
  for (const [k, at] of Object.entries(D.skills)) {
    const r = rank(`skill:${k}`);
    const armorPen = (at === "str" || at === "dex") && checkPenalty && !(k === "stealth" && armor && armor.traits.includes("noisy") === false && false) ? checkPenalty : 0;
    const total = m[at] + pb(`skill:${k}`) + modv(k) + armorPen;
    sh.skills[k] = { total, rank: r, attr: at, parts: [[PF.ATTR_NAME[at], m[at]], [PF.RANKS[r], pb(`skill:${k}`)], ...(armorPen ? [["armor check penalty", armorPen]] : []), ...modlog(k).map((x) => [x, null])] };
  }
  sh.lores = {};
  for (const key of Object.keys(ranks)) {
    if (!key.startsWith("skill:lore:")) continue;
    const k = key.slice(6);
    sh.lores[k] = { total: m.int + pb(key), rank: rank(key), attr: "int", parts: [["Intelligence", m.int], [PF.RANKS[rank(key)], pb(key)]] };
  }

  /* class DC & spellcasting ------------------------------------- */
  const key = b.keyAttr || (cls && cls.keys[0]) || "str";
  sh.keyAttr = key;
  sh.classDC = { total: 10 + m[key] + pb("classdc"), rank: rank("classdc"), parts: [["base", 10], [PF.ATTR_NAME[key], m[key]], [PF.RANKS[rank("classdc")], pb("classdc")]] };
  sh.spellcasting = PF.deriveSpellcasting(b, sh, rank, pb);

  /* strikes ----------------------------------------------------- */
  sh.strikes = PF.deriveStrikes(b, sh, gear, rank, pb);

  /* languages --------------------------------------------------- */
  sh.languages = PF.uniq([...(anc ? anc.langs : []), ...(b.languages || [])]);
  sh.languageSlots = (anc ? anc.addLangCount || 0 : 0) + Math.max(0, m.int);
  for (const s of sources) for (const e of s.fx) if (e.t === "lang" && e.value) sh.languages.push(e.value);

  /* features & feats lists -------------------------------------- */
  sh.featureList = sources.filter((s) => s.kind === "feature" || s.kind === "subclass" || s.kind === "afeature" || s.kind === "heritage");
  sh.featList = sources.filter((s) => s.kind === "feat");

  /* bulk -------------------------------------------------------- */
  let bulkTenths = 0;
  for (const g of gear) {
    const qty = g.qty || 1;
    const bk = g.item.bulk || 0;
    if (g.item.type === "ammo" || g.item.type === "consumable") bulkTenths += Math.round(bk * 10) * Math.ceil(qty / (g.item.type === "ammo" ? 10 : 1));
    else bulkTenths += Math.round(bk * 10) * qty;
  }
  sh.bulk = { total: Math.floor(bulkTenths / 10), light: bulkTenths % 10, encumbered: 5 + m.str, max: 10 + m.str };

  /* wealth ------------------------------------------------------ */
  const w = D.wealth[String(L)] || D.wealth["1"];
  const spent = gear.reduce((s, g) => s + (g.item.price || 0) * (g.item.type === "ammo" ? Math.ceil((g.qty || 1) / 10) : (g.qty || 1)) + PF.runeCost(g), 0);
  sh.wealth = { budget: w.lump * 100, spent, left: w.lump * 100 - spent, table: w };
  return sh;
};

/* ── fundamental runes: level & price read from the item data ── */
PF.buildRuneTable = function (items) {
  const find = (n) => items.find((i) => i.name === n);
  const row = (n) => { const i = find(n); return i ? { level: i.level, price: i.price, name: i.name, id: i.id } : null; };
  PF.RUNES = {
    weaponPotency: { 1: row("Weapon Potency (+1)"), 2: row("Weapon Potency (+2)"), 3: row("Weapon Potency (+3)") },
    striking: { 1: row("Striking"), 2: row("Striking (Greater)"), 3: row("Striking (Major)") },
    armorPotency: { 1: row("Armor Potency (+1)"), 2: row("Armor Potency (+2)"), 3: row("Armor Potency (+3)") },
    resilient: { 1: row("Resilient"), 2: row("Resilient (Greater)"), 3: row("Resilient (Major)") },
  };
};
PF.runeCost = function (g) {
  let c = 0;
  const R = PF.RUNES;
  if (g.potency) c += (g.item && g.item.type === "armor" ? R.armorPotency : R.weaponPotency)[g.potency]?.price || 0;
  if (g.striking) c += R.striking[g.striking]?.price || 0;
  if (g.resilient) c += R.resilient[g.resilient]?.price || 0;
  return c;
};
PF.runeLevel = function (g) {
  let lv = 0;
  const R = PF.RUNES;
  if (g.potency) lv = Math.max(lv, (g.item && g.item.type === "armor" ? R.armorPotency : R.weaponPotency)[g.potency]?.level || 0);
  if (g.striking) lv = Math.max(lv, R.striking[g.striking]?.level || 0);
  if (g.resilient) lv = Math.max(lv, R.resilient[g.resilient]?.level || 0);
  return lv;
};

/* ── strikes ─────────────────────────────────────────────────── */
PF.weaponTrait = (traits, name) => {
  const t = traits.find((x) => x === name || x.startsWith(name + "-"));
  return t === undefined ? null : t === name ? true : t.slice(name.length + 1);
};

/** Does a weapon satisfy a MartialProficiency definition predicate? */
PF.weaponMatches = function (def, w, choices) {
  const atom = (p) => {
    if (typeof p === "string") {
      const s = p.replace(/@(\w+)/g, (_, f) => choices[f] || "\u0000");
      let m;
      if ((m = s.match(/^item:category:(.+)$/))) return w.cat === m[1];
      if ((m = s.match(/^item:group:(.+)$/))) return w.group === m[1];
      if ((m = s.match(/^item:(?:base|slug):(.+)$/))) return w.base === m[1];
      if ((m = s.match(/^item:trait:(.+)$/))) return (w.traits || []).includes(m[1]);
      if (s === "item:melee") return !w.ranged;
      if (s === "item:ranged") return !!w.ranged;
      if ((m = s.match(/^item:usage:hands:(\d)$/))) return (w.hands || 1) === +m[1];
      return false;
    }
    if (Array.isArray(p)) return p.every(atom);
    if (p.or) return p.or.some(atom);
    if (p.and) return p.and.every(atom);
    if (p.not) return !atom(p.not);
    return false;
  };
  return Array.isArray(def) && def.length > 0 && def.every(atom);
};

PF.deriveStrikes = function (b, sh, gear, rank, pb) {
  const D = PF.D, m = sh.attrs, L = b.level, out = [];
  const hasFeature = (id) => sh.sources.some((s) => s.obj.id === id);
  // weapon specialization damage by proficiency rank
  const spec = sh.sources.some((s) => /^greater-weapon-specialization/.test(s.obj.id)) ? 2
    : sh.sources.some((s) => /^weapon-specialization/.test(s.obj.id)) ? 1 : 0;
  const specDmg = (r) => (spec ? [0, 0, 2, 3, 4][r] * spec : 0);
  const martial = [];
  for (const s of sh.sources) for (const e of s.fx) {
    if (e.t === "martialProf" && e.def) martial.push({ ...e, value: PF.evalExpr(e.value, { level: L }), choices: b.choices[s.key] || {} });
  }

  const mk = (name, w, traits, potency, striking, src) => {
    const finesse = traits.includes("finesse");
    const ranged = !!w.range && !PF.weaponTrait(traits, "thrown");
    const thrown = PF.weaponTrait(traits, "thrown");
    const atkAttr = ranged ? "dex" : finesse && m.dex > m.str ? "dex" : "str";
    const cat = traits.includes("unarmed") ? "unarmed" : w.cat || "simple";
    let r = rank(`attack:${cat}`);
    let rWhy = cat;
    // class-specific weapon proficiencies (weapon mastery, gunslinger firearms...)
    for (const mp of martial) {
      if (!PF.weaponMatches(mp.def, { ...w, cat, traits, base: w.base, ranged }, mp.choices)) continue;
      const v = Math.max(mp.value || 0, rank(`attack:${mp.slug}`));
      if (v > r) { r = v; rWhy = mp.label || mp.slug; }
    }
    const prof = PF.profBonus(r, L);
    const atk = m[atkAttr] + prof + (potency || 0);
    const agile = traits.includes("agile");
    const dice = 1 + (striking || 0);
    let die = w.die || "d4";
    let dmgMod = 0, dmgNote = [];
    if (!ranged) { dmgMod += m.str; dmgNote.push(`Str ${PF.sign(m.str)}`); }
    else if (traits.includes("propulsive")) { const p = m.str > 0 ? Math.floor(m.str / 2) : m.str; dmgMod += p; dmgNote.push(`½ Str ${PF.sign(p)}`); }
    const sd = specDmg(r);
    if (sd) { dmgMod += sd; dmgNote.push(`weapon specialization +${sd}`); }
    const dtype = { slashing: "S", piercing: "P", bludgeoning: "B" }[w.dtype] || PF.cap(w.dtype || "");
    return {
      name, src, traits, ranged: ranged || false, thrown, range: w.range, reload: w.reload,
      attack: atk, map: agile ? [atk, atk - 4, atk - 8] : [atk, atk - 5, atk - 10],
      attackParts: [[PF.ATTR_NAME[atkAttr], m[atkAttr]], [`${PF.RANKS[r]} (${rWhy})`, prof], ...(potency ? [[`+${potency} potency`, potency]] : [])],
      damage: `${dice}${die}${dmgMod ? PF.sign(dmgMod).replace("−", "-") : ""} ${dtype}`.trim(), damageNote: dmgNote, rank: r,
    };
  };
  for (const g of gear) {
    if (g.item.type !== "weapon" || g.worn === false) continue;
    const w = g.item.w;
    out.push(mk(g.item.name, { ...w, base: g.item.base || g.item.id }, g.item.traits, Math.max(g.potency || 0, w.potency || 0), Math.max(g.striking || 0, w.striking || 0), "weapon"));
  }
  // innate strikes from features (claws, jaws...)
  for (const s of sh.sources) for (const e of s.fx) {
    if (e.t !== "strike" || !e.die) continue;
    if (out.some((x) => x.name === e.label)) continue;
    out.push(mk(PF.title(e.label), { die: e.die, dtype: e.dtype, cat: e.cat || "unarmed", range: e.range ? e.range.increment || e.range : null }, PF.uniq([...(e.traits || []), "unarmed"]), 0, 0, s.name));
  }
  // fist, unless a feature replaced it
  if (!out.some((x) => /fist/i.test(x.name))) {
    const pf = hasFeature("powerful-fist");
    const fist = mk("Fist", { die: pf ? "d6" : "d4", dtype: "bludgeoning", cat: "unarmed" }, ["agile", "finesse", "nonlethal", "unarmed"], 0, 0, "unarmed");
    out.push(fist);
  }
  return out;
};

/* ── spellcasting ────────────────────────────────────────────── */
PF.deriveSpellcasting = function (b, sh, rank, pb) {
  const D = PF.D, cls = sh.cls, L = b.level, m = sh.attrs;
  const tbl = cls ? D.casting[cls.id] : null;
  const focusSpells = [];
  const innate = [];
  // focus / granted spells from subclass meta and grants
  for (const s of sh.sources) {
    const meta = s.obj.meta;
    if (meta && meta.focus && D.spell[meta.focus]) focusSpells.push({ id: meta.focus, src: s.name });
    for (const e of s.fx) if (e.t === "grant" && e.ref.startsWith("spell:")) {
      if (e.pred && !PF.testPredicate(e.pred, PF._predCtx(b, sh.sources))) continue;
      const sp = D.spell[e.ref.slice(6)];
      if (!sp) continue;
      if (sp.focus) focusSpells.push({ id: sp.id, src: s.name });
      else innate.push({ id: sp.id, src: s.name });
    }
  }
  const out = { focusSpells: PF.uniqBy(focusSpells, (x) => x.id), innate: PF.uniqBy(innate, (x) => x.id) };
  out.focusPoints = Math.min(3, out.focusSpells.filter((f) => !D.spell[f.id].cantrip).length);
  if (!tbl) {
    if (out.focusSpells.length || out.innate.length) {
      const r = Math.max(rank("spell"), out.focusSpells.length ? 1 : 0);
      const at = sh.keyAttr;
      out.attr = at;
      out.dc = 10 + m[at] + PF.profBonus(r, L);
      out.attack = m[at] + PF.profBonus(r, L);
      out.rank = r;
    }
    return out.focusSpells.length || out.innate.length ? out : null;
  }
  let trad = tbl.tradition;
  if (!trad) {
    for (const s of sh.sources) if (s.kind === "subclass" && s.obj.meta && s.obj.meta.tradition) trad = s.obj.meta.tradition;
    // a tradition picked on the subclass itself (a dragon eidolon's, a draconic bloodline's dragon) wins
    for (const s of sh.sources) {
      if (s.kind !== "subclass") continue;
      for (const e of s.fx) {
        if (e.t !== "choice" || !e.options || !e.options.some((o) => o.value && typeof o.value === "object" && o.value.tradition)) continue;
        const v = (b.choices[s.key] || {})[e.flag];
        if (v && PF.TRADITIONS.includes(v.tradition)) trad = v.tradition;
      }
    }
    trad = trad || b.tradition || null;
  }
  const attr = tbl.attr || sh.keyAttr;
  const r = rank("spell");
  Object.assign(out, {
    tradition: trad, type: tbl.type, attr, rank: r,
    dc: 10 + m[attr] + PF.profBonus(r, L), attack: m[attr] + PF.profBonus(r, L),
    dcParts: [["base", 10], [PF.ATTR_NAME[attr], m[attr]], [PF.RANKS[r], PF.profBonus(r, L)]],
    cantrips: tbl.cantrips[L - 1], slots: tbl.slots[L - 1].slice(),
    maxRank: Math.max(0, ...tbl.slots[L - 1].map((n, i) => (n ? i + 1 : 0))),
    cantripRank: Math.ceil(L / 2),
    source: tbl.source,
  });
  if (tbl.secondary) out.secondary = { label: tbl.secondary.label, cantrips: tbl.secondary.table[L - 1].cantrips, slots: tbl.secondary.table[L - 1].slots };
  // granted repertoire / curriculum spells from subclass
  out.granted = [];
  for (const s of sh.sources) {
    const g = s.obj.meta && s.obj.meta.granted;
    if (!g || s.obj.meta.curriculum) continue;
    for (const [rk, ids] of Object.entries(g)) if (+rk <= out.maxRank) for (const id of ids) if (D.spell[id]) out.granted.push({ id, rank: +rk, src: s.name });
  }
  const school = sh.sources.find((s) => s.kind === "subclass" && s.obj.meta && s.obj.meta.curriculum);
  if (school) { out.curriculum = school.obj.meta.granted; out.extraSlots = "one extra slot per rank for curriculum spells"; }
  // cleric divine font
  if (cls.id === "cleric") {
    const n = L >= 15 ? 6 : L >= 5 ? 5 : 4;
    const font = b.sub.divineFont || "heal";
    out.font = { spell: font === "harm" || /harm/i.test(font) ? "harm" : "heal", count: n, rank: out.maxRank };
  }
  out.repertoire = tbl.type === "spontaneous";
  out.spellbook = cls.id === "wizard" || cls.id === "magus" || cls.id === "necromancer";
  out.familiar = cls.id === "witch";
  return out;
};

PF.uniqBy = (arr, f) => { const s = new Set(); return arr.filter((x) => { const k = f(x); if (s.has(k)) return false; s.add(k); return true; }); };

/** How many spells a build must record per rank (repertoire / spellbook / familiar). */
PF.spellKnownTargets = function (sc, level) {
  if (!sc || !sc.slots) return null;
  const t = { cantrips: sc.cantrips, ranks: {} };
  if (sc.repertoire) {
    for (let r = 1; r <= 10; r++) if (sc.slots[r - 1]) t.ranks[r] = sc.slots[r - 1];
  } else if (sc.spellbook || sc.familiar) {
    // Spellbook / familiar: 10 cantrips + 5 first-rank at 1st, then two new spells per level
    t.cantrips = Math.max(sc.cantrips, 10);
    const total = 5 + 2 * (level - 1);
    t.total = total;
    for (let r = 1; r <= 10; r++) if (sc.slots[r - 1]) t.ranks[r] = sc.slots[r - 1];
    t.book = true;
  } else {
    // other prepared casters prepare from their whole list; record the day's preparation
    for (let r = 1; r <= 10; r++) if (sc.slots[r - 1]) t.ranks[r] = sc.slots[r - 1];
    t.prepared = true;
  }
  return t;
};
