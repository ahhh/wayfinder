/* ═══════════════════════════════════════════════════════════════
   roller — random characters & NPCs (PC rules) and NPC Core stat blocks
   ═══════════════════════════════════════════════════════════════ */
"use strict";

PF.R = { results: [], active: 0 };

PF.REROLLS = [
  ["identity", "Name & personality"], ["skills", "Skills"], ["feats", "Feats"], ["spells", "Spells"], ["gear", "Gear"],
  ["attributes", "Attributes"], ["ancestry", "Ancestry"], ["background", "Background"], ["subclass", "Subclass"],
];

PF.rollSpecFromParams = function (p) {
  const st = PF.store.get("roll", {});
  const spec = {
    mode: p.get("mode") || st.mode || "pc",
    seed: p.get("seed") || st.seed || PF.randomSeed(),
    level: +(p.get("level") || st.level || 1),
    class: p.has("class") ? p.get("class") : st.class || "",
    ancestry: p.has("ancestry") ? p.get("ancestry") : st.ancestry || "",
    role: p.get("role") || st.role || "any",
    rarity: p.get("rarity") || st.rarity || "common",
    count: +(p.get("count") || st.count || 1),
    rerolls: {},
    npcGroup: p.get("group") || st.npcGroup || "",
    npcMin: +(p.get("min") ?? st.npcMin ?? -1), npcMax: +(p.get("max") ?? st.npcMax ?? 25),
    npcAdj: p.get("adj") || st.npcAdj || "normal", npcPick: p.get("npc") || "",
  };
  for (const [k] of PF.REROLLS) if (p.get("r_" + k)) spec.rerolls[k] = +p.get("r_" + k);
  return spec;
};

PF.rollLink = function (spec) {
  if (spec.mode === "loot") return "#/roll?mode=loot";
  const q = new URLSearchParams();
  q.set("mode", spec.mode);
  if (spec.mode === "pc") {
    q.set("seed", spec.seed); q.set("level", spec.level);
    if (spec.class) q.set("class", spec.class);
    if (spec.ancestry) q.set("ancestry", spec.ancestry);
    if (spec.role !== "any") q.set("role", spec.role);
    if (spec.rarity !== "common") q.set("rarity", spec.rarity);
    if (spec.count > 1) q.set("count", spec.count);
    for (const [k, v] of Object.entries(spec.rerolls || {})) if (v) q.set("r_" + k, v);
  } else {
    if (spec.npcGroup) q.set("group", spec.npcGroup);
    q.set("min", spec.npcMin); q.set("max", spec.npcMax);
    if (spec.npcAdj !== "normal") q.set("adj", spec.npcAdj);
    if (spec.npcPick) q.set("npc", spec.npcPick);
  }
  return `#/roll?${q.toString()}`;
};

PF.viewRoll = function (root, params) {
  const D = PF.D;
  const spec = PF.rollSpecFromParams(params || new URLSearchParams());
  PF.R.spec = spec;
  root.innerHTML = `<div class="roller">
    <aside class="roll-ctl" aria-label="Generator settings">
      <h1 class="page-h">Roll</h1>
      <div class="seg mode" id="r-mode"><label><input type="radio" name="mode" value="pc" ${spec.mode === "pc" ? "checked" : ""}><span>Character or NPC</span></label><label><input type="radio" name="mode" value="npc" ${spec.mode === "npc" ? "checked" : ""}><span>NPC Core</span></label><label><input type="radio" name="mode" value="loot" ${spec.mode === "loot" ? "checked" : ""}><span>Loot</span></label></div>
      <form id="r-form"></form>
    </aside>
    <section class="roll-out" id="r-out" aria-live="polite"></section>
  </div>`;
  PF.$("#r-mode").onchange = (e) => { spec.mode = e.target.value; PF.saveRollSpec(spec); PF.viewRoll(root, new URLSearchParams(PF.rollLink(spec).split("?")[1])); };
  if (spec.mode === "pc") PF.rollPcForm(spec);
  else if (spec.mode === "loot") PF.rollLootForm(params);
  else PF.rollNpcForm(spec);
};

PF.saveRollSpec = (spec) => { const { rerolls, npcPick, ...rest } = spec; PF.store.set("roll", rest); };

