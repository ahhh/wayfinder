/* ═══════════════════════════════════════════════════════════════
   browser — class index and class pages
   ═══════════════════════════════════════════════════════════════ */
"use strict";

PF.classRole = function (c) {
  const cast = PF.D.casting[c.id];
  if (c.id === "magus" || c.id === "summoner") return "hybrid";
  if (cast) return "caster";
  if (["rogue", "investigator", "commander", "thaumaturge"].includes(c.id)) return "skill";
  return "martial";
};
PF.ROLE_LABEL = { martial: "Martial", caster: "Spellcaster", hybrid: "Martial caster", skill: "Skill expert" };

PF.classTradition = function (c) {
  const t = PF.D.casting[c.id];
  if (!t) return "";
  return t.tradition ? PF.cap(t.tradition) : "Tradition from " + (c.subclasses[0] ? c.subclasses[0].label.toLowerCase() : "subclass");
};

PF.viewClasses = function (root, params) {
  const D = PF.D;
  const st = PF.store.get("browser", { q: "", role: "", key: "" });
  root.innerHTML = `<div class="browse">
    <aside class="filters" aria-label="Filter classes">
      <h1 class="page-h">Classes</h1>
      <p class="lede">All ${D.classes.length} Pathfinder Second Edition classes. Pick one to read how it plays, what it chooses at every level, and its feats.</p>
      <label class="fld"><span>Search</span><input id="cq" type="search" value="${PF.esc(st.q)}" placeholder="Name or feature"></label>
      <fieldset class="seg" id="crole"><legend>Plays as</legend>
        ${["", "martial", "caster", "hybrid", "skill"].map((r) => `<label><input type="radio" name="role" value="${r}" ${st.role === r ? "checked" : ""}><span>${r ? PF.ROLE_LABEL[r] : "Any"}</span></label>`).join("")}
      </fieldset>
      <fieldset class="seg" id="ckey"><legend>Key attribute</legend>
        ${["", ...PF.ATTRS].map((a) => `<label><input type="radio" name="key" value="${a}" ${st.key === a ? "checked" : ""}><span>${a ? PF.ATTR_NAME[a] : "Any"}</span></label>`).join("")}
      </fieldset>
      <p class="small dim">Not sure? Every class page has a <b>Build</b> button to start a character and a <b>Roll</b> button for a random one.</p>
    </aside>
    <section class="class-index" id="clist" aria-live="polite"></section>
  </div>`;
  const draw = () => {
    const q = st.q.toLowerCase();
    const rows = D.classes.filter((c) => (!st.role || PF.classRole(c) === st.role) && (!st.key || c.keys.includes(st.key))
      && (!q || c.name.toLowerCase().includes(q) || c.features.some((f) => f.id && D.features[f.id] && D.features[f.id].name.toLowerCase().includes(q))));
    PF.$("#clist").innerHTML = rows.map((c) => {
      const sub = c.subclasses.find((s) => !s.deity && !s.static && s.options && s.options.length);
      return `<a class="class-row" href="#/classes/${c.id}">
        <span class="cr-name">${PF.esc(c.name)}</span>
        <span class="cr-sum">${PF.esc(PF.firstSentence(c.desc, 170))}</span>
        <span class="cr-facts"><span>${PF.ROLE_LABEL[PF.classRole(c)]}</span><span>${c.keys.map((k) => PF.ATTR_NAME[k]).join(" or ")}</span><span>${c.hp} HP/level</span>${PF.D.casting[c.id] ? `<span>${PF.esc(PF.classTradition(c))}</span>` : ""}${sub ? `<span>${sub.options.length} ${PF.esc(sub.label.toLowerCase().replace(/s$/, ""))}${sub.options.length > 1 ? " options" : ""}</span>` : ""}</span>
      </a>`;
    }).join("") || `<p class="empty">No class matches those filters. <button type="button" class="link" id="clear-f">Clear filters</button></p>`;
    const cf = PF.$("#clear-f");
    if (cf) cf.onclick = () => { st.q = ""; st.role = ""; st.key = ""; PF.store.set("browser", st); PF.viewClasses(root, params); };
  };
  PF.$("#cq").oninput = (e) => { st.q = e.target.value; PF.store.set("browser", st); draw(); };
  PF.$("#crole").onchange = (e) => { st.role = e.target.value; PF.store.set("browser", st); draw(); };
  PF.$("#ckey").onchange = (e) => { st.key = e.target.value; PF.store.set("browser", st); draw(); };
  draw();
};

