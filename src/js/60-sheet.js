/* ═══════════════════════════════════════════════════════════════
   sheet — render a derived sheet as HTML and as Markdown.
   Every derived number carries its breakdown (data-explain), so the
   sheet can answer "where does +13 come from?".
   ═══════════════════════════════════════════════════════════════ */
"use strict";

PF.pips = function (rank) {
  let s = `<span class="pips" title="${PF.RANKS[rank]}" aria-label="${PF.RANKS[rank]}">`;
  for (let i = 1; i <= 4; i++) s += `<i class="${i <= rank ? "on" : ""}"></i>`;
  return s + "</span>";
};

PF.explainAttr = function (title, parts, total) {
  const rows = (parts || []).map((p) => Array.isArray(p) ? [String(p[0]), p[1] === null || p[1] === undefined ? "" : PF.sign(p[1])] : [String(p), ""]);
  return PF.esc(JSON.stringify({ t: title, total, rows }));
};

PF.num = function (value, title, parts, cls = "") {
  return `<button type="button" class="num ${cls}" data-explain="${PF.explainAttr(title, parts, value)}">${typeof value === "number" && cls.includes("mod") ? PF.sign(value) : value}</button>`;
};

PF.refLink = (ref, label) => `<a data-ref="${PF.esc(ref)}">${PF.esc(label)}</a>`;

