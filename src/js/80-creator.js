/* ═══════════════════════════════════════════════════════════════
   creator — step-by-step character builder (levels 1–20)
   ═══════════════════════════════════════════════════════════════ */
"use strict";

PF.C = {
  build: null, step: "ancestry", showUncommon: false,
  load() {
    this.build = PF.store.get("draft", null) || PF.newBuild();
    PF.migrateBuild(this.build);
    this.step = PF.store.get("draft-step", "ancestry");
  },
  save() { PF.store.set("draft", this.build); PF.store.set("draft-step", this.step); },
  /** mutate the build, then re-render */
  update(fn, opts = {}) { fn(this.build); this.save(); if (!opts.quiet) PF.renderCreator(); else PF.renderRail(); },
};

PF.migrateBuild = function (b) {
  const nb = PF.newBuild();
  for (const k of Object.keys(nb)) if (b[k] === undefined) b[k] = nb[k];
  for (const k of Object.keys(nb.boosts)) if (b.boosts[k] === undefined) b.boosts[k] = nb.boosts[k];
  for (const k of Object.keys(nb.skills)) if (b.skills[k] === undefined) b.skills[k] = nb.skills[k];
  b.spells = b.spells || { cantrips: [], known: {} };
  b.spells.known = b.spells.known || {};
  return b;
};

PF.STEPS = [
  { id: "ancestry", label: "Ancestry & heritage", areas: ["Ancestry", "Heritage"] },
  { id: "background", label: "Background", areas: ["Background"] },
  { id: "class", label: "Class", areas: ["Class"] },
  { id: "attributes", label: "Attribute boosts", areas: ["Attributes"] },
  { id: "skills", label: "Skills & languages", areas: ["Skills", "Languages"] },
  { id: "feats", label: "Feats", areas: ["Feats"] },
  { id: "spells", label: "Spells", areas: ["Spells"], caster: true },
  { id: "equipment", label: "Equipment", areas: ["Equipment"] },
  { id: "details", label: "Name & personality", areas: [] },
  { id: "sheet", label: "Character sheet", areas: [] },
];

PF.viewCreate = function (root, params) {
  if (!PF.C.build) PF.C.load();
  if (params && params.get("class") && PF.D.cls[params.get("class")]) {
    const b = PF.C.build;
    if (b.class !== params.get("class")) {
      const fresh = !b.ancestry && !b.background;
      PF.setClass(b, params.get("class"));
      PF.C.step = fresh ? "ancestry" : "class";
      PF.C.save();
    }
    history.replaceState(null, "", "#/create");
  }
  root.innerHTML = `<div class="creator">
    <nav class="steps-rail" aria-label="Creation steps"><ol id="steps"></ol>
      <div class="rail-tools">
        <button type="button" class="btn small" id="c-new">Start a new character</button>
        <button type="button" class="btn small" id="c-import">Import JSON</button>
      </div></nav>
    <section class="stage" id="stage" aria-live="polite"></section>
    <aside class="live" id="live" aria-label="Live summary"></aside>
  </div>`;
  PF.$("#c-new").onclick = () => {
    if (PF.C.build.ancestry || PF.C.build.class) { if (!confirm("Start over? The current draft is replaced (saved characters are kept).")) return; }
    PF.C.build = PF.newBuild(); PF.C.step = "ancestry"; PF.C.save(); PF.renderCreator();
  };
  PF.$("#c-import").onclick = () => PF.showIO("Import a character", "Paste a character exported from this tool (JSON).", "", true, (txt) => PF.importBuild(txt));
  PF.renderCreator();
};

PF.importBuild = function (txt) {
  try {
    let o = JSON.parse(txt);
    if (o.build) o = o.build;
    if (!o || typeof o !== "object" || !("level" in o)) throw new Error("not a character");
    PF.C.build = PF.migrateBuild(o);
    PF.C.step = "sheet";
    PF.C.save();
    location.hash = "#/create";
    PF.renderCreator();
    PF.toast("Character imported");
    return true;
  } catch (e) { PF.toast("That text isn't a character export from this tool", "bad"); return false; }
};

PF.setClass = function (b, id) {
  const c = PF.D.cls[id];
  b.class = id;
  b.keyAttr = c.keys.length === 1 ? c.keys[0] : null;
  b.sub = {};
  b.tradition = null;
  for (const k of Object.keys(b.feats)) if (k.startsWith("class-")) delete b.feats[k];
  for (const k of Object.keys(b.choices)) if (k.startsWith("cf:") || k.startsWith("sub:") || k === "class") delete b.choices[k];
  b.spells = { cantrips: [], known: {} };
};

PF.renderCreator = function () {
  const b = PF.C.build;
  const sh = PF.derive(b);
  const v = PF.validate(b, sh);
  PF.C.sh = sh; PF.C.v = v;
  const isCaster = !!(sh.spellcasting && sh.spellcasting.slots);
  const steps = PF.STEPS.filter((s) => !s.caster || isCaster);
  if (!steps.some((s) => s.id === PF.C.step)) PF.C.step = "ancestry";
  PF.$("#steps").innerHTML = steps.map((s, i) => {
    const errs = v.errors.filter((e) => s.areas.includes(e.area)).length;
    const todo = v.todo.filter((e) => s.areas.includes(e.area)).length;
    const state = errs ? "bad" : todo ? "todo" : s.areas.length ? "done" : "";
    return `<li><button type="button" class="step ${state}" data-step="${s.id}" aria-current="${PF.C.step === s.id ? "step" : "false"}">
      <span class="n">${i + 1}</span><span class="l">${s.label}</span><span class="st" aria-label="${state === "bad" ? "has problems" : state === "todo" ? "choices left" : state === "done" ? "complete" : ""}">${state === "bad" ? "!" : state === "todo" ? todo : state === "done" ? "✓" : ""}</span></button></li>`;
  }).join("");
  PF.$("#steps").onclick = (e) => { const s = e.target.closest("[data-step]"); if (s) { PF.C.step = s.dataset.step; PF.C.save(); PF.renderCreator(); PF.$("#stage").scrollTop = 0; window.scrollTo({ top: 0 }); } };
  const stage = PF.$("#stage");
  const fn = PF.stepViews[PF.C.step];
  const idx = steps.findIndex((s) => s.id === PF.C.step);
  stage.innerHTML = `<div class="stage-top"><h1 class="page-h">${steps[idx].label}</h1>
    <label class="fld inline lvl"><span>Level</span><select id="c-level">${Array.from({ length: 20 }, (_, i) => `<option ${b.level === i + 1 ? "selected" : ""}>${i + 1}</option>`).join("")}</select></label></div>
    <div id="step-body"></div>
    <nav class="step-nav">${idx > 0 ? `<button type="button" class="btn" data-go="${steps[idx - 1].id}">Back: ${steps[idx - 1].label}</button>` : "<span></span>"}
    ${idx < steps.length - 1 ? `<button type="button" class="btn primary" data-go="${steps[idx + 1].id}">Next: ${steps[idx + 1].label}</button>` : ""}</nav>`;
  PF.$("#c-level").onchange = (e) => PF.C.update((bb) => { bb.level = +e.target.value; });
  stage.querySelector(".step-nav").onclick = (e) => { const g = e.target.closest("[data-go]"); if (g) { PF.C.step = g.dataset.go; PF.C.save(); PF.renderCreator(); window.scrollTo({ top: 0 }); } };
  fn(PF.$("#step-body"), b, sh, v);
  PF.renderRail();
};

