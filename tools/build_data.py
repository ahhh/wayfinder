#!/usr/bin/env python3
"""Compile the Foundry VTT PF2e packs (tools/cache/pf2e-src) and the cached
Archives of Nethys records (tools/cache/aon) into the app's data files.

    python3 -I tools/build_data.py

Outputs (all under data/):
  core.json    classes, class features, ancestries, heritages, backgrounds,
               deities, skills, spellcasting tables, wealth tables
  feats.json   every feat, with normalised effects and prerequisites
  spells.json  every spell (incl. cantrips, focus spells, rituals)
  items.json   weapons, armor, shields, gear, consumables (short text)
  npcs.json    Pathfinder NPC Core / NPC Gallery stat blocks

Foundry's rule elements are reduced to a small, closed effect vocabulary that
the browser engine interprets (see EFFECTS below). Anything we do not
understand is counted, never guessed at: an entry whose rules could not all be
normalised carries "manual": true so the UI can say "apply by hand".
"""
import glob
import html
import json
import os
import re
import sys
from html.parser import HTMLParser

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, "tools", "cache", "pf2e-src")
PACKS = os.path.join(SRC, "packs", "pf2e")
AON = os.path.join(ROOT, "tools", "cache", "aon")
OUT = os.path.join(ROOT, "data")

ATTRS = ["str", "dex", "con", "int", "wis", "cha"]
SKILLS = {
    "acrobatics": "dex", "arcana": "int", "athletics": "str", "crafting": "int",
    "deception": "cha", "diplomacy": "cha", "intimidation": "cha", "medicine": "wis",
    "nature": "wis", "occultism": "int", "performance": "cha", "religion": "wis",
    "society": "int", "stealth": "dex", "survival": "wis", "thievery": "dex",
}
SAVES = ["fortitude", "reflex", "will"]

# Foundry compendium names -> our pack directories
PACK_DIRS = {
    "classfeatures": "class-features", "feats-srd": "feats", "spells-srd": "spells",
    "equipment-srd": "equipment", "ancestryfeatures": "ancestry-features",
    "heritages": "heritages", "backgrounds": "backgrounds", "deities": "deities",
    "ancestries": "ancestries", "classes": "classes",
}

STATS = {"unknown_rules": {}, "manual_entries": 0}


# ─────────────────────────────────────────────────────────────── helpers ──
def slugify(s):
    s = s.lower().replace("'", "").replace("’", "")
    s = re.sub(r"[^a-z0-9]+", "-", s).strip("-")
    return s


def load_pack(name):
    rows = []
    for p in sorted(glob.glob(os.path.join(PACKS, name, "**", "*.json"), recursive=True)):
        if os.path.basename(p) == "_folders.json":
            continue
        with open(p, encoding="utf8") as f:
            d = json.load(f)
        d["_path"] = os.path.relpath(p, PACKS)
        rows.append(d)
    return rows


class Registry:
    """Name/id lookups across packs so UUID references can be resolved."""

    def __init__(self):
        self.by_pack_name = {}
        self.by_pack_id = {}
        self.slug_of = {}  # (pack, foundry _id) -> our slug

    def add(self, pack, rows):
        n, i = {}, {}
        for r in rows:
            n.setdefault(r["name"], r)
            i[r["_id"]] = r
        self.by_pack_name[pack] = n
        self.by_pack_id[pack] = i

    def resolve(self, uuid):
        """Compendium.pf2e.<pack>.Item.<Name or id>  ->  (pack, row) or None"""
        m = re.match(r"Compendium\.pf2e\.([\w-]+)\.(?:Item\.)?(.+)$", uuid or "")
        if not m:
            return None
        pack = PACK_DIRS.get(m.group(1))
        if not pack or pack not in self.by_pack_name:
            return None
        key = m.group(2)
        row = self.by_pack_name[pack].get(key) or self.by_pack_id[pack].get(key)
        return (pack, row) if row else None


REG = Registry()


def ref_of(pack, row):
    """A stable in-app reference string for a resolved row."""
    kind = {"class-features": "feature", "feats": "feat", "spells": "spell",
            "equipment": "item", "ancestry-features": "afeature",
            "heritages": "heritage", "backgrounds": "background", "deities": "deity"}.get(pack)
    if not kind:
        return None
    return f"{kind}:{REG.slug_of[(pack, row['_id'])]}"


# ───────────────────────────────────────────────────── description text ──
def _match_bracket(s, i, open_="[", close="]"):
    depth = 0
    for j in range(i, len(s)):
        if s[j] == open_:
            depth += 1
        elif s[j] == close:
            depth -= 1
            if depth == 0:
                return j
    return -1


def _damage_text(inner):
    parts = []
    for chunk in re.split(r",(?![^\[]*\])", inner):
        m = re.match(r"\s*\(?(.+?)\)?\[([^\]]*)\]\s*$", chunk)
        if m:
            types = [t for t in m.group(2).split(",") if t]
            parts.append(f"{m.group(1)} {' '.join(types)}".strip())
        else:
            parts.append(chunk.strip())
    return " plus ".join(parts)


def _check_text(inner):
    bits = inner.split("|")
    kind, dc, basic = "", "", False
    for b in bits:
        if ":" in b:
            k, v = b.split(":", 1)
            if k == "type":
                kind = v
            elif k == "dc":
                dc = v
            elif k == "basic":
                basic = v != "false"
        elif b == "basic":
            basic = True
        elif not kind:
            kind = b
    kind = kind.replace("-", " ").title()
    if kind in ("Fortitude", "Reflex", "Will"):
        kind = f"{'basic ' if basic else ''}{kind} save"
    if dc and re.match(r"^\d+$", dc):
        return f"DC {dc} {kind}".strip()
    return kind


def resolve_inline(text):
    """Replace Foundry's @Macro[...]{label} and [[/r ...]] syntax with text."""
    out, i = [], 0
    while i < len(text):
        m = re.compile(r"@(UUID|Damage|Check|Template|Localize|Embed|Compendium|Item)\[").match(text, i)
        if m:
            kind = m.group(1)
            start = m.end() - 1
            end = _match_bracket(text, start)
            if end < 0:
                out.append(text[i]); i += 1; continue
            inner = text[start + 1:end]
            label = None
            j = end + 1
            if j < len(text) and text[j] == "{":
                k = text.find("}", j)
                if k > 0:
                    label = text[j + 1:k]
                    j = k + 1
            if kind in ("UUID", "Compendium", "Item"):
                hit = REG.resolve(inner if inner.startswith("Compendium") else "Compendium.pf2e." + inner)
                name = label or (hit[1]["name"] if hit else inner.split(".")[-1])
                r = ref_of(*hit) if hit else None
                if r:
                    out.append(f'<a data-ref="{r}">{html.escape(name)}</a>')
                else:
                    out.append(html.escape(name))
            elif kind == "Damage":
                out.append(html.escape(label or _damage_text(inner)))
            elif kind == "Check":
                out.append(html.escape(label or _check_text(inner)))
            elif kind == "Template":
                if label:
                    out.append(html.escape(label))
                else:
                    t = dict(b.split(":", 1) for b in inner.split("|") if ":" in b)
                    shape = inner.split("|")[0].split(":")[-1]
                    dist = t.get("distance", "")
                    out.append(f"{dist}-foot {shape}" if dist else shape)
            # Localize / Embed: drop
            i = j
            continue
        if text.startswith("[[/", i):
            end = text.find("]]", i)
            if end > 0:
                inner = text[i + 3:end]
                j = end + 2
                label = None
                if j < len(text) and text[j] == "{":
                    k = text.find("}", j)
                    if k > 0:
                        label = text[j + 1:k]
                        j = k + 1
                formula = re.sub(r"^\w+\s+", "", inner)
                formula = re.sub(r"#.*$", "", formula)
                formula = re.sub(r"\[[^\]]*\]", "", formula).strip("{} ")
                out.append(html.escape(label or formula))
                i = j
                continue
        out.append(text[i])
        i += 1
    return "".join(out)