/** Proficiency changes per level for a class (derived by the engine). */
PF.classProgression = function (c) {
  const out = [];
  let prev = {};
  const b = PF.newBuild();
  b.class = c.id;
  b.keyAttr = c.keys[0];
  for (const sc of c.subclasses) if (sc.options && sc.options.length) b.sub[sc.key] = sc.options[0];
  for (let L = 1; L <= 20; L++) {
    b.level = L;
    const sh = PF.derive(b);
    const ch = [];
    for (const [k, v] of Object.entries(sh.ranks)) {
      if (k.startsWith("skill:")) continue;
      if ((prev[k] || 0) < v && L > 1) ch.push([k, v]);
    }
    for (const it of c.features) {
      if (it.level !== L || !it.id || !PF.D.features[it.id]) continue;
      for (const e of PF.D.features[it.id].fx || []) if (e.t === "martialProf" && e.def && JSON.stringify(e.def).includes("@")) {
        const cats = (JSON.stringify(e.def).match(/item:category:(\w+)/g) || []).map((x) => x.split(":")[2]);
        ch.push([`chosen group (${cats.join("/")})`, Math.round(PF.evalExpr(e.value, { level: L }))]);
      }
    }
    out.push({ level: L, changes: ch, ranks: sh.ranks });
    prev = sh.ranks;
  }
  return out;
};
PF.statLabel = function (k) {
  if (k.startsWith("chosen group")) return k.replace("chosen group", "your chosen weapon group,").replace("unarmed/simple/martial", "simple and martial").replace("advanced", "advanced") ;
  if (k === "perception") return "Perception";
  if (k === "classdc") return "class DC";
  if (k === "spell") return "spellcasting";
  const [a, b] = k.split(":");
  if (a === "save") return PF.cap(b);
  if (a === "attack") return b === "unarmed" ? "unarmed attacks" : `${b.replace(/-/g, " ")} weapons`;
  if (a === "defense") return b === "unarmored" ? "unarmored defense" : `${b} armor`;
  return k;
};