PF.renderRail = function () {
  const b = PF.C.build;
  const sh = PF.derive(b), v = PF.validate(b, sh);
  const live = PF.$("#live");
  if (!live) return;
  const s = (n) => PF.sign(n);
  live.innerHTML = `<div class="mini">
    <p class="mini-name">${PF.esc(b.name || "Unnamed")}</p>
    <p class="small dim">${[sh.anc && sh.anc.name, sh.cls && sh.cls.name, `level ${b.level}`].filter(Boolean).join(" ")}</p>
    <dl class="mini-stats">
      <div><dt>HP</dt><dd>${sh.hp.total}</dd></div><div><dt>AC</dt><dd>${sh.ac.total}</dd></div>
      <div><dt>Fort</dt><dd>${s(sh.saves.fortitude.total)}</dd></div><div><dt>Ref</dt><dd>${s(sh.saves.reflex.total)}</dd></div>
      <div><dt>Will</dt><dd>${s(sh.saves.will.total)}</dd></div><div><dt>Perc</dt><dd>${s(sh.perception.total)}</dd></div>
    </dl>
    <p class="mini-attrs">${PF.ATTRS.map((a) => `<span><small>${a}</small>${s(sh.attrs[a])}</span>`).join("")}</p>
  </div>
  <div class="checklist">
    <p class="ck-h">${v.complete ? `<span class="ok">Ready to play</span>` : v.legal ? `${v.todo.length} choice${v.todo.length === 1 ? "" : "s"} left` : `<span class="bad">${v.errors.length} rule problem${v.errors.length === 1 ? "" : "s"}</span>`}</p>
    <ul>${v.errors.map((e) => `<li class="bad"><b>${e.area}</b> ${PF.esc(e.msg)}</li>`).join("")}${v.todo.slice(0, 12).map((e) => `<li class="todo"><b>${e.area}</b> ${PF.esc(e.msg)}</li>`).join("")}${v.todo.length > 12 ? `<li class="todo dim">…and ${v.todo.length - 12} more</li>` : ""}</ul>
    ${v.warnings.length ? `<details><summary>${v.warnings.length} note${v.warnings.length === 1 ? "" : "s"}</summary><ul>${v.warnings.map((e) => `<li class="warn"><b>${e.area}</b> ${PF.esc(e.msg)}</li>`).join("")}</ul></details>` : ""}
  </div>`;
};

/* ── shared bits ──────────────────────────────────────────────── */
PF.optionCard = function ({ id, name, sub, desc, selected, tag, ref }) {
  return `<li><button type="button" class="opt${selected ? " sel" : ""}" data-id="${PF.esc(id)}" aria-pressed="${!!selected}">
    <span class="opt-name">${PF.esc(name)}${tag ? ` <span class="tag${/uncommon|rare/.test(tag) ? " rare" : ""}">${PF.esc(tag)}</span>` : ""}</span>
    ${sub ? `<span class="opt-sub">${sub}</span>` : ""}${desc ? `<span class="opt-desc">${PF.esc(desc)}</span>` : ""}</button>
    ${ref ? `<button type="button" class="ghost info" data-info="${PF.esc(ref)}">Read</button>` : ""}</li>`;
};
PF.bindOptions = function (el, onPick) {
  el.addEventListener("click", (e) => {
    const info = e.target.closest("[data-info]");
    if (info) { PF.openRef(info.dataset.info); return; }
    const o = e.target.closest(".opt[data-id]");
    if (o) onPick(o.dataset.id);
  });
};
PF.boostText = (boosts) => boosts.map((x) => (x[0] === "free" ? "free" : x.map((a) => PF.ATTR_NAME[a]).join(" or "))).join(", ");

/** Rule-element choices for sources matching `test`, as form controls. */
PF.choiceControls = function (b, sh, test) {
  const D = PF.D, cls = sh.cls;
  const rows = [];
  for (const s of sh.sources) {
    if (!test(s)) continue;
    for (const e of s.fx) {
      if (e.t !== "choice") continue;
      if (cls && cls.subclasses.some((sc) => `cf:${sc.feature}` === s.key && sc.key === e.flag)) continue;
      let opts = null;
      if (e.options && e.options.length) opts = e.options.map((o) => ({ value: o.value, label: o.label + (D.skills[o.value] && sh.skills[o.value] && sh.skills[o.value].rank && (b.choices[s.key] || {})[e.flag] !== o.value ? " (already trained)" : "") }));
      else if (e.config === "skills") opts = Object.keys(D.skills).map((k) => ({ value: k, label: PF.cap(k) + (sh.skills[k].rank && (b.choices[s.key] || {})[e.flag] !== k ? " (already trained)" : "") }));
      else if (e.config === "weaponGroups") opts = PF.WEAPON_GROUPS.map((g) => ({ value: g, label: PF.cap(g) }));
      else if (e.config === "attributes") opts = PF.ATTRS.map((a) => ({ value: a, label: PF.ATTR_NAME[a] }));
      else if (e.tags && e.tags.length) opts = Object.values(D.features).filter((f) => e.tags.some((t) => f.tags.includes(t))).sort(PF.by("name")).map((f) => ({ value: "feature:" + f.id, label: f.name }));
      const cur = (b.choices[s.key] || {})[e.flag];
      if (!opts) { rows.push(`<div class="choice"><span>${PF.esc(s.name)}: ${PF.esc(PF.choiceLabel(e))}</span><span class="dim small">Decide this at the table; it doesn't change the numbers here.</span></div>`); continue; }
      rows.push(`<label class="choice"><span>${PF.esc(s.name)} <small class="dim">${PF.esc(PF.choiceLabel(e))}</small></span>
        <select data-ckey="${PF.esc(s.key)}" data-flag="${PF.esc(e.flag)}"><option value="">Choose…</option>${opts.map((o) => `<option value="${PF.esc(o.value)}" ${cur === o.value ? "selected" : ""}>${PF.esc(o.label)}</option>`).join("")}</select></label>`);
    }
  }
  return rows.join("");
};
PF.bindChoices = function (el) {
  el.addEventListener("change", (e) => {
    const s = e.target.closest("select[data-ckey]");
    if (!s) return;
    PF.C.update((b) => {
      const k = s.dataset.ckey;
      b.choices[k] = b.choices[k] || {};
      if (s.value) b.choices[k][s.dataset.flag] = s.value; else delete b.choices[k][s.dataset.flag];
    });
  });
};

/* ── steps ────────────────────────────────────────────────────── */
PF.stepViews = {};

PF.stepViews.ancestry = function (el, b, sh) {
  const D = PF.D;
  const showAll = PF.C.showUncommon;
  const ancs = D.ancestries.filter((a) => showAll || a.rarity === "common" || a.id === b.ancestry);
  el.innerHTML = `<p class="lede">Your ancestry sets your Hit Points, size, Speed, languages and some attribute boosts. Your heritage adds one more trait from your lineage.</p>
    <label class="chk"><input type="checkbox" id="unc" ${showAll ? "checked" : ""}> Show uncommon and rare ancestries (need GM access)</label>
    <ul class="opts" id="anc-list">${ancs.map((a) => PF.optionCard({ id: a.id, name: a.name, selected: b.ancestry === a.id,
      tag: a.rarity !== "common" ? a.rarity : "", sub: `${a.hp} HP · ${PF.SIZE_NAME[a.size]} · ${a.speed} ft · boosts ${PF.boostText(a.boosts)}${a.flaws.length ? ` · flaw ${a.flaws.map((f) => PF.ATTR_NAME[f]).join(", ")}` : ""}${a.vision !== "normal" ? ` · ${PF.title(a.vision)}` : ""}`,
      desc: PF.firstSentence(a.desc, 160) })).join("")}</ul>
    <div id="her-box"></div>`;
  PF.$("#unc").onchange = (e) => { PF.C.showUncommon = e.target.checked; PF.renderCreator(); };
  PF.bindOptions(PF.$("#anc-list"), (id) => PF.C.update((bb) => {
    if (bb.ancestry === id) return;
    bb.ancestry = id;
    if (bb.heritage && D.her[bb.heritage] && D.her[bb.heritage].ancestry) bb.heritage = null;
    bb.boosts.ancestry = []; bb.boosts.flaws = [];
    bb.languages = [];
    for (const k of Object.keys(bb.feats)) if (k.startsWith("ancestry-")) delete bb.feats[k];
  }));
  if (b.ancestry) {
    const own = (D.heritagesFor[b.ancestry] || []).filter((h) => showAll || (h.rarity === "common" && !/\(BB\)/.test(h.name)) || h.id === b.heritage);
    const vers = D.versatileHeritages.filter((h) => showAll || h.rarity === "common" || h.id === b.heritage);
    PF.$("#her-box").innerHTML = `<h2 class="sec-h">${D.anc[b.ancestry].name} heritages</h2>
      <ul class="opts compact" id="her-list">${own.map((h) => PF.optionCard({ id: h.id, name: h.name, selected: b.heritage === h.id, tag: h.rarity !== "common" ? h.rarity : "", desc: PF.firstSentence(h.desc, 170), ref: "heritage:" + h.id })).join("")}</ul>
      <details ${b.heritage && !D.her[b.heritage]?.ancestry ? "open" : ""}><summary>Versatile heritages (${vers.length}) — available to any ancestry</summary>
      <ul class="opts compact" id="vher-list">${vers.map((h) => PF.optionCard({ id: h.id, name: h.name, selected: b.heritage === h.id, tag: h.rarity !== "common" ? h.rarity : "", desc: PF.firstSentence(h.desc, 170), ref: "heritage:" + h.id })).join("")}</ul></details>
      <div class="choices" id="her-ch">${PF.choiceControls(b, sh, (s) => s.key === "heritage" || s.key === "ancestry" || s.kind === "afeature")}</div>`;
    const pick = (id) => PF.C.update((bb) => { bb.heritage = id; delete bb.choices.heritage; });
    PF.bindOptions(PF.$("#her-list"), pick);
    PF.bindOptions(PF.$("#vher-list"), pick);
    PF.bindChoices(PF.$("#her-ch"));
  }
};

