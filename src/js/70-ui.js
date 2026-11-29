/* ═══════════════════════════════════════════════════════════════
   ui — DOM helpers, entry viewer, number breakdowns, storage, toast
   ═══════════════════════════════════════════════════════════════ */
"use strict";

PF.$ = (sel, root = document) => root.querySelector(sel);
PF.$$ = (sel, root = document) => [...root.querySelectorAll(sel)];

PF.toast = function (msg, kind = "") {
  const t = PF.$("#toast");
  t.textContent = msg;
  t.className = `show ${kind}`;
  clearTimeout(PF._toastT);
  PF._toastT = setTimeout(() => (t.className = ""), 2600);
};

PF.copy = async function (text, what = "Copied") {
  try { await navigator.clipboard.writeText(text); PF.toast(`${what} to the clipboard`); }
  catch (e) { PF.showIO("Copy", "Your browser blocked clipboard access. Select the text and copy it.", text, false); }
};

PF.download = function (name, text, type = "application/json") {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([text], { type }));
  a.download = name;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 0);
};

/* ── storage: current draft + saved roster ───────────────────── */
PF.store = {
  key: "pf2e-wayfinder",
  get(k, def) { try { const v = localStorage.getItem(`${this.key}:${k}`); return v ? JSON.parse(v) : def; } catch (e) { return def; } },
  set(k, v) { try { localStorage.setItem(`${this.key}:${k}`, JSON.stringify(v)); } catch (e) { PF.toast("Couldn't save: browser storage is full or disabled", "bad"); } },
  roster() { return this.get("roster", []); },
  saveToRoster(build) {
    const r = this.roster();
    const b = PF.deepClone(build);
    b.savedId = b.savedId || `c${Date.now().toString(36)}${Math.floor(Math.random() * 1e4)}`;
    b.savedAt = new Date().toISOString();
    const i = r.findIndex((x) => x.savedId === b.savedId);
    if (i >= 0) r[i] = b; else r.unshift(b);
    this.set("roster", r);
    PF.updateRosterCount();
    return b;
  },
  remove(id) { this.set("roster", this.roster().filter((x) => x.savedId !== id)); PF.updateRosterCount(); },
};
PF.updateRosterCount = () => { const n = PF.store.roster().length; const el = PF.$("#roster-count"); if (el) el.textContent = n ? String(n) : ""; };