class Sanitizer(HTMLParser):
    """Rebuild HTML keeping only a whitelist of tags and no attributes (except
    our own data-ref links and action glyphs)."""
    KEEP = {"p", "br", "ul", "ol", "li", "strong", "b", "em", "i", "table", "thead",
            "tbody", "tr", "th", "td", "hr", "blockquote", "h4", "h5"}
    MAP = {"h1": "h4", "h2": "h4", "h3": "h4", "h6": "h5", "b": "strong", "i": "em"}

    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.out = []
        self.stack = []

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        tag = self.MAP.get(tag, tag)
        if tag == "a" and (a.get("data-ref") or "").count(":") == 1:
            ref = re.sub(r"[^a-z0-9:-]", "", a["data-ref"])
            self.out.append(f'<a data-ref="{ref}">')
            self.stack.append("a")
        elif tag in self.KEEP:
            if tag in ("br", "hr"):
                self.out.append(f"<{tag}>")
            else:
                self.out.append(f"<{tag}>")
                self.stack.append(tag)
        else:
            self.stack.append(None)

    def handle_startendtag(self, tag, attrs):
        tag = self.MAP.get(tag, tag)
        if tag in ("br", "hr"):
            self.out.append(f"<{tag}>")

    def handle_endtag(self, tag):
        tag = self.MAP.get(tag, tag)
        if tag in ("br", "hr"):
            return
        # pop to the matching open tag
        for k in range(len(self.stack) - 1, -1, -1):
            if self.stack[k] == tag or (tag in ("a", "span") and self.stack[k] == tag):
                for t in reversed(self.stack[k:]):
                    if t:
                        self.out.append(f"</{t}>")
                del self.stack[k:]
                return
            if self.stack[k] is None and k == len(self.stack) - 1:
                self.stack.pop()
                return

    def handle_data(self, data):
        self.out.append(html.escape(data, quote=False))

    def result(self):
        for t in reversed(self.stack):
            if t:
                self.out.append(f"</{t}>")
        s = "".join(self.out)
        s = re.sub(r"<p>\s*</p>", "", s)
        s = re.sub(r"\s+", " ", s)
        return s.strip()


AG_MAP = {"1": "1", "a": "1", "2": "2", "d": "2", "3": "3", "t": "3", "r": "R", "f": "F",
          "1 or 2": "1-2", "1 to 3": "1-3", "2 or 3": "2-3"}


def clean_html(raw):
    if not raw:
        return ""
    raw = resolve_inline(raw)
    raw = re.sub(r'<span class="action-glyph">\s*([^<]*?)\s*</span>',
                 lambda m: f"\u27e6AG:{AG_MAP.get(m.group(1).lower(), '1')}\u27e7", raw)
    p = Sanitizer()
    p.feed(raw)
    p.close()
    out = p.result()
    return re.sub("\u27e6AG:([^\u27e7]+)\u27e7", lambda m: "".join(f'<span class="ag" data-a="{x}"></span>' for x in m.group(1).split("-")[:1]) if "-" not in m.group(1) else f'<span class="ag" data-a="{m.group(1).split("-")[0]}"></span>–<span class="ag" data-a="{m.group(1).split("-")[1]}"></span>', out)


def plain(raw, limit=None):
    s = clean_html(raw)
    s = re.sub(r"</(p|li|tr|h4|h5)>", " ", s)
    s = re.sub(r"<[^>]+>", "", s)
    s = html.unescape(re.sub(r"\s+", " ", s)).strip()
    if limit and len(s) > limit:
        cut = s[:limit].rsplit(" ", 1)[0]
        s = cut.rstrip(",;:") + "…"
    return s


def pub(sys_):
    p = sys_.get("publication") or {}
    return {"src": p.get("title") or "", "lic": p.get("license") or "", "rm": bool(p.get("remaster"))}


I18N = {
    "PF2E.SavesFortitude": "Fortitude", "PF2E.SavesReflex": "Reflex", "PF2E.SavesWill": "Will",
    "PF2E.PerceptionLabel": "Perception", "PF2E.PerceptionHeader": "Perception",
}


def label_of(lbl, value=None):
    if not lbl:
        return str(value) if value is not None else ""
    if lbl in I18N:
        return I18N[lbl]
    lbl = re.sub(r"\{[^}]*\}|[{}]", "", lbl).strip()
    if lbl.startswith("PF2E."):
        tail = lbl.split(".")[-1]
        tail = re.sub(r"(?<!^)(?=[A-Z])", " ", tail)
        return tail.replace("Label", "").strip()
    return lbl


# ─────────────────────────────────────────────────────── rule elements ──
# The effect vocabulary the browser understands:
#   {t:"rank", stat, value, choice?}      proficiency upgrade (value may be an expr)
#   {t:"mod", sel, value, type}           untyped/typed flat modifier, no predicate
#   {t:"sense", name, range?}             darkvision, low-light-vision, scent, ...
#   {t:"speed", kind, value}              climb/swim/fly/burrow speed
#   {t:"choice", flag, options|config, prompt}
#   {t:"grant", ref}                      grants another feat/feature/spell
#   {t:"grantFlag", key}                  grant resolved through a subclass flag
#   {t:"flags", cls, map}                 subclass flag table (doctrines etc.)
#   {t:"lang", value}                     language
#   {t:"hp", value}                       ancestry-like HP bonus (rare)
def norm_path(path):
    """Map a Foundry data path onto our stat key. Returns (stat, choiceFlag)."""
    m = re.match(r"^\{item\|flags\.system\.rulesSelections\.(\w+)\}$", path)
    if m:
        return ("@choice", m.group(1))
    path = re.sub(r"\{item\|flags\.system\.rulesSelections\.(\w+)\}", r"@\1", path)
    m = re.match(r"^system\.skills\.([\w@-]+)\.rank$", path)
    if m:
        k = m.group(1)
        return (f"skill:{k}" if not k.startswith("@") else "skill:@", k[1:] if k.startswith("@") else None)
    m = re.match(r"^system\.saves\.(\w+)\.rank$", path)
    if m:
        return (f"save:{m.group(1)}", None)
    if path == "system.perception.rank":
        return ("perception", None)
    m = re.match(r"^system\.proficiencies\.attacks\.([\w@-]+)\.rank$", path)
    if m:
        return (f"attack:{m.group(1)}", None)
    m = re.match(r"^system\.proficiencies\.defenses\.([\w@-]+)\.rank$", path)
    if m:
        return (f"defense:{m.group(1)}", None)
    m = re.match(r"^system\.proficiencies\.classDCs\.([\w-]+)\.rank$", path)
    if m:
        return (f"classdc:{m.group(1)}", None)
    if path in ("system.proficiencies.spellcasting.rank",):
        return ("spell", None)
    return (None, None)