PF.rollPcForm = function (spec) {
  const D = PF.D;
  const f = PF.$("#r-form");
  f.innerHTML = `<p class="lede">A complete, rules-legal character built with the player rules: every number on the sheet comes from its choices. Use it for a quick PC, a rival party or a named NPC.</p>
    <label class="fld"><span>Seed</span><span class="seed-row"><input name="seed" value="${PF.esc(spec.seed)}" spellcheck="false"><button type="button" class="btn small" id="r-newseed" title="New random seed">New seed</button></span></label>
    <label class="fld"><span>Level <b id="r-lvl">${spec.level}</b></span><input type="range" name="level" min="1" max="20" value="${spec.level}"></label>
    <label class="fld"><span>Occupation</span><select name="role">${Object.entries(PF.ROLES).map(([k, r]) => `<option value="${k}" ${spec.role === k ? "selected" : ""}>${PF.esc(r.label)}</option>`).join("")}</select></label>
    <label class="fld"><span>Class</span><select name="class"><option value="">Any (fits the occupation)</option>${D.classes.map((c) => `<option value="${c.id}" ${spec.class === c.id ? "selected" : ""}>${c.name}</option>`).join("")}</select></label>
    <label class="fld"><span>Ancestry</span><select name="ancestry"><option value="">Any</option>${D.ancestries.map((a) => `<option value="${a.id}" ${spec.ancestry === a.id ? "selected" : ""}>${a.name}${a.rarity !== "common" ? ` (${a.rarity})` : ""}</option>`).join("")}</select></label>
    <label class="fld"><span>Options allowed</span><select name="rarity"><option value="common" ${spec.rarity === "common" ? "selected" : ""}>Common only</option><option value="uncommon" ${spec.rarity === "uncommon" ? "selected" : ""}>Common and uncommon</option><option value="any" ${spec.rarity === "any" ? "selected" : ""}>Anything but unique</option></select></label>
    <label class="fld"><span>How many</span><select name="count">${[1, 2, 3, 4, 5, 6, 8].map((n) => `<option ${spec.count === n ? "selected" : ""}>${n}</option>`).join("")}</select></label>
    <button type="submit" class="btn primary wide">Roll ${spec.count > 1 ? spec.count + " characters" : "a character"}</button>
    <p class="small dim">The same seed and settings always produce the same character, so a link reproduces it exactly.</p>`;
  f.level.oninput = () => (PF.$("#r-lvl").textContent = f.level.value);
  f.count.onchange = () => (f.querySelector('[type="submit"]').textContent = `Roll ${f.count.value > 1 ? f.count.value + " characters" : "a character"}`);
  PF.$("#r-newseed").onclick = () => { f.seed.value = PF.randomSeed(); f.requestSubmit(); };
  f.onsubmit = (e) => {
    e.preventDefault();
    Object.assign(spec, { seed: f.seed.value.trim() || PF.randomSeed(), level: +f.level.value, role: f.role.value, class: f.class.value, ancestry: f.ancestry.value, rarity: f.rarity.value, count: +f.count.value, rerolls: {} });
    PF.saveRollSpec(spec);
    history.replaceState(null, "", PF.rollLink(spec));
    PF.R.active = 0;
    PF.runRoll(spec);
  };
  PF.runRoll(spec);
};

PF.runRoll = function (spec) {
  const out = PF.$("#r-out");
  const res = [];
  for (let i = 0; i < spec.count; i++) {
    const s = { ...spec, seed: spec.count > 1 ? `${spec.seed}#${i + 1}` : spec.seed, class: spec.class || undefined, ancestry: spec.ancestry || undefined, rerolls: i === PF.R.active ? spec.rerolls : {} };
    res.push(PF.generate(s));
  }
  PF.R.results = res;
  PF.R.active = Math.min(PF.R.active, res.length - 1);
  PF.drawRoll();
  out.focus && out.focus();
};