PF.stepViews.background = function (el, b, sh) {
  const D = PF.D;
  const st = PF.C.bgFilter || (PF.C.bgFilter = { q: "", region: false });
  el.innerHTML = `<p class="lede">Your background is what you did before adventuring. It gives two attribute boosts, a trained skill, a Lore skill and a skill feat.</p>
    <div class="feat-tools"><label class="fld inline"><span>Search ${D.backgrounds.length} backgrounds</span><input id="bq" type="search" value="${PF.esc(st.q)}" placeholder="Name, skill or attribute"></label>
    <label class="chk"><input type="checkbox" id="breg" ${st.region ? "checked" : ""}> Include uncommon, rare and adventure backgrounds</label></div>
    ${b.background ? `<div class="current">Chosen: <b>${PF.esc(D.bg[b.background].name)}</b></div>` : ""}
    <ul class="opts compact" id="bg-list"></ul><div class="choices" id="bg-ch">${PF.choiceControls(b, sh, (s) => s.key === "background" || s.key.startsWith("bgfeat"))}</div>`;
  const draw = () => {
    const q = st.q.toLowerCase();
    const rows = D.backgrounds.filter((x) => (st.region || (x.rarity === "common" && !x.traits.length && !/\(BB\)/.test(x.name)) || x.id === b.background)
      && (!q || x.name.toLowerCase().includes(q) || x.skills.some((s) => s.includes(q)) || x.boosts.some((bb) => bb.some((a) => (PF.ATTR_NAME[a] || a).toLowerCase().startsWith(q)))));
    PF.$("#bg-list").innerHTML = rows.slice(0, 160).map((x) => {
      const feat = (x.feats || []).map((r) => PF.ref(r)).filter(Boolean).map((r) => r.obj.name);
      const ch = (x.fx || []).filter((e) => e.t === "choice" && e.options).map((e) => e.options.map((o) => o.label).join(" or "));
      return PF.optionCard({ id: x.id, name: x.name, selected: b.background === x.id, tag: x.rarity !== "common" ? x.rarity : x.traits[0] ? PF.title(x.traits[0]) : "",
        sub: `${PF.boostText(x.boosts)} · ${[...x.skills.map(PF.cap), ...ch, ...x.lore].join(", ")}${feat.length ? ` · ${feat.join(", ")}` : ""}`, desc: PF.firstSentence(x.desc, 150), ref: "background:" + x.id });
    }).join("") + (rows.length > 160 ? `<li class="dim small">${rows.length - 160} more — search to narrow the list</li>` : "") + (!rows.length ? `<li class="empty">No background matches “${PF.esc(st.q)}”.</li>` : "");
  };
  PF.$("#bq").oninput = (e) => { st.q = e.target.value; draw(); };
  PF.$("#breg").onchange = (e) => { st.region = e.target.checked; draw(); };
  PF.bindOptions(PF.$("#bg-list"), (id) => PF.C.update((bb) => { bb.background = id; bb.boosts.background = []; delete bb.choices.background; for (const k of Object.keys(bb.choices)) if (k.startsWith("bgfeat")) delete bb.choices[k]; }));
  PF.bindChoices(PF.$("#bg-ch"));
  draw();
};