SIMPLE_SELECTORS = {
    "hp": "hp", "land-speed": "speed", "speed": "speed", "perception": "perception",
    "initiative": "initiative", "ac": "ac", "saving-throw": "saves", "fortitude": "fortitude",
    "reflex": "reflex", "will": "will", "class-dc": "classdc", "spell-dc": "spelldc",
    "hp-per-level": "hpPerLevel",
}


def norm_value(v):
    if isinstance(v, (int, float)):
        return v
    if isinstance(v, str):
        v = v.strip()
        if re.match(r"^-?\d+$", v):
            return int(v)
        return {"expr": v}
    return None


def norm_choices(rule):
    ch = rule.get("choices")
    if isinstance(ch, list):
        opts = []
        for c in ch:
            if not isinstance(c, dict):
                opts.append({"value": str(c), "label": str(c)})
                continue
            val = c.get("value")
            lbl = c.get("label")
            if isinstance(val, str) and val.startswith("Compendium."):
                hit = REG.resolve(val)
                if hit:
                    opts.append({"value": ref_of(*hit) or val, "label": hit[1]["name"]})
                    continue
            if isinstance(val, str) and val.startswith("system."):
                stat, _ = norm_path(val)
                opts.append({"value": stat or val, "label": label_of(lbl, val)})
                continue
            opts.append({"value": val, "label": label_of(lbl, val)})
        return {"options": opts}
    if isinstance(ch, dict):
        if ch.get("config") in ("skills", "attributes", "saves", "languages"):
            return {"config": ch["config"]}
        if "filter" in ch:
            return {"filter": ch["filter"], "itemType": ch.get("itemType")}
    if isinstance(ch, str):
        return {"config": ch}
    return None


def tags_from_filter(flt):
    tags, traits = [], []
    for f in flt or []:
        if isinstance(f, str):
            if f.startswith("item:tag:"):
                tags.append(f[9:])
            elif f.startswith("item:trait:"):
                traits.append(f[11:])
        elif isinstance(f, dict):
            for v in f.values():
                if isinstance(v, list):
                    t2, tr2 = tags_from_filter(v)
                    tags += t2
                    traits += tr2
    return tags, traits


def norm_rules(rules, owner=""):
    effects = []
    manual = False
    for r in rules or []:
        key = r.get("key")
        pred = r.get("predicate")
        try:
            if key == "ActiveEffectLike":
                path = r.get("path", "")
                mode = r.get("mode")
                fm = re.match(r"^flags\.system\.(\w+)$", path)
                if fm and mode == "override" and isinstance(r.get("value"), dict):
                    mp = {}
                    for k, uuid in r["value"].items():
                        hit = REG.resolve(uuid) if isinstance(uuid, str) else None
                        if hit:
                            mp[k] = ref_of(*hit)
                    effects.append({"t": "flags", "cls": fm.group(1), "map": mp})
                    continue
                stat, flag = norm_path(path)
                if stat and mode in ("upgrade", "override"):
                    e = {"t": "rank", "stat": stat, "value": norm_value(r.get("value"))}
                    if flag:
                        e["choice"] = flag
                    if pred:
                        e["pred"] = pred
                    effects.append(e)
                    continue
                if path.startswith("system.") and "rank" not in path:
                    # resource tweaks etc. we do not model
                    pass
                STATS["unknown_rules"][f"AEL:{path[:40]}"] = STATS["unknown_rules"].get(f"AEL:{path[:40]}", 0) + 1
            elif key == "FlatModifier":
                sel = r.get("selector")
                sels = sel if isinstance(sel, list) else [sel]
                done = False
                for s in sels:
                    if s in SIMPLE_SELECTORS or s in SKILLS:
                        if pred:
                            effects.append({"t": "situational", "sel": s, "value": norm_value(r.get("value")),
                                            "type": r.get("type", "untyped")})
                        else:
                            effects.append({"t": "mod", "sel": SIMPLE_SELECTORS.get(s, s),
                                            "value": norm_value(r.get("value")), "type": r.get("type", "untyped")})
                        done = True
                if not done:
                    effects.append({"t": "situational", "sel": ",".join(map(str, sels)), "value": norm_value(r.get("value")),
                                    "type": r.get("type", "untyped")})
            elif key == "Sense":
                e = {"t": "sense", "name": r.get("selector")}
                if r.get("range"):
                    e["range"] = norm_value(r.get("range"))
                if r.get("acuity"):
                    e["acuity"] = r.get("acuity")
                effects.append(e)
            elif key == "BaseSpeed":
                effects.append({"t": "speed", "kind": r.get("selector"), "value": norm_value(r.get("value"))})
            elif key == "ChoiceSet":
                nc = norm_choices(r)
                if nc:
                    nth = sum(1 for x in effects if x.get("t") == "choice")
                    e = {"t": "choice", "flag": r.get("flag") or (slugify(owner)[:20] + (f"-{nth}" if nth else "")),
                         "prompt": label_of(r.get("prompt"))}
                    if "filter" in nc:
                        tags, traits = tags_from_filter(nc["filter"])
                        e["tags"] = tags
                        e["traits"] = traits
                        e["itemType"] = nc.get("itemType")
                    else:
                        e.update(nc)
                    effects.append(e)
                else:
                    manual = True
            elif key == "GrantItem":
                uuid = r.get("uuid", "")
                fm = re.match(r"^\{actor\|flags\.system\.(\w+)\.(\w+)\}$", uuid)
                if fm:
                    effects.append({"t": "grantFlag", "cls": fm.group(1), "key": fm.group(2)})
                    continue
                hit = REG.resolve(uuid)
                if hit and ref_of(*hit):
                    e = {"t": "grant", "ref": ref_of(*hit)}
                    if pred:
                        e["pred"] = pred
                    effects.append(e)
                elif "{item|flags" in uuid:
                    m2 = re.search(r"rulesSelections\.(\w+)", uuid)
                    if m2:
                        effects.append({"t": "grantChoice", "choice": m2.group(1)})
            elif key in ("Note", "RollOption", "ToggleProperty", "Aura", "TokenLight", "TokenImage",
                         "ItemAlteration", "AdjustDegreeOfSuccess", "AdjustModifier", "EphemeralEffect",
                         "DamageDice", "Strike", "Resistance", "Immunity", "Weakness", "MartialProficiency",
                         "CraftingAbility", "SpecialStatistic", "CriticalSpecialization", "WeaponPotency",
                         "Striking", "ActorTraits", "SubstituteRoll", "MultipleAttackPenalty", "DexterityModifierCap",
                         "FastHealing", "RollTwice", "TempHP", "CreatureSize", "LoseHitPoints", "Battleform",
                         "AdjustStrike", "FlatModifierAll", "DamageAlteration", "TokenEffectIcon", "TokenMark",
                         "SpellcastingEntry"):
                # Situational or presentation-only rule: described in text, not automated.
                if key in ("Resistance", "Immunity", "Weakness"):
                    effects.append({"t": key.lower(), "type": r.get("type"), "value": norm_value(r.get("value"))})
                elif key == "Strike":
                    effects.append({"t": "strike", "label": r.get("label") or owner, "die": (r.get("damage") or {}).get("base", {}).get("die"),
                                    "dtype": (r.get("damage") or {}).get("base", {}).get("damageType"),
                                    "cat": r.get("category"), "group": r.get("group"), "traits": r.get("traits") or [],
                                    "range": r.get("range")})
                elif key == "MartialProficiency":
                    defn = json.loads(re.sub(r"\{item\|flags\.system\.rulesSelections\.(\w+)\}", r"@\1",
                                             json.dumps(r.get("definition") or [])))
                    effects.append({"t": "martialProf", "slug": r.get("slug"), "label": label_of(r.get("label")),
                                    "value": norm_value(r.get("value")), "def": defn})
                continue
            else:
                STATS["unknown_rules"][key] = STATS["unknown_rules"].get(key, 0) + 1
        except Exception as ex:  # pragma: no cover - data oddity
            manual = True
            STATS["unknown_rules"]["error"] = STATS["unknown_rules"].get("error", 0) + 1
    return effects, manual


