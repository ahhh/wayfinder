/* ═══════════════════════════════════════════════════════════════
   loot view — the "Loot" mode of the Roll section
   ═══════════════════════════════════════════════════════════════ */
"use strict";

PF.LOOT_REROLLS = [["base", "Base item"], ["runes", "Runes"], ["curse", "Curse"], ["name", "Name"]];

PF.lootSpecFromParams = function (p) {
  const st = PF.store.get("loot", {});
  const tiers = (p.get("tiers") || (st.tiers || ["mundane", "magic", "rare", "legendary"]).join(",")).split(",").filter((t) => PF.LOOT_TIERS[t]);
  const spec = {
    seed: p.get("seed") || st.seed || PF.randomSeed(),
    level: Math.max(0, Math.min(20, +(p.get("level") ?? st.level ?? 5))),
    kind: p.get("kind") || st.kind || "any",
    tiers,
    curse: p.get("curse") || st.curse || "off",
    rarity: p.get("rarity") || st.rarity || "common",
    count: +(p.get("count") || st.count || 1),
    rerolls: {},
  };
  // rerolls: "r=0.base.2,1.curse.1" — item index, part, counter
  for (const tok of (p.get("r") || "").split(",").filter(Boolean)) {
    const [i, part, n] = tok.split(".");
    if (PF.LOOT_REROLLS.some(([k]) => k === part) && +n > 0) (spec.rerolls[+i] = spec.rerolls[+i] || {})[part] = +n;
  }
  return spec;
};

PF.lootLink = function (spec) {
  const q = new URLSearchParams();
  q.set("mode", "loot");
  q.set("seed", spec.seed); q.set("level", spec.level);
  if (spec.kind !== "any") q.set("kind", spec.kind);
  q.set("tiers", spec.tiers.join(","));
  if (spec.curse !== "off") q.set("curse", spec.curse);
  if (spec.rarity !== "common") q.set("rarity", spec.rarity);
  if (spec.count > 1) q.set("count", spec.count);
  const rr = [];
  for (const [i, parts] of Object.entries(spec.rerolls || {})) for (const [k, n] of Object.entries(parts)) if (n) rr.push(`${i}.${k}.${n}`);
  if (rr.length) q.set("r", rr.join(","));
  return `#/roll?${q.toString()}`;
};

PF.saveLootSpec = (spec) => { const { rerolls, ...rest } = spec; PF.store.set("loot", rest); };