PF.stepViews.class = function (el, b, sh) {
  const D = PF.D;
  const c = D.cls[b.class];
  el.innerHTML = `<p class="lede">Your class is your training and the source of most of your abilities. <a href="#/classes">Compare classes in the class browser.</a></p>
    <ul class="opts grid3" id="cls-list">${D.classes.map((x) => PF.optionCard({ id: x.id, name: x.name, selected: b.class === x.id, sub: `${x.keys.map((k) => PF.ATTR_NAME[k]).join(" or ")} · ${x.hp} HP · ${PF.ROLE_LABEL[PF.classRole(x)]}` })).join("")}</ul>
    <div id="sub-box"></div>`;
  PF.bindOptions(PF.$("#cls-list"), (id) => { if (id !== b.class) PF.C.update((bb) => PF.setClass(bb, id)); });
  if (!c) return;
  const parts = [];
  if (c.keys.length > 1) parts.push(`<div class="sub-sec"><h3>Key attribute</h3><div class="seg">${c.keys.map((k) => `<label><input type="radio" name="keyattr" value="${k}" ${b.keyAttr === k ? "checked" : ""}><span>${PF.ATTR_NAME[k]}</span></label>`).join("")}</div></div>`);
  for (const sc of c.subclasses) {
    if (sc.level > b.level) { parts.push(`<p class="small dim">${PF.esc(sc.label)}: chosen at level ${sc.level}.</p>`); continue; }
    const cur = b.sub[sc.key];
    if (sc.deity) {
      const d = D.deity[cur];
      parts.push(`<div class="sub-sec"><h3>Deity</h3><p>${d ? `<b>${PF.esc(d.name)}</b> <span class="small dim">font ${d.font.join("/") || "—"} · skill ${d.skill.map(PF.cap).join("/") || "—"} · favored weapon ${d.weapons.map(PF.title).join(", ") || "—"}${d.sanct ? ` · ${d.sanct.modal} be ${d.sanct.what.join(" or ")}` : ""}</span> <a data-ref="deity:${d.id}">Read</a>` : "No deity chosen."}
        <button type="button" class="btn small" id="pick-deity">${d ? "Change deity" : "Choose a deity"}</button></p>
        ${d && d.skill.length > 1 ? `<label class="choice"><span>Deity skill</span><select id="deity-skill">${d.skill.map((s) => `<option value="${s}" ${(b.choices.deity || {}).skill === s ? "selected" : ""}>${PF.cap(s)}</option>`).join("")}</select></label>` : ""}</div>`);
      continue;
    }
    if (sc.static) {
      parts.push(`<div class="sub-sec"><h3>${PF.esc(sc.label)}</h3><div class="seg">${sc.static.map((o) => `<label><input type="radio" name="st-${sc.key}" data-sub="${sc.key}" value="${PF.esc(o.value)}" ${cur === o.value ? "checked" : ""}><span>${PF.esc(o.label)}</span></label>`).join("")}</div></div>`);
      continue;
    }
    const opts = sc.options.map((o) => D.features[o]).filter(Boolean).filter((f) => PF.C.showUncommon || f.rarity === "common" || f.id === cur).sort(PF.by("name"));
    parts.push(`<div class="sub-sec"><h3>${PF.esc(sc.label)}</h3><ul class="opts compact" data-subkey="${sc.key}">${opts.map((f) => PF.optionCard({ id: f.id, name: f.name.replace(/^Bloodline: /, ""), selected: cur === f.id, tag: f.rarity !== "common" ? f.rarity : f.meta && f.meta.tradition ? f.meta.tradition : "", desc: PF.firstSentence(f.desc, 170), ref: "feature:" + f.id })).join("")}</ul></div>`);
  }
  const cast = D.casting[c.id];
  if (cast && !cast.tradition && sh.spellcasting && !(sh.sources.some((s) => s.kind === "subclass" && s.obj.meta && s.obj.meta.tradition))) {
    parts.push(`<div class="sub-sec"><h3>Spell tradition</h3><p class="small">Your choice above doesn't fix a tradition; pick one.</p><div class="seg">${PF.TRADITIONS.map((t) => `<label><input type="radio" name="trad" value="${t}" ${b.tradition === t ? "checked" : ""}><span>${PF.cap(t)}</span></label>`).join("")}</div></div>`);
  }
  const ch = PF.choiceControls(b, sh, (s) => s.key === "class" || s.key.startsWith("cf:") || s.key.startsWith("sub:"));
  if (ch) parts.push(`<div class="sub-sec"><h3>Class feature choices</h3><div class="choices" id="cls-ch">${ch}</div></div>`);
  parts.push(`<label class="chk"><input type="checkbox" id="unc2" ${PF.C.showUncommon ? "checked" : ""}> Show uncommon and rare options</label>`);
  PF.$("#sub-box").innerHTML = `<h2 class="sec-h">${PF.esc(c.name)} choices</h2>${parts.join("")}`;
  PF.$("#unc2").onchange = (e) => { PF.C.showUncommon = e.target.checked; PF.renderCreator(); };
  for (const r of PF.$$('input[name="keyattr"]')) r.onchange = () => PF.C.update((bb) => { bb.keyAttr = r.value; });
  for (const r of PF.$$('input[name="trad"]')) r.onchange = () => PF.C.update((bb) => { bb.tradition = r.value; bb.spells = { cantrips: [], known: {} }; });
  for (const r of PF.$$("input[data-sub]")) r.onchange = () => PF.C.update((bb) => { bb.sub[r.dataset.sub] = r.value; });
  for (const ul of PF.$$("ul[data-subkey]")) PF.bindOptions(ul, (id) => PF.C.update((bb) => {
    bb.sub[ul.dataset.subkey] = id;
    const f = D.features[id];
    if (c.id === "psychic" && f.meta && f.meta.key) bb.keyAttr = f.meta.key;
    if (f.meta && f.meta.tradition) bb.spells = { cantrips: [], known: {} };
  }));
  const pd = PF.$("#pick-deity");
  if (pd) pd.onclick = () => PF.picker({
    title: "Choose a deity", placeholder: "Search deities, domains, weapons",
    items: D.deities.filter((d) => c.id !== "cleric" || d.font.length).map((d) => ({ value: d.id, label: d.name, ref: "deity:" + d.id,
      sub: `${PF.title(d.cat)} · font ${d.font.join("/") || "—"} · ${d.skill.map(PF.cap).join("/")} · ${d.weapons.map(PF.title).join(", ")}`,
      search: [d.cat, ...d.domains, ...d.weapons, ...d.skill].join(" ").toLowerCase(), core: PF.CORE_DEITIES.includes(d.id) })),
    filters: { html: `<label class="chk"><input type="checkbox" name="core" checked> Core deities only</label>`, state: (f) => ({ core: f.querySelector('[name="core"]').checked }), test: (it, s2) => !s2.core || it.core },
    onPick: (it) => PF.C.update((bb) => { bb.sub.deity = it.value; delete bb.choices.deity; const d = D.deity[it.value]; const fsc = c.subclasses.find((s) => s.static && /font/i.test(s.label)); if (fsc && d.font.length === 1) bb.sub[fsc.key] = d.font[0]; }),
  });
  const ds = PF.$("#deity-skill");
  if (ds) ds.onchange = () => PF.C.update((bb) => { bb.choices.deity = { skill: ds.value }; });
  const cc = PF.$("#cls-ch");
  if (cc) PF.bindChoices(cc);
};

PF.stepViews.attributes = function (el, b, sh) {
  const D = PF.D;
  const steps = PF.boostSteps(b);
  if (!b.ancestry || !b.background || !b.class) { el.innerHTML = `<p class="empty">Choose an ancestry, background and class first; each one gives you boosts to place here.</p>`; return; }
  const rows = steps.map((st) => {
    const picks = PF.stepPicks(b, st);
    const cells = PF.ATTRS.map((a) => {
      if (st.fixed.includes(a)) return `<td><span class="boost fixed" title="Fixed boost">+1</span></td>`;
      const flaw = st.flaws.includes(a);
      const allowed = st.slots.some((sl) => sl.includes(a));
      const on = picks.includes(a);
      if (!allowed && !flaw) return `<td></td>`;
      return `<td>${flaw ? `<span class="boost flaw" title="Ancestry flaw">−1</span>` : ""}${allowed ? `<button type="button" class="boost${on ? " on" : ""}" data-step="${st.key}" data-attr="${a}" aria-pressed="${on}" title="${on ? "Remove boost" : "Boost " + PF.ATTR_NAME[a]}">${on ? "+1" : "·"}</button>` : ""}</td>`;
    }).join("");
    const left = st.slots.length - picks.length;
    return `<tr><th scope="row">${PF.esc(st.label)}<small>${left ? `${left} to place` : "done"}</small></th>${cells}</tr>`;
  });
  const flawRow = b.boosts.ancestryMode === "standard" ? `<tr class="vf"><th scope="row">Voluntary flaws<small>optional, no extra boost</small></th>${PF.ATTRS.map((a) => `<td><button type="button" class="boost flawbtn${(b.boosts.flaws || []).includes(a) ? " on" : ""}" data-flaw="${a}" aria-pressed="${(b.boosts.flaws || []).includes(a)}">${(b.boosts.flaws || []).includes(a) ? "−1" : "·"}</button></td>`).join("")}</tr>` : "";
  el.innerHTML = `<p class="lede">Every attribute starts at +0. Each row is one step of boosts; within a step each boost must go to a different attribute. No attribute may start above +4.</p>
    <div class="seg"><label><input type="radio" name="amode" value="standard" ${b.boosts.ancestryMode !== "free" ? "checked" : ""}><span>Use ${PF.esc(D.anc[b.ancestry].name)} boosts${D.anc[b.ancestry].flaws.length ? " and flaw" : ""}</span></label>
      <label><input type="radio" name="amode" value="free" ${b.boosts.ancestryMode === "free" ? "checked" : ""}><span>Two free boosts instead</span></label></div>
    <div class="table-wrap"><table class="boosts"><thead><tr><th></th>${PF.ATTRS.map((a) => `<th scope="col">${PF.ATTR_NAME[a]}</th>`).join("")}</tr></thead>
    <tbody>${rows.join("")}${flawRow}</tbody>
    <tfoot><tr><th scope="row">Modifier at level ${b.level}</th>${PF.ATTRS.map((a) => `<td><b class="mod">${PF.sign(sh.attrs[a])}</b>${sh.partial[a] ? '<small title="Partial boost banked">+½</small>' : ""}</td>`).join("")}</tr></tfoot></table></div>
    <p class="small dim">Above +4, a later boost counts as half: two of them raise the modifier by 1. The class row is your key attribute, chosen in the Class step.</p>
    <button type="button" class="btn small" id="auto-boost">Fill the empty boosts for me</button>`;
  for (const r of PF.$$('input[name="amode"]')) r.onchange = () => PF.C.update((bb) => { bb.boosts.ancestryMode = r.value; bb.boosts.ancestry = []; bb.boosts.flaws = []; });
  el.querySelector("table").onclick = (e) => {
    const f = e.target.closest("[data-flaw]");
    if (f) { PF.C.update((bb) => { const a = f.dataset.flaw; bb.boosts.flaws = (bb.boosts.flaws || []).includes(a) ? bb.boosts.flaws.filter((x) => x !== a) : [...(bb.boosts.flaws || []), a]; }); return; }
    const btn = e.target.closest("[data-step]");
    if (!btn) return;
    const key = btn.dataset.step, a = btn.dataset.attr;
    PF.C.update((bb) => {
      if (key === "class") { bb.keyAttr = a; return; }
      const st = steps.find((s) => s.key === key);
      const cur = (bb.boosts[key] || []).slice();
      if (cur.includes(a)) bb.boosts[key] = cur.filter((x) => x !== a);
      else {
        let next = [...cur, a];
        if (next.length > st.slots.length) next = next.slice(1);
        if (!PF._assignable(next, st.slots)) next = [a];
        bb.boosts[key] = next;
      }
    });
  };
  PF.$("#auto-boost").onclick = () => PF.C.update((bb) => {
    const pri = PF.ATTR_PRIORITY[bb.keyAttr || D.cls[bb.class].keys[0]] || PF.ATTR_PRIORITY.str;
    for (const st of PF.boostSteps(bb)) {
      if (st.key === "class") { if (!bb.keyAttr) bb.keyAttr = st.slots[0][0]; continue; }
      const cur = (bb.boosts[st.key] || []).slice();
      for (const a of pri) {
        if (cur.length >= st.slots.length) break;
        if (cur.includes(a) || st.fixed.includes(a)) continue;
        const trial = [...cur, a];
        if (!PF._assignable(trial, st.slots)) continue;
        bb.boosts[st.key] = trial;
        if (st.level === 1 && PF.attributes(bb, 1).mods[a] > 4) { bb.boosts[st.key] = cur; continue; }
        cur.push(a);
      }
      bb.boosts[st.key] = cur;
    }
  });
};