PF.drawRoll = function () {
  const D = PF.D, res = PF.R.results, spec = PF.R.spec;
  const out = PF.$("#r-out");
  const cur = res[PF.R.active];
  const party = res.length > 1 ? `<nav class="party" aria-label="Rolled characters">${res.map((r, i) => r.build ? `<button type="button" class="pc-chip${i === PF.R.active ? " sel" : ""}" data-i="${i}"><b>${PF.esc(r.build.name)}</b><small>${D.anc[r.build.ancestry].name} ${D.cls[r.build.class].name} ${r.build.level}</small></button>` : `<span class="bad">failed</span>`).join("")}</nav>` : "";
  if (!cur || !cur.build) {
    out.innerHTML = `${party}<p class="banner bad">No legal character came out of seed “${PF.esc(spec.seed)}” with these settings (${PF.esc(cur && cur.failure ? cur.failure.message : "unknown error")}). Try another seed, or allow uncommon options.</p>`;
    return;
  }
  const v = cur.validation;
  out.innerHTML = `${party}
    <div class="roll-bar no-print">
      <div class="btn-row">
        <button type="button" class="btn primary small" id="r-edit">Open in the creator</button>
        <button type="button" class="btn small" id="r-save">Save</button>
        <button type="button" class="btn small" id="r-md">Copy Markdown</button>
        <button type="button" class="btn small" id="r-link">Copy link</button>
        <button type="button" class="btn small" id="r-print">Print</button>
      </div>
      <div class="rerolls"><span class="small dim">Reroll only</span>${PF.REROLLS.map(([k, l]) => `<button type="button" class="chip-btn" data-rr="${k}">${l}</button>`).join("")}</div>
    </div>
    <p class="verdict ${v.legal ? "ok" : "bad"}">${v.legal ? `Legal ${D.cls[cur.build.class].name.toLowerCase()} — checked by an independent validator${v.warnings.length ? `, ${v.warnings.length} note${v.warnings.length === 1 ? "" : "s"}` : ""}.` : `${v.errors.length} rule problem${v.errors.length === 1 ? "" : "s"}: ${PF.esc(v.errors.map((e) => e.msg).join(" "))}`}
      <span class="dim small">Seed ${PF.esc(cur.seed)}${cur.attempt ? ` (retry ${cur.attempt})` : ""}</span></p>
    ${v.warnings.length ? `<details class="notes"><summary>Notes</summary><ul>${v.warnings.map((w) => `<li>${PF.esc(w.msg)}</li>`).join("")}</ul></details>` : ""}
    ${PF.renderSheet(cur.sheet)}
    <details class="inspector no-print"><summary>How this character was built</summary>
      <p class="small">Random choices are drawn from named streams (${cur.inspector.streams.map(PF.esc).join(", ")}). Rerolling one part moves only its stream; everything else stays exactly the same.</p>
      <dl class="prof-list">${Object.entries(cur.inspector.pools).map(([k, n]) => `<dt>${PF.esc(k)}</dt><dd>${n} legal option${n === 1 ? "" : "s"}</dd>`).join("")}</dl>
      ${cur.inspector.gear ? `<p class="small">Budget ${PF.price(cur.inspector.gear.budget)}, ${PF.price(cur.inspector.gear.left)} left after gear and runes.</p>` : ""}
    </details>`;
  const party2 = out.querySelector(".party");
  if (party2) party2.onclick = (e) => { const b = e.target.closest("[data-i]"); if (b) { PF.R.active = +b.dataset.i; PF.drawRoll(); } };
  PF.$("#r-edit").onclick = () => { PF.C.build = PF.migrateBuild(PF.deepClone(cur.build)); delete PF.C.build.savedId; PF.C.step = "sheet"; PF.C.save(); location.hash = "#/create"; };
  PF.$("#r-save").onclick = () => { PF.store.saveToRoster(cur.build); PF.toast(`Saved ${cur.build.name}`); };
  PF.$("#r-md").onclick = () => PF.copy(PF.sheetMarkdown(cur.sheet, v), "Markdown copied");
  PF.$("#r-link").onclick = () => PF.copy(location.href.split("#")[0] + PF.rollLink({ ...spec, rerolls: spec.count > 1 ? {} : spec.rerolls }), "Link copied");
  PF.$("#r-print").onclick = () => window.print();
  out.querySelector(".rerolls").onclick = (e) => {
    const b = e.target.closest("[data-rr]");
    if (!b) return;
    const k = b.dataset.rr;
    spec.rerolls = { ...spec.rerolls, [k]: (spec.rerolls[k] || 0) + 1 };
    if (spec.count === 1) history.replaceState(null, "", PF.rollLink(spec));
    const i = PF.R.active;
    const s = { ...spec, seed: spec.count > 1 ? `${spec.seed}#${i + 1}` : spec.seed, class: spec.class || undefined, ancestry: spec.ancestry || undefined };
    PF.R.results[i] = PF.generate(s);
    PF.drawRoll();
  };
};

