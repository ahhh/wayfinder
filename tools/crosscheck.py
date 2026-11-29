#!/usr/bin/env python3
"""Cross-check the compiled data (data/*.json, from Foundry VTT) against the
cached Archives of Nethys records (tools/cache/aon, from tools/fetch_aon.py).

    python3 -I tools/crosscheck.py          # writes tools/crosscheck-report.md

Two independent sources agreeing is the evidence the numbers are right. Every
disagreement is listed in the report rather than silently "fixed": some are
real errata differences between the sources, most are naming differences.
"""
import json
import os
import re
import sys
from collections import defaultdict

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA = os.path.join(ROOT, "data")
AON = os.path.join(ROOT, "tools", "cache", "aon")

RANK = {"untrained": 0, "trained": 1, "expert": 2, "master": 3, "legendary": 4}
ATTR = {"strength": "str", "dexterity": "dex", "constitution": "con", "intelligence": "int",
        "wisdom": "wis", "charisma": "cha", "free": "free"}


def load(path):
    with open(path, encoding="utf8") as f:
        return json.load(f)


def norm(s):
    s = (s or "").lower().replace("’", "'")
    s = re.sub(r"\s*\((remaster|legacy)\)", "", s)
    return re.sub(r"[^a-z0-9]+", " ", s).strip()


def aon_index(cat):
    rows = load(os.path.join(AON, f"{cat}.json"))
    idx = defaultdict(list)
    for r in rows:
        idx[norm(r.get("name"))].append(r)
    return idx


def pick(cands, remaster):
    """Choose the AoN record for the same edition as ours."""
    if not cands:
        return None
    cur = [c for c in cands if not c.get("remaster_id")]
    leg = [c for c in cands if c.get("remaster_id")]
    if remaster:
        return (cur or leg)[0]
    return (leg or cur)[0]


class Report:
    def __init__(self):
        self.sections = []

    def section(self, title, checked, issues, note=""):
        self.sections.append((title, checked, issues, note))

    def write(self, path):
        total_checked = sum(s[1] for s in self.sections)
        total_issues = sum(len(s[2]) for s in self.sections)
        lines = ["# Cross-check: Foundry VTT data vs Archives of Nethys", "",
                 f"{total_checked} values compared, {total_issues} disagreements.", "",
                 "| Area | Compared | Disagreements |", "|---|---:|---:|"]
        for t, c, i, _ in self.sections:
            lines.append(f"| {t} | {c} | {len(i)} |")
        for t, c, i, note in self.sections:
            lines += ["", f"## {t}", ""]
            if note:
                lines += [note, ""]
            if not i:
                lines.append("All compared values agree.")
            for x in i[:400]:
                lines.append(f"- {x}")
            if len(i) > 400:
                lines.append(f"- … {len(i) - 400} more")
        with open(path, "w", encoding="utf8") as f:
            f.write("\n".join(lines) + "\n")
        return total_checked, total_issues