PF.stepViews.skills = function (el, b, sh, v) {
  const D = PF.D;
  if (!b.class) { el.innerHTML = `<p class="empty">Choose a class first: it decides how many skills you train.</p>`; return; }
  const auto = sh.autoTrained;
  const need = PF.skillPickCount(b, { mods: sh.attrs }, auto);
  const picks = b.skills.picks || [];
  const rows = Object.keys(D.skills).map((k) => {
    const sk = sh.skills[k];
    const isAuto = auto.trained.includes(k);
    const picked = picks.includes(k);
    const src = isAuto ? (auto.log[k] || []).join(", ") : "";
    return `<tr class="${sk.rank ? "" : "untrained"}"><th scope="row">${PF.cap(k)} <small>${D.skills[k]}</small></th>
      <td>${isAuto ? `<span class="small dim">${PF.esc(src)}</span>` : `<label class="chk"><input type="checkbox" data-pick="${k}" ${picked ? "checked" : ""} ${!picked && picks.length >= need ? "disabled" : ""}> Train</label>`}</td>
      <td>${PF.pips(sk.rank)}</td><td class="num-c">${PF.sign(sk.total)}</td></tr>`;
  });
  const lores = Object.entries(sh.lores).map(([k, x]) => `<tr><th scope="row">${PF.esc(PF.skillName(k))} <small>int</small></th><td class="small dim">${PF.esc(((sh.rankLog["skill:" + k] || [])[0] || "").replace(/^\w+ — /, ""))}${(b.skills.lores || []).some((l) => PF.loreKey(l) === k) ? ` <button type="button" class="link" data-rmlore="${PF.esc(k)}">remove</button>` : ""}</td><td>${PF.pips(x.rank)}</td><td class="num-c">${PF.sign(x.total)}</td></tr>`);
  const cls = D.cls[b.class];
  const incs = cls.levels.skillIncrease.filter((L) => L <= b.level);
  // rank each skill had before each increase, to offer only legal raises
  const incRows = incs.map((L) => {
    const prev = PF.derive({ ...PF.deepClone(b), level: L, skills: { ...b.skills, increases: Object.fromEntries(Object.entries(b.skills.increases || {}).filter(([lv]) => +lv < L)) } });
    const cap = PF.maxSkillRank(L);
    const all = Object.keys(D.skills).concat(Object.keys(prev.lores));
    const cur = (b.skills.increases || {})[L];
    const opts = all.map((k) => {
      const r = k.startsWith("lore:") ? prev.lores[k].rank : prev.skills[k].rank;
      return { k, r, ok: r < cap };
    });
    return `<label class="choice"><span>Level ${L} <small class="dim">up to ${PF.RANKS[cap].toLowerCase()}</small></span><select data-inc="${L}"><option value="">Choose a skill…</option>${opts.map((o) => `<option value="${PF.esc(o.k)}" ${cur === o.k ? "selected" : ""} ${o.ok ? "" : "disabled"}>${PF.esc(PF.skillName(o.k))} (${PF.RANKS[o.r].toLowerCase()} → ${PF.RANKS[Math.min(4, o.r + 1)].toLowerCase()})</option>`).join("")}</select></label>`;
  });
  const anc = D.anc[b.ancestry];
  const langPool = anc ? PF.uniq([...anc.addLangs, ...PF.COMMON_LANGUAGES, ...PF.REGIONAL_LANGUAGES]).filter((l) => !anc.langs.includes(l)) : [];
  const ch = PF.choiceControls(b, sh, (s) => s.key === "class" || s.key === "background" || s.key === "heritage");
  el.innerHTML = `<p class="lede">You're trained in the skills your class and background give you, plus <b>${need}</b> more of your choice (${cls.skills.additional} from your class + your Intelligence modifier${auto.dup ? `, + ${auto.dup} because two sources gave the same skill` : ""}).</p>
    ${ch ? `<div class="choices" id="sk-ch">${ch}</div>` : ""}
    <p class="counter ${picks.length === need ? "ok" : ""}">${picks.length} of ${need} skills chosen</p>
    <div class="table-wrap"><table class="skills-t"><thead><tr><th>Skill</th><th>Source</th><th>Rank</th><th>Modifier</th></tr></thead><tbody>${rows.join("")}${lores.join("")}</tbody></table></div>
    <form class="inline-form" id="lore-form"><label class="fld inline"><span>Add a Lore skill instead of a pick</span><input id="lore-in" placeholder="e.g. Sailing" ${picks.length + (b.skills.lores || []).length >= need + (b.skills.lores || []).length && picks.length >= need ? "disabled" : ""}></label><button class="btn small" type="submit">Add Lore</button></form>
    ${incRows.length ? `<h2 class="sec-h">Skill increases</h2><p class="small">Each increase trains a new skill or raises one by a rank. Master needs level 7, legendary level 15.</p><div class="choices" id="incs">${incRows.join("")}</div>` : ""}
    <h2 class="sec-h">Languages</h2>
    <p class="small">You speak ${anc ? anc.langs.map(PF.cap).join(", ") : "your ancestry's languages"}, plus <b>${sh.languageSlots}</b> more${anc && anc.addLangCount ? ` (${anc.addLangCount} from your ancestry + Intelligence)` : " (from Intelligence)"}.</p>
    <div class="chips" id="langs">${langPool.map((l) => `<label class="chip${anc && anc.addLangs.includes(l) ? "" : PF.COMMON_LANGUAGES.includes(l) ? "" : " regional"}"><input type="checkbox" value="${l}" ${(b.languages || []).includes(l) ? "checked" : ""} ${!(b.languages || []).includes(l) && (b.languages || []).length >= sh.languageSlots ? "disabled" : ""}><span>${PF.cap(l)}</span></label>`).join("")}</div>`;
  el.querySelector(".skills-t").onchange = (e) => {
    const k = e.target.dataset.pick;
    if (!k) return;
    PF.C.update((bb) => { bb.skills.picks = e.target.checked ? PF.uniq([...bb.skills.picks, k]) : bb.skills.picks.filter((x) => x !== k); });
  };
  el.querySelector(".skills-t").onclick = (e) => { const r = e.target.closest("[data-rmlore]"); if (r) PF.C.update((bb) => { bb.skills.lores = bb.skills.lores.filter((l) => PF.loreKey(l) !== r.dataset.rmlore); }); };
  PF.$("#lore-form").onsubmit = (e) => {
    e.preventDefault();
    const val = PF.$("#lore-in").value.trim();
    if (!val) return;
    PF.C.update((bb) => { bb.skills.lores = PF.uniq([...(bb.skills.lores || []), val.replace(/\s+lore$/i, "")]); });
  };
  const incs2 = PF.$("#incs");
  if (incs2) incs2.onchange = (e) => { const s = e.target.closest("[data-inc]"); if (s) PF.C.update((bb) => { if (s.value) bb.skills.increases[s.dataset.inc] = s.value; else delete bb.skills.increases[s.dataset.inc]; for (const lv of Object.keys(bb.skills.increases)) if (+lv > +s.dataset.inc) { /* keep later picks; validator flags conflicts */ } }); };
  PF.$("#langs").onchange = (e) => PF.C.update((bb) => { const l = e.target.value; bb.languages = e.target.checked ? PF.uniq([...(bb.languages || []), l]) : bb.languages.filter((x) => x !== l); });
  const skc = PF.$("#sk-ch");
  if (skc) PF.bindChoices(skc);
};

