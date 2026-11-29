# Cross-check: Foundry VTT data vs Archives of Nethys

13469 values compared, 116 disagreements.

| Area | Compared | Disagreements |
|---|---:|---:|
| Classes (HP, key attribute, proficiencies, advancement) | 927 | 38 |
| Ancestries (HP, Speed, size, boosts, flaws) | 270 | 2 |
| Backgrounds (skills, boosts) | 1067 | 25 |
| Character wealth for higher-level characters (GM Core) | 60 | 0 |
| Feats (level) | 6376 | 17 |
| Spells (rank, traditions) | 2670 | 4 |
| Weapons (damage die, category, group, hands) | 930 | 11 |
| Armor (AC, Dex cap, check penalty, Strength) | 177 | 1 |
| Shields (AC, Hardness, HP) | 48 | 0 |
| Deities (divine font, skill) | 944 | 18 |

## Classes (HP, key attribute, proficiencies, advancement)

Advancement compares the feature names in AoN's class table with the class features Foundry attaches at each level. Names that differ only in wording show up here too.

- Animist L1: AoN feature 'animist &amp; apparition spellcasting' has no matching feature in our data
- Champion L13: AoN feature 'skill increase weapon mastery' has no matching feature in our data
- Gunslinger L1: AoN feature 'initial deed' has no matching feature in our data
- Inventor L11: AoN feature 'resolve' has no matching feature in our data
- Inventor L13: AoN feature 'Alertness' has no matching feature in our data
- Inventor L17: AoN feature 'juggernaut' has no matching feature in our data
- Investigator L5: AoN feature 'skillful lesson' is at level [3] in our data
- Investigator L7: AoN feature 'skillful lesson' is at level [3] in our data
- Investigator L7: AoN feature 'vigilant senses' has no matching feature in our data
- Investigator L9: AoN feature 'skillful lesson' is at level [3] in our data
- Investigator L11: AoN feature 'skillful lesson' is at level [3] in our data
- Investigator L13: AoN feature 'incredible senses' has no matching feature in our data
- Investigator L13: AoN feature 'skillful lesson' is at level [3] in our data
- Investigator L15: AoN feature 'skillful lesson' is at level [3] in our data
- Investigator L17: AoN feature 'skillful lesson' is at level [3] in our data
- Investigator L19: AoN feature 'skillful lesson' is at level [3] in our data
- Kineticist L1: AoN feature 'Base Kinesis)' has no matching feature in our data
- Monk L7: AoN feature 'incredible movement +15 feet' is at level [3] in our data
- Monk L11: AoN feature 'incredible movement +20 feet' is at level [3] in our data
- Monk L15: AoN feature 'incredible movement +25 feet' is at level [3] in our data
- Monk L19: AoN feature 'incredible movement +30 feet' is at level [3] in our data
- Oracle L13: AoN feature 'premonition’s reflexes' has no matching feature in our data
- Psychic L1: AoN feature 'psi cantrips and psi amps' has no matching feature in our data
- Swashbuckler L5: AoN feature 'precise strike 3 (3d6)' is at level [1] in our data
- Swashbuckler L7: AoN feature 'stylish tricks' is at level [3] in our data
- Swashbuckler L7: AoN feature 'vivacious speed' is at level [3] in our data
- Swashbuckler L9: AoN feature 'precise strike 4 (4d6)' is at level [1] in our data
- Swashbuckler L11: AoN feature 'vivacious speed' is at level [3] in our data
- Swashbuckler L13: AoN feature 'precise strike 5 (5d6)' is at level [1] in our data
- Swashbuckler L15: AoN feature 'stylish tricks' is at level [3] in our data
- Swashbuckler L15: AoN feature 'vivacious speed' is at level [3] in our data
- Swashbuckler L17: AoN feature 'precise strike 6 (6d6)' is at level [1] in our data
- Swashbuckler L19: AoN feature 'vivacious speed' is at level [3] in our data
- Thaumaturge L9: AoN feature 'perception expertise' has no matching feature in our data
- Witch L1: AoN feature 'hexes' has no matching feature in our data
- Witch L6: AoN feature 'Familiar ability' has no matching feature in our data
- Witch L12: AoN feature 'Familiar ability' has no matching feature in our data
- Witch L18: AoN feature 'Familiar ability' has no matching feature in our data