def check_classes(core, rep):
    aon = aon_index("class")
    issues, n = [], 0
    for c in core["classes"]:
        a = pick(aon.get(norm(c["name"])), True)
        if not a:
            issues.append(f"{c['name']}: not found on AoN")
            continue
        n += 1
        if a.get("hp") != c["hp"]:
            issues.append(f"{c['name']}: HP {c['hp']} vs AoN {a.get('hp')}")
        akeys = sorted(ATTR[x.lower()] for x in a.get("attribute") or [] if x.lower() in ATTR)
        n += 1
        if akeys != sorted(c["keys"]):
            issues.append(f"{c['name']}: key attributes {c['keys']} vs AoN {akeys}")
        for ours, theirs in (("perception", "perception_proficiency"),):
            n += 1
            if RANK.get((a.get(theirs) or "").lower()) != c["perception"]:
                issues.append(f"{c['name']}: Perception rank {c['perception']} vs AoN {a.get(theirs)}")
        for k, t in (("fort", "fortitude_proficiency"), ("refl", "reflex_proficiency"), ("will", "will_proficiency")):
            n += 1
            if RANK.get((a.get(t) or "").lower()) != c["saves"][k]:
                issues.append(f"{c['name']}: {k} rank {c['saves'][k]} vs AoN {a.get(t)}")
        # weapon/armor lines
        for line in a.get("attack_proficiency") or []:
            m = re.match(r"(\w+) in (simple|martial|advanced) weapons", line)
            m2 = re.match(r"(\w+) in unarmed attacks", line)
            if m:
                n += 1
                if RANK[m.group(1).lower()] != c["attacks"].get(m.group(2)):
                    issues.append(f"{c['name']}: {m.group(2)} weapons rank {c['attacks'].get(m.group(2))} vs AoN '{line}'")
            elif m2:
                n += 1
                if RANK[m2.group(1).lower()] != c["attacks"].get("unarmed"):
                    issues.append(f"{c['name']}: unarmed rank {c['attacks'].get('unarmed')} vs AoN '{line}'")
        for line in a.get("defense_proficiency") or []:
            m = re.match(r"(\w+) in (light|medium|heavy) armor", line)
            if re.match(r"(\w+) in all armor", line):
                r = RANK[line.split()[0].lower()]
                n += 1
                if any(c["defenses"].get(k) != r for k in ("light", "medium", "heavy")):
                    issues.append(f"{c['name']}: armor ranks {c['defenses']} vs AoN '{line}'")
            elif m:
                n += 1
                if RANK[m.group(1).lower()] != c["defenses"].get(m.group(2)):
                    issues.append(f"{c['name']}: {m.group(2)} armor rank {c['defenses'].get(m.group(2))} vs AoN '{line}'")
            elif "unarmored defense" in line:
                n += 1
                if RANK[line.split()[0].lower()] != c["defenses"].get("unarmored"):
                    issues.append(f"{c['name']}: unarmored rank {c['defenses'].get('unarmored')} vs AoN '{line}'")
        for line in a.get("skill_proficiency") or []:
            m = re.search(r"equal to (\d+) plus your Intelligence", line)
            if m:
                n += 1
                if int(m.group(1)) != c["skills"]["additional"]:
                    issues.append(f"{c['name']}: additional skills {c['skills']['additional']} vs AoN '{line}'")
        # advancement table: does each AoN feature name appear at the same level?
        md = a.get("markdown") or ""
        t = re.search(r"<table>.*?Class Features.*?</table>", md, re.S)
        if t:
            ours = defaultdict(set)
            for f in c["features"]:
                if f.get("id") and f["id"] in core["features"]:
                    ours[f["level"]].add(norm(core["features"][f["id"]]["name"]))
            generic = {"ancestry and background", "attribute boosts", "initial proficiencies", "skill feat",
                       "skill increase", "general feat", "ancestry feat", "class feat"}
            for tr in re.findall(r"<tr><td>(\d+)</td><td>(.*?)</td></tr>", t.group(0)):
                lvl = int(tr[0])
                for name in re.split(r",\s*", re.sub(r"<[^>]+>|\[|\]\([^)]*\)", "", tr[1])):
                    nn = norm(name)
                    if not nn or nn in generic or nn.endswith(" feat") or re.match(r"\w+ rank spells", nn):
                        continue
                    n += 1
                    base = re.sub(r"\s+(\d+d\d+|\+\d+ feet|\d+ \(\d+d\d+\)|\d+)$", "", nn)
                    scaling = base != nn and any(base in o for L, st in ours.items() if L <= lvl for o in st)
                    hit = scaling or any(nn == o or nn in o or o in nn for o in ours[lvl])
                    if not hit:
                        elsewhere = [L for L, s in ours.items() if any(nn == o or nn in o or o in nn for o in s)]
                        issues.append(f"{c['name']} L{lvl}: AoN feature '{name.strip()}' "
                                      + (f"is at level {elsewhere} in our data" if elsewhere else "has no matching feature in our data"))
    rep.section("Classes (HP, key attribute, proficiencies, advancement)", n, issues,
                "Advancement compares the feature names in AoN's class table with the class features "
                "Foundry attaches at each level. Names that differ only in wording show up here too.")