PF.rollLootForm = function (params) {
  const spec = PF.lootSpecFromParams(params || new URLSearchParams());
  PF.L = { spec };
  const f = PF.$("#r-form");
  const seg = (name, opts) => opts.map(([v, l]) => `<label><input type="radio" name="${name}" value="${v}" ${spec[name] === v ? "checked" : ""}><span>${l}</span></label>`).join("");
  f.innerHTML = `<p class="lede">Random weapons and armor built from the real item data: base gear, fundamental and property runes, or a published specific item, with honest prices and item levels.</p>
    <label class="fld"><span>Seed</span><span class="seed-row"><input name="seed" value="${PF.esc(spec.seed)}" spellcheck="false"><button type="button" class="btn small" id="l-newseed" title="New random seed">New seed</button></span></label>
    <label class="fld"><span>Item level, at most <b id="l-lvl">${spec.level}</b></span><input type="range" name="level" min="0" max="20" value="${spec.level}"></label>
    <fieldset class="seg"><legend>What</legend>${seg("kind", [["weapon", "Weapons"], ["armor", "Armor"], ["any", "Both"]])}</fieldset>
    <fieldset class="fld loot-tiers"><legend>Quality</legend><div class="chips">${Object.entries(PF.LOOT_TIERS).map(([k, t]) => `<label class="chip t-${k}"><input type="checkbox" name="tier" value="${k}" ${spec.tiers.includes(k) ? "checked" : ""}><span>${t.label}</span></label>`).join("")}</div>
      <small class="dim">Magic: fundamental runes. Rare: plus property runes. Legendary: a published specific item.</small></fieldset>
    <fieldset class="seg"><legend>Curses</legend>${seg("curse", [["off", "Off"], ["some", "Sometimes"], ["always", "Always"]])}</fieldset>
    <label class="fld"><span>Rarity allowed</span><select name="rarity">${[["common", "Common only"], ["uncommon", "Common and uncommon"], ["rare", "Up to rare"], ["any", "Anything, even unique"]].map(([v, l]) => `<option value="${v}" ${spec.rarity === v ? "selected" : ""}>${l}</option>`).join("")}</select></label>
    <label class="fld"><span>How many</span><select name="count">${[1, 3, 5, 10].map((n) => `<option ${spec.count === n ? "selected" : ""}>${n}</option>`).join("")}</select></label>
    <button type="submit" class="btn primary wide">Roll loot</button>
    <p class="small dim">Curses come from a homebrew table written in Pathfinder terms, except legendary rolls, which can turn up one of the published cursed items. The same seed and settings always give the same loot.</p>`;
  f.level.oninput = () => (PF.$("#l-lvl").textContent = f.level.value);
  PF.$("#l-newseed").onclick = () => { f.seed.value = PF.randomSeed(); f.requestSubmit(); };
  f.onsubmit = (e) => {
    e.preventDefault();
    const tiers = PF.$$('[name="tier"]:checked', f).map((x) => x.value);
    if (!tiers.length) { PF.toast("Pick at least one quality", "bad"); return; }
    Object.assign(spec, { seed: f.seed.value.trim() || PF.randomSeed(), level: +f.level.value, kind: f.kind.value, tiers, curse: f.curse.value, rarity: f.rarity.value, count: +f.count.value, rerolls: {} });
    PF.saveLootSpec(spec);
    history.replaceState(null, "", PF.lootLink(spec));
    PF.runLoot();
  };
  PF.runLoot();
};

PF.runLoot = function () {
  PF.L.results = PF.rollHoard(PF.L.spec);
  PF.drawLoot();
};

PF.drawLoot = function () {
  const { spec, results } = PF.L;
  const out = PF.$("#r-out");
  const good = results.filter((r) => !r.failure);
  const total = good.reduce((s, r) => s + r.price, 0);
  out.innerHTML = `<div class="roll-bar no-print">
      <div class="btn-row">
        <button type="button" class="btn small" id="l-md" ${good.length ? "" : "disabled"}>Copy Markdown</button>
        <button type="button" class="btn small" id="l-link">Copy link</button>
        <button type="button" class="btn small" id="l-print">Print</button>
      </div>
      ${good.length > 1 ? `<span class="small dim">${good.length} items · ${PF.price(total)} in all</span>` : ""}
    </div>
    <div class="loot-list">${results.map((it, i) => it.failure ? `<p class="banner bad">${PF.esc(it.failure)}</p>` : PF.renderLoot(it, i)).join("")}</div>`;
  PF.$("#l-md").onclick = () => PF.copy(PF.lootMarkdown(results), "Markdown copied");
  PF.$("#l-link").onclick = () => PF.copy(location.href.split("#")[0] + PF.lootLink(spec), "Link copied");
  PF.$("#l-print").onclick = () => window.print();
  out.querySelector(".loot-list").onclick = (e) => {
    const b = e.target.closest("[data-lrr]");
    if (!b) return;
    const i = +b.dataset.i, k = b.dataset.lrr;
    const rr = (spec.rerolls[i] = spec.rerolls[i] || {});
    rr[k] = (rr[k] || 0) + 1;
    history.replaceState(null, "", PF.lootLink(spec));
    const seed = spec.count > 1 ? `${spec.seed}#${i + 1}` : spec.seed;
    results[i] = PF.rollLoot({ ...spec, seed, rerolls: rr });
    PF.drawLoot();
  };
};