PF.stepViews.feats = function (el, b, sh) {
  const D = PF.D;
  if (!b.class || !b.ancestry) { el.innerHTML = `<p class="empty">Choose an ancestry and a class first; they decide which feats you can take.</p>`; return; }
  const slots = PF.featSlots(b);
  const ctx = PF.prereqContext(sh);
  const bgFeats = (D.bg[b.background]?.feats || []).map((r) => PF.ref(r)).filter(Boolean);
  const rows = slots.map((s) => {
    const f = D.feat[b.feats[s.slot]];
    let status = "";
    if (f) {
      const p = PF.featPrereqs(f, ctx);
      status = p.status === "ok" ? "" : p.status === "fail" ? `<span class="badge bad" title="${PF.esc(p.detail.filter((d) => d.status === "fail").map((d) => d.text).join("; "))}">prerequisite not met</span>` : `<span class="badge warn" title="${PF.esc(p.detail.filter((d) => d.status === "unknown").map((d) => d.text).join("; "))}">check with GM</span>`;
    }
    const ch = f ? PF.choiceControls(b, sh, (src) => src.key === `feat:${s.slot}` || src.key.startsWith(`feat:${s.slot}>`)) : "";
    return `<li class="slot"><span class="lv">${s.level}</span><div class="slot-body"><span class="slot-k">${PF.slotLabel(s.slot).replace(/ \(level \d+\)/, "")}</span>
      ${f ? `<a data-ref="feat:${f.id}">${PF.esc(f.name)}</a> ${PF.actions(f.act)} ${status}${f.manual ? ' <span class="badge" title="Some effects of this feat are not automated">apply by hand</span>' : ""}` : '<span class="dim">Empty</span>'}
      ${ch ? `<div class="choices">${ch}</div>` : ""}</div>
      <div class="slot-act"><button type="button" class="btn small" data-slot="${s.slot}">${f ? "Change" : "Choose"}</button>${f ? `<button type="button" class="link" data-clear="${s.slot}">Clear</button>` : ""}</div></li>`;
  });
  el.innerHTML = `<p class="lede">Each slot takes a feat of its type, of its level or lower. Prerequisites are checked against your character at that slot's level.</p>
    ${bgFeats.length ? `<p class="small">Your background also grants ${bgFeats.map((x) => `<a data-ref="feat:${x.id}">${PF.esc(x.obj.name)}</a>`).join(", ")}.</p>` : ""}
    <label class="chk"><input type="checkbox" id="fa" ${b.details.freeArchetype ? "checked" : ""}> Free Archetype variant (an extra archetype feat at every even level)</label>
    <ol class="slots" id="slots">${rows.join("")}</ol>`;
  PF.$("#fa").onchange = (e) => PF.C.update((bb) => { bb.details.freeArchetype = e.target.checked; if (!e.target.checked) for (const k of Object.keys(bb.feats)) if (k.startsWith("archetype-")) delete bb.feats[k]; });
  PF.bindChoices(PF.$("#slots"));
  PF.$("#slots").onclick = (e) => {
    const c = e.target.closest("[data-clear]");
    if (c) { PF.C.update((bb) => { delete bb.feats[c.dataset.clear]; delete bb.choices[`feat:${c.dataset.clear}`]; }); return; }
    const btn = e.target.closest("[data-slot]");
    if (!btn) return;
    PF.openFeatPicker(btn.dataset.slot);
  };
};

PF.openFeatPicker = function (slot) {
  const D = PF.D, b = PF.C.build;
  const kind = PF.slotKind(slot), lv = PF.slotLevel(slot);
  const shAt = PF.derive({ ...PF.deepClone(b), level: lv, feats: Object.fromEntries(Object.entries(b.feats).filter(([k]) => k !== slot)) });
  const ctx = PF.prereqContext(shAt);
  let pool = kind === "general" ? (D.featsByCat.general || []).concat(D.featsByCat.skill || []) : kind === "class" ? (D.featsByCat.class || []).concat(D.featsByCat.archetype || []) : D.featsByCat[kind === "archetype" ? "archetype" : kind] || [];
  const taken = new Set(Object.entries(b.feats).filter(([k]) => k !== slot).map(([, v]) => v));
  const items = pool.filter((f) => PF.featFitsSlot(f, kind, lv, b)).map((f) => {
    const p = PF.featPrereqs(f, ctx);
    return { value: f.id, label: f.name, f, p, ref: "feat:" + f.id, search: f.traits.join(" ") + " " + (f.pre || []).join(" ").toLowerCase(), disabled: p.status === "fail" || (taken.has(f.id) && !(f.max > 1)) };
  }).sort((a, c) => c.f.level - a.f.level || a.label.localeCompare(c.label));
  PF.picker({
    title: `${PF.slotLabel(slot)}`, items, placeholder: "Search feats by name, trait or prerequisite",
    filters: { html: `<label class="chk"><input type="checkbox" name="ok" checked> Only feats I qualify for</label><label class="chk"><input type="checkbox" name="rm" checked> Remaster only</label><label class="chk"><input type="checkbox" name="common" checked> Common only</label>${kind === "class" ? `<label class="chk"><input type="checkbox" name="arch"> Archetype feats</label>` : ""}`,
      state: (fb) => ({ ok: fb.querySelector('[name="ok"]').checked, rm: fb.querySelector('[name="rm"]').checked, common: fb.querySelector('[name="common"]').checked, arch: fb.querySelector('[name="arch"]')?.checked }),
      test: (it, s) => (!s.ok || !it.disabled) && (!s.rm || it.f.rm !== false) && (!s.common || it.f.rarity === "common") && (kind !== "class" || (s.arch ? it.f.cat === "archetype" : it.f.cat === "class")) },
    render: (it) => `<b>${PF.esc(it.label)}</b> ${PF.actions(it.f.act)} <small class="lvl-tag">level ${it.f.level}</small>${it.f.rarity !== "common" ? ` <span class="tag rare">${it.f.rarity}</span>` : ""}${it.p.status === "fail" ? ' <span class="badge bad">not met</span>' : it.p.status === "unknown" ? ' <span class="badge warn">check with GM</span>' : ""}
      ${it.f.pre && it.f.pre.length ? `<small>Prerequisites: ${PF.esc(it.f.pre.join("; "))}</small>` : ""}<small>${PF.esc(PF.firstSentence(it.f.desc, 150))}</small>`,
    onPick: (it) => PF.C.update((bb) => { bb.feats[slot] = it.value; delete bb.choices[`feat:${slot}`]; }),
  });
};

