# Wayfinder — a Pathfinder Second Edition character forge

A single-file, local-first tool for **Pathfinder 2e (Remaster)** with three jobs:

| Section | What it does |
|---|---|
| **Classes** | Browse all 29 classes: how each plays, starting proficiencies, a level 1–20 table (features, proficiency changes computed by the rules engine, and AoN's own table beside it), every subclass option, every class feat, and spell slots for casters. Each page has **Build** and **Roll** buttons. |
| **Create** | A step-by-step builder for levels 1–20: ancestry & heritage → background → class & subclass → attribute boosts → skills & languages → feats → spells → equipment → personality → sheet. A live checklist says what's illegal or still open. |
| **Roll** | Seeded random characters and NPCs built with the full player rules (pick level, class, ancestry, occupation, rarity, party size), with per-section rerolls and permalinks. Or a ready-made **NPC Core** stat block (277 NPCs) with the elite/weak adjustment applied. Or **Loot**: random weapons and armor (see below). |

Open [`index.html`](index.html) in a browser. That's the whole install: no server, no account, nothing leaves the browser. Characters save to `localStorage`, export as JSON or Markdown, and print as an ink-on-paper sheet.

> **Unofficial fan tool.** Pathfinder is a trademark of Paizo Inc.; this project is not affiliated with or endorsed by Paizo. Rules text is Paizo's, published under the ORC License (OGL 1.0a for legacy material).

## How it stays correct

The architecture follows the same rule as `../dnd_encounter`:

> Make legal choices first, derive every statistic from those choices, then validate independently.

- A **build** stores only choices: boosts, skill picks, feats, gear, and so on. `derive()` (`src/js/20-rules.js`) computes every number. Each number carries its breakdown, so clicking AC, a save or a Strike shows where it comes from.
- **`validate()`** (`src/js/40-validate.js`) checks legality without using the generator. It checks boost steps and the +4 cap, heritage/ancestry pairing, skill counts and duplicates, and rebuilds the rank at each skill increase's own level. It also checks feat slots and categories, prerequisites, the spell list and counts, the budget, rune levels, Bulk, and holy/unholy causes against the deity's sanctification.
- **The level-1 audit** (`tools/test-level1.mjs`) re-checks generated 1st-level characters without the engine's helpers. It compares every class with a hand-transcribed table of published starting proficiencies, then recomputes each character's boosts, HP, AC, saves, Perception, class DC, skills, Strikes, feats, languages, spells, coins and Bulk from the raw data. Mutation tests break characters on purpose to prove it notices.
- **The generator** (`src/js/55-generator.js`) only picks among legal options. Each part draws from its own named RNG stream, so rerolling feats leaves the name, boosts and gear bit-for-bit identical. The same seed and settings always reproduce the same character. It never picks a feat whose prerequisite it can't verify.
- **Rule elements** from the source data are compiled into a small effect vocabulary that the engine interprets. This covers proficiency upgrades, flat modifiers, senses, speeds, grants, choices, and weapon-group masteries such as Fighter Weapon Mastery. Anything not understood is flagged "apply by hand" instead of guessed.

## Data sources

| What | Source |
|---|---|
| Classes, class features, ancestries, heritages, backgrounds, deities, 6,486 feats, 2,036 spells, 6,005 items, NPC Core stat blocks | The officially licensed [Foundry VTT PF2e system](https://github.com/foundryvtt/pf2e) packs (commit recorded in the page footer and `data/core.json`) |
| Spell-slot tables per class, character wealth for higher-level starts, elite/weak adjustments, class "Playing a …" text, advancement tables | [Archives of Nethys](https://2e.aonprd.com/Rules.aspx), via its public search index |
| Rules framework | `pathfinder_2e_rules_reference.md` (this folder) |

### Cross-check against Archives of Nethys

`tools/crosscheck.py` compares the Foundry-derived data with AoN record by record: class HP, key attributes, all starting proficiencies and the per-level feature table; ancestry HP, Speed, size, boosts and flaws; background skills and boosts; feat levels; spell ranks and traditions; weapon, armor and shield statistics; deity fonts and skills; and the wealth table.

**13,469 values compared; 116 disagree (99.1% agreement).** Every disagreement is listed in [`tools/crosscheck-report.md`](tools/crosscheck-report.md) rather than silently "fixed". Most are naming differences, such as Foundry's "Perception Mastery" versus AoN's "Vigilant Senses", or two different feats sharing a name. A handful are real source differences, such as several deities' divine fonts.

### Where the reference file and AoN differ

The reference file says the magus keeps only its two highest ranks of slots. That's the legacy rule. AoN's Remaster magus table gives two slots in every rank, and the app follows AoN.

## Loot generator

**Roll → Loot** makes random weapons and armor, in the spirit of `../bork_items` and `../souls-dnd-items`, but built from the real item data:

| Quality | What you get |
|---|---|
| **Mundane** | A base weapon or armor (273 weapons, 37 armors) |
| **Magic** | Fundamental runes only (potency, striking or resilient), the best the item level allows, sometimes one grade lower |
| **Rare** | Fundamentals plus 1 to *potency* property runes, with a generated name ("Rime Fang") over the rules name ("+2 greater striking frost longsword") |
| **Legendary** | A published specific magic weapon or armor (Frost Brand, Holy Avenger…) |

Toggle any mix of tiers, choose weapons, armor or both, an item-level cap (0–20), the rarity allowed, and 1/3/5/10 items. Price is the base price plus each rune's own price. Item level is the highest component, and rarity is the rarest. Rune restrictions are enforced: melee-only, slashing-only, thrown, bludgeoning, holy xor unholy, light/heavy/metal armor, and one rune per family. "Quality" here is a Diablo-style layer; every item still shows its real Pathfinder rarity trait.

**Curses** (Off / Sometimes / Always): a legendary roll may come out as one of the 17 published cursed weapons and armors (Meloth's Lifedrinker, Medusa Armor…). Every other curse comes from a **homebrew** table of 22 curses written in Remaster terms: conditions, level-based DCs from the GM Core table, and a counteract rank of half the item level. They're labelled homebrew on the card. Curses sit behind a collapsed "GM eyes only" panel so the screen can face the table. Each item has its own seed and named streams, so you can reroll its base item, runes, curse or name separately, and links reproduce the hoard exactly.

## Known gaps and judgement calls

- **Situational modifiers aren't applied**: rage damage, conditional bonuses and the like. The sheet lists them under "situational modifiers" so you can see they exist.
- **Companions aren't statted**: animal companions, familiars, eidolons, construct innovations and thralls. The features are listed with their rules text.
- **Some class systems are recorded but not computed in depth**: kineticist gates and impulses, exemplar ikons, commander tactics, thaumaturge implements beyond the first choice, and alchemist formulas.
- **Spells**: repertoire and spellbook sizes are modelled. The wizard's curriculum slot is noted rather than counted, and heightening is up to you.
- **Prerequisites**: about 85% are mechanically checkable (feat names, skill ranks, attributes, class features, subclasses, "A or B"). The rest show "check with GM" in the creator, and the generator never picks them.
- **Equipment**: fundamental runes are priced from the item data. Property runes and specific magic items can be bought as items, but their effects aren't automated.
- **Languages**: common and regional languages are offered freely; anything else is flagged as needing GM access.
- **Beginner Box duplicates** (heritages marked "(BB)") are hidden unless you show uncommon options.
- **NPC elite/weak** adjustments change every number in the stat block, including numbers in the save and AC notes. Damage written inside ability text isn't changed, and the block says so.

## Project layout

```
index.html              the built single-file app (data gzip+base64 inline; ~4.4 MB)
src/head.html, body.html, styles.css
src/js/
  00-core.js            namespace, seeded RNG streams, formatting, expression evaluator
  10-data.js            data loading and indices
  20-rules.js           derive(): every statistic from a build
  30-prereq.js          feat prerequisite checker (ok / fail / unknown)
  40-validate.js        independent legality check
  50-names.js           original name & personality tables, NPC occupations
  55-generator.js       seeded random builds, gear buying, NPC Core picking/adjusting
  57-loot.js            seeded random weapons & armor: quality tiers, runes, curses
  60-sheet.js           sheet / stat block HTML and Markdown
  70-ui.js … 90-app.js  UI: browser, creator, roller, saved characters, routing
data/                   compiled JSON (core, feats, spells, items, npcs)
tools/
  build_data.py         Foundry packs + AoN cache -> data/*.json
  fetch_aon.py          refresh the AoN cache (tools/cache/aon)
  crosscheck.py         Foundry vs AoN comparison -> crosscheck-report.md
  build.py              src/ + data/ -> index.html
  test.mjs, load.mjs    headless engine tests
  test-level1.mjs       independent audit of generated level-1 characters
```

### Rebuilding

```sh
# only when refreshing sources (tools/cache is not committed):
git clone --depth 1 --filter=blob:none --sparse https://github.com/foundryvtt/pf2e.git tools/cache/pf2e-src
git -C tools/cache/pf2e-src sparse-checkout set --no-cone packs/pf2e/{ancestries,ancestry-features,backgrounds,class-features,classes,deities,equipment,feats,heritages,spells,pathfinder-npc-core,npc-gallery}
python3 -I tools/fetch_aon.py
python3 -I tools/build_data.py

python3 -I tools/crosscheck.py
python3 -I tools/build.py     # regenerate index.html
node tools/test.mjs           # 68 assertions, incl. 710 generated characters (quick: node tools/test.mjs quick)
node tools/test-level1.mjs    # level-1 audit: ~2,270 generated characters re-checked against the starting rules (quick / verbose / dump)
```

`index.html` and `data/` are committed, so none of this is needed just to use the app.
