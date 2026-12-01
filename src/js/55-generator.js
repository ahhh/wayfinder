/* ═══════════════════════════════════════════════════════════════
   generator — seeded random characters and NPCs built with the
   player-character rules.

   Generate legal choices first, derive statistics from those choices,
   then validate independently. Randomness picks *among legal options*;
   it never decides a number on the sheet.

   Each part of the build draws from its own named stream, so a reroll of
   one part (say, feats) leaves every other part bit-for-bit unchanged.
   ═══════════════════════════════════════════════════════════════ */
"use strict";

PF.STREAMS = ["class", "ancestry", "background", "subclass", "attributes", "skills", "feats", "spells", "gear", "identity"];

PF.CORE_DEITIES = ["abadar", "asmodeus", "calistria", "cayden-cailean", "desna", "erastil", "gorum", "gozreh", "iomedae", "irori",
  "lamashtu", "nethys", "norgorber", "pharasma", "rovagug", "sarenrae", "shelyn", "torag", "urgathoa", "zon-kuthon"];

/** Attribute priorities for a key attribute (head is fixed; the tail is shuffled lightly). */
PF.ATTR_PRIORITY = {
  str: ["str", "con", "dex", "wis", "cha", "int"], dex: ["dex", "con", "wis", "str", "cha", "int"],
  con: ["con", "dex", "wis", "str", "cha", "int"], int: ["int", "dex", "con", "wis", "cha", "str"],
  wis: ["wis", "con", "dex", "cha", "int", "str"], cha: ["cha", "dex", "con", "wis", "int", "str"],
};

PF.rarityOk = function (rarity, spec) {
  const allow = spec.rarity || "common";
  if (allow === "any") return rarity !== "unique";
  if (allow === "uncommon") return rarity === "common" || rarity === "uncommon";
  return !rarity || rarity === "common";
};

PF.generate = function (spec) {
  const base = { level: 1, rarity: "common", role: "any", rerolls: {}, ...spec };
  base.seed = String(base.seed || PF.randomSeed());
  let last = null;
  for (let attempt = 0; attempt < 6; attempt++) {
    const seed = attempt === 0 ? base.seed : `${base.seed}~${attempt}`;
    try {
      const out = PF._generateOnce({ ...base, seed });
      out.spec = base;
      out.attempt = attempt;
      if (out.validation.legal) return out;
      last = out;
    } catch (e) {
      last = { ok: false, error: String(e && e.stack || e), spec: base };
    }
  }
  if (last && last.build) { last.ok = false; return last; }
  return { ok: false, failure: { code: "generation-failed", seed: base.seed, message: last ? last.error : "no attempt succeeded" }, spec: base };
};