PF.renderSheet = function (sh, opts = {}) {
  const D = PF.D, b = sh.build;
  const cls = sh.cls, anc = sh.anc, her = sh.her, bg = sh.bg;
  const sc = sh.spellcasting;
  const sub = cls ? cls.subclasses.filter((s) => b.sub[s.key] && s.level <= b.level).map((s) => {
    const v = b.sub[s.key];
    if (s.deity) return D.deity[v] ? `${PF.refLink("deity:" + v, D.deity[v].name)}` : "";
    if (s.static) return (s.static.find((o) => o.value === v) || {}).label || v;
    return D.features[v] ? PF.refLink("feature:" + v, D.features[v].name.replace(/^Bloodline: /, "") ) : v;
  }).filter(Boolean) : [];
  const traits = PF.uniq([...(anc ? anc.traits : []), ...(her && her.traits ? her.traits : [])]).filter((t) => t !== "humanoid" || true);
  const det = b.details || {};
  const out = [];

  /* header ------------------------------------------------------- */
  out.push(`<header class="sh-head">
    <div class="seal" title="Level ${b.level}"><small>Level</small><b>${b.level}</b></div>
    <div class="sh-id">
      <h2 class="sh-name">${PF.esc(b.name || "Unnamed character")}</h2>
      <p class="sh-line">${anc ? `${her ? PF.refLink("heritage:" + her.id, her.name) + " " : ""}${her && her.name.includes(anc.name) ? "" : anc.name}` : "No ancestry"} ${cls ? `${PF.esc(cls.name)}` : ""}${sub.length ? ` <span class="dim">(${sub.join(", ")})</span>` : ""}</p>
      <p class="sh-line small">${bg ? `${PF.refLink("background:" + bg.id, bg.name)} background` : ""}${det.npc ? ` · <span class="role">${PF.esc(det.npc)}</span>` : ""}${det.pronouns ? ` · ${PF.esc(det.pronouns)}` : ""}${det.age ? ` · age ${det.age}` : ""}</p>
      <p class="traits">${[PF.SIZE_NAME[sh.size] || sh.size, ...traits].map((t) => `<span class="trait">${PF.esc(PF.title(t))}</span>`).join("")}</p>
    </div>
  </header>`);

  /* attributes ---------------------------------------------------- */
  out.push(`<section class="sh-attrs" aria-label="Attributes">${PF.ATTRS.map((a) => `
    <div class="attr${a === sh.keyAttr ? " key" : ""}"><span class="lbl">${PF.ATTR_NAME[a]}${a === sh.keyAttr ? ' <em title="Key attribute">key</em>' : ""}</span>
    ${PF.num(sh.attrs[a], PF.ATTR_NAME[a], sh.attrLog[a].map((x) => [x, null]), "mod big")}${sh.partial[a] ? '<span class="partial" title="Partial boost banked">½</span>' : ""}</div>`).join("")}</section>`);

  /* defenses ------------------------------------------------------ */
  const sv = sh.saves;
  out.push(`<section class="sh-core">
    <div class="stat hp"><span class="lbl">Hit Points</span>${PF.num(sh.hp.total, "Maximum HP", sh.hp.parts, "big")}</div>
    <div class="stat"><span class="lbl">Armor Class</span>${PF.num(sh.ac.total, "Armor Class", sh.ac.parts, "big")}${sh.ac.shield ? `<span class="aside">+${sh.ac.shield} with shield raised</span>` : ""}</div>
    ${["fortitude", "reflex", "will"].map((k) => `<div class="stat"><span class="lbl">${PF.cap(k)} ${PF.pips(sv[k].rank)}</span>${PF.num(sv[k].total, PF.cap(k), sv[k].parts, "mod big")}</div>`).join("")}
    <div class="stat"><span class="lbl">Perception ${PF.pips(sh.perception.rank)}</span>${PF.num(sh.perception.total, "Perception", sh.perception.parts, "mod big")}</div>
    <div class="stat"><span class="lbl">Speed</span>${PF.num(sh.speed.total + " ft", "Speed", sh.speed.parts.concat(sh.speed.other.map((o) => [`${o.kind} ${o.value} ft (${o.src})`, null])), "big")}${sh.speed.other.length ? `<span class="aside">${sh.speed.other.map((o) => `${o.kind} ${o.value} ft`).join(", ")}</span>` : ""}</div>
    <div class="stat"><span class="lbl">Class DC ${PF.pips(sh.classDC.rank)}</span>${PF.num(sh.classDC.total, "Class DC", sh.classDC.parts, "big")}</div>
  </section>`);
  const senses = sh.senses.map((s) => PF.title(s.name) + (s.range ? ` ${s.range} ft` : "") + (s.acuity && s.acuity !== "precise" ? ` (${s.acuity})` : ""));
  const rw = [];
  for (const k of ["resistance", "immunity", "weakness"]) if (sh[k]) rw.push(`${PF.cap(k)}: ${sh[k].map((x) => `${PF.title(x.type || "")}${x.value ? " " + x.value : ""}`).join(", ")}`);
  out.push(`<p class="sh-meta"><span><b>Languages</b> ${sh.languages.map(PF.cap).join(", ") || "—"}</span><span><b>Senses</b> ${senses.join(", ") || "normal vision"}</span>${rw.length ? `<span>${PF.esc(rw.join("; "))}</span>` : ""}</p>`);

  /* skills & strikes ---------------------------------------------- */
  const skills = Object.entries(sh.skills).map(([k, v]) => `<li class="${v.rank ? "" : "untrained"}"><span>${PF.cap(k)} <small>${v.attr}</small></span>${PF.pips(v.rank)}${PF.num(v.total, PF.cap(k), v.parts, "mod")}</li>`);
  const lores = Object.entries(sh.lores).map(([k, v]) => `<li><span>${PF.esc(PF.skillName(k))} <small>int</small></span>${PF.pips(v.rank)}${PF.num(v.total, PF.skillName(k), v.parts, "mod")}</li>`);
  const strikes = sh.strikes.map((s) => `<tr><th scope="row">${PF.esc(s.name)}${s.ranged ? ' <small>ranged</small>' : ""}</th>
      <td>${PF.num(s.attack, s.name + " attack", s.attackParts, "mod")} <small class="map">${PF.sign(s.map[1])} / ${PF.sign(s.map[2])}</small></td>
      <td>${PF.esc(s.damage)}</td><td class="tr">${s.traits.map((t) => PF.esc(PF.traitLabel(t))).join(", ")}${s.range ? ` · range ${s.range} ft` : ""}</td></tr>`);
  out.push(`<section class="sh-grid">
    <div class="sh-skills"><h3>Skills</h3><ul class="skill-list">${skills.join("")}${lores.join("")}</ul></div>
    <div class="sh-strikes"><h3>Strikes</h3><table class="strikes"><thead><tr><th>Weapon</th><th>Attack</th><th>Damage</th><th>Traits</th></tr></thead><tbody>${strikes.join("")}</tbody></table>
      ${sh.situational.length ? `<details class="situ"><summary>${sh.situational.length} situational modifiers</summary><ul>${PF.uniqBy(sh.situational, (x) => x.src + x.sel).map((x) => `<li>${PF.esc(x.src)}: ${PF.esc(x.sel)}</li>`).join("")}</ul></details>` : ""}
      ${PF.renderSpells(sh)}
    </div></section>`);

  /* features & feats ---------------------------------------------- */
  const feats = sh.featList.map((s) => ({ lv: s.level, html: `${PF.refLink("feat:" + s.obj.id, s.obj.name)} <small>${PF.esc(s.origin)}</small>` }));
  const feats2 = sh.featList.length ? feats : [];
  const features = sh.featureList.filter((s) => !/^(Ancestry|Heritage)$/.test(s.origin) || true).map((s) => ({ lv: s.level, html: `${PF.refLink((s.kind === "afeature" ? "afeature:" : s.kind === "heritage" ? "heritage:" : "feature:") + s.obj.id, s.obj.name)} <small>${PF.esc(s.origin)}</small>` }));
  out.push(`<section class="sh-two">
    <div><h3>Feats</h3><ol class="lv-list">${feats2.sort((a, c) => a.lv - c.lv).map((f) => `<li><span class="lv">${f.lv}</span><span>${f.html}</span></li>`).join("") || '<li class="dim">No feats chosen</li>'}</ol></div>
    <div><h3>Features</h3><ol class="lv-list">${features.sort((a, c) => a.lv - c.lv).map((f) => `<li><span class="lv">${f.lv}</span><span>${f.html}</span></li>`).join("")}</ol></div>
  </section>`);

  /* equipment ------------------------------------------------------ */
  const gear = (b.gear || []).filter((g) => D.item[g.id]).map((g) => {
    const it = D.item[g.id];
    const runes = [g.potency ? `+${g.potency}` : "", g.striking ? PF.RUNES.striking[g.striking]?.name.toLowerCase() : "", g.resilient ? PF.RUNES.resilient[g.resilient]?.name.toLowerCase() : ""].filter(Boolean).join(" ");
    return `<li>${PF.refLink("item:" + it.id, (runes ? runes + " " : "") + it.name)}${g.qty > 1 ? ` <small>×${g.qty}</small>` : ""}<span class="bulk">${PF.bulk(it.bulk)}</span></li>`;
  });
  const w = sh.wealth;
  out.push(`<section class="sh-two">
    <div><h3>Equipment</h3><ul class="gear">${gear.join("") || '<li class="dim">Nothing yet</li>'}</ul>
      <p class="small">Bulk <b>${sh.bulk.total}${sh.bulk.light ? `, ${sh.bulk.light} L` : ""}</b> of ${sh.bulk.encumbered} (encumbered) / ${sh.bulk.max} (max) · Coins <b>${PF.price(Math.max(0, b.coins ?? w.left)) || "0 gp"}</b></p></div>
    <div><h3>Character</h3>${PF.renderDetails(b)}</div>
  </section>`);
  return `<article class="sheet">${out.join("")}</article>`;
};