/* ── NPC Core stat blocks ─────────────────────────────────────── */
PF.rollNpcForm = function (spec) {
  const D = PF.D;
  const f = PF.$("#r-form");
  const groups = PF.npcGroups().filter((g) => g !== "creature companions");
  f.innerHTML = `<p class="lede">Ready-to-run stat blocks from <i>Pathfinder NPC Core</i> (${D.npcs.length} NPCs). Pick by occupation and level, then apply the elite or weak adjustment to fit your party.</p>
    <label class="fld"><span>Occupation</span><select name="group"><option value="">Any</option>${groups.map((g) => `<option value="${g}" ${spec.npcGroup === g ? "selected" : ""}>${PF.cap(g)}</option>`).join("")}</select></label>
    <div class="pair"><label class="fld"><span>Lowest level</span><input type="number" name="min" min="-1" max="25" value="${spec.npcMin}"></label><label class="fld"><span>Highest level</span><input type="number" name="max" min="-1" max="25" value="${spec.npcMax}"></label></div>
    <label class="fld"><span>Search</span><input type="search" name="q" placeholder="Name or trait"></label>
    <fieldset class="seg"><legend>Adjustment</legend>${["weak", "normal", "elite"].map((a) => `<label><input type="radio" name="adj" value="${a}" ${spec.npcAdj === a ? "checked" : ""}><span>${PF.cap(a)}</span></label>`).join("")}</fieldset>
    <button type="submit" class="btn primary wide">Pick a random NPC</button>
    <div id="npc-matches" class="npc-matches"></div>`;
  const pool = () => D.npcs.filter((n) => n.group !== "creature companions" && (!f.group.value || n.group === f.group.value) && n.level >= +f.min.value && n.level <= +f.max.value
    && (!f.q.value || n.name.toLowerCase().includes(f.q.value.toLowerCase()) || n.traits.some((t) => t.includes(f.q.value.toLowerCase()))));
  const sync = () => {
    Object.assign(spec, { npcGroup: f.group.value, npcMin: +f.min.value, npcMax: +f.max.value, npcAdj: f.adj.value });
    PF.saveRollSpec(spec);
    const p = pool().sort((a, b) => a.level - b.level || a.name.localeCompare(b.name));
    PF.$("#npc-matches").innerHTML = `<p class="small dim">${p.length} match${p.length === 1 ? "" : "es"}</p><ul>${p.slice(0, 120).map((n) => `<li><button type="button" class="link${n.id === spec.npcPick ? " sel" : ""}" data-npc="${n.id}">${PF.esc(n.name)}</button> <small>${n.level}</small></li>`).join("")}</ul>`;
  };
  const show = (id) => {
    spec.npcPick = id;
    history.replaceState(null, "", PF.rollLink(spec));
    const n = PF.adjustNpc(D.npc[id], spec.npcAdj);
    PF.$("#r-out").innerHTML = `<div class="roll-bar no-print"><div class="btn-row"><button type="button" class="btn small" id="n-md">Copy Markdown</button><button type="button" class="btn small" id="n-link">Copy link</button><button type="button" class="btn small" id="n-print">Print</button></div></div>${PF.renderNpc(n)}`;
    PF.$("#n-md").onclick = () => PF.copy(PF.npcMarkdown(n), "Markdown copied");
    PF.$("#n-link").onclick = () => PF.copy(location.href.split("#")[0] + PF.rollLink(spec), "Link copied");
    PF.$("#n-print").onclick = () => window.print();
    for (const b of PF.$$("#npc-matches [data-npc]")) b.classList.toggle("sel", b.dataset.npc === id);
  };
  f.oninput = (e) => { sync(); if (e.target.name === "adj" && spec.npcPick) show(spec.npcPick); };
  f.onsubmit = (e) => {
    e.preventDefault();
    const p = pool();
    if (!p.length) { PF.$("#r-out").innerHTML = `<p class="empty">No NPC fits that occupation and level range. Widen the levels or choose “Any”.</p>`; return; }
    show(p[Math.floor(Math.random() * p.length)].id);
  };
  PF.$("#npc-matches").onclick = (e) => { const b = e.target.closest("[data-npc]"); if (b) show(b.dataset.npc); };
  sync();
  if (spec.npcPick && D.npc[spec.npcPick]) show(spec.npcPick);
  else PF.$("#r-out").innerHTML = `<p class="empty">Choose an NPC from the list, or pick one at random.</p>`;
};