PF._generateOnce = function (spec) {
  const D = PF.D;
  const L = Math.max(1, Math.min(20, +spec.level || 1));
  const rr = spec.rerolls || {};
  const S = (ns) => PF.rng(spec.seed, `pc:${ns}`, rr[ns] || 0);
  const insp = { pools: {}, choices: [] };
  const role = PF.ROLES[spec.role] || PF.ROLES.any;
  const b = PF.newBuild();
  b.level = L;

  /* class ------------------------------------------------------ */
  const rc = S("class");
  let classPool = D.classes.filter((c) => PF.rarityOk(c.rarity, spec));
  if (role.classes) classPool = classPool.filter((c) => role.classes.includes(c.id));
  const cls = spec.class && D.cls[spec.class] ? D.cls[spec.class] : rc.pick(classPool);
  insp.pools.class = classPool.length;
  b.class = cls.id;
  const keyPref = role.label && /thief|scout|hunter/i.test(role.label) ? "dex" : null;
  b.keyAttr = cls.keys.length > 1 ? (keyPref && cls.keys.includes(keyPref) ? keyPref : rc.pick(cls.keys)) : cls.keys[0] || "str";

  /* subclass, deity, tradition ---------------------------------- */
  const rs = S("subclass");
  for (const sc of cls.subclasses) {
    if (sc.level > L) continue;
    if (sc.deity) {
      let pool = D.deities.filter((d) => d.cat === "deity" && (cls.id !== "cleric" || d.font.length));
      const core = pool.filter((d) => PF.CORE_DEITIES.includes(d.id));
      b.sub.deity = (rs.chance(0.75) && core.length ? rs.pick(core) : rs.pick(pool)).id;
      continue;
    }
    if (sc.static) {
      let opts = sc.static.map((o) => o.value);
      if (sc.key === "divineFont" || /font/i.test(sc.label)) {
        const d = D.deity[b.sub.deity];
        if (d && d.font.length) opts = opts.filter((o) => d.font.includes(o));
      }
      b.sub[sc.key] = rs.pick(opts.length ? opts : sc.static.map((o) => o.value));
      continue;
    }
    let opts = sc.options.filter((o) => D.features[o] && PF.rarityOk(D.features[o].rarity, spec) && (D.features[o].level || 1) <= Math.max(1, sc.level));
    if (cls.id === "champion" && sc.key === "cause" || /cause/i.test(sc.label)) {
      const d = D.deity[b.sub.deity];
      const allowHoly = !!(d && d.sanct && d.sanct.what.includes("holy"));
      const allowUnholy = d && d.sanct && d.sanct.what.includes("unholy");
      opts = opts.filter((o) => { const t = D.features[o].tags; return t.includes("holy") ? allowHoly : t.includes("unholy") ? allowUnholy : true; });
    }
    if (cls.id === "psychic" && /subconscious/i.test(sc.label)) {
      const match = opts.filter((o) => (D.features[o].meta || {}).key === b.keyAttr);
      if (match.length) opts = match;
    }
    if (!opts.length) opts = sc.options;
    b.sub[sc.key] = rs.pick(opts);
    insp.choices.push({ what: sc.label, picked: D.features[b.sub[sc.key]]?.name, of: opts.length });
  }
  const tbl = D.casting[cls.id];
  if (tbl && !tbl.tradition) {
    const hasTrad = Object.values(b.sub).some((v) => D.features[v] && D.features[v].meta && D.features[v].meta.tradition);
    if (!hasTrad) b.tradition = rs.pick(PF.TRADITIONS);
  }

  /* ancestry & heritage ------------------------------------------ */
  const ra = S("ancestry");
  let ancPool = D.ancestries.filter((a) => PF.rarityOk(a.rarity, spec) && a.rm !== false || spec.rarity === "any");
  if (!ancPool.length) ancPool = D.ancestries.filter((a) => PF.rarityOk(a.rarity, spec));
  const anc = spec.ancestry && D.anc[spec.ancestry] ? D.anc[spec.ancestry]
    : ra.weighted(ancPool, (a) => {
      const fixed = a.boosts.filter((x) => x[0] !== "free").map((x) => x[0]);
      let w = 1;
      if (fixed.includes(b.keyAttr)) w += 2;
      if (fixed.includes("con")) w += 0.5;
      if (a.flaws.includes(b.keyAttr)) w *= 0.25;
      if (["human", "elf", "dwarf", "halfling", "gnome", "goblin", "orc", "leshy"].includes(a.id)) w *= 2.5;
      return w;
    });
  insp.pools.ancestry = ancPool.length;
  b.ancestry = anc.id;
  let herPool = (D.heritagesFor[anc.id] || []).filter((h) => PF.rarityOk(h.rarity, spec) && !/\(BB\)/.test(h.name));
  const vers = D.versatileHeritages.filter((h) => PF.rarityOk(h.rarity, spec));
  const her = spec.heritage && D.her[spec.heritage] ? D.her[spec.heritage]
    : (ra.chance(0.08) && vers.length) || !herPool.length ? ra.pick(vers.length ? vers : D.heritagesFor[anc.id]) : ra.pick(herPool);
  b.heritage = her.id;

  /* background --------------------------------------------------- */
  const rb = S("background");
  const bgPool = D.backgrounds.filter((x) => PF.rarityOk(x.rarity, spec) && !/\(BB\)/.test(x.name) && x.skills.length + (x.fx || []).filter((e) => e.t === "choice").length > 0);
  const bg = spec.background && D.bg[spec.background] ? D.bg[spec.background] : rb.weighted(bgPool, (x) => {
    let w = 1;
    if ((x.boosts[0] || []).includes(b.keyAttr)) w += 3;
    if (role.bg && role.bg.some((k) => x.id.includes(k) || x.name.toLowerCase().includes(k))) w += 12;
    if (role.skills && x.skills.some((s) => role.skills.includes(s))) w += 3;
    if (x.rm) w *= 1.5;
    if (x.traits.length) w *= 0.6; // region-locked backgrounds less often
    return w;
  });
  insp.pools.background = bgPool.length;
  b.background = bg.id;

  /* attributes --------------------------------------------------- */
  const rt = S("attributes");
  const head = PF.ATTR_PRIORITY[b.keyAttr] || PF.ATTR_PRIORITY.str;
  const tail = head.slice(2);
  // casters lean toward Dex & Con, the rest of the tail is jittered
  let pri = [head[0], head[1], ...(rt.chance(0.35) ? rt.shuffle(tail) : tail)];
  // martial casters (magus) cast with a different attribute than their key: rank it second
  const castAttr = tbl && tbl.attr && tbl.attr !== b.keyAttr ? tbl.attr : null;
  if (castAttr) pri = [pri[0], castAttr, ...pri.slice(1).filter((a) => a !== castAttr)];
  const fixed = anc.boosts.filter((x) => x[0] !== "free").map((x) => x[0]);
  const useFree = !fixed.includes(b.keyAttr) && (anc.flaws.includes(b.keyAttr) || anc.flaws.includes("con") || rt.chance(0.3));
  if (useFree) {
    b.boosts.ancestryMode = "free";
    b.boosts.ancestry = pri.slice(0, 2);
  } else {
    const nfree = anc.boosts.filter((x) => x[0] === "free").length;
    b.boosts.ancestry = pri.filter((a) => !fixed.includes(a)).slice(0, nfree);
  }
  const bgSlots = bg.boosts.map((x) => (x[0] === "free" ? PF.ATTRS : x));
  const bgPick = [];
  for (const sl of (bgSlots.length ? bgSlots : [PF.ATTRS, PF.ATTRS])) {
    const choice = pri.find((a) => sl.includes(a) && !bgPick.includes(a));
    bgPick.push(choice || sl.find((a) => !bgPick.includes(a)));
  }
  b.boosts.background = bgPick;
  // four free boosts without breaking the +4 cap
  const pre = PF.attributes({ ...b, level: 1, boosts: { ...b.boosts, free: [] } }, 1).mods;
  const freePick = [];
  for (const a of pri) { if (freePick.length === 4) break; if (pre[a] < 4) freePick.push(a); }
  for (const a of PF.ATTRS) { if (freePick.length === 4) break; if (!freePick.includes(a) && pre[a] < 4) freePick.push(a); }
  b.boosts.free = freePick;
  for (const lv of PF.BOOST_LEVELS) if (L >= lv) b.boosts[lv] = pri.slice(0, 4);

  /* languages ---------------------------------------------------- */
  const rl = S("identity");
  {
    const sh0 = PF.derive(b);
    const pool = PF.uniq([...anc.addLangs, ...PF.COMMON_LANGUAGES]).filter((l) => !anc.langs.includes(l));
    b.languages = rl.sample(pool, Math.min(pool.length, sh0.languageSlots));
  }

  /* skills ------------------------------------------------------- */
  const rk = S("skills");
  const wantSkills = new Set([...(role.skills || [])]);
  const attrsNow = PF.attributes(b).mods;
  const signature = new Set(PF.derive(b).autoTrained.trained);
  const skillWeight = (k) => {
    let w = 1 + Math.max(0, attrsNow[D.skills[k]]) * 1.5;
    if (signature.has(k)) w += 4;
    if (wantSkills.has(k)) w += 6;
    if (D.skills[k] === b.keyAttr) w += 2;
    return w;
  };
  PF._fillChoices(b, rk, spec, skillWeight, ["class", "background", "bgfeat", "heritage", "ancestry", "sub:", "cf:"], ["weaponGroups"]);
  {
    const sh1 = PF.derive(b);
    const need = PF.skillPickCount(b, { mods: sh1.attrs }, sh1.autoTrained);
    const trainedNow = new Set(Object.keys(sh1.skills).filter((k) => sh1.skills[k].rank > 0));
    const avail = Object.keys(D.skills).filter((k) => !trainedNow.has(k));
    const picks = [];
    for (let i = 0; i < need && avail.length; i++) {
      const k = rk.weighted(avail.filter((x) => !picks.includes(x)), skillWeight);
      if (k) picks.push(k);
    }
    b.skills.picks = picks;
  }
  // skill increases: concentrate on a few skills, respecting rank caps
  {
    const sh2 = PF.derive({ ...b, level: 1 });
    const rank = {};
    for (const k of Object.keys(D.skills)) rank[k] = sh2.skills[k].rank;
    const focus = Object.keys(D.skills).filter((k) => rank[k] > 0).sort((a, c) => skillWeight(c) - skillWeight(a));
    for (const lv of cls.levels.skillIncrease) {
      if (lv > L) break;
      const cap = PF.maxSkillRank(lv);
      // ranks at this level, including skill raises from class features gained by now
      const at = PF.derive({ ...b, level: lv });
      for (const k of Object.keys(D.skills)) rank[k] = at.skills[k].rank;
      const top = focus.filter((k) => rank[k] < cap).slice(0, 4);
      let k;
      if (top.length && rk.chance(0.82)) k = rk.weighted(top, (x) => skillWeight(x) * (rank[x] + 1));
      else k = rk.weighted(Object.keys(D.skills).filter((x) => rank[x] < cap), skillWeight);
      if (!k) continue;
      b.skills.increases[lv] = k;
      if (!focus.includes(k)) focus.push(k);
    }
  }

  /* gear (before feats: weapon choice feeds weapon-group choices) - */
  const rg = S("gear");
  PF._buyGear(b, rg, spec, insp);

  /* feats -------------------------------------------------------- */
  const rf = S("feats");
  const slots = PF.featSlots(b);
  for (const s of slots) {
    const partial = { ...PF.deepClone(b), level: s.level };
    const shs = PF.derive(partial);
    const ctx = PF.prereqContext(shs);
    const taken = new Map(Object.values(b.feats).map((id) => [id, 0]));
    for (const id of Object.values(b.feats)) taken.set(id, taken.get(id) + 1);
    const bgFeats = new Set((bg.feats || []).map((r) => r.split(":")[1]));
    let pool = PF.D.featsByCat[s.kind === "general" ? "general" : s.kind === "class" ? "class" : s.kind] || [];
    if (s.kind === "general") pool = pool.concat(PF.D.featsByCat.skill || []);
    if (s.kind === "class" && rf.chance(0.04)) pool = PF.D.featsByCat.archetype || pool;
    const cands = pool.filter((f) => {
      if (!PF.rarityOk(f.rarity, spec) || /\(BB\)/.test(f.name)) return false;
      if (!PF.featFitsSlot(f, s.kind, s.level, b)) return false;
      if ((taken.get(f.id) || 0) >= (f.max || 1)) return false;
      if (bgFeats.has(f.id)) return false;
      if (f.traits.includes("dedication")) return false;
      if (!PF._choicesFillable(f)) return false;
      return PF.featPrereqs(f, ctx).status === "ok";
    });
    insp.pools[s.slot] = cands.length;
    if (!cands.length) continue;
    const feat = rf.weighted(cands, (f) => {
      let w = 1 + f.level / Math.max(1, s.level) * 2;
      if (f.rm) w *= 1.6;
      if (f.manual) w *= 0.6;
      if (s.kind === "skill" || s.kind === "general") {
        const txt = (f.pre || []).join(" ").toLowerCase();
        for (const k of wantSkills) if (txt.includes(k)) w += 3;
        if (/assurance|untrained improvisation|toughness|fleet|incredible initiative|canny acumen|battle medicine|cat fall|quick jump/i.test(f.name)) w += 1.5;
      }
      if (f.traits.includes("archetype")) w *= 0.5;
      return w;
    });
    b.feats[s.slot] = feat.id;
    PF._fillChoices(b, rf, spec, skillWeight, [`feat:${s.slot}`]);
  }
  // choices on class features gained later (weapon mastery group etc.)
  PF._fillChoices(b, rs, spec, skillWeight, ["cf:", "sub:", "class", "bgfeat", "background"]);
  PF._reconcileSkills(b, rk, skillWeight);

  /* spells ------------------------------------------------------- */
  const rp = S("spells");
  PF._chooseSpells(b, rp, spec);

  /* identity ----------------------------------------------------- */
  const ri = S("identity");
  const nm = PF.makeName(ri, anc.id);
  const pers = PF.makePersonality(ri, anc.id);
  pers.age = PF.ageFor(ri, anc.id);
  b.name = spec.name || nm.full;
  b.details = { ...pers, role: role.label, npc: spec.role && spec.role !== "any" ? role.label : "" };

  const sheet = PF.derive(b);
  const validation = PF.validate(b, sheet);
  insp.streams = PF.STREAMS.map((n) => `pc:${n}#${rr[n] || 0}`);
  return { ok: validation.legal, build: b, sheet, validation, inspector: insp, seed: spec.seed };
};