PF.renderSpells = function (sh) {
  const sc = sh.spellcasting, D = PF.D, b = sh.build;
  if (!sc) return "";
  const out = [`<h3>Spellcasting</h3>`];
  const line = [];
  if (sc.tradition) line.push(`${PF.cap(sc.tradition)} ${sc.type || ""}`);
  out.push(`<p class="spell-head">${line.join(" ")} <span>Spell DC ${PF.num(sc.dc, "Spell DC", sc.dcParts || [], "")}</span> <span>attack ${PF.num(sc.attack, "Spell attack", (sc.dcParts || []).slice(1), "mod")}</span>${sc.focusPoints ? ` <span>Focus Points <b>${sc.focusPoints}</b></span>` : ""}</p>`);
  if (sc.slots) {
    const sl = sc.slots.map((n, i) => (n ? `<span><small>${PF.ord(i + 1)}</small> ${n}</span>` : "")).join("");
    out.push(`<p class="slot-line"><span><small>Cantrips</small> ${sc.cantrips} <small>(rank ${sc.cantripRank})</small></span>${sl}</p>`);
    if (sc.secondary) out.push(`<p class="slot-line small">${PF.esc(sc.secondary.label)} spells: <span><small>cantrips</small> ${sc.secondary.cantrips}</span>${sc.secondary.slots.map((n, i) => (n ? `<span><small>${PF.ord(i + 1)}</small> ${n}</span>` : "")).join("")}</p>`);
    if (sc.font) out.push(`<p class="small">Divine font: ${sc.font.count} extra ${PF.refLink("spell:" + sc.font.spell, PF.cap(sc.font.spell))} slots of rank ${sc.font.rank}.</p>`);
    if (sc.extraSlots) out.push(`<p class="small">Curriculum: ${sc.extraSlots}.</p>`);
    const label = sc.repertoire ? "Repertoire" : sc.familiar ? "Familiar's spells" : sc.spellbook ? "Spellbook" : "Prepared today";
    const cantrips = (b.spells.cantrips || []).filter((id) => D.spell[id]).map((id) => PF.refLink("spell:" + id, D.spell[id].name));
    const rows = [];
    if (cantrips.length) rows.push(`<dt>Cantrips</dt><dd>${cantrips.join(", ")}</dd>`);
    for (let r = 1; r <= 10; r++) {
      const ids = ((b.spells.known || {})[r] || []).filter((id) => D.spell[id]);
      if (ids.length) rows.push(`<dt>${PF.ord(r)}</dt><dd>${ids.map((id) => PF.refLink("spell:" + id, D.spell[id].name)).join(", ")}</dd>`);
    }
    if (sc.granted && sc.granted.length) rows.push(`<dt>Granted</dt><dd>${sc.granted.map((g) => PF.refLink("spell:" + g.id, D.spell[g.id].name) + ` <small>${g.rank ? PF.ord(g.rank) : "cantrip"}</small>`).join(", ")}</dd>`);
    if (rows.length) out.push(`<p class="sub-h">${label}</p><dl class="spells">${rows.join("")}</dl>`);
  }
  if (sc.focusSpells && sc.focusSpells.length) out.push(`<p class="small"><b>Focus spells</b> ${sc.focusSpells.map((f) => PF.refLink("spell:" + f.id, D.spell[f.id].name)).join(", ")}</p>`);
  if (sc.innate && sc.innate.length) out.push(`<p class="small"><b>Innate & granted</b> ${sc.innate.map((f) => PF.refLink("spell:" + f.id, D.spell[f.id].name)).join(", ")}</p>`);
  return `<div class="sh-spells">${out.join("")}</div>`;
};