## Ancestries (HP, Speed, size, boosts, flaws)

- Awakened Animal: HP 6 vs AoN None
- Awakened Animal: Speed 5 vs AoN None

## Backgrounds (skills, boosts)

5 backgrounds (mostly adventure-specific) had no AoN record with the same name.

- Corpse Stitcher: trained skills ['medicine', 'risky surgery', 'stitch flesh'] vs AoN ['medicine']
- Second Chance Champion: trained skills ['acrobatics'] vs AoN ['athletics']
- Dreams of Vengeance: trained skills ['athletics', 'blasting beams', 'titan swing'] vs AoN ['athletics']
- Lost Loved One: trained skills ['draining touch', 'ghostly grasp deviant', 'society'] vs AoN ['society']
- Sense of Belonging: trained skills ['eerie flicker', 'sonic dash', 'survival'] vs AoN ['survival']
- Total Power: trained skills ['blasting beams', 'bone spikes', 'intimidation'] vs AoN ['intimidation']
- Wanderlust: trained skills ['nature', 'overclock senses', 'titan swing'] vs AoN ['nature']
- Close Ties: trained skills ['bickering', 'bitter', 'close knit', 'diplomacy', 'family', 'foundling', 'mysterious', 'no adjustment', 'outgoing', 'typical'] vs AoN ['diplomacy']
- Folklore Enthusiast: trained skills ['bickering', 'bitter', 'close knit', 'family', 'foundling', 'mysterious', 'no adjustment', 'outgoing', 'religion', 'typical'] vs AoN ['religion']
- Northridge Scholar: trained skills ['bickering', 'bitter', 'close knit', 'family', 'foundling', 'mysterious', 'no adjustment', 'outgoing', 'society', 'typical'] vs AoN ['society']
- Outskirt Dweller: trained skills ['bickering', 'bitter', 'close knit', 'family', 'foundling', 'mysterious', 'nature', 'no adjustment', 'outgoing', 'typical'] vs AoN ['nature']
- Southbank Traditionalist: trained skills ['bickering', 'bitter', 'close knit', 'crafting', 'family', 'foundling', 'mysterious', 'no adjustment', 'outgoing', 'typical'] vs AoN ['crafting']
- Willowshore Urchin: trained skills ['athletics', 'bickering', 'bitter', 'close knit', 'family', 'foundling', 'mysterious', 'no adjustment', 'outgoing', 'typical'] vs AoN ['athletics']
- Sponsored by a Stranger: trained skills ['dubious knowledge', 'nature', 'occultism', 'quick identification'] vs AoN ['nature', 'occultism']
- Verduran City Folk: trained skills ['multilingual', 'society', 'streetwise'] vs AoN ['society']
- Friend of Greensteeples: trained skills ['deception', 'society'] vs AoN ['deception']
- Gold Falls Regular: trained skills ['performance'] vs AoN ['acrobatics']
- Guest of Sedeq Lodge: trained skills ['arcana', 'religion'] vs AoN ['arcana']
- Chitterwood Refugee: boost options ['cha', 'wis'] vs AoN ['con', 'wis']
- Magical Experiment: trained skills ['enhanced senses', 'occultism', 'resistant skin', 'scent', 'thoughtsense', 'touch telepathy', 'trait acid', 'trait cold', 'trait electricity', 'trait fire', 'trait sonic', 'tremorsense', 'wavesense'] vs AoN ['occultism']
- Mechanical Symbiosis: trained skills ['acrobatics', 'arcana', 'athletics', 'crafting', 'deception', 'diplomacy', 'intimidation', 'medicine', 'nature', 'occultism', 'performance', 'religion', 'society', 'stealth', 'survival', 'thievery'] vs AoN ['arcana']
- Osprey Spellcaster: trained skills ['arcana', 'nature', 'occultism', 'religion'] vs AoN ['acrobatics']
- Archival Assistant: boost options ['con', 'wis'] vs AoN ['int', 'wis']
- Streetfood Vendor: trained skills [] vs AoN ['crafting', 'society']
- Toymaker: trained skills ['artistry', 'blacksmithing', 'crafting', 'glassmaking', 'leatherworking', 'tailoring', 'woodworking'] vs AoN ['crafting']

