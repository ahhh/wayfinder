#!/usr/bin/env python3
"""Cache Archives of Nethys records used to cross-check the Foundry-derived data.

    python3 -I tools/fetch_aon.py

Queries the public search index that https://2e.aonprd.com itself uses and
writes one JSON file per category into tools/cache/aon/. Only public game
records are requested; nothing about the user is sent.
"""
import json
import os
import sys
import urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "tools", "cache", "aon")
URL = "https://elasticsearch.aonprd.com/aon/_search"

# category -> fields to keep (None = everything)
CATEGORIES = {
    "class": None,
    "ancestry": ["name", "hp", "size", "speed", "attribute", "attribute_flaw", "rarity",
                 "language", "vision", "remaster_id", "legacy_id", "source", "url", "trait"],
    "heritage": ["name", "ancestry", "rarity", "remaster_id", "legacy_id", "source", "url", "summary"],
    "background": ["name", "attribute", "skill", "feat", "rarity", "remaster_id",
                   "legacy_id", "source", "url"],
    "feat": ["name", "level", "trait", "prerequisite", "actions", "rarity",
             "remaster_id", "legacy_id", "source", "url"],
    "spell": ["name", "level", "trait", "tradition", "actions", "rarity", "spell_type",
              "remaster_id", "legacy_id", "source", "url", "range", "area", "target",
              "duration", "saving_throw"],
    "equipment": ["name", "level", "price", "bulk", "trait", "rarity", "item_category",
                  "item_subcategory", "remaster_id", "legacy_id", "source", "url"],
    "weapon": ["name", "level", "price", "bulk", "trait", "rarity", "damage", "damage_die",
               "damage_type", "hands", "weapon_category", "weapon_group", "range",
               "reload", "remaster_id", "legacy_id", "source", "url"],
    "armor": ["name", "level", "price", "bulk", "trait", "rarity", "ac", "dex_cap",
              "check_penalty", "speed_penalty", "strength", "armor_category",
              "armor_group", "remaster_id", "legacy_id", "source", "url"],
    "shield": ["name", "level", "price", "bulk", "rarity", "ac", "hardness", "hp",
               "speed_penalty", "remaster_id", "legacy_id", "source", "url"],
    "deity": ["name", "domain", "favored_weapon", "skill", "attribute", "divine_font",
              "sanctification", "remaster_id", "legacy_id", "source", "url"],
    "class-feature": ["name", "level", "trait", "remaster_id", "legacy_id", "source", "url"],
}


def query(category, fields, after=None):
    body = {
        "size": 2000,
        "query": {"bool": {"filter": [{"term": {"category": category}}]}},
        "sort": [{"id.keyword": "asc"}],
    }
    if fields:
        body["_source"] = fields + ["id"]
    if after:
        body["search_after"] = after
    req = urllib.request.Request(
        URL, data=json.dumps(body).encode(), headers={
            "Content-Type": "application/json",
            "User-Agent": "pf2e-character-forge-crosscheck/1.0",
        })
    with urllib.request.urlopen(req, timeout=60) as r:
        return json.load(r)["hits"]["hits"]


RULE_DOCS = ["rules-2662", "rules-3358", "rules-3359"]  # wealth; NPC Core elite / weak adjustments


def fetch_rules():
    body = {"size": len(RULE_DOCS), "_source": ["id", "name", "url", "markdown"],
            "query": {"terms": {"id.keyword": RULE_DOCS}}}
    req = urllib.request.Request(URL, data=json.dumps(body).encode(), headers={
        "Content-Type": "application/json", "User-Agent": "pf2e-character-forge-crosscheck/1.0"})
    with urllib.request.urlopen(req, timeout=60) as r:
        rows = [h["_source"] for h in json.load(r)["hits"]["hits"]]
    with open(os.path.join(OUT, "rules.json"), "w", encoding="utf8") as f:
        json.dump(rows, f, ensure_ascii=False)
    print(f"{'rules':14} {len(rows):6}")


def main():
    os.makedirs(OUT, exist_ok=True)
    cats = sys.argv[1:] or list(CATEGORIES) + ["rules"]
    if "rules" in cats:
        cats.remove("rules")
        fetch_rules()
    for cat in cats:
        rows, after = [], None
        while True:
            hits = query(cat, CATEGORIES[cat], after)
            if not hits:
                break
            rows += [h["_source"] for h in hits]
            after = hits[-1]["sort"]
        with open(os.path.join(OUT, f"{cat}.json"), "w", encoding="utf8") as f:
            json.dump(rows, f, ensure_ascii=False)
        print(f"{cat:14} {len(rows):6}")


if __name__ == "__main__":
    main()