/** Can the generator answer every ChoiceSet on this feat? */
PF._choicesFillable = function (f) {
  for (const e of f.fx || []) {
    if (e.t !== "choice") continue;
    if (e.options && e.options.length) continue;
    if (e.config === "skills" || e.config === "weaponGroups" || e.config === "attributes") continue;
    return false;
  }
  return true;
};

PF.WEAPON_GROUPS = ["axe", "bomb", "bow", "brawling", "club", "crossbow", "dart", "firearm", "flail", "hammer", "knife", "pick", "polearm", "shield", "sling", "spear", "sword"];

/** Fill unanswered ChoiceSets on sources whose key starts with one of `prefixes`. */
/** After every other choice is made, make the free skill picks fit exactly:
 *  drop picks that later became automatic, top up to the required count. */
PF._reconcileSkills = function (b, r, skillWeight) {
  const D = PF.D;
  for (let pass = 0; pass < 3; pass++) {
    // what the character is trained in without any picks (skill increases left out, they need a trained skill first)
    const sh = PF.derive({ ...b, skills: { ...b.skills, picks: [], increases: {} } });
    const need = PF.skillPickCount(b, { mods: sh.attrs }, sh.autoTrained);
    const auto = new Set(sh.autoTrained.trained);
    const already = (k) => auto.has(k) || !!(sh.skills[k] && sh.skills[k].rank); // incl. training from feats
    let picks = (b.skills.picks || []).filter((k) => !already(k));
    picks = PF.uniq(picks).slice(0, need);
    const avail = Object.keys(D.skills).filter((k) => !already(k) && !picks.includes(k));
    while (picks.length < need && avail.length) {
      const k = r.weighted(avail, skillWeight);
      picks.push(k);
      avail.splice(avail.indexOf(k), 1);
    }
    const same = picks.length === b.skills.picks.length && picks.every((k, i) => k === b.skills.picks[i]);
    b.skills.picks = picks;
    if (same) break;
  }
};