def check_ancestries(core, rep):
    aon = aon_index("ancestry")
    issues, n = [], 0
    for x in core["ancestries"]:
        a = pick(aon.get(norm(x["name"])), x["rm"])
        if not a:
            issues.append(f"{x['name']}: not found on AoN")
            continue
        n += 3
        if a.get("hp") != x["hp"]:
            issues.append(f"{x['name']}: HP {x['hp']} vs AoN {a.get('hp')}")
        sp = (a.get("speed") or {}).get("land")
        if sp != x["speed"]:
            issues.append(f"{x['name']}: Speed {x['speed']} vs AoN {sp}")
        sizes = {"tiny": "tiny", "small": "sm", "medium": "med", "large": "lg"}
        if sizes.get((a.get("size") or [""])[0].lower()) != x["size"] and len(a.get("size") or []) == 1:
            issues.append(f"{x['name']}: size {x['size']} vs AoN {a.get('size')}")
        theirs = sorted(ATTR.get(b.lower(), b) for b in a.get("attribute") or [])
        if theirs == ["Two free ability boosts"]:
            theirs = ["free", "free"]
        ours = sorted(b[0] if len(b) == 1 else "free" for b in x["boosts"])
        n += 1
        if theirs != ours:
            issues.append(f"{x['name']}: boosts {ours} vs AoN {theirs}")
        tf = sorted(ATTR.get(b.lower(), b) for b in a.get("attribute_flaw") or [])
        n += 1
        if tf != sorted(x["flaws"]):
            issues.append(f"{x['name']}: flaws {x['flaws']} vs AoN {tf}")
    rep.section("Ancestries (HP, Speed, size, boosts, flaws)", n, issues)


def check_backgrounds(core, rep):
    aon = aon_index("background")
    issues, n, missing = [], 0, 0
    for x in core["backgrounds"]:
        a = pick(aon.get(norm(x["name"])), x["rm"])
        if not a:
            missing += 1
            continue
        theirs = sorted(norm(s) for s in a.get("skill") or [] if "lore" not in s.lower())
        ours = sorted(norm(s) for s in x["skills"])
        for e in x.get("fx") or []:
            if e.get("t") == "choice" and e.get("options"):
                ours = sorted(set(ours) | {norm(o["label"]) for o in e["options"]})
        n += 1
        if theirs and theirs != ours:
            issues.append(f"{x['name']}: trained skills {ours} vs AoN {theirs}")
        tb = sorted(ATTR.get(b.lower(), b) for b in a.get("attribute") or [] if b.lower() in ATTR)
        ob = sorted(x["boosts"][0]) if x["boosts"] and x["boosts"][0] != ["free"] else []
        if tb and ob:
            n += 1
            if tb != ob:
                issues.append(f"{x['name']}: boost options {ob} vs AoN {tb}")
    rep.section("Backgrounds (skills, boosts)", n, issues,
                f"{missing} backgrounds (mostly adventure-specific) had no AoN record with the same name.")


def check_by_name(name, ours, aon_cat, fields, rep, note=""):
    aon = aon_index(aon_cat)
    issues, n, missing = [], 0, 0
    for x in ours:
        a = pick(aon.get(norm(x["name"])), x.get("rm", True))
        if not a:
            missing += 1
            continue
        for label, fo, fa in fields:
            vo, va = fo(x), fa(a)
            if va is None or vo is None:
                continue
            n += 1
            if vo != va:
                issues.append(f"{x['name']}: {label} {vo} vs AoN {va}")
    rep.section(name, n, issues, (note + " " if note else "") + f"{missing} entries had no same-named AoN record.")


def check_wealth(core, rep):
    rules = load(os.path.join(AON, "rules.json"))
    md = next(r["markdown"] for r in rules if r["id"] == "rules-2662")
    issues, n = [], 0
    for tr in re.findall(r"<tr>(.*?)</tr>", md, re.S):
        cells = [re.sub(r"\*|\\", "", c).strip() for c in re.findall(r"<td>(.*?)</td>", tr, re.S)]
        if not cells or not cells[0].isdigit():
            continue
        lvl = cells[0]
        ours = core["wealth"][lvl]
        items = {}
        for m in re.finditer(r"(\d+)(?:st|nd|rd|th):\s*(\d+)", cells[1]):
            items[m.group(1)] = int(m.group(2))
        cur = int(cells[2].replace(",", "").split()[0])
        lump = int(cells[3].replace(",", "").split()[0])
        n += 3
        if {str(k): v for k, v in ours["items"].items()} != items:
            issues.append(f"L{lvl}: permanent items {ours['items']} vs AoN {items}")
        if ours["currency"] != cur:
            issues.append(f"L{lvl}: currency {ours['currency']} vs AoN {cur}")
        if ours["lump"] != lump:
            issues.append(f"L{lvl}: lump sum {ours['lump']} vs AoN {lump}")
    rep.section("Character wealth for higher-level characters (GM Core)", n, issues)