PF.renderDetails = function (b) {
  const d = b.details || {};
  const rows = [["Appearance", d.appearance], ["Personality", d.traits], ["Ideal", d.ideal], ["Flaw", d.flaw], ["Goal", d.goal], ["Mannerism", d.mannerism], ["Attitude to the party", d.attitude ? PF.cap(d.attitude) : ""], ["Notes", d.notes]].filter((r) => r[1]);
  if (!rows.length) return '<p class="dim small">No personality details yet.</p>';
  return `<dl class="details">${rows.map(([k, v]) => `<dt>${k}</dt><dd>${PF.esc(v)}</dd>`).join("")}</dl>`;
};

/* ── Markdown export ─────────────────────────────────────────── */
PF.sheetMarkdown = function (sh, validation) {
  const D = PF.D, b = sh.build, L = [];
  const sc = sh.spellcasting;
  const sub = sh.cls ? sh.cls.subclasses.filter((s) => b.sub[s.key] && s.level <= b.level).map((s) => {
    const v = b.sub[s.key];
    return s.deity ? D.deity[v]?.name : s.static ? (s.static.find((o) => o.value === v) || {}).label : D.features[v]?.name;
  }).filter(Boolean) : [];
  L.push(`# ${b.name || "Unnamed character"}`);
  L.push(`*${sh.her ? sh.her.name + " " : ""}${sh.anc ? sh.anc.name : ""} ${sh.cls ? sh.cls.name : ""} ${b.level}*${sub.length ? ` (${sub.join(", ")})` : ""}  `);
  L.push(`${sh.bg ? sh.bg.name + " background" : ""}${b.details?.npc ? ` · ${b.details.npc}` : ""}`);
  L.push("");
  L.push(`| ${PF.ATTRS.map((a) => a.toUpperCase()).join(" | ")} |`);
  L.push(`|${PF.ATTRS.map(() => ":-:").join("|")}|`);
  L.push(`| ${PF.ATTRS.map((a) => PF.sign(sh.attrs[a]).replace("−", "-")).join(" | ")} |`);
  L.push("");
  const s = (n) => PF.sign(n).replace("−", "-");
  L.push(`**HP** ${sh.hp.total} · **AC** ${sh.ac.total}${sh.ac.shield ? ` (${sh.ac.total + sh.ac.shield} with shield)` : ""} · **Fort** ${s(sh.saves.fortitude.total)} · **Ref** ${s(sh.saves.reflex.total)} · **Will** ${s(sh.saves.will.total)}  `);
  L.push(`**Perception** ${s(sh.perception.total)} · **Speed** ${sh.speed.total} ft · **Class DC** ${sh.classDC.total}  `);
  L.push(`**Languages** ${sh.languages.map(PF.cap).join(", ")} · **Senses** ${sh.senses.map((x) => PF.title(x.name)).join(", ") || "—"}`);
  L.push("");
  L.push(`**Skills** ${Object.entries(sh.skills).filter(([, v]) => v.rank).map(([k, v]) => `${PF.cap(k)} ${s(v.total)} (${PF.RANK_ABBR[v.rank]})`).concat(Object.entries(sh.lores).map(([k, v]) => `${PF.skillName(k)} ${s(v.total)}`)).join(", ")}`);
  L.push("");
  L.push(`## Strikes`);
  for (const x of sh.strikes) L.push(`- **${x.name}** ${s(x.attack)} (${x.map.slice(1).map(s).join("/")}), ${x.damage}${x.traits.length ? ` — ${x.traits.map(PF.traitLabel).join(", ")}` : ""}`);
  if (sc) {
    L.push("", `## Spellcasting`);
    L.push(`${sc.tradition ? PF.cap(sc.tradition) + " " + (sc.type || "") + " · " : ""}DC ${sc.dc}, attack ${s(sc.attack)}${sc.focusPoints ? ` · ${sc.focusPoints} Focus Point${sc.focusPoints > 1 ? "s" : ""}` : ""}`);
    if (sc.slots) {
      L.push(`Slots: ${sc.slots.map((n, i) => (n ? `${PF.ord(i + 1)} ${n}` : "")).filter(Boolean).join(", ")}; cantrips ${sc.cantrips}`);
      if ((b.spells.cantrips || []).length) L.push(`- Cantrips: ${b.spells.cantrips.map((id) => D.spell[id]?.name).join(", ")}`);
      for (let r = 1; r <= 10; r++) { const ids = (b.spells.known || {})[r] || []; if (ids.length) L.push(`- ${PF.ord(r)}: ${ids.map((id) => D.spell[id]?.name).join(", ")}`); }
    }
    if (sc.focusSpells?.length) L.push(`- Focus: ${sc.focusSpells.map((f) => D.spell[f.id].name).join(", ")}`);
  }
  L.push("", `## Feats`);
  for (const f of sh.featList) L.push(`- ${f.level}: ${f.obj.name} (${f.origin})`);
  L.push("", `## Features`);
  for (const f of sh.featureList) L.push(`- ${f.level}: ${f.obj.name}`);
  L.push("", `## Equipment`);
  for (const g of b.gear || []) { const it = D.item[g.id]; if (it) L.push(`- ${g.potency ? `+${g.potency} ` : ""}${it.name}${g.qty > 1 ? ` ×${g.qty}` : ""}`); }
  L.push(`- Coins: ${PF.price(Math.max(0, b.coins ?? sh.wealth.left))}`);
  const d = b.details || {};
  const per = [["Appearance", d.appearance], ["Personality", d.traits], ["Ideal", d.ideal], ["Flaw", d.flaw], ["Goal", d.goal], ["Mannerism", d.mannerism]].filter((x) => x[1]);
  if (per.length) { L.push("", "## Character"); for (const [k, v] of per) L.push(`- **${k}:** ${v}`); }
  if (validation) {
    const v = validation;
    L.push("", `---`, `Validation: ${v.legal ? "legal" : `${v.errors.length} rule problem(s)`}${v.todo.length ? `, ${v.todo.length} choice(s) still open` : ""}.`);
  }
  L.push("", `*Pathfinder Second Edition rules content from Paizo's ORC-licensed publications via the Foundry VTT PF2e system; cross-checked against Archives of Nethys. Unofficial fan tool.*`);
  return L.join("\n");
};