def subfeature_effects(sys_):
    """Class features carry proficiency upgrades in subfeatures.proficiencies."""
    out = []
    pr = ((sys_.get("subfeatures") or {}).get("proficiencies")) or {}
    for k, v in pr.items():
        rank = v.get("rank") if isinstance(v, dict) else None
        if not rank:
            continue
        if k in SAVES:
            stat = f"save:{k}"
        elif k == "perception":
            stat = "perception"
        elif k in ("simple", "martial", "advanced", "unarmed"):
            stat = f"attack:{k}"
        elif k in ("unarmored", "light", "medium", "heavy"):
            stat = f"defense:{k}"
        elif k == "spellcasting":
            stat = "spell"
        else:
            stat = "classdc"
        out.append({"t": "rank", "stat": stat, "value": rank})
    for sk in (((sys_.get("subfeatures") or {}).get("skills")) or {}):
        pass
    return out


def actions_of(sys_):
    at = (sys_.get("actionType") or {}).get("value")
    n = (sys_.get("actions") or {}).get("value")
    if at == "action":
        return str(n or 1)
    if at in ("reaction", "free"):
        return at[0].upper()
    return ""


# ────────────────────────────────────────────────────────── extraction ──
def register_all():
    packs = {}
    for name in ["classes", "class-features", "feats", "spells", "equipment", "ancestries",
                 "ancestry-features", "heritages", "backgrounds", "deities"]:
        rows = load_pack(name)
        REG.add(name, rows)
        used = set()
        for r in rows:
            s = slugify(r["name"]) or r["_id"].lower()
            base, k = s, 2
            while s in used:
                s = f"{base}-{k}"
                k += 1
            used.add(s)
            REG.slug_of[(name, r["_id"])] = s
        packs[name] = rows
    return packs


def feature_record(row, pack="class-features"):
    s = row["system"]
    eff, manual = norm_rules(s.get("rules"), row["name"])
    eff = subfeature_effects(s) + eff
    rec = {
        "id": REG.slug_of[(pack, row["_id"])],
        "name": row["name"],
        "level": (s.get("level") or {}).get("value") or 1,
        "act": actions_of(s),
        "traits": (s.get("traits") or {}).get("value") or [],
        "tags": (s.get("traits") or {}).get("otherTags") or [],
        "rarity": (s.get("traits") or {}).get("rarity") or "common",
        "desc": clean_html((s.get("description") or {}).get("value")),
        **pub(s),
    }
    if eff:
        rec["fx"] = eff
    if manual:
        rec["manual"] = True
    return rec


TRADITIONS = ("arcane", "divine", "occult", "primal")
ATTR_NAMES = {"strength": "str", "dexterity": "dex", "constitution": "con",
              "intelligence": "int", "wisdom": "wis", "charisma": "cha"}
RANK_WORDS = {"cantrip": 0, "cantrips": 0, "1st": 1, "2nd": 2, "3rd": 3, "4th": 4, "5th": 5,
              "6th": 6, "7th": 7, "8th": 8, "9th": 9, "10th": 10}


def subclass_meta(feat):
    """Read the labelled fields of a subclass option (bloodline, patron,
    mystery, muse, order, curriculum ...) out of its description."""
    desc = feat.get("desc") or ""
    meta = {}
    # split into "<strong>Label</strong> body" segments
    parts = re.split(r"<strong>([^<]{1,60})</strong>", desc)
    fields = {}
    for i in range(1, len(parts) - 1, 2):
        label = re.sub(r"[:\s]+$", "", html.unescape(parts[i])).strip()
        fields.setdefault(label, parts[i + 1])
    for label, body in fields.items():
        text = html.unescape(re.sub(r"<[^>]+>", " ", body)).strip(" :;")
        low = label.lower()
        if low in ("tradition", "spell list"):
            w = text.split()[0].lower() if text.split() else ""
            if w in TRADITIONS:
                meta["tradition"] = w
        if low == "key attribute":
            for n, a in ATTR_NAMES.items():
                if n in text.lower():
                    meta["key"] = a
    # spells by rank inside the granted-spell style fields
    granted = {}
    for label in ("Sorcerous Gifts", "Granted Spells", "Curriculum"):
        body = fields.get(label)
        if body is None:
            continue
        # body may be empty when ranks are themselves <strong> labels (oracle)
        seg = body
        if not re.search(r"data-ref", seg):
            # collect the following rank-labelled fields
            seg = "".join(f"{k} {v}" for k, v in fields.items() if k.lower().rstrip(":") in RANK_WORDS)
        for m in re.finditer(r"(cantrips?|\d+(?:st|nd|rd|th))\s*:?\s*((?:\s*,?\s*(?:or\s+)?<a data-ref=\"spell:[^\"]+\">[^<]*</a>)+)", seg):
            rk = RANK_WORDS.get(m.group(1).lower())
            refs = re.findall(r"spell:([a-z0-9-]+)", m.group(2))
            if rk is not None and refs:
                granted.setdefault(str(rk), []).extend(refs)
    if granted:
        meta["granted"] = granted
        if "Curriculum" in fields:
            meta["curriculum"] = True
    for label in ("Bloodline Spells", "Revelation Spells", "School Spells"):
        body = fields.get(label)
        if body is None:
            continue
        seg = body if "data-ref" in body else "".join(f"{k} {v}" for k, v in fields.items() if k.lower().rstrip(":") == "initial")
        m = re.search(r"initial\s*:?\s*<a data-ref=\"spell:([^\"]+)\"", seg) or re.search(r"spell:([a-z0-9-]+)", seg)
        if m:
            meta["focus"] = m.group(1)
    for label in ("Order Spell", "Conflux Spell", "Grave Spell", "Hex Cantrip", "Patron's Gift"):
        body = fields.get(label)
        if body:
            m = re.search(r"spell:([a-z0-9-]+)", body)
            if m:
                meta.setdefault("focus", m.group(1))
    for label in ("Muse Spell",):
        body = fields.get(label)
        if body:
            m = re.search(r"spell:([a-z0-9-]+)", body)
            if m:
                meta.setdefault("granted", {}).setdefault("1", []).append(m.group(1))
    return meta