PF.viewClass = function (root, id, tab = "overview") {
  const D = PF.D, c = D.cls[id];
  if (!c) { root.innerHTML = `<p class="empty">No class called “${PF.esc(id)}”. <a href="#/classes">Back to all classes</a></p>`; return; }
  const aon = D.aon[c.id] || {};
  const cast = D.casting[c.id];
  const profs = [];
  const R = (n) => PF.RANKS[n];
  profs.push(["Perception", R(c.perception)]);
  profs.push(["Saves", `Fortitude ${R(c.saves.fort).toLowerCase()}, Reflex ${R(c.saves.refl).toLowerCase()}, Will ${R(c.saves.will).toLowerCase()}`]);
  const atk = Object.entries(c.attacks).filter(([, v]) => v).map(([k, v]) => `${R(v).toLowerCase()} in ${k === "unarmed" ? "unarmed attacks" : k + " weapons"}`);
  profs.push(["Weapons", atk.join(", ") || "—"]);
  const def = Object.entries(c.defenses).filter(([, v]) => v).map(([k, v]) => `${R(v).toLowerCase()} in ${k === "unarmored" ? "unarmored defense" : k + " armor"}`);
  profs.push(["Armor", def.join(", ")]);
  const fx = (c.fx || []).find((e) => e.t === "choice" && e.options);
  profs.push(["Skills", `${c.skills.fixed.map(PF.cap).join(", ")}${fx ? `${c.skills.fixed.length ? ", " : ""}${fx.options.map((o) => o.label).join(" or ")}` : ""}${c.skills.lore ? `, ${c.skills.lore}` : ""}, plus ${c.skills.additional} + Intelligence modifier more`]);
  if (cast) profs.push(["Spellcasting", `${cast.tradition ? PF.cap(cast.tradition) : "Tradition set by your " + (c.subclasses.find((s) => s.options)?.label.toLowerCase() || "subclass")}, ${cast.type}, ${cast.attr ? PF.ATTR_NAME[cast.attr] : "key attribute"}`]);

  const tabs = [["overview", "Overview"], ["advancement", "Level by level"], ["subclasses", "Choices"], ["feats", "Class feats"]];
  if (cast) tabs.push(["spells", "Spells per day"]);
  root.innerHTML = `<article class="class-page">
    <nav class="crumbs"><a href="#/classes">Classes</a></nav>
    <header class="cp-head">
      <div><h1 class="cp-name">${PF.esc(c.name)}</h1>
      <p class="cp-sum">${PF.esc(PF.firstSentence(c.desc, 300))}</p></div>
      <div class="cp-actions">
        <a class="btn primary" href="#/create?class=${c.id}">Build a ${PF.esc(c.name.toLowerCase())}</a>
        <a class="btn" href="#/roll?class=${c.id}">Roll a random one</a>
      </div>
    </header>
    <dl class="cp-facts">
      <div><dt>Key attribute</dt><dd>${c.keys.map((k) => PF.ATTR_NAME[k]).join(" or ")}</dd></div>
      <div><dt>Hit Points</dt><dd>${c.hp} + Constitution per level</dd></div>
      <div><dt>Plays as</dt><dd>${PF.ROLE_LABEL[PF.classRole(c)]}</dd></div>
      <div><dt>Source</dt><dd>${PF.esc(c.src)}</dd></div>
    </dl>
    <nav class="tabs-inline" role="tablist">${tabs.map(([k, l]) => `<a role="tab" href="#/classes/${c.id}/${k}" aria-selected="${tab === k}">${l}</a>`).join("")}</nav>
    <div class="cp-body" id="cp-body"></div>
  </article>`;
  const body = PF.$("#cp-body");
  if (tab === "overview") {
    body.innerHTML = `<div class="two-col">
      <div class="rich prose">${c.desc}${aon.play ? `<h3 class="play-h">Playing a ${PF.esc(c.name.toLowerCase())}</h3>${aon.play}<p class="src">From the class entry on Archives of Nethys (Paizo, ORC License).</p>` : ""}</div>
      <aside><h3>Starting proficiencies</h3><dl class="prof-list">${profs.map(([k, v]) => `<dt>${k}</dt><dd>${PF.esc(v)}</dd>`).join("")}</dl>
      <h3>Feats you choose</h3><p class="small">Class feats at levels ${c.levels.class.join(", ")}; skill feats at ${c.levels.skill.join(", ")}; general feats at ${c.levels.general.join(", ")}; ancestry feats at ${c.levels.ancestry.join(", ")}. Skill increases at ${c.levels.skillIncrease.join(", ")}.</p>
      ${aon.url ? `<p class="small"><a class="ext" href="${aon.url}" target="_blank" rel="noopener">Read this class on Archives of Nethys</a></p>` : ""}</aside></div>`;
  } else if (tab === "advancement") {
    const prog = PF.classProgression(c);
    const byLv = {};
    for (const f of c.features) if (f.id && D.features[f.id]) (byLv[f.level] = byLv[f.level] || []).push(f.id);
    const rows = prog.map((p) => {
      const L = p.level;
      const picks = [];
      if (c.levels.class.includes(L)) picks.push("class feat");
      if (c.levels.skill.includes(L)) picks.push("skill feat");
      if (c.levels.general.includes(L)) picks.push("general feat");
      if (c.levels.ancestry.includes(L)) picks.push("ancestry feat");
      if (c.levels.skillIncrease.includes(L)) picks.push("skill increase");
      if (PF.BOOST_LEVELS.includes(L)) picks.push("four attribute boosts");
      const sc = c.subclasses.filter((s) => s.level === L && !s.deity);
      const feats = (byLv[L] || []).map((fid) => PF.refLink("feature:" + fid, D.features[fid].name)).join(", ");
      const changes = p.changes.map(([k, v]) => `${PF.statLabel(k)} → ${PF.RANKS[v].toLowerCase()}`);
      return `<tr><th scope="row">${L}</th><td>${feats || '<span class="dim">—</span>'}${sc.length ? `<div class="small">Choose: ${sc.map((s) => PF.esc(s.label)).join(", ")}</div>` : ""}</td>
        <td class="small">${PF.esc(changes.join("; ")) || ""}</td><td class="small">${picks.join(", ")}</td>
        <td class="small dim">${PF.esc((aon.levels || {})[L] || "")}</td></tr>`;
    });
    body.innerHTML = `<p class="small dim">Features come from the Foundry VTT data; proficiency changes are computed by this tool's rules engine from those features; the last column is Archives of Nethys's own table, for comparison.</p>
      <div class="table-wrap"><table class="adv"><thead><tr><th>Level</th><th>Class features</th><th>Proficiency changes</th><th>You choose</th><th>AoN table</th></tr></thead><tbody>${rows.join("")}</tbody></table></div>`;
  } else if (tab === "subclasses") {
    const parts = c.subclasses.map((sc) => {
      if (sc.deity) return `<section class="sub-sec"><h3>Deity</h3><p>${c.name}s choose a deity at 1st level. The deity sets your divine font, favored weapon, skill and edicts. ${D.deities.filter((d) => d.cat === "deity").length} deities are available in the creator.</p></section>`;
      if (sc.static) return `<section class="sub-sec"><h3>${PF.esc(sc.label)} <small>level ${sc.level}</small></h3><ul>${sc.static.map((o) => `<li>${PF.esc(o.label)}</li>`).join("")}</ul></section>`;
      return `<section class="sub-sec"><h3>${PF.esc(sc.label)} <small>level ${sc.level}, ${sc.options.length} options</small></h3>
        <div class="sub-grid">${sc.options.map((o) => D.features[o]).filter(Boolean).sort(PF.by("name")).map((f) => `<details class="sub-opt"><summary><b>${PF.esc(f.name.replace(/^Bloodline: /, ""))}</b>${f.meta && f.meta.tradition ? ` <span class="tag">${f.meta.tradition}</span>` : ""}${f.rarity && f.rarity !== "common" ? ` <span class="tag rare">${f.rarity}</span>` : ""}<span class="small dim">${PF.esc(PF.firstSentence(f.desc, 140))}</span></summary><div class="rich">${f.desc}</div><p class="src">${PF.esc(f.src)}</p></details>`).join("")}</div></section>`;
    });
    body.innerHTML = parts.join("") || `<p class="empty">The ${PF.esc(c.name)} has no subclass choice; it shapes itself through class feats.</p>`;
  } else if (tab === "feats") {
    const feats = (D.featsByCat.class || []).filter((f) => f.traits.includes(c.id));
    body.innerHTML = `<div class="feat-tools"><label class="fld inline"><span>Search ${feats.length} feats</span><input id="fq" type="search" placeholder="Name or trait"></label>
      <label class="chk"><input type="checkbox" id="fleg"> Include legacy (pre-Remaster) feats</label></div><div id="fl"></div>`;
    const draw = () => {
      const q = PF.$("#fq").value.toLowerCase();
      const leg = PF.$("#fleg").checked;
      const byL = {};
      for (const f of feats) {
        if (!leg && f.rm === false) continue;
        if (q && !f.name.toLowerCase().includes(q) && !f.traits.some((t) => t.includes(q))) continue;
        (byL[f.level] = byL[f.level] || []).push(f);
      }
      PF.$("#fl").innerHTML = Object.keys(byL).sort((a, b) => a - b).map((L) => `<section class="feat-lv"><h3>Level ${L}</h3><ul class="feat-grid">${byL[L].map((f) => `<li><a data-ref="feat:${f.id}">${PF.esc(f.name)}</a> ${PF.actions(f.act)}${f.rarity !== "common" ? ` <span class="tag rare">${f.rarity}</span>` : ""}<span class="small dim">${PF.esc(PF.firstSentence(f.desc, 120))}</span></li>`).join("")}</ul></section>`).join("") || `<p class="empty">No feats match “${PF.esc(q)}”.</p>`;
    };
    PF.$("#fq").oninput = draw;
    PF.$("#fleg").onchange = draw;
    draw();
  } else if (tab === "spells" && cast) {
    const head = `<tr><th>Level</th><th>Cantrips</th>${[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((r) => `<th>${PF.ord(r)}</th>`).join("")}</tr>`;
    const rows = cast.slots.map((sl, i) => `<tr><th scope="row">${i + 1}</th><td>${cast.cantrips[i]}${cast.secondary ? ` + ${cast.secondary.table[i].cantrips}` : ""}</td>${sl.map((n, r) => `<td>${n ? n + (cast.secondary && cast.secondary.table[i].slots[r] ? ` + ${cast.secondary.table[i].slots[r]}` : "") : '<span class="dim">—</span>'}</td>`).join("")}</tr>`);
    body.innerHTML = `<p class="small">${PF.esc(PF.cap(cast.type))} caster${cast.tradition ? `, ${cast.tradition} tradition` : ""}. ${cast.secondary ? `Numbers after “+” are ${cast.secondary.label.toLowerCase()} spells (cast spontaneously). ` : ""}Table parsed from <a class="ext" href="https://2e.aonprd.com${cast.source.split(": ")[1]}" target="_blank" rel="noopener">Archives of Nethys</a>.</p>
      <div class="table-wrap"><table class="adv slots-t"><thead>${head}</thead><tbody>${rows.join("")}</tbody></table></div>`;
  }
};