PF.stepViews.spells = function (el, b, sh) {
  const D = PF.D, sc = sh.spellcasting;
  if (!sc || !sc.slots) { el.innerHTML = `<p class="empty">This character doesn't cast spells from slots.</p>`; return; }
  if (!sc.tradition) { el.innerHTML = `<p class="empty">Choose your ${D.cls[b.class].subclasses.find((s) => s.options)?.label.toLowerCase() || "tradition"} in the Class step first: it sets which spell list you use.</p>`; return; }
  const tgt = PF.spellKnownTargets(sc, b.level);
  const what = sc.repertoire ? "spell repertoire" : sc.familiar ? "familiar's spells" : sc.spellbook ? "spellbook" : "spells prepared today";
  const list = (ids, r) => ids.map((id) => D.spell[id] ? `<li><a data-ref="spell:${id}">${PF.esc(D.spell[id].name)}</a>${D.spell[id].rank < r && r ? ` <small>(rank ${D.spell[id].rank}, heightened)</small>` : ""} <button type="button" class="link" data-rm="${r}:${id}">remove</button></li>` : "").join("");
  const rankRows = [];
  for (let r = 1; r <= 10; r++) {
    if (!sc.slots[r - 1] && !((b.spells.known || {})[r] || []).length) continue;
    const ids = (b.spells.known || {})[r] || [];
    const cap = tgt.book ? null : tgt.ranks[r] || 0;
    rankRows.push(`<section class="spell-rank"><h3>${PF.ord(r)} rank <small>${sc.slots[r - 1]} slot${sc.slots[r - 1] === 1 ? "" : "s"} per day${cap !== null ? ` · ${ids.length} of ${cap} chosen` : ` · ${ids.length} in book`}</small></h3><ul class="spell-list">${list(ids, r)}</ul><button type="button" class="btn small" data-add="${r}">Add a ${PF.ord(r)}-rank spell</button></section>`);
  }
  const total = Object.values(b.spells.known || {}).reduce((a, c) => a + c.length, 0);
  el.innerHTML = `<p class="lede">${PF.cap(sc.tradition)} ${sc.type} caster. Spell DC <b>${sc.dc}</b>, spell attack <b>${PF.sign(sc.attack)}</b>. Record your ${what} here.${tgt.book ? ` By level ${b.level} it holds ${tgt.total} spells of 1st rank or higher (${total} recorded) and ${tgt.cantrips} cantrips.` : ""}</p>
    ${sc.granted && sc.granted.length ? `<p class="small">Granted automatically: ${sc.granted.map((g) => `<a data-ref="spell:${g.id}">${PF.esc(D.spell[g.id].name)}</a>`).join(", ")}.</p>` : ""}
    ${sc.focusSpells.length ? `<p class="small">Focus spells: ${sc.focusSpells.map((g) => `<a data-ref="spell:${g.id}">${PF.esc(D.spell[g.id].name)}</a>`).join(", ")} (${sc.focusPoints} Focus Point${sc.focusPoints === 1 ? "" : "s"}).</p>` : ""}
    <section class="spell-rank"><h3>Cantrips <small>${(b.spells.cantrips || []).length} of ${tgt.cantrips}</small></h3><ul class="spell-list">${list(b.spells.cantrips || [], 0)}</ul><button type="button" class="btn small" data-add="0">Add a cantrip</button></section>
    ${rankRows.join("")}
    <button type="button" class="btn small" id="sp-auto">Fill empty spell choices for me</button>`;
  el.onclick = (e) => {
    const rm = e.target.closest("[data-rm]");
    if (rm) { const [r, id] = rm.dataset.rm.split(":"); PF.C.update((bb) => { if (r === "0") bb.spells.cantrips = bb.spells.cantrips.filter((x) => x !== id); else bb.spells.known[r] = bb.spells.known[r].filter((x) => x !== id); }); return; }
    const add = e.target.closest("[data-add]");
    if (add) {
      const r = +add.dataset.add;
      const have = new Set([...(b.spells.cantrips || []), ...Object.values(b.spells.known || {}).flat()]);
      const items = D.spellList[sc.tradition].filter((s) => (r === 0 ? s.cantrip : !s.cantrip && s.rank <= r) && !have.has(s.id))
        .map((s) => ({ value: s.id, label: s.name, ref: "spell:" + s.id, s, search: s.traits.join(" ") }))
        .sort((a, c) => c.s.rank - a.s.rank || a.label.localeCompare(c.label));
      PF.picker({ title: r ? `Add a ${PF.ord(r)}-rank spell` : "Add a cantrip", items, placeholder: "Search spells by name or trait",
        filters: { html: `<label class="chk"><input type="checkbox" name="common" checked> Common only</label><label class="chk"><input type="checkbox" name="rm" checked> Remaster only</label>${r > 1 ? `<label class="chk"><input type="checkbox" name="exact" checked> Exactly ${PF.ord(r)} rank</label>` : ""}`,
          state: (fb) => ({ common: fb.querySelector('[name="common"]').checked, rm: fb.querySelector('[name="rm"]').checked, exact: fb.querySelector('[name="exact"]')?.checked }),
          test: (it, s) => (!s.common || it.s.rarity === "common") && (!s.rm || it.s.rm !== false) && (!s.exact || it.s.rank === r) },
        render: (it) => `<b>${PF.esc(it.label)}</b> ${PF.castTime(it.s.cast)} <small class="lvl-tag">${it.s.cantrip ? "cantrip" : "rank " + it.s.rank}</small>${it.s.rarity !== "common" ? ` <span class="tag rare">${it.s.rarity}</span>` : ""}<small>${PF.esc(PF.firstSentence(it.s.desc, 140))}</small>`,
        onPick: (it) => PF.C.update((bb) => { if (r === 0) bb.spells.cantrips = [...(bb.spells.cantrips || []), it.value]; else bb.spells.known[r] = [...(bb.spells.known[r] || []), it.value]; }) });
    }
    if (e.target.id === "sp-auto") PF.C.update((bb) => {
      const keep = PF.deepClone(bb.spells);
      PF._chooseSpells(bb, PF.rng(PF.randomSeed(), "spells"), { rarity: "common" });
      // keep what the player already chose; only top up
      const filled = bb.spells;
      bb.spells = keep;
      const tg = PF.spellKnownTargets(PF.derive(bb).spellcasting, bb.level);
      const have = new Set([...(keep.cantrips || []), ...Object.values(keep.known || {}).flat()]);
      for (const id of filled.cantrips) if (bb.spells.cantrips.length < tg.cantrips && !have.has(id)) { bb.spells.cantrips.push(id); have.add(id); }
      for (const [r, ids] of Object.entries(filled.known)) {
        bb.spells.known[r] = bb.spells.known[r] || [];
        const cap = tg.book ? ids.length : tg.ranks[r] || 0;
        for (const id of ids) if (bb.spells.known[r].length < cap && !have.has(id)) { bb.spells.known[r].push(id); have.add(id); }
      }
    });
  };
};