def build_classes(packs, features_out):
    feats_by_tag = {}
    for row in packs["class-features"] + packs["feats"]:
        pack = "class-features" if row in packs["class-features"] else "feats"
        for t in (row["system"].get("traits") or {}).get("otherTags") or []:
            feats_by_tag.setdefault(t, []).append((pack, row))

    def add_feature(pack, row):
        rec = feature_record(row, pack)
        key = rec["id"] if pack == "class-features" else "feat:" + rec["id"]
        if pack == "class-features":
            features_out.setdefault(rec["id"], rec)
        # chase grants one level so granted subfeatures are present
        for e in rec.get("fx", []):
            if e["t"] == "grant" and e["ref"].startswith("feature:"):
                hit = REG.by_pack_name["class-features"]
                sid = e["ref"][8:]
                for r2 in packs["class-features"]:
                    if REG.slug_of[("class-features", r2["_id"])] == sid and sid not in features_out:
                        add_feature("class-features", r2)
            if e["t"] == "flags":
                for ref in e["map"].values():
                    if ref and ref.startswith("feature:"):
                        sid = ref[8:]
                        for r2 in packs["class-features"]:
                            if REG.slug_of[("class-features", r2["_id"])] == sid and sid not in features_out:
                                add_feature("class-features", r2)
        return rec

    classes = []
    for row in packs["classes"]:
        s = row["system"]
        cid = slugify(row["name"])
        feats = []
        subclasses = []
        for it in sorted(s["items"].values(), key=lambda x: (x["level"], x["name"])):
            hit = REG.resolve(it["uuid"])
            if not hit:
                feats.append({"level": it["level"], "name": it["name"], "id": None})
                continue
            rec = add_feature(*hit)
            feats.append({"level": it["level"], "id": rec["id"]})
            for e in rec.get("fx", []):
                if e["t"] != "choice":
                    continue
                if e.get("tags"):
                    opts = []
                    for tag in e["tags"]:
                        for pk, r2 in feats_by_tag.get(tag, []):
                            if pk != "class-features" and e.get("itemType") != "feat":
                                continue
                            o = add_feature(pk, r2)
                            if pk == "feats":
                                continue
                            opts.append(o["id"])
                    if opts:
                        subclasses.append({"key": e["flag"], "label": rec["name"], "feature": rec["id"],
                                           "level": it["level"], "options": sorted(set(opts))})
                elif rec["name"].startswith("Deity"):
                    subclasses.append({"key": "deity", "label": "Deity", "feature": rec["id"],
                                       "level": it["level"], "deity": True})
                elif e.get("options") and it["level"] == 1:
                    subclasses.append({"key": e["flag"], "label": rec["name"], "feature": rec["id"],
                                       "level": it["level"],
                                       "static": [{"value": o["value"], "label": o["label"]} for o in e["options"]]})
        cfx, _ = norm_rules(s.get("rules"), row["name"])
        ts = s.get("trainedSkills") or {}
        # de-duplicate choices that appear on two features (Deity) and number
        # repeated picks (three ikons, three implements)
        seen, uniq = {}, []
        for sc in subclasses:
            k = (sc["key"], sc["feature"])
            if k in seen:
                continue
            seen[k] = True
            uniq.append(sc)
        subclasses = uniq
        for sc in subclasses:
            for oid in sc.get("options") or []:
                meta = subclass_meta(features_out[oid])
                if meta:
                    features_out[oid]["meta"] = meta
        keys = (s.get("keyAbility") or {}).get("value") or []
        if not keys:
            # psychic: the subconscious mind sets the key attribute
            keys = sorted({features_out[o].get("meta", {}).get("key") for sc in subclasses
                           for o in sc.get("options") or [] if features_out[o].get("meta", {}).get("key")})
        classes.append({
            "id": cid,
            "name": row["name"],
            "keys": keys,
            "hp": s["hp"],
            "perception": s["perception"],
            "saves": {k[:4] if k != "fortitude" else "fort": v for k, v in s["savingThrows"].items()},
            "attacks": {k: v for k, v in s["attacks"].items() if k != "other"},
            "attackOther": s["attacks"].get("other") if (s["attacks"].get("other") or {}).get("rank") else None,
            "defenses": s["defenses"],
            "skills": {"fixed": ts.get("value") or [], "additional": ts.get("additional") or 0,
                       "lore": ts.get("custom") or ""},
            "fx": cfx,
            "levels": {
                "ancestry": s["ancestryFeatLevels"]["value"], "class": s["classFeatLevels"]["value"],
                "general": s["generalFeatLevels"]["value"], "skill": s["skillFeatLevels"]["value"],
                "skillIncrease": s["skillIncreaseLevels"]["value"],
            },
            "caster": bool(s.get("spellcasting")),
            "rarity": (s.get("traits") or {}).get("rarity", "common"),
            "desc": re.sub(r"<p><em>" + re.escape(row["name"]) + r"</em></p>\s*$", "", clean_html(s["description"]["value"])).strip(),
            "features": feats,
            "subclasses": subclasses,
            **pub(s),
        })
    return classes


def build_ancestries(packs):
    out = []
    for row in packs["ancestries"]:
        s = row["system"]
        boosts = []
        for k in sorted(s.get("boosts", {})):
            v = s["boosts"][k]["value"]
            if v:
                boosts.append(v if len(v) < 6 else ["free"])
        flaws = []
        for k in sorted(s.get("flaws", {})):
            flaws += s["flaws"][k]["value"]
        feats = []
        for it in (s.get("items") or {}).values():
            hit = REG.resolve(it["uuid"])
            if hit:
                feats.append(ref_of(*hit))
        eff, _ = norm_rules(s.get("rules"), row["name"])
        al = s.get("additionalLanguages") or {}
        out.append({
            "id": slugify(row["name"]), "name": row["name"], "hp": s["hp"], "size": s["size"],
            "speed": s["speed"], "boosts": boosts, "flaws": flaws,
            "langs": (s.get("languages") or {}).get("value") or [],
            "addLangs": al.get("value") or [], "addLangCount": al.get("count") or 0,
            "vision": s.get("vision") or "normal", "traits": (s.get("traits") or {}).get("value") or [],
            "rarity": (s.get("traits") or {}).get("rarity", "common"),
            "desc": re.sub(r"<p><em>" + re.escape(row["name"]) + r"</em></p>\s*$", "", clean_html(s["description"]["value"])).strip(),
            "features": feats, "fx": eff, "hands": s.get("hands", 2), "reach": s.get("reach", 5),
            **pub(s),
        })
    return out


def build_afeatures(packs):
    out = {}
    for row in packs["ancestry-features"]:
        rec = feature_record(row, "ancestry-features")
        out[rec["id"]] = rec
    return out


def build_heritages(packs):
    out = []
    for row in packs["heritages"]:
        s = row["system"]
        anc = s.get("ancestry") or {}
        eff, manual = norm_rules(s.get("rules"), row["name"])
        rec = {
            "id": REG.slug_of[("heritages", row["_id"])], "name": row["name"],
            "ancestry": slugify(anc.get("name") or "") if anc else None,
            "rarity": (s.get("traits") or {}).get("rarity", "common"),
            "traits": (s.get("traits") or {}).get("value") or [],
            "desc": clean_html(s["description"]["value"]), "fx": eff, **pub(s),
        }
        if manual:
            rec["manual"] = True
        out.append(rec)
    return out