/* ── entry viewer (feats, spells, features, items...) ────────── */
PF.entryHTML = function (ref) {
  const x = PF.ref(ref);
  if (!x) return `<p>Entry not found: ${PF.esc(ref)}</p>`;
  const o = x.obj, D = PF.D;
  const traits = (o.traits || []).filter((t) => t !== "common");
  const rarity = o.rarity && o.rarity !== "common" ? [o.rarity] : [];
  const head = [];
  let meta = "";
  if (x.kind === "feat") {
    head.push(`Feat ${o.level}`);
    meta = `${o.pre && o.pre.length ? `<p><b>Prerequisites</b> ${PF.esc(o.pre.join("; "))}</p>` : ""}`;
  } else if (x.kind === "spell") {
    head.push(`${o.cantrip ? "Cantrip" : o.focus ? "Focus" : o.ritual ? "Ritual" : "Spell"} ${o.rank}`);
    const bits = [];
    if (o.trad.length) bits.push(`<b>Traditions</b> ${o.trad.join(", ")}`);
    if (o.cast) bits.push(`<b>Cast</b> ${PF.castTime(o.cast)}`);
    if (o.range) bits.push(`<b>Range</b> ${PF.esc(o.range)}`);
    if (o.area) bits.push(`<b>Area</b> ${PF.esc(o.area)}`);
    if (o.target) bits.push(`<b>Targets</b> ${PF.esc(o.target)}`);
    if (o.save) bits.push(`<b>Defense</b> ${PF.esc(PF.title(o.save))}`);
    if (o.dur) bits.push(`<b>Duration</b> ${PF.esc(o.dur)}`);
    meta = `<p class="meta-bits">${bits.join("; ")}</p>`;
  } else if (x.kind === "item") {
    head.push(`${PF.title(o.type)} ${o.level}`);
    const bits = [`<b>Price</b> ${PF.price(o.price)}`, `<b>Bulk</b> ${PF.bulk(o.bulk)}`];
    if (o.w) bits.push(`<b>Damage</b> ${o.w.dice}${o.w.die} ${o.w.dtype}`, `<b>Category</b> ${o.w.cat}`, `<b>Group</b> ${o.w.group}`, ...(o.w.range ? [`<b>Range</b> ${o.w.range} ft`] : []), ...(o.w.reload !== null && o.w.reload !== undefined ? [`<b>Reload</b> ${o.w.reload}`] : []));
    if (o.a) bits.push(`<b>AC</b> +${o.a.ac}`, `<b>Dex cap</b> ${o.a.dex ?? "—"}`, `<b>Check</b> ${o.a.check || "—"}`, `<b>Speed</b> ${o.a.speed ? o.a.speed + " ft" : "—"}`, `<b>Str</b> ${o.a.str ? PF.sign(o.a.str) : "—"}`);
    if (o.s) bits.push(`<b>AC</b> +${o.s.ac}`, `<b>Hardness</b> ${o.s.hardness}`, `<b>HP</b> ${o.s.hp}`);
    meta = `<p class="meta-bits">${bits.join("; ")}</p>`;
  } else if (x.kind === "deity") {
    head.push(PF.title(o.cat || "deity"));
    meta = `<p class="meta-bits"><b>Divine font</b> ${o.font.join(", ") || "—"}; <b>Skill</b> ${o.skill.map(PF.cap).join(", ") || "—"}; <b>Favored weapon</b> ${o.weapons.map(PF.title).join(", ") || "—"}; <b>Domains</b> ${o.domains.map(PF.title).join(", ") || "—"}${o.sanct ? `; <b>Sanctification</b> ${o.sanct.modal} be ${o.sanct.what.join(" or ")}` : ""}</p>`;
    return `<header class="entry-h"><h2>${PF.esc(o.name)}</h2><span>${head.join(" ")}</span></header>${meta}<div class="rich"><p>${PF.esc(o.desc)}</p></div><p class="src">${PF.esc(o.src)}</p>`;
  } else if (x.kind === "background") {
    head.push("Background");
    meta = `<p class="meta-bits"><b>Boosts</b> ${o.boosts.map((bb) => bb[0] === "free" ? "free" : bb.map((a) => PF.ATTR_NAME[a]).join(" or ")).join(", ")}; <b>Skills</b> ${o.skills.map(PF.cap).concat(o.lore).join(", ") || "choice"}</p>`;
  } else if (x.kind === "feature") head.push(`Class feature ${o.level || ""}`);
  else if (x.kind === "heritage") head.push("Heritage");
  else if (x.kind === "afeature") head.push("Ancestry feature");
  const desc = o.desc && o.desc.startsWith("<") ? o.desc : `<p>${PF.esc(o.desc || "")}</p>`;
  return `<header class="entry-h"><h2>${PF.esc(o.name)} ${o.act ? PF.actions(o.act) : ""}</h2><span>${head.join(" ")}</span></header>
    ${traits.length + rarity.length ? `<p class="traits">${rarity.concat(traits).map((t) => `<span class="trait${t === "uncommon" || t === "rare" ? " " + t : ""}">${PF.esc(PF.traitLabel(t))}</span>`).join("")}</p>` : ""}
    ${meta}<div class="rich">${desc}</div><p class="src">${PF.esc(o.src || "")}${o.lic ? ` · ${o.lic}` : ""}${o.rm === false ? " · legacy (pre-Remaster) text" : ""}</p>`;
};