## Character wealth for higher-level characters (GM Core)

All compared values agree.

## Feats (level)

110 entries had no same-named AoN record.

- Reckless Abandon: level 17 vs AoN 16
- Draconic Scent: level 5 vs AoN 4
- Voice of the Elements: level 5 vs AoN 2
- Practical Magic: level 6 vs AoN 1
- Blade of Law: level 12 vs AoN 10
- Basic Magus Spellcasting: level 6 vs AoN 4
- Sixth Pillar Mastery: level 14 vs AoN 16
- Touch Focus: level 16 vs AoN 14
- Death from Above: level 8 vs AoN 16
- Feathered Flechettes: level 6 vs AoN 8
- Devoted Focus: level 10 vs AoN 12
- Uplifting Winds: level 12 vs AoN 16
- Dual-Weapon Reload: level 1 vs AoN 4
- Jellyfish Stance: level 8 vs AoN 6
- Remote Detonation: level 1 vs AoN 8
- Know-It-All: level 8 vs AoN 10
- Animal Soul Siblings: level 5 vs AoN 1

## Spells (rank, traditions)

0 entries had no same-named AoN record.

- Glowing Trail: rank 0 vs AoN 1
- Guiding Star: traditions ['divine', 'primal'] vs AoN ['divine', 'occult', 'primal']
- Unending Tears: traditions ['arcane', 'primal'] vs AoN ['arcane', 'occult']
- Incarnate Draconic Legion: traditions ['arcane'] vs AoN ['arcane', 'divine', 'occult', 'primal']

## Weapons (damage die, category, group, hands)

15 entries had no same-named AoN record.

- Alchemical Crossbow: group crossbow vs AoN bow
- Chakri: damage die 6 vs AoN 4
- Chakri: category martial vs AoN advanced
- Chakri: price (cp) 20 vs AoN 2
- Donchak: damage die 6 vs AoN 8
- Feng Huo Lun: damage die 4 vs AoN 6
- Gakgung: price (cp) 200 vs AoN 600
- Panabas: group axe vs AoN sword
- Rotary Bow: group crossbow vs AoN bow
- Taw Launcher: group crossbow vs AoN bow
- Tri-bladed Katar: group knife vs AoN brawling

## Armor (AC, Dex cap, check penalty, Strength)

185 entries had no same-named AoN record.

- Lattice Armor: price (cp) 600 vs AoN 900

## Shields (AC, Hardness, HP)

110 entries had no same-named AoN record.

All compared values agree.

## Deities (divine font, skill)

7 entries had no same-named AoN record.

- Scal: font ['harm', 'heal'] vs AoN ['harm']
- Shelyn: skill ['crafting', 'performance'] vs AoN ['crafting']
- Cormion: font ['heal'] vs AoN ['harm', 'heal']
- Cixyron: font ['harm', 'heal'] vs AoN ['harm']
- Ketephys: font ['harm', 'heal'] vs AoN ['heal']
- Uskyeria: font ['heal'] vs AoN ['harm', 'heal']
- Ylimancha: font ['harm', 'heal'] vs AoN ['heal']
- Thremyr: skill ['athletics'] vs AoN ['religion']
- Telvrys: font ['heal'] vs AoN ['harm']
- Imot: font ['harm', 'heal'] vs AoN ['harm']
- Vavaalrav: font ['harm', 'heal'] vs AoN ['heal']
- Lissala: font ['harm'] vs AoN ['harm', 'heal']
- Thamir: font ['harm', 'heal'] vs AoN ['harm']
- Treerazer: font ['harm', 'heal'] vs AoN ['harm']
- The Enlightened Scholar's Path: skill ['performance'] vs AoN ['lore']
- Srikalis, Sritaming, and Sribaril: font ['harm'] vs AoN ['heal']
- Umarik: font ['heal'] vs AoN ['harm']
- Diomazul: font ['harm'] vs AoN ['harm', 'heal']