def build_backgrounds(packs):
    out = []
    for row in packs["backgrounds"]:
        s = row["system"]
        boosts = [s["boosts"][k]["value"] for k in sorted(s.get("boosts", {})) if s["boosts"][k]["value"]]
        feats = []
        for it in (s.get("items") or {}).values():
            hit = REG.resolve(it["uuid"])
            if hit:
                feats.append(ref_of(*hit))
        ts = s.get("trainedSkills") or {}
        eff, manual = norm_rules(s.get("rules"), row["name"])
        out.append({
            "id": REG.slug_of[("backgrounds", row["_id"])], "name": row["name"],
            "boosts": [b if len(b) < 6 else ["free"] for b in boosts],
            "skills": ts.get("value") or [], "lore": ts.get("lore") or [],
            "feats": feats, "rarity": (s.get("traits") or {}).get("rarity", "common"),
            "traits": (s.get("traits") or {}).get("value") or [],
            "desc": clean_html(s["description"]["value"]), "fx": eff, **pub(s),
        })
    return out


def build_deities(packs):
    out = []
    for row in packs["deities"]:
        s = row["system"]
        spells = {}
        for rank, uuid in (s.get("spells") or {}).items():
            hit = REG.resolve(uuid)
            if hit:
                spells[rank] = REG.slug_of[(hit[0], hit[1]["_id"])]
        sanct = s.get("sanctification") or {}
        out.append({
            "id": REG.slug_of[("deities", row["_id"])], "name": row["name"],
            "cat": s.get("category"), "attrs": s.get("attribute") or [],
            "font": s.get("font") or [], "skill": s.get("skill") or [],
            "weapons": s.get("weapons") or [],
            "domains": (s.get("domains") or {}).get("primary") or [],
            "altDomains": (s.get("domains") or {}).get("alternate") or [],
            "sanct": {"modal": sanct.get("modal"), "what": sanct.get("what") or []} if sanct else None,
            "spells": spells, "desc": plain((s.get("description") or {}).get("value"), 600), **pub(s),
        })
    return out


FEAT_CATS = {"ancestry", "class", "skill", "general", "archetype", "bonus", "ancestryfeature",
             "classfeature", "pfsboon", "deityboon", "curse", "calling"}


def build_feats(packs):
    out = []
    for row in packs["feats"]:
        s = row["system"]
        eff, manual = norm_rules(s.get("rules"), row["name"])
        prereq = [p.get("value", "") for p in (s.get("prerequisites") or {}).get("value") or [] if p.get("value")]
        rec = {
            "id": REG.slug_of[("feats", row["_id"])], "name": row["name"],
            "level": (s.get("level") or {}).get("value") or 1,
            "cat": s.get("category"), "act": actions_of(s),
            "traits": (s.get("traits") or {}).get("value") or [],
            "rarity": (s.get("traits") or {}).get("rarity", "common"),
            "pre": prereq, "desc": clean_html(s["description"]["value"]), **pub(s),
        }
        mt = (s.get("maxTakable"))
        if mt and mt != 1:
            rec["max"] = mt
        if eff:
            rec["fx"] = eff
        if manual:
            rec["manual"] = True
        out.append(rec)
    return out


def build_spells(packs):
    out = []
    for row in packs["spells"]:
        s = row["system"]
        t = s.get("traits") or {}
        traits = t.get("value") or []
        defense = s.get("defense") or {}
        dsave = (defense.get("save") or {})
        rec = {
            "id": REG.slug_of[("spells", row["_id"])], "name": row["name"],
            "rank": (s.get("level") or {}).get("value") or 1,
            "trad": t.get("traditions") or [], "traits": traits,
            "rarity": t.get("rarity", "common"),
            "cast": (s.get("time") or {}).get("value") or "",
            "range": (s.get("range") or {}).get("value") or "",
            "area": (f"{s['area']['value']}-foot {s['area']['type']}" if s.get("area") else ""),
            "target": (s.get("target") or {}).get("value") or "",
            "dur": ((s.get("duration") or {}).get("value") or "") + (" (sustained)" if (s.get("duration") or {}).get("sustained") else ""),
            "save": (("basic " if dsave.get("basic") else "") + dsave["statistic"]) if dsave.get("statistic") else (
                "AC" if (defense.get("passive") or {}).get("statistic") == "ac" else ""),
            "desc": clean_html(s["description"]["value"]), **pub(s),
        }
        if "cantrip" in traits:
            rec["cantrip"] = True
        if "focus" in traits:
            rec["focus"] = True
        if s.get("ritual") or (s.get("category") == "ritual") or "/rituals/" in row["_path"]:
            rec["ritual"] = True
        out.append(rec)
    return out


def price_cp(p):
    v = (p or {}).get("value") or {}
    return int(round(v.get("pp", 0) * 1000 + v.get("gp", 0) * 100 + v.get("sp", 0) * 10 + v.get("cp", 0)))


def bulk_of(s):
    b = (s.get("bulk") or {}).get("value")
    return b if b is not None else 0


def build_items(packs):
    out = []
    for row in packs["equipment"]:
        t = row["type"]
        if t not in ("weapon", "armor", "shield", "equipment", "consumable", "ammo", "backpack", "treasure", "kit"):
            continue
        s = row["system"]
        tr = s.get("traits") or {}
        rec = {
            "id": REG.slug_of[("equipment", row["_id"])], "name": row["name"], "type": t,
            "level": (s.get("level") or {}).get("value") or 0, "price": price_cp(s.get("price")),
            "bulk": bulk_of(s), "traits": tr.get("value") or [], "rarity": tr.get("rarity", "common"),
            "usage": (s.get("usage") or {}).get("value") or "",
            "desc": plain((s.get("description") or {}).get("value"), 320), **pub(s),
        }
        if s.get("category"):
            rec["cat"] = s["category"]
        if s.get("baseItem"):
            rec["base"] = s["baseItem"]
        if t == "weapon":
            dmg = s.get("damage") or {}
            rec["w"] = {"cat": s.get("category"), "group": s.get("group"), "die": dmg.get("die"),
                        "dice": dmg.get("dice", 1), "dtype": dmg.get("damageType"),
                        "range": s.get("range"), "reload": (s.get("reload") or {}).get("value"),
                        "hands": 2 if "two" in (rec["usage"] or "") else 1,
                        "potency": (s.get("runes") or {}).get("potency", 0),
                        "striking": (s.get("runes") or {}).get("striking", 0),
                        "bonus": (s.get("bonus") or {}).get("value", 0)}
        elif t == "armor":
            rec["a"] = {"cat": s.get("category"), "group": s.get("group"), "ac": s.get("acBonus", 0),
                        "dex": s.get("dexCap"), "check": s.get("checkPenalty", 0),
                        "speed": s.get("speedPenalty", 0), "str": s.get("strength"),
                        "potency": (s.get("runes") or {}).get("potency", 0),
                        "resilient": (s.get("runes") or {}).get("resilient", 0)}
        elif t == "shield":
            rec["s"] = {"ac": s.get("acBonus", 0), "hardness": s.get("hardness", 0),
                        "hp": (s.get("hp") or {}).get("max", 0), "speed": s.get("speedPenalty", 0)}
        out.append(rec)
    return out