/* ── NPC Core stat block ─────────────────────────────────────── */
PF.renderNpc = function (n) {
  const s = (x) => PF.sign(x);
  const tr = [n.rarity !== "common" ? n.rarity : null, PF.SIZE_NAME[n.size] || n.size, ...n.traits].filter(Boolean);
  const skills = Object.entries(n.skills).map(([k, v]) => `${PF.cap(k)} ${s(v)}`).concat(n.lores.map((l) => `${l.name} ${s(l.mod)}`));
  const strikes = n.strikes.map((x) => `<p class="act"><b>${x.ranged ? "Ranged" : "Melee"}</b> ${PF.actions("1")} ${PF.esc(x.name)} ${s(x.bonus)}${x.traits.length ? ` <span class="dim">(${x.traits.map(PF.traitLabel).map(PF.esc).join(", ")})</span>` : ""}, <b>Damage</b> ${PF.esc(x.dmg)}${x.effects.length ? ` plus ${PF.esc(x.effects.join(", "))}` : ""}</p>`);
  const casting = n.casting.map((c) => `<p class="act"><b>${PF.esc(c.name)}</b> DC ${c.dc || "—"}${c.atk ? `, attack ${s(c.atk)}` : ""}; ${PF.esc(groupSpells(c.spells))}</p>`);
  function groupSpells(spells) {
    const by = {};
    for (const sp of spells) { const k = sp.cantrip ? "Cantrips" : PF.ord(sp.heightened || sp.rank); (by[k] = by[k] || []).push(sp.name + (sp.uses ? ` (×${sp.uses})` : "")); }
    return Object.entries(by).map(([k, v]) => `${k} ${v.join(", ")}`).join("; ");
  }
  const def = n.actions.filter((a) => a.cat === "defensive" || a.cat === "interaction");
  const off = n.actions.filter((a) => !(a.cat === "defensive" || a.cat === "interaction"));
  const act = (a) => `<div class="act"><b>${PF.esc(a.name)}</b> ${PF.actions(a.act)}${a.traits.length ? ` <span class="dim">(${a.traits.map(PF.title).join(", ")})</span>` : ""} ${a.desc}</div>`;
  return `<article class="statblock">
    <header class="sb-head"><h2>${PF.esc(n.name)}</h2><span class="sb-lv">${n.adjusted ? PF.cap(n.adjusted) + " · " : ""}Creature ${n.level}</span></header>
    <p class="traits">${tr.map((t) => `<span class="trait">${PF.esc(PF.title(t))}</span>`).join("")}</p>
    ${n.blurb ? `<p class="sb-blurb">${PF.esc(n.blurb)}</p>` : ""}
    <p><b>Perception</b> ${s(n.perception)}${n.senses.length ? "; " + n.senses.map(PF.esc).join(", ") : ""}</p>
    ${n.langs.length ? `<p><b>Languages</b> ${n.langs.map(PF.cap).join(", ")}</p>` : ""}
    ${skills.length ? `<p><b>Skills</b> ${skills.map(PF.esc).join(", ")}</p>` : ""}
    <p>${PF.ATTRS.map((a) => `<b>${PF.cap(a)}</b> ${s(n.attrs[a] || 0)}`).join(", ")}</p>
    ${n.gear.length ? `<p><b>Items</b> ${n.gear.map(PF.esc).join(", ")}</p>` : ""}
    <hr>
    <p><b>AC</b> ${n.ac}${n.acNote ? ` (${PF.esc(n.acNote)})` : ""}; <b>Fort</b> ${s(n.saves.fortitude)}, <b>Ref</b> ${s(n.saves.reflex)}, <b>Will</b> ${s(n.saves.will)}${n.saveNote ? `; ${PF.esc(n.saveNote)}` : ""}</p>
    <p><b>HP</b> ${n.hp}${n.hpNote ? ` (${PF.esc(n.hpNote)})` : ""}${n.immune.length ? `; <b>Immunities</b> ${n.immune.map(PF.esc).join(", ")}` : ""}${n.resist.length ? `; <b>Resistances</b> ${n.resist.map(PF.esc).join(", ")}` : ""}${n.weak.length ? `; <b>Weaknesses</b> ${n.weak.map(PF.esc).join(", ")}` : ""}</p>
    ${def.map(act).join("")}
    <hr>
    <p><b>Speed</b> ${n.speed} feet${n.otherSpeeds.length ? ", " + n.otherSpeeds.map(PF.esc).join(", ") : ""}</p>
    ${strikes.join("")}${casting.join("")}${off.map(act).join("")}
    <p class="src small dim">${PF.esc(n.src)}${n.adjusted ? ` · ${n.adjusted} adjustment applied to the numbers above (NPC Core pg. 5); damage written inside ability text is not, so ${n.adjusted === "elite" ? "add" : "subtract"} 2 (4 for limited-use abilities such as spells) at the table` : ""}</p>
  </article>`;
};