PF.openRef = function (ref) {
  const dlg = PF.$("#ref-dialog");
  PF._refStack = PF._refStack || [];
  if (dlg.open) PF._refStack.push(PF.$("#ref-body").dataset.ref);
  else PF._refStack = [];
  PF.$("#ref-body").innerHTML = PF.entryHTML(ref);
  PF.$("#ref-body").dataset.ref = ref;
  PF.$("#ref-back").hidden = !PF._refStack.length;
  if (!dlg.open) dlg.showModal();
  PF.$("#ref-body").scrollTop = 0;
};

/* ── number breakdown popover ─────────────────────────────────── */
PF.showExplain = function (btn) {
  const pop = PF.$("#explain");
  let d;
  try { d = JSON.parse(btn.dataset.explain); } catch (e) { return; }
  pop.innerHTML = `<p class="ex-t">${PF.esc(d.t)} <b>${typeof d.total === "number" && /attack|Fort|Ref|Will|Percep|skill|Str|Dex|Con|Int|Wis|Cha|[a-z]$/i.test(d.t) && !/DC|HP|Armor/.test(d.t) ? PF.sign(d.total) : PF.esc(d.total)}</b></p>
    <table>${d.rows.map((r) => `<tr><td>${PF.esc(r[0])}</td><td>${PF.esc(r[1])}</td></tr>`).join("")}</table>`;
  const r = btn.getBoundingClientRect();
  pop.hidden = false;
  const pw = pop.offsetWidth, ph = pop.offsetHeight;
  let x = r.left + window.scrollX, y = r.bottom + window.scrollY + 6;
  if (x + pw > window.scrollX + document.documentElement.clientWidth - 8) x = window.scrollX + document.documentElement.clientWidth - pw - 8;
  if (r.bottom + ph + 12 > window.innerHeight) y = r.top + window.scrollY - ph - 6;
  pop.style.left = `${Math.max(8, x)}px`;
  pop.style.top = `${y}px`;
  PF._explainFor = btn;
};

PF.showIO = function (title, note, text, canLoad, onLoad) {
  const d = PF.$("#io-dialog");
  PF.$("#io-title").textContent = title;
  PF.$("#io-note").textContent = note || "";
  PF.$("#io-text").value = text || "";
  PF.$("#io-load").hidden = !canLoad;
  PF._ioLoad = onLoad || null;
  d.showModal();
  PF.$("#io-text").focus();
  if (text) PF.$("#io-text").select();
};

/** Small searchable picker dialog. items: [{value, label, sub, html, disabled, note}] */
PF.picker = function ({ title, items, onPick, render, placeholder = "Search", filters }) {
  const d = PF.$("#pick-dialog");
  PF.$("#pick-title").textContent = title;
  const q = PF.$("#pick-q");
  q.value = "";
  q.placeholder = placeholder;
  const list = PF.$("#pick-list");
  const fbox = PF.$("#pick-filters");
  fbox.innerHTML = filters ? filters.html : "";
  const draw = () => {
    const s = q.value.trim().toLowerCase();
    const st = filters ? filters.state(fbox) : null;
    let shown = items.filter((it) => (!s || it.label.toLowerCase().includes(s) || (it.search || "").includes(s)) && (!filters || filters.test(it, st)));
    const total = shown.length;
    shown = shown.slice(0, 250);
    list.innerHTML = shown.map((it, i) => `<li><button type="button" class="pick-row${it.disabled ? " off" : ""}" data-i="${items.indexOf(it)}">${render ? render(it) : `<b>${PF.esc(it.label)}</b>${it.sub ? `<small>${PF.esc(it.sub)}</small>` : ""}`}</button>${it.ref ? `<button type="button" class="ghost info" data-ref="${PF.esc(it.ref)}" title="Read the full entry">Read</button>` : ""}</li>`).join("")
      + (total > 250 ? `<li class="dim small">${total - 250} more — narrow the search</li>` : "")
      + (!total ? `<li class="dim">Nothing matches. Clear the search or the filters.</li>` : "");
  };
  q.oninput = draw;
  fbox.oninput = draw;
  list.onclick = (ev) => {
    const info = ev.target.closest("[data-ref]");
    if (info && info.classList.contains("info")) { PF.openRef(info.dataset.ref); return; }
    const row = ev.target.closest(".pick-row");
    if (!row) return;
    const it = items[+row.dataset.i];
    d.close();
    onPick(it);
  };
  draw();
  d.showModal();
  q.focus();
};