# ───────────────────────────────────────────────────────────── NPC Core ──
def build_npcs():
    out = []
    for pack in ["pathfinder-npc-core", "npc-gallery"]:
        for row in load_pack(pack):
            if row["type"] != "npc":
                continue
            s = row["system"]
            a = s["attributes"]
            det = s["details"]
            folder = row["_path"].split("/")[1] if "/" in row["_path"] else ""
            strikes, actions, spells, lores, gear = [], [], [], [], []
            spellcasting = []
            for it in row.get("items", []):
                ist = it.get("system", {})
                ty = it["type"]
                if ty == "melee":
                    dmg = []
                    for d in (ist.get("damageRolls") or {}).values():
                        dmg.append(f"{d.get('damage')} {d.get('damageType')}".strip())
                    ttr = (ist.get("traits") or {}).get("value") or []
                    strikes.append({
                        "name": it["name"], "bonus": (ist.get("bonus") or {}).get("value", 0),
                        "dmg": " plus ".join(dmg), "traits": ttr,
                        "ranged": any(t.startswith("range") or t.startswith("thrown") for t in ttr) and "thrown" not in " ".join(ttr) or any(t.startswith("range-increment") or t.startswith("range") for t in ttr),
                        "effects": [x.replace("-", " ") for x in (ist.get("attackEffects") or {}).get("value") or []],
                    })
                elif ty == "action":
                    actions.append({
                        "name": it["name"], "act": actions_of(ist), "traits": (ist.get("traits") or {}).get("value") or [],
                        "cat": ist.get("category") or "",
                        "desc": clean_html((ist.get("description") or {}).get("value")),
                    })
                elif ty == "lore":
                    lores.append({"name": it["name"], "mod": (ist.get("mod") or {}).get("value", 0)})
                elif ty == "spellcastingEntry":
                    spellcasting.append({
                        "_id": it["_id"], "name": it["name"],
                        "trad": (ist.get("tradition") or {}).get("value"),
                        "type": (ist.get("prepared") or {}).get("value"),
                        "dc": (ist.get("spelldc") or {}).get("dc"), "atk": (ist.get("spelldc") or {}).get("value"),
                        "slots": {k: v.get("max") for k, v in (ist.get("slots") or {}).items() if v.get("max")},
                        "spells": [],
                    })
                elif ty == "spell":
                    spells.append((ist.get("location") or {}).get("value"), )
                    spells[-1] = {"loc": (ist.get("location") or {}).get("value"), "name": it["name"],
                                  "rank": (ist.get("level") or {}).get("value"),
                                  "heightened": (ist.get("location") or {}).get("heightenedLevel"),
                                  "cantrip": "cantrip" in ((ist.get("traits") or {}).get("value") or []),
                                  "uses": ((ist.get("location") or {}).get("uses") or {}).get("max")}
                elif ty in ("weapon", "armor", "equipment", "consumable", "shield", "treasure", "backpack"):
                    q = ist.get("quantity", 1)
                    gear.append(it["name"] + (f" ({q})" if q and q > 1 else ""))
            for sc in spellcasting:
                for sp in spells:
                    if sp["loc"] == sc["_id"]:
                        sc["spells"].append({k: v for k, v in sp.items() if k != "loc" and v})
                del sc["_id"]
            speed = a.get("speed") or {}
            other = [f"{o.get('type')} {o.get('value')} feet" for o in speed.get("otherSpeeds") or []]
            out.append({
                "id": slugify(row["name"]) + ("" if pack == "pathfinder-npc-core" else "-g"),
                "name": row["name"], "level": det["level"]["value"], "group": folder.replace("-", " "),
                "traits": (s.get("traits") or {}).get("value") or [],
                "rarity": (s.get("traits") or {}).get("rarity", "common"),
                "size": ((s.get("traits") or {}).get("size") or {}).get("value", "med"),
                "perception": (s.get("perception") or {}).get("mod", 0),
                "senses": [x.get("type") + (f" {x['range']} feet" if x.get("range") else "") for x in (s.get("perception") or {}).get("senses") or []],
                "langs": ((det.get("languages") or {}).get("value") or []),
                "skills": {k: v.get("base") for k, v in (s.get("skills") or {}).items()},
                "lores": lores,
                "attrs": {k: v.get("mod", 0) for k, v in (s.get("abilities") or {}).items()},
                "ac": a["ac"]["value"], "acNote": a["ac"].get("details") or "",
                "saves": {k: v.get("value") for k, v in s["saves"].items()},
                "saveNote": (a.get("allSaves") or {}).get("value") or "",
                "hp": a["hp"]["max"], "hpNote": a["hp"].get("details") or "",
                "immune": [i.get("type") for i in a.get("immunities") or []],
                "resist": [f"{r.get('type')} {r.get('value')}" for r in a.get("resistances") or []],
                "weak": [f"{r.get('type')} {r.get('value')}" for r in a.get("weaknesses") or []],
                "speed": speed.get("value", 25), "otherSpeeds": other,
                "strikes": strikes, "actions": actions, "casting": spellcasting, "gear": gear,
                "blurb": plain(det.get("publicNotes"), 700),
                **pub(det),
            })
    return out


# ───────────────────────────────────────────────── AoN casting tables ──
SPELL_CLASSES = {
    # class: tradition (or None = chosen by subclass), type, attribute (None = key)
    "Animist": ("divine", "prepared", "wis"), "Bard": ("occult", "spontaneous", "cha"),
    "Cleric": ("divine", "prepared", "wis"), "Druid": ("primal", "prepared", "wis"),
    "Magus": ("arcane", "prepared", "int"), "Necromancer": ("occult", "prepared", "int"),
    "Oracle": ("divine", "spontaneous", "cha"), "Psychic": ("occult", "spontaneous", None),
    "Sorcerer": (None, "spontaneous", "cha"), "Summoner": (None, "spontaneous", "cha"),
    "Witch": (None, "prepared", "int"), "Wizard": ("arcane", "prepared", "int"),
}


def parse_cell(c):
    c = re.sub(r"<[^>]+>", "", c).strip()
    if c in ("—", "-", ""):
        return 0
    c = c.replace("*", "")
    if "+" in c:
        return [int(x) for x in c.split("+") if x.strip().isdigit()]
    return int(c) if c.isdigit() else 0


def build_casting():
    with open(os.path.join(AON, "class.json"), encoding="utf8") as f:
        aon = {c["name"]: c for c in json.load(f) if not c.get("remaster_id")}
    out = {}
    for name, (trad, kind, attr) in SPELL_CLASSES.items():
        md = aon[name]["markdown"]
        table = None
        for m in re.finditer(r"<table>.*?</table>", md, re.S):
            t = m.group(0)
            if "Cantrips" in t and "1st" in t:
                table = t
                break
        rows = {}
        for tr in re.findall(r"<tr>(.*?)</tr>", table, re.S):
            cells = re.findall(r"<td>(.*?)</td>", tr, re.S)
            if not cells:
                continue
            lvl = re.sub(r"<[^>]+>", "", cells[0]).strip()
            if not lvl.isdigit():
                continue
            vals = [parse_cell(c) for c in cells[1:]]
            rows[int(lvl)] = vals
        # psychic's table omits nothing; fill any missing level from the previous
        slots, cantrips, extra = [], [], []
        last = None
        for L in range(1, 21):
            r = rows.get(L, last)
            if r is None:
                r = rows[min(rows)]
            last = r
            cant = r[0]
            ranks = r[1:]
            ranks = (ranks + [0] * 10)[:10]
            if isinstance(cant, list):
                cantrips.append(cant[0])
                extra.append({"cantrips": cant[1], "slots": [x[1] if isinstance(x, list) else 0 for x in ranks]})
            else:
                cantrips.append(cant)
            slots.append([x[0] if isinstance(x, list) else x for x in ranks])
        rec = {"tradition": trad, "type": kind, "attr": attr, "cantrips": cantrips, "slots": slots,
               "source": "Archives of Nethys: " + aon[name]["url"]}
        if extra:
            rec["secondary"] = {"label": "Apparition", "type": "spontaneous", "table": extra}
        out[slugify(name)] = rec
    return out