PF.renderLoot = function (it, i) {
  const ref = (x) => x && x.id ? `<a data-ref="item:${PF.esc(x.id)}">${PF.esc(x.name)}</a>` : PF.esc(x ? x.name : "");
  const tier = PF.LOOT_TIERS[it.tier].label;
  const traits = [it.rarity !== "common" ? it.rarity : null, ...it.traits.filter((t) => t !== "cursed")].filter(Boolean);
  const md2html = (s) => PF.esc(s).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>");
  const fund = it.runes.filter((r) => r.fundamental), props = it.runes.filter((r) => !r.fundamental);
  const desc = it.item ? (it.item.desc && it.item.desc.startsWith("<") ? it.item.desc : `<p>${PF.esc(it.item?.desc || "")}</p>`) : "";
  const hands = it.stats && it.stats.hands ? `; <b>Hands</b> ${it.stats.hands}` : "";
  const c = it.curse;
  const curse = !c ? "" : `<details class="curse"><summary>Cursed: GM eyes only</summary>
      ${c.published
        ? `<p><b>${PF.esc(c.name)}</b> is a published cursed item. Its description below includes the curse.</p><div class="rich">${desc}</div>`
        : `<p><b>${PF.esc(c.name)}</b> <span class="dim small">homebrew curse</span></p><p>${PF.esc(c.text)}</p>
           <p class="small">The curse is hidden until it first takes effect. The bearer can't be rid of it until it's counteracted as a ${PF.ord(c.removal.rank)}-rank curse (DC ${c.removal.dc}), for example by <i>cleanse affliction</i>.</p>`}
    </details>`;
  return `<article class="statblock loot t-${it.tier}${c ? " cursed" : ""}">
    <header class="sb-head"><h2>${PF.esc(PF.cap(it.name))}</h2><span class="sb-lv">${tier} · Item ${it.level}</span></header>
    ${it.name !== it.formal ? `<p class="loot-formal">${PF.esc(it.formal)}</p>` : ""}
    ${traits.length ? `<p class="traits">${traits.map((t) => `<span class="trait${t === "uncommon" || t === "rare" || t === "unique" ? " " + t : ""}">${PF.esc(PF.traitLabel(t))}</span>`).join("")}</p>` : ""}
    <p><b>Price</b> ${PF.price(it.price)}; <b>Bulk</b> ${PF.bulk(it.bulk)}${hands}${it.baseItem && it.item ? `; <b>Base</b> ${ref(it.baseItem)}` : ""}</p>
    ${it.stats ? `<p>${md2html(PF.lootStatLine(it))}</p>` : ""}
    ${it.baseItem && !it.item ? `<p><b>Base ${it.kind}</b> ${ref(it.baseItem)}</p>` : ""}
    ${fund.length ? `<p><b>Fundamental runes</b> ${fund.map(ref).join(", ")}</p>` : ""}
    ${props.length ? `<hr>${props.map((r) => `<p class="act"><b>${ref(r)}</b> <span class="dim small">rune ${r.level}</span> ${PF.esc(PF.firstSentence(PF.D.item[r.id]?.desc || ""))}</p>`).join("")}` : ""}
    ${it.item && !(c && c.published) ? `<hr><div class="rich">${desc}</div>` : ""}
    ${curse}
    <footer class="loot-foot"><span class="src">${PF.esc(it.src || "")}</span>
      <span class="rerolls no-print"><span class="small dim">Reroll</span>${PF.LOOT_REROLLS.filter(([k]) => k !== "name" || it.tier === "rare").filter(([k]) => k !== "runes" || it.tier === "magic" || it.tier === "rare").filter(([k]) => k !== "curse" || PF.L.spec.curse !== "off").map(([k, l]) => `<button type="button" class="chip-btn" data-lrr="${k}" data-i="${i}">${l}</button>`).join("")}</span></footer>
  </article>`;
};
