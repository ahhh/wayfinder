/* ═══════════════════════════════════════════════════════════════
   app — routing, saved characters, boot
   ═══════════════════════════════════════════════════════════════ */
"use strict";

PF.viewSaved = function (root) {
  const D = PF.D;
  const r = PF.store.roster();
  root.innerHTML = `<div class="saved"><h1 class="page-h">My characters</h1>
    <p class="lede">Characters are kept in this browser only. Export them as JSON to back them up or move them to another device.</p>
    <div class="btn-row"><button type="button" class="btn small" id="sv-export" ${r.length ? "" : "disabled"}>Export all</button><button type="button" class="btn small" id="sv-import">Import</button></div>
    ${r.length ? `<ul class="saved-list">${r.map((b) => {
      let line = "";
      try { line = [D.anc[b.ancestry]?.name, D.cls[b.class]?.name, `level ${b.level}`].filter(Boolean).join(" "); } catch (e) { line = ""; }
      return `<li><div><b>${PF.esc(b.name || "Unnamed")}</b><small>${PF.esc(line)}${b.details && b.details.npc ? ` · ${PF.esc(b.details.npc)}` : ""} · saved ${new Date(b.savedAt).toLocaleDateString()}</small></div>
        <div class="btn-row"><button type="button" class="btn small primary" data-open="${b.savedId}">Open</button><button type="button" class="btn small" data-dup="${b.savedId}">Duplicate</button><button type="button" class="link" data-del="${b.savedId}">Delete</button></div></li>`;
    }).join("")}</ul>` : `<p class="empty">Nothing saved yet. <a href="#/create">Build a character</a> or <a href="#/roll">roll one</a>, then choose Save.</p>`}</div>`;
  root.onclick = (e) => {
    const o = e.target.closest("[data-open]"), d = e.target.closest("[data-dup]"), x = e.target.closest("[data-del]");
    const find = (id) => PF.store.roster().find((b) => b.savedId === id);
    if (o) { PF.C.build = PF.migrateBuild(PF.deepClone(find(o.dataset.open))); PF.C.step = "sheet"; PF.C.save(); location.hash = "#/create"; }
    if (d) { const c = PF.deepClone(find(d.dataset.dup)); delete c.savedId; c.name = `${c.name || "Unnamed"} (copy)`; PF.store.saveToRoster(c); PF.viewSaved(root); }
    if (x) { const b = find(x.dataset.del); if (confirm(`Delete ${b.name || "this character"}? This can't be undone.`)) { PF.store.remove(x.dataset.del); PF.viewSaved(root); PF.toast("Deleted"); } }
  };
  PF.$("#sv-export").onclick = () => PF.download("wayfinder-characters.json", JSON.stringify({ app: "wayfinder", version: PF.VERSION, roster: PF.store.roster() }, null, 2));
  PF.$("#sv-import").onclick = () => PF.showIO("Import characters", "Paste one exported character, or an “Export all” file.", "", true, (txt) => {
    try {
      const o = JSON.parse(txt);
      const list = o.roster || [o.build || o];
      let n = 0;
      for (const b of list) if (b && "level" in b) { PF.store.saveToRoster(PF.migrateBuild(b)); n++; }
      if (!n) throw new Error("none");
      PF.toast(`Imported ${n} character${n === 1 ? "" : "s"}`);
      PF.viewSaved(root);
      return true;
    } catch (e) { PF.toast("That text isn't an export from this tool", "bad"); return false; }
  });
};

PF.route = function () {
  const root = PF.$("#view");
  const h = location.hash.replace(/^#\/?/, "");
  const [path, query] = h.split("?");
  const parts = path.split("/").filter(Boolean);
  const params = new URLSearchParams(query || "");
  const sec = parts[0] || "classes";
  for (const a of PF.$$(".top-nav a")) a.setAttribute("aria-current", a.dataset.sec === sec ? "page" : "false");
  root.onclick = null;
  PF.$("#explain").hidden = true;
  document.body.dataset.sec = sec;
  if (sec === "classes" && parts[1]) PF.viewClass(root, parts[1], parts[2] || "overview");
  else if (sec === "classes") PF.viewClasses(root, params);
  else if (sec === "create") PF.viewCreate(root, params);
  else if (sec === "roll") PF.viewRoll(root, params);
  else if (sec === "saved") PF.viewSaved(root);
  else PF.viewClasses(root, params);
  const titles = { classes: "Classes", create: "Create", roll: "Roll", saved: "My characters" };
  document.title = `${parts[1] && PF.D.cls[parts[1]] ? PF.D.cls[parts[1]].name + " — " : ""}${titles[sec] || "Classes"} · Wayfinder`;
  if (!PF._noScroll) window.scrollTo({ top: 0 });
};

PF.boot = async function () {
  const boot = PF.$("#boot");
  try {
    await PF.loadInline((k, i, n) => { boot.querySelector("p").textContent = `Unpacking the rules (${i + 1} of ${n}: ${k})…`; });
  } catch (e) {
    boot.querySelector("p").textContent = "This browser can't unpack the rules data (it needs DecompressionStream: a 2023 or newer browser). Try a current Firefox, Chrome, Edge or Safari.";
    return;
  }
  PF.installGlobalUI();
  PF.updateRosterCount();
  PF.$("#build-info").textContent = `Data built ${PF.D.meta.built} from Foundry VTT PF2e ${PF.D.meta.foundryCommit.slice(0, 7)}`;
  window.addEventListener("hashchange", PF.route);
  boot.remove();
  PF.route();
};

if (typeof window !== "undefined" && window.__PF_DATA__) window.addEventListener("DOMContentLoaded", PF.boot);