def main():
    core = load(os.path.join(DATA, "core.json"))
    feats = load(os.path.join(DATA, "feats.json"))
    spells = load(os.path.join(DATA, "spells.json"))
    items = load(os.path.join(DATA, "items.json"))
    rep = Report()
    check_classes(core, rep)
    check_ancestries(core, rep)
    check_backgrounds(core, rep)
    check_wealth(core, rep)
    check_by_name("Feats (level)", feats, "feat", [
        ("level", lambda x: x["level"], lambda a: a.get("level")),
    ], rep)
    trad = lambda xs: sorted(t.lower() for t in xs if t.lower() != "elemental") if xs else None
    check_by_name("Spells (rank, traditions)", [s for s in spells if not s.get("focus") and not s.get("ritual")], "spell", [
        ("rank", lambda x: 0 if x.get("cantrip") else x["rank"], lambda a: 0 if "Cantrip" in (a.get("trait") or []) else a.get("level")),
        ("traditions", lambda x: sorted(x["trad"]) or None, lambda a: trad(a.get("tradition"))),
    ], rep)
    weapons = [i for i in items if i["type"] == "weapon" and i["level"] == 0 and i["price"] > 0]
    check_by_name("Weapons (damage die, category, group, hands)", weapons, "weapon", [
        ("damage die", lambda x: int(x["w"]["die"][1:]) if x["w"].get("die") else None, lambda a: a.get("damage_die")),
        ("category", lambda x: x["w"]["cat"], lambda a: (a.get("weapon_category") or "").lower() or None),
        ("group", lambda x: x["w"]["group"], lambda a: (a.get("weapon_group") or "").lower() or None),
        ("price (cp)", lambda x: x["price"], lambda a: a.get("price")),
    ], rep)
    armor = [i for i in items if i["type"] == "armor"]
    check_by_name("Armor (AC, Dex cap, check penalty, Strength)", armor, "armor", [
        ("AC", lambda x: x["a"]["ac"], lambda a: a.get("ac")),
        ("Dex cap", lambda x: x["a"]["dex"], lambda a: a.get("dex_cap")),
        ("check penalty", lambda x: x["a"]["check"] or 0, lambda a: a.get("check_penalty", 0)),
        ("Strength", lambda x: x["a"]["str"] or None, lambda a: a.get("strength") or None),
        ("price (cp)", lambda x: x["price"], lambda a: a.get("price")),
    ], rep)
    shields = [i for i in items if i["type"] == "shield"]
    check_by_name("Shields (AC, Hardness, HP)", shields, "shield", [
        ("AC", lambda x: x["s"]["ac"], lambda a: a.get("ac")),
        ("Hardness", lambda x: x["s"]["hardness"], lambda a: a.get("hardness")),
        ("HP", lambda x: x["s"]["hp"], lambda a: a.get("hp")),
    ], rep)
    check_by_name("Deities (divine font, skill)", core["deities"], "deity", [
        ("font", lambda x: sorted(x["font"]) or None, lambda a: sorted(f.lower() for f in a.get("divine_font") or []) or None),
        ("skill", lambda x: sorted(x["skill"]) or None, lambda a: sorted(s.lower() for s in a.get("skill") or []) or None),
    ], rep)
    out = os.path.join(ROOT, "tools", "crosscheck-report.md")
    n, k = rep.write(out)
    for t, c, i, _ in rep.sections:
        print(f"{t:58} {c:6} compared  {len(i):4} disagree")
    print(f"\n{n} compared, {k} disagreements -> {os.path.relpath(out, ROOT)}")


if __name__ == "__main__":
    sys.exit(main())
