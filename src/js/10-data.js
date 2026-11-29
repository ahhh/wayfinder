/* ═══════════════════════════════════════════════════════════════
   data — loading (gzip+base64 inline in the built page), indices,
   reference resolution
   ═══════════════════════════════════════════════════════════════ */
"use strict";

PF.D = null;

PF.COMMON_LANGUAGES = ["common", "draconic", "dwarven", "elven", "fey", "gnomish", "goblin", "halfling", "jotun", "orcish", "sakvroth"];
PF.REGIONAL_LANGUAGES = ["kelish", "mwangi", "osiriani", "shoanti", "skald", "tien", "varisian", "vudrani", "hallit", "taldane"];

async function gunzipB64(b64) {
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  const ds = new DecompressionStream("gzip");
  const stream = new Blob([bytes]).stream().pipeThrough(ds);
  return await new Response(stream).text();
}

/** Browser boot: decode the inlined packs. */
PF.loadInline = async function (onProgress) {
  const src = window.__PF_DATA__;
  const out = {};
  const keys = Object.keys(src);
  for (let i = 0; i < keys.length; i++) {
    const k = keys[i];
    onProgress && onProgress(k, i, keys.length);
    out[k] = JSON.parse(await gunzipB64(src[k]));
    delete src[k];
  }
  PF.setData(out);
};

/** Install data packs {core, feats, spells, items, npcs} and build indices. */
PF.setData = function (packs) {
  const core = packs.core;
  const D = {
    meta: core.meta, skills: core.skills, casting: core.casting, wealth: core.wealth, aon: core.aon,
    classes: core.classes.slice().sort(PF.by("name")),
    ancestries: core.ancestries.slice().sort(PF.by("name")),
    heritages: core.heritages, backgrounds: core.backgrounds.slice().sort(PF.by("name")),
    deities: core.deities.slice().sort(PF.by("name")),
    features: core.features, afeatures: core.afeatures,
    feats: packs.feats, spells: packs.spells, items: packs.items, npcs: packs.npcs || [],
    languages: core.languages,
  };
  const idx = (arr) => Object.fromEntries(arr.map((x) => [x.id, x]));
  D.cls = idx(D.classes);
  D.anc = idx(D.ancestries);
  D.her = idx(D.heritages);
  D.bg = idx(D.backgrounds);
  D.deity = idx(D.deities);
  D.feat = idx(D.feats);
  D.spell = idx(D.spells);
  D.item = idx(D.items);
  D.npc = idx(D.npcs);
  D.featByName = {};
  for (const f of D.feats) {
    const k = f.name.toLowerCase();
    // prefer remaster / common entries on name collisions
    if (!D.featByName[k] || (f.rm && !D.featByName[k].rm)) D.featByName[k] = f;
  }
  D.spellByName = {};
  for (const s of D.spells) D.spellByName[s.name.toLowerCase()] = D.spellByName[s.name.toLowerCase()] || s;
  D.itemByBase = {};
  for (const it of D.items) if (it.base && it.level === 0 && it.price > 0 && !it.traits.includes("magical")) D.itemByBase[it.base] = D.itemByBase[it.base] || it;

  // heritage lists
  D.heritagesFor = {};
  D.versatileHeritages = [];
  for (const h of D.heritages) {
    if (!h.ancestry) D.versatileHeritages.push(h);
    else (D.heritagesFor[h.ancestry] = D.heritagesFor[h.ancestry] || []).push(h);
  }
  for (const k in D.heritagesFor) D.heritagesFor[k].sort(PF.by("name"));
  D.versatileHeritages.sort(PF.by("name"));

  // feats by category
  D.featsByCat = {};
  for (const f of D.feats) (D.featsByCat[f.cat] = D.featsByCat[f.cat] || []).push(f);
  for (const k in D.featsByCat) D.featsByCat[k].sort((a, b) => a.level - b.level || (a.name < b.name ? -1 : 1));

  // spell lists per tradition (non-focus, non-ritual)
  D.spellList = {};
  for (const t of PF.TRADITIONS) D.spellList[t] = [];
  for (const s of D.spells) {
    if (s.focus || s.ritual) continue;
    for (const t of s.trad) if (D.spellList[t]) D.spellList[t].push(s);
  }
  PF.D = D;
  PF.buildRuneTable(D.items);
  return D;
};

/** Resolve "feat:x", "spell:y", "feature:z", "item:w", "heritage:h", "afeature:a". */
PF.ref = function (ref) {
  if (!ref || !PF.D) return null;
  const i = ref.indexOf(":");
  const kind = ref.slice(0, i), id = ref.slice(i + 1);
  const D = PF.D;
  const obj = { feat: D.feat, spell: D.spell, feature: D.features, item: D.item, heritage: D.her,
    afeature: D.afeatures, background: D.bg, deity: D.deity }[kind]?.[id];
  return obj ? { kind, id, obj } : null;
};

PF.skillName = function (k) {
  if (!k) return "";
  if (k.startsWith("lore:")) return k.slice(5);
  return PF.cap(k);
};
PF.isLore = (k) => k && k.startsWith("lore:");
PF.loreKey = (name) => "lore:" + String(name).trim().replace(/\s+lore$/i, "").replace(/\b\w/g, (c) => c.toUpperCase()) + " Lore";

PF.traitLabel = (t) => PF.title(t.replace(/^(versatile|deadly|fatal|thrown|reach|two-hand|volley|range-increment|reload|scatter|jousting|capacity|kickback)-(.+)$/, (m, a, b) => `${a} ${b}`));

/** HTML from compiled descriptions is already whitelisted at build time
 *  (tools/build_data.py Sanitizer); this only post-processes links. */
PF.rich = function (html) {
  return html || "";
};