PF._fillChoices = function (b, r, spec, skillWeight, prefixes, skipConfig = []) {
  const D = PF.D;
  for (let pass = 0; pass < 3; pass++) {
    const sh = PF.derive(b);
    let changed = false;
    for (const s of sh.sources) {
      if (!prefixes.some((p) => s.key === p || s.key.startsWith(p))) continue;
      for (const e of s.fx) {
        if (e.t !== "choice") continue;
        const cur = (b.choices[s.key] || {})[e.flag];
        if (cur !== undefined) continue;
        if (e.config && skipConfig.includes(e.config)) continue;
        const cls0 = D.cls[b.class];
        if (cls0 && cls0.subclasses.some((sc) => `cf:${sc.feature}` === s.key && sc.key === e.flag)) continue;
        let v;
        // skills already chosen on this same source this pass (Natural Skill's two picks must differ)
        const chosenHere = new Set(Object.values(b.choices[s.key] || {}).filter((x) => typeof x === "string"));
        const freeSkill = (k) => !(sh.skills[k] && sh.skills[k].rank) && !chosenHere.has(k);
        if (e.options && e.options.length) {
          const opts = e.options.filter((o) => o.value !== null && o.value !== undefined);
          const skillOpts = opts.filter((o) => D.skills[o.value] && freeSkill(o.value));
          if (skillOpts.length) v = r.weighted(skillOpts, (o) => skillWeight(o.value)).value;
          else if (opts.length) v = r.pick(opts).value;
        } else if (e.config === "skills") {
          let un = Object.keys(D.skills).filter(freeSkill);
          if (!un.length) un = Object.keys(D.skills).filter((k) => !chosenHere.has(k));
          v = r.weighted(un, skillWeight);
        } else if (e.config === "weaponGroups") {
          const main = (b.gear || []).map((g) => D.item[g.id]).find((it) => it && it.type === "weapon");
          v = main && main.w.group ? main.w.group : r.pick(PF.WEAPON_GROUPS);
        } else if (e.config === "attributes") {
          v = r.pick(PF.ATTRS);
        } else if (e.tags && e.tags.length) {
          const pool = Object.values(D.features).filter((f) => e.tags.some((t) => f.tags.includes(t)));
          if (pool.length) v = "feature:" + r.pick(pool).id;
        }
        if (v !== undefined) { (b.choices[s.key] = b.choices[s.key] || {})[e.flag] = v; changed = true; }
      }
    }
    if (!changed) break;
  }
};