PF.stepViews.equipment = function (el, b, sh) {
  const D = PF.D, w = sh.wealth;
  const pct = Math.min(100, Math.round((w.spent / Math.max(1, w.budget)) * 100));
  const R = PF.RUNES;
  const rows = (b.gear || []).map((g, i) => {
    const it = D.item[g.id];
    if (!it) return "";
    const runeSel = (name, table, cur) => `<select data-rune="${name}" data-i="${i}"><option value="0">no ${name === "potency" ? "potency" : name} rune</option>${[1, 2, 3].filter((t) => table[t] && table[t].level <= b.level).map((t) => `<option value="${t}" ${cur === t ? "selected" : ""}>${table[t].name} (${PF.price(table[t].price)})</option>`).join("")}</select>`;
    const runes = it.type === "weapon" ? runeSel("potency", R.weaponPotency, g.potency || 0) + runeSel("striking", R.striking, g.striking || 0)
      : it.type === "armor" ? runeSel("potency", R.armorPotency, g.potency || 0) + runeSel("resilient", R.resilient, g.resilient || 0) : "";
    const wearable = ["weapon", "armor", "shield"].includes(it.type);
    return `<tr><th scope="row"><a data-ref="item:${it.id}">${PF.esc(it.name)}</a><small>${PF.title(it.type)} ${it.level}</small></th>
      <td><input type="number" min="1" max="999" value="${g.qty || 1}" data-qty="${i}" aria-label="Quantity"></td>
      <td class="small">${PF.price(it.price)}</td><td class="small">${PF.bulk(it.bulk)}</td>
      <td>${wearable ? `<label class="chk"><input type="checkbox" data-worn="${i}" ${g.worn !== false ? "checked" : ""}> ${it.type === "weapon" ? "wielded" : "worn"}</label>` : ""}</td>
      <td class="runes">${runes}</td><td><button type="button" class="link" data-del="${i}">remove</button></td></tr>`;
  });
  el.innerHTML = `<p class="lede">${b.level === 1 ? "A new 1st-level character has 15 gp to spend." : `A character starting at level ${b.level} gets a lump sum of ${PF.price(w.budget)} (GM Core); spend it on items of your level or lower.`} Runes are priced from the item data.</p>
    <div class="budget"><div class="bar"><span style="width:${pct}%" class="${w.spent > w.budget ? "over" : ""}"></span></div><p>${PF.price(w.spent)} spent of ${PF.price(w.budget)} · <b>${PF.price(Math.max(0, w.left)) || "0 gp"}</b> left${w.spent > w.budget ? ` · <span class="bad">over budget by ${PF.price(w.spent - w.budget)}</span>` : ""}</p></div>
    <div class="btn-row"><button type="button" class="btn primary small" id="eq-add">Add an item</button><button type="button" class="btn small" id="eq-auto">Replace with a recommended loadout</button></div>
    <div class="table-wrap"><table class="gear-t"><thead><tr><th>Item</th><th>Qty</th><th>Price</th><th>Bulk</th><th></th><th>Runes</th><th></th></tr></thead><tbody>${rows.join("") || `<tr><td colspan="7" class="empty">Nothing yet. Add items one by one, or start from a recommended loadout for your class.</td></tr>`}</tbody></table></div>
    <p class="small">Bulk ${sh.bulk.total}${sh.bulk.light ? ` and ${sh.bulk.light} light` : ""}; you're encumbered above ${sh.bulk.encumbered} and can't carry more than ${sh.bulk.max}.</p>`;
  el.oninput = el.onchange = (e) => {
    const t = e.target;
    if (t.dataset.qty !== undefined) PF.C.update((bb) => { bb.gear[+t.dataset.qty].qty = Math.max(1, +t.value || 1); bb.coins = null; }, { quiet: e.type === "input" });
    else if (t.dataset.worn !== undefined && e.type === "change") PF.C.update((bb) => { bb.gear[+t.dataset.worn].worn = t.checked; });
    else if (t.dataset.rune && e.type === "change") PF.C.update((bb) => { bb.gear[+t.dataset.i][t.dataset.rune] = +t.value; bb.coins = null; });
  };
  el.onclick = (e) => {
    const d = e.target.closest("[data-del]");
    if (d) { PF.C.update((bb) => { bb.gear.splice(+d.dataset.del, 1); bb.coins = null; }); return; }
    if (e.target.id === "eq-auto") {
      if ((b.gear || []).length && !confirm("Replace your current equipment with a recommended loadout?")) return;
      PF.C.update((bb) => { PF._buyGear(bb, PF.rng(bb.name || "loadout", "gear"), { rarity: "common" }, {}); });
    }
    if (e.target.id === "eq-add") {
      const types = ["weapon", "armor", "shield", "equipment", "consumable", "ammo", "backpack"];
      const items = D.items.filter((it) => it.level <= b.level && types.includes(it.type)).map((it) => ({ value: it.id, label: it.name, it, ref: "item:" + it.id, search: it.traits.join(" ") + " " + (it.cat || "") }))
        .sort((a, c) => a.it.level - c.it.level || a.label.localeCompare(c.label));
      PF.picker({ title: "Add an item", items, placeholder: "Search items",
        filters: { html: `<select name="type"><option value="">All types</option>${types.map((t) => `<option value="${t}">${PF.title(t)}</option>`).join("")}</select><label class="chk"><input type="checkbox" name="common" checked> Common only</label><label class="chk"><input type="checkbox" name="afford"> I can afford it</label>`,
          state: (fb) => ({ type: fb.querySelector('[name="type"]').value, common: fb.querySelector('[name="common"]').checked, afford: fb.querySelector('[name="afford"]').checked }),
          test: (x, s) => (!s.type || x.it.type === s.type) && (!s.common || x.it.rarity === "common") && (!s.afford || x.it.price <= w.left) },
        render: (x) => `<b>${PF.esc(x.label)}</b> <small class="lvl-tag">${PF.title(x.it.type)} ${x.it.level}</small> <small>${PF.price(x.it.price)} · Bulk ${PF.bulk(x.it.bulk)}${x.it.w ? ` · ${x.it.w.dice}${x.it.w.die} ${x.it.w.dtype} · ${x.it.w.cat}` : ""}${x.it.a ? ` · AC +${x.it.a.ac}, Dex cap ${x.it.a.dex ?? "—"} · ${x.it.a.cat}` : ""}</small>`,
        onPick: (x) => PF.C.update((bb) => { const ex = bb.gear.find((g) => g.id === x.value && !["weapon", "armor", "shield"].includes(x.it.type)); if (ex) ex.qty = (ex.qty || 1) + 1; else bb.gear.push({ id: x.value, qty: x.it.type === "ammo" ? 10 : 1 }); bb.coins = null; }) });
    }
  };
};

PF.stepViews.details = function (el, b) {
  const d = b.details || (b.details = {});
  const F = PF.FLAVOR;
  const field = (k, label, table, area) => `<label class="fld"><span>${label}${table ? ` <button type="button" class="link" data-roll="${k}">roll</button>` : ""}</span>${area ? `<textarea data-k="${k}" rows="3">${PF.esc(d[k] || "")}</textarea>` : `<input data-k="${k}" value="${PF.esc(d[k] || "")}">`}</label>`;
  el.innerHTML = `<p class="lede">None of this changes the numbers. Roll any line for a prompt, or write your own.</p>
    <div class="form-grid">
      <label class="fld"><span>Name <button type="button" class="link" data-roll="name">roll</button></span><input id="d-name" value="${PF.esc(b.name || "")}"></label>
      ${field("pronouns", "Pronouns", true)}${field("age", "Age", true)}
      ${field("appearance", "Appearance", true, true)}${field("traits", "Personality", true)}${field("ideal", "Ideal", true)}
      ${field("flaw", "Flaw", true)}${field("goal", "Goal", true)}${field("mannerism", "Mannerism", true)}
      ${field("notes", "Notes", false, true)}
    </div>`;
  PF.$("#d-name").oninput = (e) => PF.C.update((bb) => { bb.name = e.target.value; }, { quiet: true });
  el.addEventListener("input", (e) => { const k = e.target.dataset.k; if (k) PF.C.update((bb) => { bb.details[k] = e.target.value; }, { quiet: true }); });
  el.addEventListener("click", (e) => {
    const r = e.target.closest("[data-roll]");
    if (!r) return;
    const rr = PF.rng(PF.randomSeed(), "detail");
    const k = r.dataset.roll;
    PF.C.update((bb) => {
      if (k === "name") bb.name = PF.makeName(rr, bb.ancestry).full;
      else if (k === "age") bb.details.age = PF.ageFor(rr, bb.ancestry);
      else {
        const p = PF.makePersonality(rr, bb.ancestry);
        bb.details[k] = p[k];
      }
    });
  });
};

PF.stepViews.sheet = function (el, b, sh, v) {
  el.innerHTML = `<div class="btn-row no-print">
      <button type="button" class="btn primary" id="s-save">${b.savedId ? "Update saved copy" : "Save to my characters"}</button>
      <button type="button" class="btn" id="s-md">Copy as Markdown</button>
      <button type="button" class="btn" id="s-json">Export JSON</button>
      <button type="button" class="btn" id="s-print">Print</button>
    </div>
    ${!v.legal ? `<p class="banner bad">This character breaks ${v.errors.length} rule${v.errors.length === 1 ? "" : "s"}; the list on the right says what to fix.</p>` : !v.complete ? `<p class="banner todo">${v.todo.length} choice${v.todo.length === 1 ? " is" : "s are"} still open. The sheet shows what's decided so far.</p>` : ""}
    ${PF.renderSheet(sh)}`;
  PF.$("#s-save").onclick = () => { const saved = PF.store.saveToRoster(b); PF.C.build.savedId = saved.savedId; PF.C.save(); PF.toast("Saved to My characters"); PF.renderCreator(); };
  PF.$("#s-md").onclick = () => PF.copy(PF.sheetMarkdown(sh, v), "Markdown copied");
  PF.$("#s-json").onclick = () => PF.download(`${(b.name || "character").replace(/[^\w-]+/g, "_")}.json`, JSON.stringify({ app: "wayfinder", version: PF.VERSION, build: b }, null, 2));
  PF.$("#s-print").onclick = () => window.print();
};