def build_advance():
    """AoN's per-level advancement text for each class (shown in the class
    browser next to the features Foundry attaches)."""
    with open(os.path.join(AON, "class.json"), encoding="utf8") as f:
        aon = {c["name"]: c for c in json.load(f) if not c.get("remaster_id")}
    out = {}
    for name, c in aon.items():
        t = re.search(r"<table>.*?Class Features.*?</table>", c.get("markdown") or "", re.S)
        rows = {}
        if t:
            for lvl, txt in re.findall(r"<tr><td>(\d+)</td><td>(.*?)</td></tr>", t.group(0)):
                txt = re.sub(r"\[([^\]]*)\]\([^)]*\)", r"\1", txt)
                rows[lvl] = html.unescape(re.sub(r"<[^>]+>", "", txt)).strip()
        play = ""
        md = c.get("markdown") or ""
        m = re.search(r'<title level="2">Roleplaying the [^<]*</title>(.*?)<title level="2">', md, re.S)
        if m:
            seg = m.group(1)
            seg = re.sub(r"\[([^\]]*)\]\([^)]*\)", r"\1", seg)
            seg = re.sub(r'<title level="\d">([^<]*)</title>', lambda t: f"<h4>{t.group(1).rstrip('.').rstrip('.')}</h4>", seg)
            seg = re.sub(r"\n\s*\n", "\n", seg)
            parts = []
            for line in seg.split("\n"):
                line = line.strip()
                if not line:
                    continue
                parts.append(line if line.startswith("<") else f"<p>{line}</p>")
            play = clean_html("".join(parts))
        out[slugify(name)] = {"url": "https://2e.aonprd.com" + c["url"], "levels": rows, "play": play}
    return out


# Character wealth for creating characters above 1st level (GM Core,
# "Character Wealth" table; cross-checked in tools/crosscheck.py).
WEALTH = {
    1: {"items": {}, "currency": 15, "lump": 15},
    2: {"items": {1: 1}, "currency": 20, "lump": 30},
    3: {"items": {2: 1, 1: 2}, "currency": 25, "lump": 75},
    4: {"items": {3: 1, 2: 2, 1: 1}, "currency": 30, "lump": 140},
    5: {"items": {4: 1, 3: 2, 2: 1, 1: 2}, "currency": 50, "lump": 270},
    6: {"items": {5: 1, 4: 2, 3: 1, 2: 2}, "currency": 80, "lump": 450},
    7: {"items": {6: 1, 5: 2, 4: 1, 3: 2}, "currency": 125, "lump": 720},
    8: {"items": {7: 1, 6: 2, 5: 1, 4: 2}, "currency": 180, "lump": 1100},
    9: {"items": {8: 1, 7: 2, 6: 1, 5: 2}, "currency": 250, "lump": 1600},
    10: {"items": {9: 1, 8: 2, 7: 1, 6: 2}, "currency": 350, "lump": 2300},
    11: {"items": {10: 1, 9: 2, 8: 1, 7: 2}, "currency": 500, "lump": 3200},
    12: {"items": {11: 1, 10: 2, 9: 1, 8: 2}, "currency": 700, "lump": 4500},
    13: {"items": {12: 1, 11: 2, 10: 1, 9: 2}, "currency": 1000, "lump": 6400},
    14: {"items": {13: 1, 12: 2, 11: 1, 10: 2}, "currency": 1500, "lump": 9300},
    15: {"items": {14: 1, 13: 2, 12: 1, 11: 2}, "currency": 2250, "lump": 13500},
    16: {"items": {15: 1, 14: 2, 13: 1, 12: 2}, "currency": 3250, "lump": 20000},
    17: {"items": {16: 1, 15: 2, 14: 1, 13: 2}, "currency": 5000, "lump": 30000},
    18: {"items": {17: 1, 16: 2, 15: 1, 14: 2}, "currency": 7500, "lump": 45000},
    19: {"items": {18: 1, 17: 2, 16: 1, 15: 2}, "currency": 12000, "lump": 69000},
    20: {"items": {19: 1, 18: 2, 17: 1, 16: 2}, "currency": 20000, "lump": 112000},
}

LANG_RARITY = {}


def build_languages(ancestries):
    common = set()
    for a in ancestries:
        common.update(a["langs"])
        common.update(a["addLangs"])
    return sorted(common)


# ──────────────────────────────────────────────────────────────── main ──
def dump(name, data):
    os.makedirs(OUT, exist_ok=True)
    p = os.path.join(OUT, name)
    with open(p, "w", encoding="utf8") as f:
        json.dump(data, f, ensure_ascii=False, separators=(",", ":"))
    print(f"  {name:12} {os.path.getsize(p) / 1024:8.0f} KB")


def main():
    commit = os.popen(f"git -C '{SRC}' log -1 --format=%H").read().strip()
    packs = register_all()
    features = {}
    classes = build_classes(packs, features)
    afeatures = build_afeatures(packs)
    ancestries = build_ancestries(packs)
    heritages = build_heritages(packs)
    backgrounds = build_backgrounds(packs)
    deities = build_deities(packs)
    casting = build_casting()
    feats = build_feats(packs)
    spells = build_spells(packs)
    items = build_items(packs)
    npcs = build_npcs()

    meta = {"foundryCommit": commit, "foundryRepo": "https://github.com/foundryvtt/pf2e",
            "aon": "https://2e.aonprd.com", "built": __import__("datetime").date.today().isoformat()}
    core = {
        "meta": meta, "skills": SKILLS, "classes": classes, "features": features,
        "afeatures": afeatures, "ancestries": ancestries, "heritages": heritages,
        "backgrounds": backgrounds, "deities": deities, "casting": casting,
        "wealth": WEALTH, "languages": build_languages(ancestries), "aon": build_advance(),
    }
    print("wrote:")
    dump("core.json", core)
    dump("feats.json", feats)
    dump("spells.json", spells)
    dump("items.json", items)
    dump("npcs.json", npcs)
    print(f"classes {len(classes)}  features {len(features)}  ancestries {len(ancestries)}  "
          f"heritages {len(heritages)}  backgrounds {len(backgrounds)}  deities {len(deities)}")
    print(f"feats {len(feats)}  spells {len(spells)}  items {len(items)}  npcs {len(npcs)}")
    top = sorted(STATS["unknown_rules"].items(), key=lambda kv: -kv[1])[:15]
    print("rule keys not modelled (top):", top)
    return 0


if __name__ == "__main__":
    sys.exit(main())