/* ── equipment ───────────────────────────────────────────────── */
PF.baseItems = function (type) {
  return PF.D.items.filter((i) => i.type === type && i.level === 0 && i.rarity === "common" && i.price > 0 && !i.traits.includes("magical") && i.rm !== false);
};

PF._buyGear = function (b, r, spec, insp) {
  const D = PF.D, L = b.level;
  const sh = PF.derive(b);
  const m = sh.attrs, rk = (k) => sh.ranks[k] || 0;
  const cls = D.cls[b.class];
  const gear = [];
  const budget = D.wealth[String(L)].lump * 100;
  let money = budget;
  // ammunition is priced per bundle of 10 (as the sheet's wealth total counts it)
  const cost = (it, qty = 1) => it.price * (it.type === "ammo" ? Math.ceil(qty / 10) : qty);
  const buy = (it, extra = {}) => { if (!it) return null; const g = { id: it.id, qty: 1, ...extra }; gear.push(g); money -= cost(it, g.qty); return g; };
  const byName = (n) => D.items.find((i) => i.name === n);

  // armor: best AC we're trained to wear
  const armors = PF.baseItems("armor").concat(D.items.filter((i) => i.id === "explorers-clothing"));
  let best = null, bestScore = -99;
  for (const a of armors) {
    const cat = a.a.cat;
    if (!rk(`defense:${cat}`)) continue;
    if (cls.id === "monk" && cat !== "unarmored") continue;
    if (a.price > money * 0.6 && a.price > 200) continue;
    const dex = Math.min(m.dex, a.a.dex === null || a.a.dex === undefined ? 99 : a.a.dex);
    let score = a.a.ac + dex + PF.profBonus(rk(`defense:${cat}`), L);
    if (a.a.str && m.str < a.a.str) score -= 0.7 + (a.a.speed ? 0.5 : 0);
    if (a.a.check && (m.str < (a.a.str || 0))) score -= 0.2;
    score += r.float() * 0.3 - a.bulk * 0.05 + (/Player Core/.test(a.src) ? 0.45 : 0);
    if (score > bestScore) { bestScore = score; best = a; }
  }
  const armorG = buy(best || byName("Explorer's Clothing"));

  // primary weapon
  const melee = b.keyAttr === "str" || (b.keyAttr === "dex" && !["ranger", "gunslinger"].includes(cls.id) && r.chance(0.6));
  const weapons = PF.baseItems("weapon").filter((w) => w.w && w.w.die && !w.traits.includes("unarmed") || w.id === "handwraps-of-mighty-blows");
  const usable = weapons.filter((w) => {
    const cat = w.w.cat;
    if (!["simple", "martial", "advanced"].includes(cat)) return false;
    const rr = rk(`attack:${cat}`);
    if (!rr) return false;
    if (cls.id === "gunslinger") return w.w.group === "firearm" || w.w.group === "crossbow";
    if (w.w.group === "firearm" && !r.chance(0.1)) return false;
    if (melee) return !w.w.range || PF.weaponTrait(w.traits, "thrown");
    return !!w.w.range && !PF.weaponTrait(w.traits, "thrown") && w.w.group !== "bomb";
  });
  const caster = cls.caster && !["magus", "summoner"].includes(cls.id);
  const noWeapon = ["monk", "kineticist"].includes(cls.id);
  const shieldUser = sh.sources.some((s) => s.obj.id === "shield-block") && melee && !caster && r.chance(0.55);
  let main = null;
  if (!noWeapon && usable.length) {
    const dieN = (w) => +String(w.w.die).slice(1);
    const scored = usable.map((w) => {
      let s = dieN(w);
      const th = PF.weaponTrait(w.traits, "two-hand");
      if (w.w.hands === 2) s += shieldUser ? -20 : 1;
      if (th) s = Math.max(s, +String(th).slice(1) - 1);
      if (b.keyAttr === "dex" && melee) s += w.traits.includes("finesse") ? 5 : -8;
      if (w.traits.includes("agile")) s += 1;
      if (caster) s = (w.w.cat === "simple" ? 4 : 0) + (w.traits.includes("finesse") ? 1 : 0) + r.float() * 3;
      s += w.w.cat === "advanced" ? -3 : 0;
      s += /Player Core/.test(w.src) ? 2.5 : 0;
      return { w, s: s + r.float() * 2.5 };
    }).sort((a, c) => c.s - a.s);
    main = scored[Math.min(scored.length - 1, r.int(0, 3))].w;
    if (main.price <= money) buy(main);
    else main = null;
  }
  if (shieldUser) buy(byName("Steel Shield") || byName("Wooden Shield"));
  // a ranged backup for melee martials, a dagger for everyone else
  if (main && melee && !caster && r.chance(0.6)) {
    const backups = usable.length ? weapons.filter((w) => w.w.range && rk(`attack:${w.w.cat}`) && w.price <= money && w.w.group !== "firearm" && w.w.group !== "bomb") : [];
    if (backups.length) buy(r.pick(backups.slice(0, 12)));
  } else if (!noWeapon && r.chance(0.5)) buy(byName("Dagger"));
  // ammunition
  for (const g of gear.slice()) {
    const it = D.item[g.id];
    if (it.type !== "weapon" || !it.w.range || PF.weaponTrait(it.traits, "thrown")) continue;
    const ammo = it.w.group === "bow" ? "Arrows" : it.w.group === "crossbow" ? "Bolts" : it.w.group === "firearm" ? "Rounds (Pistol)" : it.w.group === "sling" ? "Sling Bullets" : null;
    const am = ammo && (byName(ammo) || D.items.find((i) => i.type === "ammo" && i.name.startsWith(ammo.split(" ")[0])));
    if (am && cost(am, 20) <= money) buy(am, { qty: 20 });
  }
  // kit and tools
  for (const n of ["Backpack", "Bedroll", "Flint and Steel", "Rations", "Rope", "Torch", "Waterskin"]) {
    const it = byName(n) || D.items.find((i) => i.name.startsWith(n));
    if (it && it.price <= money) buy(it, n === "Torch" || n === "Rations" ? { qty: n === "Torch" ? 5 : 2 } : {});
  }
  const tools = [];
  if (rk("skill:medicine")) tools.push("Healer's Toolkit");
  if (rk("skill:thievery")) tools.push("Thieves' Toolkit");
  if (rk("skill:crafting") && /alchemist|inventor|runesmith/.test(cls.id)) tools.push(cls.id === "alchemist" ? "Alchemist's Toolkit" : "Repair Toolkit");
  if (/cleric|champion/.test(cls.id)) tools.push("Religious Symbol (Wooden)");
  if (/wizard|magus/.test(cls.id)) tools.push("Spellbook (Blank)");
  if (rk("skill:performance") && cls.id === "bard") tools.push("Musical Instrument (Handheld)");
  for (const n of tools) {
    const it = byName(n) || D.items.find((i) => i.name.startsWith(n.split(" (")[0]) && i.level === 0);
    if (it && it.price <= money) buy(it);
  }

  // fundamental runes by level, in priority order, while affordable
  const R = PF.RUNES;
  const weaponG = gear.find((g) => D.item[g.id].type === "weapon");
  const plan = [];
  if (weaponG && !caster) {
    for (const t of [1, 2, 3]) if (R.weaponPotency[t] && R.weaponPotency[t].level <= L) plan.push(["potency", weaponG, t]);
    for (const t of [1, 2, 3]) if (R.striking[t] && R.striking[t].level <= L) plan.push(["striking", weaponG, t]);
  }
  if (armorG) {
    for (const t of [1, 2, 3]) if (R.armorPotency[t] && R.armorPotency[t].level <= L) plan.push(["apotency", armorG, t]);
    for (const t of [1, 2, 3]) if (R.resilient[t] && R.resilient[t].level <= L) plan.push(["resilient", armorG, t]);
  }
  // buy the strongest tier of each rune type that fits, highest-impact first
  const tiers = {};
  for (const [kind, g, t] of plan) tiers[kind] = { g, t };
  for (const kind of ["potency", "striking", "apotency", "resilient"]) {
    const x = tiers[kind];
    if (!x) continue;
    for (let t = x.t; t >= 1; t--) {
      const table = kind === "potency" ? R.weaponPotency : kind === "striking" ? R.striking : kind === "apotency" ? R.armorPotency : R.resilient;
      if (table[t].price <= money) {
        money -= table[t].price;
        if (kind === "potency" || kind === "apotency") x.g.potency = t; else x.g[kind] = t;
        break;
      }
    }
  }
  // healing potions with what's left (keep some coin)
  const potions = D.items.filter((i) => /^Healing Potion \(/.test(i.name) && i.level <= L).sort((a, c) => c.level - a.level);
  if (potions.length) {
    const p = potions.find((x) => x.price * 2 <= money * 0.5);
    if (p) buy(p, { qty: 2 });
  }
  b.gear = gear;
  b.coins = money;
  insp.gear = { budget, left: money };
};

/* ── spells ──────────────────────────────────────────────────── */
PF._chooseSpells = function (b, r, spec) {
  const D = PF.D;
  const sh = PF.derive(b);
  const sc = sh.spellcasting;
  if (!sc || !sc.slots) return;
  const tgt = PF.spellKnownTargets(sc, b.level);
  const trad = sc.tradition;
  if (!trad) return;
  const list = D.spellList[trad].filter((s) => PF.rarityOk(s.rarity, spec) && s.rm !== false);
  const grantedIds = new Set((sc.granted || []).map((g) => g.id));
  const cantrips = list.filter((s) => s.cantrip && !grantedIds.has(s.id));
  b.spells.cantrips = r.sample(cantrips, tgt.cantrips).map((s) => s.id);
  b.spells.known = {};
  const perRank = {};
  for (let rr = 1; rr <= 10; rr++) perRank[rr] = tgt.ranks[rr] || 0;
  if (tgt.book) {
    let total = Object.values(perRank).reduce((a, c) => a + c, 0);
    let rr = sc.maxRank;
    while (total < tgt.total && sc.maxRank > 0) { perRank[rr]++; total++; rr = rr <= 1 ? sc.maxRank : rr - 1; }
  }
  const used = new Set();
  for (let rr = 1; rr <= 10; rr++) {
    const n = perRank[rr];
    if (!n) continue;
    let pool = list.filter((s) => !s.cantrip && s.rank === rr && !used.has(s.id) && !grantedIds.has(s.id));
    if (pool.length < n) pool = pool.concat(list.filter((s) => !s.cantrip && s.rank < rr && !used.has(s.id) && !grantedIds.has(s.id)));
    const pick = r.sample(pool, n);
    pick.forEach((s) => used.add(s.id));
    b.spells.known[rr] = pick.map((s) => s.id);
  }
};

/* ── NPC Core stat blocks ─────────────────────────────────────── */
PF.npcGroups = function () {
  return PF.uniq(PF.D.npcs.map((n) => n.group)).sort();
};

PF.pickNpc = function (spec) {
  const r = PF.rng(spec.seed || PF.randomSeed(), "npc:pick", spec.reroll || 0);
  let pool = PF.D.npcs.filter((n) => (!spec.group || n.group === spec.group) && n.group !== "creature companions");
  if (spec.minLevel !== undefined) pool = pool.filter((n) => n.level >= spec.minLevel);
  if (spec.maxLevel !== undefined) pool = pool.filter((n) => n.level <= spec.maxLevel);
  if (spec.q) { const q = spec.q.toLowerCase(); pool = pool.filter((n) => n.name.toLowerCase().includes(q) || n.traits.some((t) => t.includes(q))); }
  if (!pool.length) return null;
  return r.pick(pool);
};

/** NPC Core elite / weak adjustment (NPC Core pg. 5, checked against AoN). */
PF.adjustNpc = function (npc, mode) {
  if (!mode || mode === "normal") return npc;
  const e = mode === "elite" ? 1 : -1;
  const n = PF.deepClone(npc);
  const L0 = npc.level;
  const hpDelta = e > 0 ? (L0 <= 1 ? 10 : L0 <= 4 ? 15 : L0 <= 19 ? 20 : 30) : (L0 <= 2 ? -10 : L0 <= 5 ? -15 : L0 <= 20 ? -20 : -30);
  n.level = e > 0 ? (L0 <= 0 ? L0 + 2 : L0 + 1) : (L0 === 1 ? L0 - 2 : L0 - 1);
  n.ac += 2 * e; n.perception += 2 * e; n.hp = Math.max(1, n.hp + hpDelta);
  for (const k in n.saves) n.saves[k] += 2 * e;
  for (const k in n.skills) n.skills[k] += 2 * e;
  for (const l of n.lores) l.mod += 2 * e;
  for (const s of n.strikes) {
    s.bonus += 2 * e;
    s.dmg = s.dmg.replace(/^(\d+d\d+)([+-]\d+)?/, (all, dice, mod) => {
      const v = (mod ? parseInt(mod, 10) : 0) + 2 * e;
      return v ? `${dice}${v > 0 ? "+" : ""}${v}` : dice;
    });
  }
  for (const c of n.casting) { if (c.dc) c.dc += 2 * e; if (c.atk) c.atk += 2 * e; }
  const bump = (t) => String(t || "").replace(/([+-])(\d+)/g, (m, sg, d) => { const v = (sg === "-" ? -1 : 1) * +d + 2 * e; return (v >= 0 ? "+" : "") + v; });
  n.saveNote = bump(n.saveNote);
  n.acNote = String(n.acNote || "").replace(/\b(\d+)\b/g, (m, d) => String(+d + 2 * e));
  n.adjusted = mode;
  n.name = `${mode === "elite" ? "Elite" : "Weak"} ${npc.name}`;
  return n;
};