PF.npcMarkdown = function (n) {
  const s = (x) => PF.sign(x).replace("−", "-");
  const L = [`## ${n.name} — Creature ${n.level}`, `*${[PF.SIZE_NAME[n.size], ...n.traits.map(PF.title)].join(", ")}*`, ""];
  L.push(`**Perception** ${s(n.perception)}${n.senses.length ? "; " + n.senses.join(", ") : ""}  `);
  if (n.langs.length) L.push(`**Languages** ${n.langs.map(PF.cap).join(", ")}  `);
  L.push(`**Skills** ${Object.entries(n.skills).map(([k, v]) => `${PF.cap(k)} ${s(v)}`).concat(n.lores.map((l) => `${l.name} ${s(l.mod)}`)).join(", ")}  `);
  L.push(PF.ATTRS.map((a) => `**${PF.cap(a)}** ${s(n.attrs[a] || 0)}`).join(", ") + "  ");
  L.push(`**AC** ${n.ac}; **Fort** ${s(n.saves.fortitude)}, **Ref** ${s(n.saves.reflex)}, **Will** ${s(n.saves.will)}  `);
  L.push(`**HP** ${n.hp}  `, `**Speed** ${n.speed} feet  `);
  for (const x of n.strikes) L.push(`**${x.ranged ? "Ranged" : "Melee"}** ${x.name} ${s(x.bonus)}, **Damage** ${x.dmg}  `);
  for (const a of n.actions) L.push(`**${a.name}** ${a.desc.replace(/<[^>]+>/g, "").trim()}  `);
  L.push("", `*${n.src}*`);
  return L.join("\n");
};