/* ── global listeners ────────────────────────────────────────── */
PF.installGlobalUI = function () {
  document.addEventListener("click", (ev) => {
    const ref = ev.target.closest("a[data-ref]");
    if (ref) { ev.preventDefault(); PF.openRef(ref.dataset.ref); return; }
    const ex = ev.target.closest("[data-explain]");
    if (ex) { ev.preventDefault(); if (PF._explainFor === ex && !PF.$("#explain").hidden) { PF.$("#explain").hidden = true; PF._explainFor = null; } else PF.showExplain(ex); return; }
    if (!ev.target.closest("#explain")) { PF.$("#explain").hidden = true; PF._explainFor = null; }
  });
  document.addEventListener("keydown", (ev) => { if (ev.key === "Escape") PF.$("#explain").hidden = true; });
  PF.$("#ref-close").onclick = () => PF.$("#ref-dialog").close();
  PF.$("#ref-back").onclick = () => {
    const prev = PF._refStack.pop();
    if (prev) { PF.$("#ref-body").innerHTML = PF.entryHTML(prev); PF.$("#ref-body").dataset.ref = prev; }
    PF.$("#ref-back").hidden = !PF._refStack.length;
  };
  PF.$("#pick-close").onclick = () => PF.$("#pick-dialog").close();
  PF.$("#io-close").onclick = () => PF.$("#io-dialog").close();
  PF.$("#io-copy").onclick = () => PF.copy(PF.$("#io-text").value);
  PF.$("#io-load").onclick = () => { if (PF._ioLoad) { const ok = PF._ioLoad(PF.$("#io-text").value); if (ok !== false) PF.$("#io-dialog").close(); } };
  for (const d of PF.$$("dialog")) d.addEventListener("click", (ev) => { if (ev.target === d) d.close(); });
  // theme
  const theme = PF.store.get("theme", null);
  if (theme) document.documentElement.dataset.theme = theme;
  PF.$("#btn-theme").onclick = () => {
    const cur = document.documentElement.dataset.theme || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
    const next = cur === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    PF.store.set("theme", next);
  };
};

/** One-sentence summary from a description's first italic/paragraph. */
PF.firstSentence = function (html, max = 220) {
  let h = String(html || "");
  // skip the Frequency / Requirements / Trigger header that precedes <hr> in feat text
  const hr = h.indexOf("<hr>");
  if (hr >= 0 && hr < 600 && /^(\s*<p>\s*<strong>[^<]+<\/strong>[^]*?<\/p>\s*)+<hr>/.test(h.slice(0, hr + 4))) h = h.slice(hr + 4);
  // skip a leading paragraph that is only a list of class names ("Bard, Oracle, Sorcerer")
  // drop a leading bold label of class names ("<strong>Bard, Oracle</strong> flavour…")
  h = h.replace(/^\s*<p>\s*<strong>\s*(?:[A-Z][a-z]+)(?:,\s*[A-Z][a-z]+)*\s*<\/strong>/, "<p>");
  const txt = h.replace(/<[^>]+>/g, " ").replace(/&[a-z]+;/g, (m) => ({ "&amp;": "&", "&quot;": '"', "&#39;": "'", "&lt;": "<", "&gt;": ">" }[m] || " ")).replace(/\s+/g, " ").trim();
  const m = txt.match(/^(.{40,}?[.!?])\s/);
  let s = m ? m[1] : txt;
  if (s.length > max) s = s.slice(0, max).replace(/\s+\S*$/, "") + "…";
  return s;
};
