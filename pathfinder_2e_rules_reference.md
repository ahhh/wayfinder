# Pathfinder Second Edition — Mechanical Reference

**Rules baseline:** Second Edition Remaster; compatible legacy options and later published classes are identified separately when necessary. This is an independently worded reference, not an official Paizo publication. Names of rules are retained so that cross-references remain usable. Rules-specific terminology and numerical mechanics are not replaced by invented equivalents.

## Scope and source notes

This file documents the shared rules used to create and advance characters, resolve checks, run encounters, cast spells, use equipment, explore, undertake downtime, and construct encounters. It also covers the defining mechanics of all 29 published base classes. It does not contain an individually verified entry for every published feat, spell, ancestry, item, monster, hazard, or subclass, or every class's exact advancement table. Those catalogs are much larger than the shared game system. Do not treat an omitted option as unavailable, or an illustrative progression as a substitute for a class's actual advancement table. The sources for checking such entries are provided at the end. No claim is made that the entire published catalog has been independently rewritten.

## Contents

1. Checks, attributes, and statistics
2. Character creation and advancement
3. Encounter procedure and actions
4. Combat, movement, and detection
5. Damage, healing, death, and conditions
6. Skills and skill actions
7. Spellcasting and magical effects
8. Class mechanics (all 29 classes)
9. Equipment, runes, and carrying capacity
10. Exploration, downtime, and afflictions
11. Companions and other controlled creatures
12. GM procedures, encounters, rewards, and variants
13. Rules sources and catalog boundaries

# 1. Checks, attributes, and statistics

## 1.1 Resolving uncertainty

When the outcome of an action is uncertain and meaningful, roll a d20, add the statistic's modifier and other applicable adjustments, and compare the total with the difficulty class (DC). A skill check, attack roll, saving throw, and Perception check are all checks; damage rolls are not checks. A creature's DC is normally 10 plus its modifier in the relevant statistic. Use the rule for the particular action to determine which statistic, target DC, and outcomes apply.

### Resolution thresholds

| Outcome | Total relative to DC |
|---|---:|
| Critical success | At least DC + 10 |
| Success | DC through DC + 9 |
| Failure | DC − 9 through DC − 1 |
| Critical failure | DC − 10 or less |

After comparing the total with the DC, move the outcome one degree upward on a natural 20 or one degree downward on a natural 1. The die result is not automatically a hit or miss. Further degree-changing abilities are applied in accordance with their own timing rules. An outcome cannot move beyond critical success or critical failure. If an action does not list a special critical result, use its ordinary corresponding success or failure result unless another rule applies.

A flat check uses an unmodified d20. Flat checks are used when the probability is independent of character capability, for example to target a concealed creature (DC 5), a hidden creature (DC 11), or end persistent damage (usually DC 15). Multiple flat checks governing the same event generally reduce to the highest DC; different events require separate checks. A recovery check is an example of a flat check with four specified degrees of success.

A secret check is ordinarily rolled by the GM; a player learns the information or consequence rather than the die result. The GM may allow open rolling where secrecy does not matter. A fortune effect improves or changes how a roll is made; a misfortune effect does the opposite. Two fortune effects cannot be applied to the same roll; neither can two misfortune effects. If both categories apply, they cancel. A reroll is not a fresh opportunity to apply multiple reroll effects. Fractions are rounded down unless a particular rule says otherwise.

## 1.2 The six attributes

| Attribute | Typical statistics and uses |
|---|---|
| Strength (STR) | Melee attacks and damage, Athletics, lifting and Bulk limits |
| Dexterity (DEX) | Ranged attacks, finesse attack option, AC up to armor cap, Reflex, Acrobatics, Stealth, Thievery |
| Constitution (CON) | Maximum HP, Fortitude, kineticist class abilities |
| Intelligence (INT) | Arcana, Crafting, Lore, Occultism, Society, extra languages and skill training; certain classes |
| Wisdom (WIS) | Perception, Will, Medicine, Nature, Religion, Survival; certain classes |
| Charisma (CHA) | Deception, Diplomacy, Intimidation, Performance, most innate spells; certain classes |

Remaster uses modifiers directly. A +4 is a strong level-1 attribute, not an attribute score of 4 in the old scale. A legacy score of 18 corresponds to a +4 modifier.

### Training scale

| Rank | Proficiency component |
|---|---:|
| Untrained (U) | 0 |
| Trained (T) | Character level + 2 |
| Expert (E) | Character level + 4 |
| Master (M) | Character level + 6 |
| Legendary (L) | Character level + 8 |

A character adds the level component only when trained or better, except when an explicit ability says otherwise. Each statistic has its own rank; a skill increase does not increase weapon proficiency, saves, class DC, or spellcasting proficiency. Expert skill rank ordinarily becomes possible at level 2, master at 7, legendary at 15. A skill can only perform trained-only actions once the necessary rank is attained.

## 1.3 Stacking and derived values

Bonuses and penalties can be circumstance (positioning or aid), status (conditions and magic), or item (equipment). Keep the greatest positive adjustment and greatest negative adjustment of each type, then combine the three types. An item bonus and item penalty can both apply. Untyped penalties generally accumulate unless an exception prevents this. A proficiency component is not one of these bonus types.

| Statistic | Formula before situational effects |
|---|---|
| Armor Class | 10 + armor/unarmored proficiency + DEX within armor cap + armor item bonus |
| Fortitude | CON + Fortitude proficiency |
| Reflex | DEX + Reflex proficiency |
| Will | WIS + Will proficiency |
| Perception | WIS + Perception proficiency |
| Skill | linked attribute + skill proficiency |
| Class DC | 10 + key attribute + class DC proficiency |
| Spell DC | 10 + casting attribute + spellcasting proficiency |
| Spell attack | casting attribute + spellcasting proficiency |
| Melee Strike | STR + weapon proficiency (DEX may replace STR for finesse) |
| Ranged Strike | DEX + weapon proficiency |
| Maximum HP | ancestry HP + level × (class HP + CON) + additional HP bonuses |

All formulas are subject to specific overrides. Permanent changes to CON affect HP from all character levels. A negative DEX modifier still affects AC. A shield bonus is normally circumstance and requires the shield to be raised. Spells generally do not use weapon potency bonuses.

## 1.4 Establishing DCs

Use a creature's defense DC for a contested action; for independent challenges use a proficiency-based or level-based DC. Don't add a DC adjustment merely because the PC is unusually skilled. Modify it for actual task circumstances.

| Training-based challenge | DC |
|---|---:|
| Untrained | 10 |
| Trained | 15 |
| Expert | 20 |
| Master | 30 |
| Legendary | 40 |

### Challenge difficulty adjustments

| Relative challenge | Adjustment |
|---|---:|
| Incredibly easy | −10 |
| Very easy | −5 |
| Easy | −2 |
| Ordinary | 0 |
| Hard | +2 |
| Very hard | +5 |
| Incredibly hard | +10 |

### Level benchmark DCs

| Challenge level | DC |
|---:|---:|
| -1 | 13 |
| 0 | 14 |
| 1 | 15 |
| 2 | 16 |
| 3 | 18 |
| 4 | 19 |
| 5 | 20 |
| 6 | 22 |
| 7 | 23 |
| 8 | 24 |
| 9 | 26 |
| 10 | 27 |
| 11 | 28 |
| 12 | 30 |
| 13 | 31 |
| 14 | 32 |
| 15 | 34 |
| 16 | 35 |
| 17 | 36 |
| 18 | 38 |
| 19 | 39 |
| 20 | 40 |
| 21 | 42 |
| 22 | 44 |
| 23 | 46 |
| 24 | 48 |
| 25 | 50 |

### Spell-rank benchmark DCs

| Rank | DC |
|---:|---:|
| 1 | 15 |
| 2 | 18 |
| 3 | 20 |
| 4 | 23 |
| 5 | 26 |
| 6 | 28 |
| 7 | 31 |
| 8 | 34 |
| 9 | 36 |
| 10 | 39 |

# 2. Character creation and advancement

## 2.1 Level 1 procedure

Choose a character concept. Select an ancestry, heritage, background, and class. Record ancestry HP, size, base Speed, languages, special senses, traits, and ancestry abilities; choose one permitted 1st-level ancestry feat. Heritage gives a separate ability; a versatile heritage can replace an ancestry-specific heritage when eligible. A normal background provides two boosts, a trained skill, a trained Lore specialty, and a skill feat. The class establishes key attribute, class HP, proficiencies, automatic class features and, where applicable, a 1st-level class feat.

Attributes start at +0. Apply ancestry boosts/flaws (or replace the whole ancestry's usual adjustments with two free boosts), then two background boosts, then one key-attribute boost, then four free boosts. Within each boost step, boosts normally go to distinct attributes. One background boost is usually limited to one of two attributes and the other is free. The normal starting maximum is +4. Voluntary flaws can be taken without gaining a compensating boost. After all attribute choices, record class training plus eligible extra trained skills from INT. Duplicate skill training normally becomes training in another permitted skill. A skill granted as expert does not become master just because the character was trained already.

Choose alignment-independent edicts and anathema if appropriate; class or deity anathema can carry specific consequences for repeated violation. Sanctification, when granted, adds holy or unholy traits in the ways specified by the feature. A rare or uncommon character option needs appropriate access or GM approval; rarity is not a blanket power rating.

Purchase equipment with 15 gp for an ordinary level-1 start. Calculate all derived statistics. Note weapon damage, reach, range, armor check penalty, movement penalties, and any abilities' triggers, frequencies, resources, and durations. Spellcasters choose spells as their casting model requires.

## 2.2 Advancement framework

A normal level costs 1,000 XP; retain excess XP after leveling. Fast and slow advancement use 800 and 1,200 XP respectively. Milestone advancement is a GM alternative. At the new level, raise HP, increase trained-or-better proficiency components by 1, apply class features and new choices, and recalculate all statistics. Maximum HP uses ancestry HP once plus class HP and CON at each level.

| Level | Common advancement events (class-specific features are additional) |
|---:|---|
| 1 | Background, heritage, ancestry feat, class features and eligible starting class feat |
| 2 | Class feat, skill feat |
| 3 | General feat, skill increase |
| 4 | Class feat, skill feat |
| 5 | Ancestry feat, skill increase, four attribute boosts |
| 6 | Class feat, skill feat |
| 7 | General feat, skill increase |
| 8 | Class feat, skill feat |
| 9 | Ancestry feat, skill increase |
| 10 | Class feat, skill feat, four boosts |
| 11 | General feat, skill increase |
| 12 | Class feat, skill feat |
| 13 | Ancestry feat, skill increase |
| 14 | Class feat, skill feat |
| 15 | General feat, skill increase, four boosts |
| 16 | Class feat, skill feat |
| 17 | Ancestry feat, skill increase |
| 18 | Class feat, skill feat |
| 19 | General feat, skill increase |
| 20 | Class feat, skill feat, four boosts |

Rogue and investigator obtain extra skill advances; read their class entries. Each skill increase raises an eligible skill by one rank or trains an untrained skill. Each group of four boosts goes to four distinct attributes. Below +4, a boost adds +1; at +4 or higher two boosts are needed, tracked as partial boosts. A continuously boosted starting +4 becomes +5 at 10 and +6 at 20. Apex items can further affect a single attribute under their own rules.

Ancestry feats normally come at 1/5/9/13/17; general feats at 3/7/11/15/19; class and skill feats at even levels, with class-specific initial and extra selections. A feat must meet its level, prerequisites, access restrictions, and any special requirements. A general-feat slot can be used for a skill feat because skill feats are a category of general feat; the reverse is not ordinarily allowed. Feats are not repeatable unless permitted. A prerequisite skill rank does not mean the feat itself increases the skill rank.

## 2.3 Archetypes and retraining

Multiclassing is accomplished through dedication and subsequent archetype feats, not by distributing character levels among base classes. A dedication usually costs a class feat slot and prevents another dedication until two further feats from that archetype have been acquired. Archetype feats grant only what they specify; e.g. a spellcasting dedication does not automatically give the base class's spell slot table. Basic/expert/master archetype spellcasting benefits usually unlock at different character levels and progress separately from base-class slots. A class archetype can modify base class mechanics from level 1 and usually requires a dedication at 2.

Free Archetype is optional: grant a separate archetype-only feat at level 2 and every even level after that. Dual-class, automatic bonus progression, gradual boosts, proficiency without level, ancestral paragon, and mythic rules are also variants; do not assume their benefits in an ordinary character.

Retraining a feat or skill choice normally takes a week; retraining a selectable class feature often takes at least a month. The replacement must have been eligible when the original choice was made, and choices depending on the removed ability may also need retraining. Fundamental class, ancestry, background, and normal attribute selection are not routinely retrainable. The GM determines available training and special exceptions.

## 2.4 Character sheet checklist

Record current/max HP, temporary HP separately, dying/wounded/doomed, all Speeds, AC including raised-shield AC, Fortitude/Reflex/Will, Perception, class DC, spell DC/attack, attributes, skills, weapon/armor ranks, ancestry/heritage/background, feats with levels, class/subclass features, languages, senses, equipment and Bulk, currency, ammunition, spell slots or repertoire, Focus Points and other resource pools, and Hero Points. A familiar/companion needs its own relevant statistics and abilities.

# 3. Encounter procedure and actions

## 3.1 Time and initiative

An encounter round represents about six seconds. Every participant rolls initiative once, normally using Perception. A GM may use a different relevant statistic (such as Stealth during Avoid Notice). Resolve in descending order; enemies beat PCs on a tie, while tied PCs decide their own order. Use the Stealth initiative result against enemy Perception DCs to establish detection when appropriate; there is no universal surprise round. Exploration mode uses looser timing, and downtime measures extended periods in days.

At the start of a turn process relevant durations, start-of-turn triggers, recovery checks, fast healing and regeneration. Regain three actions and one reaction, subject to conditions and other effects. Spend actions in any legal order. At the end resolve expiring effects, persistent damage and its recovery rolls, and end-of-turn condition changes. An ability's own duration and trigger wording determines precise timing. Unspent actions cannot be banked. Unused reactions expire when the next reaction is gained; the GM decides reaction availability before the first turn.

## 3.2 Action economy

A single action costs one action. An activity consumes its listed cost (often two or three) in sequence, normally without breaking it across turns or inserting unrelated actions between its subordinate actions. A reaction consumes a reaction and requires its trigger. A free action costs no actions, but still requires any trigger and requirements. One triggered free action or reaction per trigger per creature is the normal rule. If disrupted, an activity loses its committed actions; spell slots and other resources may also be lost. If an activity grants a subordinate Strike or Stride, the subordinate action's traits and relevant restrictions still matter, but abilities that replace a specific action do not automatically replace its subordinate instance.

### Frequently encountered traits

| Trait | Consequence |
|---|---|
| Attack | Counts toward MAP, and ordinarily suffers the current MAP |
| Move | Movement-related triggers can apply, even to standing up |
| Manipulate | Can trigger a reaction against manipulation, unless specifically excluded |
| Concentrate | Subject to restrictions on concentration, such as some rage effects |
| Auditory | Requires hearing where applicable; deafened imposes a flat check on using auditory actions |
| Visual | Requires vision where applicable |
| Linguistic | Requires understanding the communication |
| Mental | Subject to immunity to mental effects |
| Flourish | At most one flourish action per turn |
| Press | Only usable while affected by MAP; a press failure effect is not a critical failure effect |
| Stance | Only one stance at a time; generally limited to encounters |
| Incapacitation | Stronger creatures receive a one-degree favorable adjustment |
| Fortune/misfortune | Special roll interaction rules in chapter 1 |
| Exploration/downtime | Normally performed in the indicated time mode |

A stance normally takes one action to assume, lasts until encounter end, unconsciousness, violation of requirements, or entering another stance. After using an action with the stance trait, wait one round before using another stance action. For incapacitation spells, a target above twice the spell rank improves its save by one degree (or the caster's check worsens one degree). For non-spell incapacitation effects, the comparison is against the level of the source. Apply the trait only where it is present.

## 3.3 Universal actions

| Action | Cost | Essential requirements and operation |
|---|---|---|
| Strike | 1 | Attack trait. Roll against AC; hit normal damage, critical hit double damage subject to special critical effects. |
| Stride | 1 | Move up to land Speed. Pay terrain costs. |
| Step | 1 | Move 5 feet; no movement-triggered reactions; land Speed at least 10 feet; cannot enter difficult terrain. |
| Interact | 1 | Manipulate an item, draw, open, retrieve or normally swap one held item for another. Complex operations may require more. |
| Release | free | Let go of held object or grip; does not provoke manipulate-triggered reactions. Regripping typically costs Interact. |
| Drop Prone | 1 | Move trait; become prone. |
| Stand | 1 | Move trait; end prone. |
| Crawl | 1 | Move 5 feet while prone. |
| Leap | 1 | Horizontal up to 10 feet with Speed 15–25 or 15 feet with Speed at least 30; vertical up to 3 feet high and 5 feet horizontal. Longer jumps use Athletics. |
| Seek | 1 | Concentrate, secret. Perception vs Stealth DC to find creatures, or GM-assigned DC to find objects. |
| Sense Motive | 1 | Concentrate, secret. Perception vs Deception DC or other relevant DC. |
| Escape | 1 | Attack. Use unarmed attack modifier, Acrobatics or Athletics against the effect's DC. |
| Take Cover | 1 | Use suitable obstacle or prone position to improve cover. |
| Raise a Shield | 1 | Wield shield; apply its circumstance AC bonus until next turn begins. |
| Avert Gaze | 1 | +2 circumstance bonus to saves against applicable visual abilities until next turn begins. |
| Point Out | 1 | Indicate a creature's location to allies; if they can perceive your communication, undetected becomes hidden for them. |
| Mount | 1 | Mount or dismount an eligible willing creature ordinarily at least one size larger. |
| Fly | 1 | Move using Fly Speed; ascent costs as difficult terrain, descent allows extra movement; use Fly each turn to stay aloft unless exception. |
| Burrow | 1 | Move through material permitted by Burrow Speed; solid stone is not assumed. |
| Delay | free at start of turn | Postpone turn, cannot react while delayed; reenter after another turn, changing initiative position. |
| Ready | 2 | Choose single action or eligible untriggered free action and trigger; end turn; execute using reaction if trigger occurs before next turn. |
| Aid | reaction | Prepare help, usually spending an action beforehand, then check when ally is about to attempt attack or skill check. |
| Arrest a Fall | reaction | Fly Speed required; Acrobatics check (often DC 15) to avoid fall damage. |
| Grab an Edge | reaction | While falling past a handhold, Reflex save against surface Climb DC. |

**Escape:** critical success ends the restraint and permits a Stride up to 5 feet; success ends restraint; failure leaves it in place; critical failure also prevents another Escape until the next turn. It increases MAP. Use the relevant Athletics DC, spell DC, or listed DC.

**Seek:** typical creature-search region is a 30-foot cone or 15-foot burst selected by GM. Success can improve an undetected creature to hidden, or a hidden creature to observed; critical success can reveal either as observed if senses and circumstances permit. Other concealment still applies. Object-search results are adjudicated separately.

**Sense Motive:** critical success reveals genuine intentions and can reveal mental control; success identifies normal versus suspicious behavior; failure provides no useful certainty; critical failure gives misleading impressions.

**Aid:** common DC 15, adjusted by GM. Critical success grants +2 circumstance, or +3 with master rank or +4 with legendary; success grants +1; failure no modifier; critical failure imposes −1 circumstance. The preparation and check must be appropriate; a creature cannot always meaningfully Aid any roll from any location.

**Ready:** must meet the readied action's requirements when it actually happens; cannot Ready a press action; retain the MAP in effect at the time of Ready for a readied attack. **Delay:** harmful end-of-turn events and expiring benefits cannot be manipulated into being skipped or prolonged by delaying.

# 4. Combat, movement, and detection

## 4.1 Attack procedure

Choose weapon or unarmed attack and target within reach/range and line of effect. Apply any range, cover, concealment or detection restriction. Roll against AC; apply the four degrees. A critical Strike normally doubles the ordinary damage, then adds critical-only dice and effects that are not doubled. A missed ordinary Strike does not deal damage unless an ability such as splash or a specific failure effect says otherwise.

### Repeated attacks within one turn

| Attack number | Normal MAP | Agile MAP |
|---:|---:|---:|
| 1 | 0 | 0 |
| 2 | −5 | −4 |
| 3 and later | −10 | −8 |

All attack-trait checks count, not merely weapon Strikes: Grapple, Trip, Escape, spell attacks and others. MAP uses the trait of the attack presently being rolled. An ordinary off-turn reaction does not have the current turn's MAP; Ready is an exception. A two-Strike activity can have special MAP timing; use its specific text. A spell requiring only a saving throw generally is not an attack unless it actually has the attack trait.

Ranged weapons have increments. Within the first, no range penalty; each additional increment adds −2 (sixth increment −10); ordinary maximum six increments. A fixed spell range is a limit, not a weapon range increment. Attacking nonlethally with a lethal weapon, or lethally with a nonlethal weapon, ordinarily incurs −2 circumstance to the attack. A basic fist is 1d4 bludgeoning, agile, finesse, nonlethal, unarmed. Unarmed attacks are not manufactured weapons.

## 4.2 Space and positioning

Grid squares are 5 feet. Orthogonal moves cost 5 feet; alternate diagonal steps cost 5 and 10 feet, tracking the alternation through the turn. Difficult terrain adds 5 feet per square entered, greater difficult terrain adds 10 feet; ordinary overlapping difficult terrain does not stack repeatedly. Uneven ground may require Balance, makes a creature off-guard as appropriate, and can cause falling. Tiny creatures normally occupy less than one square, Small and Medium occupy one, Large 2×2, Huge 3×3, and Gargantuan at least 4×4. Reach is separately listed; Small/Medium creatures typically have 5 feet, and a reach weapon generally adds 5 feet. A Tiny creature with 0-foot reach normally enters the target's space.

Willing allies' spaces can normally be crossed but not used as ending spaces. Moving through enemies generally requires Tumble Through or an exception; creatures with three or more size categories of difference have special passage rules. A blocked square cannot be passed by ordinary movement. Forced movement generally does not trigger move reactions, and may be restricted from hazards depending on whether the effect is a push/pull or a different kind of displacement.

**Flanking:** allies on opposite sides/corners of an enemy, able to act and make melee attacks against it, each with the enemy within reach, cause it to be off-guard against their melee attacks. This does not grant a universal ranged attack advantage. Off-guard is −2 circumstance to AC.

| Cover category | AC bonus | Applicable area Reflex and Stealth bonus |
|---|---:|---:|
| None | 0 | 0 |
| Lesser | +1 circumstance | 0 |
| Standard | +2 circumstance | +2 circumstance |
| Greater | +4 circumstance | +4 circumstance |

An intervening creature often grants lesser cover. Standard cover and greater cover depend on actual obstructions; solid barriers can block line of effect completely. Take Cover can turn standard cover into greater cover or provide standard cover when a suitable obstacle exists. It ends when moving, attacking, unconscious, or voluntarily ceasing. A prone creature can Take Cover for greater cover against ranged attacks. Line of sight is visual access; line of effect is an unobstructed path for an effect. Transparent barriers can block effect without blocking sight.

## 4.3 Movement environments

A Swim Speed permits ordinary swimming without Athletics checks in typical conditions, a Climb Speed similarly permits climbing suitable surfaces; dangerous or unusual circumstances can still require checks. A Fly Speed permits movement in three dimensions; ascending is harder, descending easier. Flight requires an action to remain aloft each turn unless exempt. A mount and rider use the mounted combat rules: actions are generally spent commanding the mount, their MAP is shared, rider suffers −2 circumstance to Reflex, and the mount may provide lesser cover. Both can be affected by an area effect. A mount may be ridden only if suitable for the rider and anatomy.

Underwater, a creature without Swim Speed is normally off-guard; slashing/bludgeoning attacks passing through water take −2 circumstance to the attack, ranged weapon increments are halved, and creatures have resistance 5 to acid and fire. Fire effects and ground-dependent actions may be unavailable. Holding breath normally lasts 5 + CON rounds; activity, damage, and casting may consume extra air, and speaking uses the remaining air. Once out of air, the creature becomes unconscious and suffocates, making escalating Fortitude saves (DC 20 initially, +5 per previous save); failure deals increasing damage, critical failure kills. Restore breathable air to stop suffocation. Consult the exact underwater rule for unusual weapon, spell, breathing, and suffocation interactions.

A fall greater than 5 feet deals bludgeoning damage equal to half the distance in feet, up to 750 damage. Taking falling damage leaves the creature prone. In encounter time a fall can cover about 500 feet the first round and 1,500 feet each subsequent round. Grab an Edge and Arrest a Fall can prevent or reduce damage when available. Grab an Edge uses Reflex against the relevant Climb DC; critical success catches the edge without damage, success catches it with effective fall distance reduced by 30 feet; failure continues the fall. The number of available hands and handhold geometry affect whether the creature can catch itself.

## 4.4 Senses and detection

Precise senses (normally sight) can observe a creature. Imprecise senses (normally hearing) can locate it but ordinarily leave it hidden. Vague senses can identify presence without location. Senses have their own ranges and restrictions. Bright light permits normal sight; dim light causes concealment for ordinary vision, bypassed by low-light vision; darkness generally blocks normal and low-light vision, bypassed by darkvision. Some magical darkness requires greater darkvision or a nonvisual sense.

| Observer's detection state | Targeting consequence |
|---|---|
| Observed | Exact location and precise perception; no detection-related flat check |
| Concealed | DC 5 flat check before targeting; can coexist with observed |
| Hidden | Location known, DC 11 flat check; observer is off-guard against hidden creature |
| Undetected | Location unknown; choose a square, then GM resolves DC 11 flat check and correctness secretly; observer off-guard against it |
| Unnoticed | Observer does not know creature is present; also undetected |

Area effects need no detection flat check if they do not directly target a creature. Seek, Hide, Sneak, Point Out, environmental changes, and conspicuous actions change detection. When attacking from hiding, the target is ordinarily off-guard for the attack before the attacker becomes observed, subject to invisibility and ongoing effects. Detection is relative to each observer, not a single shared flag. A creature can be invisible and still heard or observed using a suitable nonvisual precise sense.

# 5. Damage, healing, death, and conditions

## 5.1 Damage calculation

Melee damage generally equals weapon dice + STR + other modifiers. Ranged damage generally equals weapon dice + other modifiers; thrown adds STR; propulsive adds half a positive STR or the full negative STR. Finesse changes the attack attribute, not damage. A striking rune increases the number of ordinary weapon dice. A critical hit doubles ordinary damage after applying additions; extra damage awarded specifically on a critical hit is not doubled. Basic save damage: critical success 0, success half, failure full, critical failure double. Non-basic saves use their stated outcomes.

Damage types: bludgeoning, piercing, slashing, bleed, acid, cold, electricity, fire, sonic, force, vitality, void, spirit, mental, poison, and any specifically untyped damage. Precision, splash, and persistent are special categories or delivery rules. Precision usually shares the underlying damage's type; it is doubled on critical hits, but precision immunity removes that portion. Splash damage is not doubled; success/critical success normally damages creatures within 5 feet as well as the primary target; failure normally gives splash only to the primary target, and critical failure gives no splash. Combine same-type splash and hit damage to the primary target before defenses.

Resolve immunity, then weakness, then resistance for each damage instance/type. Use only the highest applicable weakness or resistance for the same instance, unless a specific rule says otherwise. Resistance to all damage can apply separately to different types. Immunity prevents the matching damage or effect but not unrelated components. A successful damaging hit reduced below 1 by ordinary damage modifiers usually deals at least 1 before immunity or resistance; defenses can reduce it to zero. Subtract from temporary HP first, then HP.

Persistent damage occurs at the end of the affected creature's turn, followed by DC 15 flat check to end it. Different types coexist; same-type effects normally use the higher amount. Appropriate assistance can grant extra checks, lower the DC (often 10), or remove the condition automatically depending on circumstances; a creature taking assistance generally needs a suitable action or activity. Immunity, weakness and resistance apply to each tick.

## 5.2 Objects and shields

Objects have Hardness, HP and Broken Threshold (usually half HP). Apply Hardness before subtracting object HP; at or below BT the object breaks, at zero it is destroyed. Attended equipment is not freely targetable unless an effect allows it. A broken shield cannot be raised or used for Shield Block. Broken armor imposes an AC status penalty (light −1, medium −2, heavy −3).

Shield Block is a reaction when a raised shield's wielder would take damage from a physical attack, for a creature that has the reaction. Reduce damage by shield Hardness; both creature and shield each receive the remaining damage. The attack can break or destroy the shield. Example: 18 damage, Hardness 5, leaves 13 for the creature and 13 for shield. Other feats can permit blocking different effects. Raising a shield itself is not a Shield Block feat.

## 5.3 HP and death procedure

Temporary HP are not maximum HP, cannot be healed, and generally do not stack; choose which source to retain when receiving a new one. Healing cannot normally exceed maximum HP. An ordinary eight-hour rest restores level × CON modifier (minimum CON 1), ordinarily once per day, and can remove or reduce specific conditions. Daily preparations are separate from resting. Fast healing restores the listed HP at turn start. Regeneration does likewise and prevents dying from reaching its lethal threshold while active, with damage-type suppression and death-effect exceptions.

Most ordinary NPC opponents die at 0 HP; PCs and designated important creatures use dying rules. When a PC reaches 0 HP from lethal damage: shift initiative just before the current turn, become unconscious, gain dying 1 (dying 2 on opponent critical success or own critical failure), and add current wounded. Nonlethal damage normally knocks a creature unconscious at 0 without dying. Dying 4 normally means death; doomed lowers that threshold.

### Recovery while at zero HP

At start of turn roll a flat check against 10 + dying value.

| Result | Change in dying |
|---|---:|
| Critical success | −2 |
| Success | −1 |
| Failure | +1 |
| Critical failure | +2 |

Damage while dying adds 1 (2 on enemy critical hit or own critical failure); under current Remaster wounded adds on gaining dying, not every ordinary increase. Reaching dying 0 ends dying and increases wounded by 1 (or grants wounded 1); remain unconscious until HP becomes positive. A stabilized creature may naturally recover 1 HP and wake after a GM-determined period. Healing to positive HP ends dying and injury-related unconsciousness. Wounded ends on successful HP-restoring Treat Wounds or full HP plus 10 minutes of rest. Doomed normally decreases 1 after overnight rest; doomed 1 means dying 3 kills, doomed 2 means dying 2 kills, doomed 3 means dying 1 kills, and doomed 4 kills directly. A single instance of damage at least twice maximum HP causes immediate death. Death-trait effects can also kill directly. Resurrection requires an appropriate spell or ritual and its specific conditions.

Hero Points: usually begin each session with one; GM awards more for contributions; maximum three and unused points expire at session end. Spend one to reroll a check and take the new result (fortune). Spend all remaining points, minimum one, at the allowed dying trigger to remove dying and stabilize at 0 HP without increasing wounded; existing wounded remains. Hero Points are not ordinary actions.

## 5.4 Condition directory

Numeric conditions ordinarily use the largest applicable value rather than add together unless a rule explicitly increases the value. A status penalty from a condition does not stack with another status penalty to the same statistic; use the worse. The triggering effect states duration and removal conditions.

| Condition | Mechanical consequences |
|---|---|
| Blinded | Cannot see; ordinary terrain becomes difficult terrain; vision-required Perception checks automatically fail; −4 status to Perception if vision is the only precise sense; immune to visual effects. |
| Broken | Object loses ordinary use; broken armor instead suffers category-specific status AC penalty. |
| Clumsy X | −X status to DEX checks and DCs including AC, Reflex, DEX attacks and relevant skills. |
| Concealed | Targeting requires DC 5 flat check; area effects excepted. |
| Confused | Off-guard; no reactions, Delay, or Ready; must attack as directed by confusion rules, with random targets including allies or self; DC 11 flat check to end after damage from an attack or spell. |
| Controlled | Controller determines actions according to the controlling effect. |
| Dazzled | If vision is only precise sense, creatures/objects are concealed from the dazzled creature. |
| Deafened | No hearing; automatic failure for hearing-dependent checks; −2 status to initiative and sound-related Perception checks; immune to auditory effects; DC 5 flat check to perform an auditory action. |
| Doomed X | Death occurs at dying 4 − X; doomed 4 is fatal. Usually decreases 1 after full rest. |
| Drained X | −X status to CON checks/DCs; lose X × level maximum and current HP (not damage); restoring max HP does not restore current HP; rest normally reduces by 1. |
| Dying X | Unconscious, recovery flat check at turn start, dies at threshold. |
| Encumbered | Clumsy 1 and −10-foot penalty to Speeds, minimum 5 feet. |
| Enfeebled X | −X status to STR-based checks, DCs and damage. |
| Fascinated | −2 status to Perception and skill checks; concentrate actions must relate to subject; hostile actions against creature or allies generally end it. |
| Fatigued | −1 status AC and saves; cannot perform exertion-intensive exploration activities; overnight rest generally removes. |
| Fleeing | Must use actions to escape source as expediently as possible; no voluntary Delay or Ready. |
| Frightened X | −X status to all checks and DCs; ordinarily reduce by 1 at end of own turn. |
| Grabbed | Off-guard, immobilized; DC 5 flat check to use manipulate actions; Escape may end. |
| Hidden | Location known to specific observer; DC 11 targeting check; observer off-guard against it. |
| Immobilized | Cannot use move actions; forced movement by another may require check against restraining effect. |
| Invisible | Not seen by normal vision; hidden or undetected depending on other senses; does not automatically silence or remove other evidence. |
| Observed | Detected with precise sense; no detection-related flat check. |
| Off-guard | −2 circumstance AC, globally or against specified opponents. Legacy name: flat-footed. |
| Paralyzed | Off-guard and unable to act except permitted purely mental actions. |
| Persistent damage | Apply damage and recovery check at end of each turn; see damage section. |
| Petrified | Cannot act or sense; become a heavy object with Hardness 8 and immunity to critical hits and precision damage; damage to form can carry over; destruction kills. |
| Prone | Off-guard and −2 circumstance to attack rolls; move actions limited to Crawl and Stand in ordinary circumstances; Take Cover against ranged attacks. |
| Quickened | Gain one extra action upon regaining actions, usable only for the specified actions. Multiple quickened effects do not grant multiple extra actions. |
| Restrained | Off-guard and immobilized; cannot attack/manipulate except Escape or Force Open restraints as permitted; overrides grabbed. |
| Sickened X | −X status to all checks and DCs; cannot willingly ingest; one action retching allows Fortitude save vs source DC, success reduces 1, critical success 2. |
| Slowed X | Lose X actions when regaining actions, not reactions; does not normally immediately remove existing actions. |
| Stunned X | Cannot act while stunned; on regaining actions lose up to X and reduce value by actions lost; duration-based stun prevents acting for duration. Overlapping slowed losses are not simply added to stunned losses. |
| Stupefied X | −X status to INT/WIS/CHA checks and DCs; Cast a Spell requires DC 5 + X flat check or spell is disrupted. |
| Unconscious | Cannot act, blinded, off-guard, −4 status to AC/Perception/Reflex; usually drops held items and falls prone. |
| Undetected | Observer lacks exact location; choose a space to target and GM secretly resolves correctness/DC 11 flat check. |
| Unnoticed | Observer unaware of creature's presence, also undetected. |
| Wounded X | Add X when gaining dying; increase on recovery from dying, subject to heroic recovery exception. |
| Helpful | Social attitude: willing to assist meaningfully within reasonable limits. |
| Friendly | Social attitude: favorable and receptive. |
| Indifferent | Social attitude: neutral. |
| Unfriendly | Social attitude: negative or reluctant. |
| Hostile | Social attitude: actively opposed. |

Sleep-related unconsciousness can end through damage, appropriate healing, physical interaction, or noise detected through a Perception check; magical sleep can change these rules. Social attitudes do not give magical obedience or guarantee unreasonable requests. A specific effect can override any ordinary termination condition.

# 6. Skills and skill actions

Skill checks are attribute + proficiency + adjustments. The action, not the skill name alone, determines cost, DC, target, restrictions and outcomes. Trained actions are unavailable to untrained characters unless an ability grants an exception. A skill feat can alter an action's frequency, DC, time or effects. The following covers the ordinary skill action framework and common outcomes, not each skill feat.

## 6.1 Skill roster

| Skill | Attribute | Common untrained actions | Common trained actions |
|---|---|---|---|
| Acrobatics | DEX | Balance, Tumble Through | Maneuver in Flight, Squeeze |
| Arcana | INT | Recall Knowledge | Borrow an Arcane Spell, Decipher Writing, Identify Magic, Learn a Spell |
| Athletics | STR | Climb, Force Open, Grapple, High Jump, Long Jump, Reposition, Shove, Swim, Trip | Disarm |
| Crafting | INT | Recall Knowledge, Repair | Craft, Identify Alchemy |
| Deception | CHA | Create a Diversion, Impersonate, Lie | Feint |
| Diplomacy | CHA | Gather Information, Make an Impression, Request | — |
| Intimidation | CHA | Coerce, Demoralize | — |
| Lore | INT | Recall Knowledge | Earn Income |
| Medicine | WIS | Administer First Aid, Recall Knowledge | Treat Disease, Treat Poison, Treat Wounds |
| Nature | WIS | Command an Animal, Recall Knowledge | Identify Magic, Learn a Spell |
| Occultism | INT | Recall Knowledge | Decipher Writing, Identify Magic, Learn a Spell |
| Performance | CHA | Perform | Earn Income |
| Religion | WIS | Recall Knowledge | Decipher Writing, Identify Magic, Learn a Spell |
| Society | INT | Recall Knowledge, Subsist | Create Forgery, Decipher Writing |
| Stealth | DEX | Conceal an Object, Hide, Sneak | — |
| Survival | WIS | Sense Direction, Subsist | Cover Tracks, Track |
| Thievery | DEX | Palm an Object, Steal | Disable a Device, Pick a Lock |

## 6.2 Acrobatics

**Balance (1, move):** while on a narrow or uneven surface, roll Acrobatics vs terrain DC. Critical success: move up to Speed. Success: move up to Speed, treating it as difficult terrain. Failure: remain in place and may end movement; critical failure: fall and turn ends if appropriate. Off-guard applies on such surfaces. If already balancing, certain attacks can require checks to stay upright.

**Tumble Through (1, move):** Stride up to Speed; attempt Acrobatics against an enemy's Reflex DC when entering its space. Success permits passing through the space as difficult terrain; failure stops before entering, and may trigger reactions as if moving out of the starting space. Cannot end in the enemy's space. An appropriate other movement mode can substitute for Stride.

**Maneuver in Flight (1, trained):** attempt a check for difficult aerial maneuvers such as steep turns or flying in adverse winds; DC depends on maneuver. **Squeeze (exploration, trained):** traverse a space barely large enough for the character. Critical success moves 5 feet per minute; success moves 5 feet per 10 minutes; failure makes no progress; critical failure causes the creature to become stuck, subject to Escape or GM adjudication.

## 6.3 Athletics

Actions with the attack trait increase MAP. Except where modified by a weapon or feature, Grapple, Shove, Reposition, Trip and Disarm generally require a free hand and a target no more than one size category larger. Titan Wrestler and appropriate weapon traits modify these requirements.

| Action | Cost | Defense | Critical success | Success | Critical failure |
|---|---:|---|---|---|---|
| Grapple | 1 | Fortitude DC | Restrained until end of your next turn, unless you move or target Escapes | Grabbed for same duration | Target can grab you or make you prone, as allowed by rule |
| Shove | 1 | Fortitude DC | Push 10 feet; may Stride after it | Push 5 feet; may Stride after it | Fall prone |
| Reposition | 1 | Fortitude DC | Move target up to 10 feet | Move target up to 5 feet | Target may move you 5 feet |
| Trip | 1 | Reflex DC | Target prone and 1d6 bludgeoning damage | Target prone | You fall prone |
| Disarm (trained) | 1 | Reflex DC | Target drops held item | Weaken grip: +2 circumstance to further Disarm and −2 circumstance to attacks/checks with item until target spends Interact to restore grip or effect expires | Off-guard until start of your next turn |

For Reposition, keep the target within permitted reach and observe forced-movement restrictions. On an ordinary failed Athletics maneuver, there is usually no effect; failure to renew a Grapple releases an existing grab. Check the precise Disarm expiration in current errata, which differs from older printings. For weapon maneuvers, use the weapon's reach and applicable weapon item bonus; some traits let a character drop the weapon to avoid critical-failure consequences.

**Climb (1, move):** require hands as appropriate. On success move 5 feet plus 5 feet per 20 feet of land Speed; critical success adds another 5 feet; failure no progress, critical failure fall. Climbing usually makes a creature off-guard unless it has a Climb Speed or exception. **Swim (1, move):** similar base progress, critical success improves distance, failure no progress, critical failure also costs breath or produces other adverse effect. Environmental DCs range from calm to violent conditions.

**Force Open (1, attack):** Athletics against an object's DC; success forces the obstruction open, critical success may avoid damage to it; critical failure can jam it, increasing subsequent DC. A crowbar can avoid an item penalty or grant a bonus depending on model. **Long Jump (2):** Stride at least 10 feet and jump; DC equals intended horizontal distance in feet (minimum 15), capped by Speed; success reaches chosen distance; failure performs normal Leap; critical failure lands prone after ordinary Leap. **High Jump (2):** Stride at least 10 feet; DC 30; success increases vertical leap to 5 feet, critical success enables 8 feet vertically or 5 feet vertically and 10 feet horizontally; failure ordinary Leap, critical failure ordinary Leap and prone. An insufficient run-up normally fails automatically, subject to feats.

## 6.4 Knowledge, identification, and magical skills

**Recall Knowledge (1, concentrate, secret):** choose an appropriate skill; GM sets DC using topic/creature level, rarity, and relevance of Lore. Ask a question about the topic; success provides accurate information, critical success provides additional useful information or context, failure none, critical failure misleading information. Repeated attempts on the same topic may become harder or unavailable after failure. Common creature associations: Arcana (constructs, dragons, arcane creatures), Nature (animals, beasts, plants, elemental creatures), Occultism (aberrations, spirits and occult phenomena), Religion (undead, divine creatures), Society (humanoids and civilization). Lore must be relevant and may warrant an easier DC.

**Identify Magic (10 minutes, trained):** Arcana/Nature/Occultism/Religion according to tradition, possibly at adjusted DC; identify a magic item, location, or ongoing effect. Success gives functional information, critical success more complete information; failure ordinarily bars another attempt for a day, critical failure produces mistaken identification. **Learn a Spell (trained):** access to teacher or written spell, appropriate tradition skill, time generally one hour per rank, pay material cost; success adds spell to book or other collection as allowed, critical success reduces cost, failure prevents learning and retry until skill increase, critical failure also loses some materials. Learning does not by itself create a spell slot or repertoire slot. **Borrow an Arcane Spell:** prepared arcane caster uses another spellbook or suitable writing during preparations, making Arcana check to prepare without learning permanently, subject to its restrictions. **Decipher Writing (trained, secret):** use appropriate skill, usually 1 minute per page, GM sets difficulty based on obscurity; success understands basic meaning, critical success precise meaning, failure no understanding, critical failure false meaning.

### Learning expenditure by spell rank

| Rank | Base cost (gp) | Typical DC |
|---:|---:|---:|
| 1 | 2 | 15 |
| 2 | 6 | 18 |
| 3 | 16 | 20 |
| 4 | 36 | 23 |
| 5 | 70 | 26 |
| 6 | 140 | 28 |
| 7 | 300 | 31 |
| 8 | 650 | 34 |
| 9 | 1,500 | 36 |
| 10 | 7,000 | 39 |

## 6.5 Medicine

**Administer First Aid (2, manipulate):** requires appropriate medical toolkit. Choose stabilize or stop bleeding. Stabilize uses Medicine against DC 5 + target's recovery DC (15 + dying); success removes dying, critical failure increases dying by 1. Stop bleeding uses a DC based on the effect, with success providing assisted recovery against persistent bleed and critical failure worsening the damage immediately. **Treat Poison (1, manipulate, trained):** check against poison DC; success grants +2 circumstance to next save, critical success +4, critical failure −2. **Treat Disease (at least 8 hours, trained):** check against disease DC; same modifiers to next disease save. One treatment of a given disease/poison applies to the corresponding next save; cannot repeatedly stack it.

**Treat Wounds (10 minutes, exploration, manipulate, trained):** healer's toolkit, eligible living injured creature (including self). DC 15 normally. Once a creature receives treatment, it is temporarily immune for one hour, including the treatment period. Critical success restores 4d8 HP, success 2d8, failure none, critical failure deals 1d8 damage. Success or critical success removes wounded when HP is restored. Higher-rank healer may voluntarily increase DC for bonus healing on either success; can continue treating for a total hour to double HP restored.

| Minimum Medicine rank | Selected DC | Extra HP on success or critical success |
|---|---:|---:|
| Trained | 15 | 0 |
| Expert | 20 | 10 |
| Master | 30 | 30 |
| Legendary | 40 | 50 |

Battle Medicine is a skill feat, not a universal action: it allows a one-action Medicine treatment with its own temporary immunity and does not ordinarily remove wounded. Continual Recovery, Ward Medic, Risky Surgery, Assurance and other feats change the treatment process in specific ways.

## 6.6 Social skills

**Create a Diversion (1, mental):** Deception against Perception DC of affected creatures. Success makes you hidden from those fooled long enough to Sneak, Hide, or otherwise act within the stated window; subsequent attempts against the same creatures receive a defensive circumstance bonus, usually +4 for one minute. **Impersonate (exploration, secret):** disguise or act as another identity; observers who scrutinize you compare Perception against Deception DC or you roll as appropriate; pretending to be a particular individual is harder than a generic disguise. **Lie (usually at least 1 action, secret):** Deception vs Perception DC, GM adjusts for plausibility; success target believes lie, failure doesn't, with consequences according to context. **Feint (1, mental, trained):** Deception vs Perception DC of a target within melee reach; success off-guard against next melee attack before end of current turn; critical success off-guard against melee attacks until end of next turn; critical failure makes you off-guard to its melee attacks until end of next turn.

**Gather Information (exploration, typically 2 hours, secret):** Diplomacy vs topic/location DC, successes yield useful information; failure no useful information, critical failure may yield misinformation or alert interested parties. **Make an Impression (at least 1 minute):** Diplomacy vs Will DC; critical success improves attitude by two steps, success by one, failure no change, critical failure worsens one; attitude change generally lasts for the current social interaction unless GM rules otherwise. **Request (1 or longer):** target usually friendly or helpful; Diplomacy vs DC depending on task and relationship. Critical success agrees without qualification, success agrees possibly with stipulations, failure refuses but might propose a less demanding alternative, critical failure refuses and may worsen attitude.

**Demoralize (1, auditory, concentrate, emotion, fear, mental):** target within 30 feet; Intimidation vs Will DC, −4 circumstance if target does not understand language or you do not speak a language (unless feat changes this). Critical success frightened 2, success frightened 1, failure no effect. Target becomes temporarily immune to your Demoralize for 10 minutes regardless of result. **Coerce (at least 1 minute):** Intimidation vs Will DC, attempt to compel reasonable temporary compliance; success forces compliance for a limited period followed by attitude consequences, critical success can avoid some repercussions, critical failure turns target against you and bars further coercion for a period. It is not mind control. **Perform (1):** Performance against audience DC; quality and audience response depend on degree, not automatic combat buffs. Bard compositions and skill feats create special combat effects.

## 6.7 Stealth and Thievery

**Hide (1, secret):** require cover or concealment relative to each observer; roll Stealth vs their Perception DCs. Success changes observed to hidden; failure leaves you observed. Leaving cover or concealment generally reveals you. **Sneak (1, move, secret):** begin hidden or undetected; move up to half Speed and retain required concealment/cover from each observer. Stealth vs Perception DC: success undetected, failure hidden, critical failure observed; observers with no adequate cover/concealment at the end can observe you automatically. **Conceal an Object (1, manipulate, secret):** Stealth vs observer Perception DC to hide a small item on your person; observers can search later, and drawing an item may reveal it.

**Palm an Object (1, manipulate, secret):** Thievery vs Perception DCs of observers, use a free hand to pick up a small unattended object unnoticed. **Steal (1, manipulate):** take a small object from another creature, normally not a held or actively used object; Thievery vs Perception DC, with difficulty adjustments for security. Failure alerts the target as applicable. **Pick a Lock (2, manipulate, trained):** thieves' toolkit, check vs lock DC; complex locks need multiple successes, critical success counts as two, critical failure can damage picks; failures normally do not erase successes unless rule says otherwise. **Disable a Device (2, manipulate, trained):** use suitable tools, check vs device or hazard DC, often multiple successes for complex hazards; critical success may count double, critical failure can trigger the device or hazard. Some hazards require a specific minimum proficiency, not merely a sufficient result.

## 6.8 Other skills and skill activities

**Repair (10 minutes, Crafting, manipulate):** repair toolkit and damaged item. Check vs item DC; critical success restores 10 HP plus 10 per proficiency rank, success restores 5 HP plus 5 per rank (trained 1, expert 2, master 3, legendary 4); critical failure deals 2d6 damage to item after Hardness. A destroyed item cannot ordinarily be repaired. **Identify Alchemy (10 minutes, trained):** Crafting to identify alchemical item, analogous to identification rules. **Craft:** see downtime chapter.

**Command an Animal (1, auditory, concentrate):** Nature vs animal's Will DC or GM-set DC, animal must be able to understand the command; success causes it to perform instructed action on its turn, critical success may grant additional obedience, failure no useful response, critical failure misbehavior. Animal companions follow their special command procedure without an ordinary Nature check. **Sense Direction (exploration, secret):** Survival to navigate; success orient, critical success precise direction or useful context, critical failure misdirection. **Track (exploration, trained):** Survival vs track DC, travel generally half Speed while following tracks, reroll as circumstances change; failure loses trail, critical failure follows false trail or loses more time. **Cover Tracks (exploration, trained):** move half Speed and obscure traces; pursuers compare against appropriate Survival DC rather than an ordinary trail DC when applicable. **Subsist (downtime):** Survival in wilderness or Society in settlements, check vs local availability, success supports self, critical success supports additional creatures or improves comfort, failure inadequate provisions, critical failure severe deprivation; can attempt during exploration after sustained travel at a penalty. **Create Forgery (downtime, trained, secret):** Society to produce forged document using appropriate materials and example, observers challenge it through scrutiny and appropriate DC. **Earn Income:** see downtime chapter.

# 7. Spellcasting and magical effects

## 7.1 Traditions and casting models

Arcane, divine, occult and primal are the four spell traditions. Each tradition has its own spell list and associated identification skill (Arcana, Religion, Occultism, Nature). A spell can appear in multiple lists; a caster's class determines the tradition used for that casting. Remaster generally uses a shared spellcasting proficiency rather than separate ranks for each tradition; attribute can still differ by casting source.

Prepared casters assign a particular spell and rank to each available slot during daily preparations. Each prepared slot is expended once when cast; preparing the same spell in multiple slots permits multiple uses. A prepared caster can use higher slots to prepare heightened versions of known/available spells. Spontaneous casters maintain a repertoire of known spells at particular ranks and spend any unused slot of matching rank to cast a repertoire spell. Knowing a spell at one rank does not normally grant every heightened version. Signature spells allow heightening using slots of appropriate ranks without separate repertoire entries, including lower versions when eligible. The number of signature spells and repertoire changes are class-specific.

Spell rank measures magical power (1–10), not character level. A standard full caster gains access to rank r at character level 2r − 1. Cantrips are freely repeatable and auto-heighten to half level rounded up. Focus spells likewise auto-heighten, but cost Focus Points; ordinary slotted spells require a suitable slot. Innate spells follow their stated frequency, normally use CHA for attacks and DC, and are independent of ordinary spell slots. An innate cantrip is freely repeatable. Rituals have a separate process. Bounded casters such as magus and summoner use a limited range of slots, rather than the full-caster table.

## 7.2 Reference slot progression for standard three-slot full casting

This table applies to the usual three-slots-per-rank model before class-specific extra slots, divine font, curriculum, bloodline changes, or other exceptions. Some classes use two-slot or four-slot patterns, and their own tables override this.

| Level | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 1 | 2 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| 2 | 3 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| 3 | 3 | 2 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| 4 | 3 | 3 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| 5 | 3 | 3 | 2 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| 6 | 3 | 3 | 3 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| 7 | 3 | 3 | 3 | 2 | 0 | 0 | 0 | 0 | 0 | 0 |
| 8 | 3 | 3 | 3 | 3 | 0 | 0 | 0 | 0 | 0 | 0 |
| 9 | 3 | 3 | 3 | 3 | 2 | 0 | 0 | 0 | 0 | 0 |
| 10 | 3 | 3 | 3 | 3 | 3 | 0 | 0 | 0 | 0 | 0 |
| 11 | 3 | 3 | 3 | 3 | 3 | 2 | 0 | 0 | 0 | 0 |
| 12 | 3 | 3 | 3 | 3 | 3 | 3 | 0 | 0 | 0 | 0 |
| 13 | 3 | 3 | 3 | 3 | 3 | 3 | 2 | 0 | 0 | 0 |
| 14 | 3 | 3 | 3 | 3 | 3 | 3 | 3 | 0 | 0 | 0 |
| 15 | 3 | 3 | 3 | 3 | 3 | 3 | 3 | 2 | 0 | 0 |
| 16 | 3 | 3 | 3 | 3 | 3 | 3 | 3 | 3 | 0 | 0 |
| 17 | 3 | 3 | 3 | 3 | 3 | 3 | 3 | 3 | 2 | 0 |
| 18 | 3 | 3 | 3 | 3 | 3 | 3 | 3 | 3 | 3 | 0 |
| 19 | 3 | 3 | 3 | 3 | 3 | 3 | 3 | 3 | 3 | 1 |
| 20 | 3 | 3 | 3 | 3 | 3 | 3 | 3 | 3 | 3 | 1 |

The 10th-rank slot is exceptional: the ordinary spellcasting class feature grants one at 19, and additional slots require a specific feat or class feature. Cantrip capacity is separate. A caster can leave a slot unprepared if its rules allow, but cannot arbitrarily fill it in combat.

## 7.3 Casting procedure

Check the spell's Cast cost (actions, reaction, free action, minutes or longer), traits, prerequisites, range, targets, area and duration. Spend the specified resource. A spell's traits commonly include concentrate/manipulate depending on its casting, and these can interact with reactions and conditions. A spell attack is a d20 + spell attack modifier vs AC or stated DC; a save is rolled by each target against caster spell DC. Basic saves halve/double damage as defined in chapter 5; other saves have bespoke outcomes. No attack roll is required for a normal saving-throw-only spell. A spell attack contributes to MAP, as does any other attack-trait effect. A reaction can disrupt a spell only if its trigger and effect actually allow it; damage alone does not normally interrupt every spell.

Range is measured from caster or specified origin. Touch requires a creature within reach and does not ordinarily require a separate weapon Strike. A target must meet its creature/object restrictions and applicable line of effect; visual targeting and detection checks apply when required. A burst radiates from a point, a cone extends from a corner/edge in a widening shape, a line travels in a straight direction, an emanation extends out from the origin's space. Solid barriers can block areas; a caster is generally not affected by their own emanation unless they choose or the spell specifies otherwise. For a spell with separate targets, obey target count and spacing requirements.

A spell lasts for its stated duration. A sustained spell ordinarily lasts until the end of the caster's next turn; Sustain (1 action, concentrate) extends it until the end of the next turn again, subject to the spell's maximum duration and special effects. Some spells have different sustain behavior or use an additional action. Dismiss (1 action, concentrate) ends a spell only when its rules allow dismissal. Spell effects with identical bonuses do not stack; if two copies of the same effect overlap, use applicable duplicate-effect rules. Polymorph effects do not ordinarily stack; battle forms have their own restrictions on equipment, spellcasting, attacks, and adjustments to granted statistics.

## 7.4 Focus Points

The first focus spell normally gives a focus pool of one point. Additional focus spells generally increase the pool by one up to three. A focus spell costs one point unless otherwise stated. Daily preparations refill the pool. Refocus is a 10-minute activity consistent with the caster's source of power and restores one point; Remaster allows repeated Refocus activities to recover additional spent points. Focus cantrips, such as compositions and psi cantrips, do not spend points unless a special enhancement does. A Focus Point is not a spell slot. Class abilities using focus points may specify additional exceptions.

## 7.5 Counteracting

A counteract effect uses its counteract modifier vs the effect's DC. For a spell, counteract rank is its rank, not character level; for non-spell effects generally use half source level rounded up. When target has no DC, use the level-based DC or another appropriate source value. Counteract success depends on both the rolled degree and the comparison of ranks.

| Check result | Maximum target rank that can be counteracted |
|---|---|
| Critical success | Your counteract rank + 3 |
| Success | Your counteract rank + 1 |
| Failure | Lower than your counteract rank |
| Critical failure | None |

Counteracting a condition may require counteracting its source rather than its numerical value. Dispel Magic generally targets a spell effect or magic item as specified; it does not negate every supernatural ability automatically. A successful check cannot counteract a rank beyond its degree threshold.

## 7.6 Rituals and magical restrictions

Rituals usually take much longer than encounter spells, require a primary caster of sufficient proficiency, may require secondary casters, and can cost material components. Ritual casting does not normally consume slots or require membership in a spellcasting class. Check primary skill vs ritual DC and apply secondary check modifications; critical failures can have consequences distinct from ordinary failure. The individual ritual determines time, cost, rank, minimum proficiency, secondary skills, and outcomes. A common baseline for primary ritual DC is a very hard (+5) level-based DC for twice the ritual rank; secondary checks often use a standard level-based DC. Treat the listed ritual DC as authoritative when different.

Incapacitation, mental immunity, visual/auditory requirements, sanctification, vitality and void interaction, and detection rules apply when their traits or effect specify. Vitality damage primarily affects undead/void-healing targets as applicable; void damage primarily affects living creatures without void healing. Spirit damage affects creatures with spirits and can interact with holy/unholy weakness. Effects with the healing trait do not automatically heal every creature type. A spell's text determines targeting, not just damage traits. The absence of a spell catalog here means no particular spell's dice, area, duration, or heightened increments should be inferred from its name.

# 8. Class mechanics

The class is the character's continuing level-1–20 framework. The following table identifies key attributes and base HP, not all of a class's starting statistics. Apply CON to HP every level. For exact weapon/armor ranks, starting skill count, individual spell slots and advancement features not explicitly tabulated below, use the linked class entry rather than assuming the common advancement pattern is sufficient. Uncommon or rare options require access. Later releases can update a class without replacing all legacy options.

### Base-class identities and HP

| Class | Key attribute | HP/level | Principal rules model |
|---|---|---:|---|
| Alchemist | INT | 8 | Temporary alchemical items and versatile vials |
| Animist | WIS | 8 | Prepared divine and apparition spellcasting |
| Barbarian | STR | 12 | Rage and instinct |
| Bard | CHA | 8 | Spontaneous occult casting and compositions |
| Champion | STR or DEX | 10 | Divine cause, aura, protective/punitive reaction |
| Cleric | WIS | 8 | Prepared divine casting and font |
| Commander | INT | 8 | Tactics and squad coordination |
| Druid | WIS | 8 | Prepared primal casting, order |
| Exemplar | STR or DEX | 10 | Divine spark and ikons |
| Fighter | STR or DEX | 10 | Elevated weapon proficiency and combat feats |
| Guardian | STR | 12 | Armor, taunt, interception |
| Gunslinger | DEX | 8 | Superior firearm/crossbow proficiency, reload techniques |
| Inventor | INT | 8 | Innovation, Overdrive, unstable actions |
| Investigator | INT | 8 | Leads and precomputed attack checks |
| Kineticist | CON | 8 | At-will elemental impulses |
| Magus | STR or DEX | 8 | Bounded arcane casting, Spellstrike |
| Monk | STR or DEX | 10 | Flurry of Blows, stances, unarmored defense |
| Necromancer | INT | 8 | Occult casting and thralls |
| Oracle | CHA | 8 | Spontaneous divine casting and cursebound abilities |
| Psychic | INT or CHA | 6 | Occult casting, amps, psyche |
| Ranger | STR or DEX | 10 | Hunt Prey, hunter's edge |
| Rogue | DEX or racket option | 8 | Sneak Attack and extensive skill advancement |
| Runesmith | INT | 8 | Trace/etch/invoke runes |
| Sorcerer | CHA | 6 | Spontaneous casting, bloodline tradition |
| Summoner | CHA | 10 | Bounded casting and shared eidolon actions/HP |
| Swashbuckler | DEX | 10 | Panache and finishers |
| Thaumaturge | CHA | 8 | Exploit Vulnerability and implements |
| Witch | INT | 6 | Prepared patron casting, familiar, hexes |
| Wizard | INT | 6 | Prepared arcane spellbook, curriculum and thesis |

## 8.1 Alchemist

Remastered alchemists create temporary items without ordinary crafting costs through advanced alchemy and Quick Alchemy. The formula book determines known formulas; formulas are not spell slots. Start with class-granted Alchemical Crafting and a formula selection. Advanced Alchemy creates a daily batch of infused consumables (normally 4 + INT), at a permitted item level no higher than character level, following research field benefits. These temporary items expire according to the infused/creation rules, generally by next daily preparations. Quick Alchemy (1 action, manipulate) uses a versatile vial to create a qualifying item with a short use window, or creates a quick vial under its special restrictions. The normal versatile vial maximum is 2 + INT; regain two during 10 minutes of exploration up to maximum. A versatile vial can itself serve as a bomb with scaling damage or be used in a research field-specific manner. Do not substitute legacy infused reagents for the Remaster pools.

Research fields: bomber (bomb placement and splash), chirurgeon (medical support, Crafting-related treatment benefits), mutagenist (mutagens and interacting transformations), toxicologist (poison application and overcoming certain poison defenses). Each field gives specific formulas and field vial benefits, plus later upgrades. Quick Alchemy items do not become permanent inventory or sale goods. Persistent poisons, mutagen drawbacks, bomb splash and item-level rules still apply. Class feats expand efficient creation, splash control, healing, mutagen use and poison effects. Class entry: https://pathdb.net/classes/alchemist

## 8.2 Animist

An animist is a WIS-based divine caster with two interconnected spell sources: spells personally prepared and spells available through apparitions. Apparition choices are made during daily preparations, and provide associated apparition skills, spells and a vessel spell. Select primary apparition(s) under the class rules; vessel spells and their availability depend on the current bond. Vessel spells generally use Focus Points and may have Sustain effects. Practices define how the character connects to or changes its spiritual companions, with specific abilities at later levels. Apply the separate spell slot and apparition progression rather than treating every available spell as freely castable. An apparition is not an independently commanded minion merely because the animist channels it. Class entry: https://pathdb.net/classes/animist

## 8.3 Barbarian

Rage (1 action, concentrate, rage) gives temporary HP equal to level + CON (minimum 1), adds 2 melee damage before instinct changes, and restricts concentrate actions lacking the rage trait, with explicit exceptions such as Seek. The extra damage is halved for agile attacks. Rage lasts 1 minute, until no enemies can be perceived, or until unconscious, as applicable. Remaster no longer applies the universal legacy rage AC penalty. Quick-Tempered can permit entering Rage as a triggered free action when rolling initiative under its requirements. Instinct changes damage type, amount, eligible abilities and potential anathema. Examples: animal grants natural attacks and form restrictions; dragon adds draconic effects; giant uses oversized weapon and clumsy tradeoff; spirit gives spirit/ghost-related damage; fury emphasizes unrestricted aggression; superstition emphasizes magical opposition; elemental adds elemental effects. Instinct specialization at higher levels increases damage and raging resistance grants specific resistance while raging. Rage does not itself grant extra actions or convert ranged attacks into melee attacks. Feats include movement, intimidation, area attacks, combat maneuvers, and instinct-specific techniques. Class entry: https://pathdb.net/classes/barbarian

## 8.4 Bard

CHA-based spontaneous occult caster, using the standard full-caster three-slot framework, a repertoire, signature spells, and composition magic. Composition cantrips auto-heighten and ordinarily cost no Focus Points; composition focus spells cost points. Only one composition can normally be cast each turn and only one active composition maintained at a time; special feats modify this. Courageous Anthem is a 1-action composition granting a +1 status bonus to attack rolls, damage rolls and saves against fear to allies in a 60-foot emanation for 1 round. Status stacking still applies. A muse grants additional spell or feat options: enigma emphasizes knowledge; maestro extends/improves compositions; polymath expands versatility; warrior emphasizes coordination and martial abilities. Muse-specific focus spells, duration extensions and Performance checks use their own rules. Class entry: https://pathdb.net/classes/bard

## 8.5 Champion

Choose deity, cause, permitted sanctification, and associated edicts/anathema. Heavy armor, champion's aura and cause-based reactions define the chassis. The aura is ordinarily 15 feet; reaction triggers often require both enemy and ally within aura. A justice champion's Retributive Strike reaction grants an ally resistance to triggering damage equal to 2 + level and permits a melee Strike against the triggering enemy when in reach. Other causes change the reaction: redemption can offer an enemy a choice to mitigate harm or receive a penalty; liberation helps allies escape or move; grandeur and obedience/desecration/iniquity have their own triggers and results. Do not use justice's damage resistance formula as a universal substitute for each cause. Devotion spells are focus spells; Lay on Hands heals a living target 6 HP per spell rank and grants +2 status AC for one round to an allied target, or harms an eligible undead target using its save and damage rules. A champion can choose alternate devotion spells if eligible. Blessings can enhance shield, armament or movement; armor proficiency progresses earlier and higher than most classes. Shield Block requires the corresponding reaction, not merely the aura. Class entry: https://pathdb.net/classes/champion

## 8.6 Cleric

WIS prepared divine caster. A deity determines granted spell options, favored weapon, domains, sanctification permissions and conduct. Divine Font supplies extra slots of the highest available ordinary spell rank for Heal or Harm according to deity and selection; Remaster uses a fixed scaling allotment (four at level 1, five at level 5, six at level 15), not CHA-based legacy font slots. Choose cloistered doctrine (casting-oriented) or warpriest (armor/weapon-oriented). Doctrine progression changes saves, spell and weapon proficiency, and access to a domain spell or Shield Block. Domain Initiate and later feats grant focus spells. Heal/Harm have one-, two- and three-action variants with different range/area and effects; the two-action healing form adds 8 HP per rank to its 1d8 per rank healing, whereas the three-action form affects a 30-foot emanation. Vitality/void target eligibility matters; font does not grant free slots for unrelated spells. Class entry: https://pathdb.net/classes/cleric

## 8.7 Commander

INT-based martial leader. During preparation organize an eligible squad of allies and prepare tactics from the known tactic list; use banner-related communication and range requirements. A tactic is an activity directing one or more squadmates to take specified actions (such as movement, attacks or defense) with the tactic's stated reaction, free-action and eligibility rules. It does not grant arbitrary actions or erase MAP restrictions. Commanders have a special structure for coordinating squadmate reactions, including granted tactical reactions when the class feature permits them. The banner must be positioned/borne according to the feature and can affect initiative and tactical range. Higher-level features improve prepared/known tactics and the ability to coordinate multiple allies. Class feats can grant additional tactics, formation benefits and command-related abilities. Exact tactic costs, targets and reaction allowances are distinct entries, not interchangeable. Class entry: https://pathdb.net/classes/commander

## 8.8 Druid

WIS-based prepared primal caster. Select a druidic order, gaining its skill training, order spell and associated feat or benefit. Orders include animal (animal companion), leaf (plant-related support), storm (weather and electricity), untamed (battle forms), flame, stone and wave. Additional orders can be accessed through feats such as Order Explorer, subject to prerequisites. Untamed Form is focus magic granting specific battle forms; it does not allow unrestricted creature statistics or unrestricted casting inside a form. A battle form states which attacks, movement, AC and skill modifiers are used. Primal spells are prepared from the available list each day. Focus spells use the focus pool and Refocus. Druid anathema depends on class/order restrictions. Class entry: https://pathdb.net/classes/druid

## 8.9 Exemplar

Martial class with a divine spark and three initial ikons representing body, worn and weapon manifestations. One ikon normally holds the spark at a time. A sparked ikon supplies its immanence benefit; its Spark Transcendence ability uses the listed action cost and transfers the spark to another eligible ikon after resolution. Shift Immanence (1 action) changes which ikon holds the spark without activating a transcendence effect. An inactive ikon does not give its immanence benefit unless an explicit feature allows it. Ikons specify permitted objects or body features, damage scaling, area, DC, and target restrictions. Epithets gained as progression advances add effects tied to the growing divine identity. The class does not have ordinary full-caster slots. Class entry: https://pathdb.net/classes/exemplar

## 8.10 Fighter

At 1st level the fighter has expert Perception, Fortitude and Reflex, trained Will, expert simple/martial weapons and unarmed attacks, trained advanced weapons, trained light/medium/heavy armor and unarmored defense, and trained fighter class DC. Trained in Acrobatics or Athletics, plus 3 + INT other skills. Choose STR or DEX key attribute. Start with Reactive Strike, Shield Block and a class feat. Reactive Strike uses a reaction when a creature within reach performs a manipulate or move action, makes a ranged attack, or leaves a square during a move action; make a melee Strike, and on a critical hit disrupt a triggering manipulate action. Step and forced movement exceptions apply. This Strike ordinarily has no MAP and does not contribute to it.

### Fighter-specific advancement milestones (add universal advancement from chapter 2)

| Level | Automatic class feature |
|---:|---|
| 1 | Initial proficiencies, Reactive Strike, Shield Block, class feat |
| 2 | — |
| 3 | Bravery |
| 4 | — |
| 5 | Fighter Weapon Mastery |
| 6 | — |
| 7 | Battlefield Surveyor, Weapon Specialization |
| 8 | — |
| 9 | Battle Hardened, Combat Flexibility |
| 10 | — |
| 11 | Armor Expertise, Fighter Expertise |
| 12 | — |
| 13 | Weapon Legend |
| 14 | — |
| 15 | Greater Weapon Specialization, Improved Flexibility, Tempered Reflexes |
| 16 | — |
| 17 | Armor Mastery |
| 18 | — |
| 19 | Versatile Legend |
| 20 | — |

Bravery increases Will to expert, upgrades successful Will saves against fear to critical success and reduces frightened by 1 when gained. Fighter Weapon Mastery makes one weapon group master with simple/martial weapons and expert with advanced; critical specialization applies to appropriate master weapons. Battlefield Surveyor increases Perception to master and provides +2 circumstance initiative with Perception. Weapon Specialization adds 2 damage at expert, 3 master, 4 legendary. Combat Flexibility permits a daily extra fighter feat of 8th level or lower; Improved Flexibility grants another of up to 14th level and allows dependencies where specified. Armor Expertise and Armor Mastery raise armor/unarmored ranks; Fighter Expertise raises class DC to expert. Weapon Legend raises chosen weapon group to legendary (advanced master), other simple/martial and unarmed to master. Battle Hardened raises Fortitude to master and upgrades successful Fortitude saves to critical successes. Tempered Reflexes raises Reflex to master and upgrades successful Reflex saves to critical successes. Greater Weapon Specialization increases rank-based damage to 4/6/8. Versatile Legend raises weapon proficiency for remaining groups and fighter class DC according to the feature. Feat choices include Double Slice (2 actions, two melee weapons, two Strikes at starting MAP; second attack −2 if non-agile; combine damage for defenses), Sudden Charge (2 actions, flourish; Stride twice and Strike), and other styles. Class source: https://pf2orc.d20pfsrd.com/class/fighter/

## 8.11 Guardian

STR martial defender with exceptional armor and a 12 HP chassis. Taunt establishes pressure on an enemy to attack the guardian, using the specific targeting and defensive tradeoffs in the class feature; it is not a hard universal mind-control effect. Intercept Attack uses a reaction to interpose the guardian against an attack on an eligible nearby ally and applies resistance under its trigger. Armor-related features improve protection earlier than standard martial advancement. The class can select tactics and feats involving threat management, interception, difficult movement, and mitigation. Do not interchange the guardian's interception trigger with a champion's aura reaction or Shield Block; each has its own position requirements and timing. Class entry: https://pathdb.net/classes/guardian

## 8.12 Gunslinger

DEX martial class with superior attack proficiency for firearms and crossbows. A gunslinger's way grants initial deed, special reload, skill training and advanced/greater deeds. Drifter combines melee and firearm; pistolero uses one-handed shooting and social maneuvers; sniper uses concealment and precise positioning; vanguard uses heavier weapons and close-range maneuvers; triggerbrand uses combination weapons; spellshot is a class archetype. Reload action costs and hand requirements come from weapon and special reload features. Singular Expertise adds a circumstance damage bonus to qualifying firearms/crossbows. Fatal and deadly traits produce critical-specific damage; misfire rules apply in specified situations rather than every ordinary miss. Opening deeds are triggered around initiative, not a second turn. Class entry: https://pathdb.net/classes/gunslinger

## 8.13 Inventor

INT martial class with armor, weapon or construct innovation. Start with chosen innovation and initial modification; later breakthrough and revolutionary modifications add options within their categories. Overdrive (1 action) uses Crafting against standard level DC; critical success adds INT modifier to qualifying damage, success adds half INT modifier, failure no benefit, critical failure can inflict fire damage and temporarily prevent retry. Overdrive normally lasts 1 minute and uses its own retry rules; later features increase its damage. Explode and other unstable abilities require an unstable check after use; failure prevents further unstable actions until the inventor spends 10 minutes repairing/resetting the innovation, and critical failure has additional consequences. Apply the current unstable flat-check DC specified by the class/errata (legacy commonly DC 17; newer material can change it). Construct innovation uses companion statistics and commands rather than a second freely acting PC. Offensive Boost adds a selected type of damage to qualifying attacks at higher level. Class entry: https://pathdb.net/classes/inventor

## 8.14 Investigator

INT class with Pursue a Lead, Clue In, Devise a Stratagem and Strategic Strike. A lead establishes an investigation subject and grants a circumstance bonus to relevant investigative checks. Devise a Stratagem (normally 1 action; free when its qualifying lead condition applies) rolls a d20 for a selected opponent, replacing the first eligible Strike roll against that opponent later in the turn; qualifying weapons permit INT in place of STR/DEX. A poor pre-roll can motivate an attack on another target or a different action. The class's special handling of non-Strike offensive checks and strategic choices must follow the Remaster version. Strategic Strike starts at 1d6 precision and increases at odd levels as specified (commonly every four levels after 1, to 5d6 at 17). Methodologies: alchemical sciences, empiricism, forensic medicine, interrogation. Each grants specific tools/skill actions or feats. Investigator obtains additional skill increases and skill feats, with later odd/even selection restrictions where the table specifies mental skills. Class entry: https://pathdb.net/classes/investigator

## 8.15 Kineticist

CON-based class with no ordinary spell slots. Select a single-gate or dual-gate path among air, earth, fire, metal, water and wood. Channel Elements (1 action) activates the kinetic aura and can include an eligible one-action impulse or Elemental Blast as specified. Impulses require a channeled gate and ordinarily a free hand. They use kineticist class DC or impulse attack modifier as appropriate, not slotted spellcasting. Elemental Blast has a one-action and two-action version; the two-action version adds CON to damage, and melee blasts also use the applicable STR rules. Damage die, range and damage types are element-specific. Weapon potency/striking runes do not increase blasts; the gate attenuator supplies item bonus to impulse attacks. Blast dice increase at designated levels. Overflow impulses deactivate the aura after use and require rechanneling before further impulses. Stance impulses are subject to stance and aura restrictions. At gate threshold levels (5, 9, 13, 17) expand element access or deepen an existing gate through impulse feats and junctions (aura, critical blast, elemental resistance, skill, or impulse as permitted). Class entry: https://pathdb.net/classes/kineticist

## 8.16 Magus

Bounded prepared arcane caster with INT casting and STR/DEX martial key attribute. Spellstrike is a 2-action activity combining an eligible spell attack with a Strike, using the Strike result for both and applying relevant spell effect. Both components contribute to MAP, but penalty does not increase until the combined activity finishes. Spellstrike becomes unavailable until recharged with the 1-action recharge or a conflux spell. Conflux spells use Focus Points. Expansive Spellstrike and related feats broaden spell eligibility; do not automatically attach any save spell to a weapon. Arcane Cascade (1-action stance) requires a prior qualifying spell cast or Spellstrike and adds melee damage with selected type; the amount rises with specialization. Hybrid studies: inexorable iron, laughing shadow, sparkling targe, starlit span, twisting tree. Study modifies requirements and benefits, notably Starlit Span permits ranged Spellstrike. The class normally maintains only its highest two available ordinary spell ranks with two slots each after bounded progression settles; special studious slots grant particular extra options. Class entry: https://pathdb.net/classes/magus

## 8.17 Monk

STR/DEX martial class with expert unarmored defense at 1 and strong saves. Flurry of Blows (1 action, flourish) performs two unarmed Strikes; apply MAP normally and combine damage against the same target for resistance/weakness where specified. Cannot use another flourish the same turn. Powerful Fist increases fist die to d6 and removes the ordinary lethal-use penalty for nonlethal unarmed attacks. Stances grant specialized unarmed attacks and restrictions (e.g. some require exclusive use of the stance attack or unarmored defense). Incredible Movement increases Speed while unarmored, scaling with level. Mystic Strikes and later features bypass particular resistances and improve weapon-like proficiency. Path to Perfection features let the monk select improved save categories. Qi spells, gained through feats, use Focus Points and a chosen permitted magical tradition. Handwraps of mighty blows carry fundamental/property runes for eligible unarmed attacks. Class entry: https://pathdb.net/classes/monk

## 8.18 Necromancer

INT-based occult caster introduced in Impossible Magic (2026). Creates thralls through the class's dedicated action, placing them under the range, occupancy and duration requirements of that action. Thralls are expendable supernatural battlefield resources rather than conventional independently acting animal companions. Grave spells and feats can consume, reposition or otherwise exploit them. Grim fascination supplies a grave spell and modifies created thralls. Some effects are resolved relative to a thrall's position; the necromancer does not gain the thrall's location as a universal spell origin. Use the published class rather than playtest mechanics, especially for thrall limits, grave spell costs and progression. Current errata also specifies traits for the dedication's thrall action. Class entry: https://pathdb.net/classes/necromancer ; errata: https://paizo.com/pathfinder/faq/

## 8.19 Oracle

CHA spontaneous divine caster. Choose a mystery granting class-specific abilities, revelation focus spells and curse mechanics. Examples: ancestors, battle, bones, cosmos, flames, life, lore, tempest, time. In Remaster, cursebound abilities increase cursebound by 1 (unless specifically different), with a maximum normally 2 initially, 3 at higher progression and 4 at later progression. The mystery's curse imposes specific penalties at each value; curse effects are not freely chosen or interchangeable. An oracle cannot use another cursebound ability when already at maximum. Refocus reduces cursebound as specified by the oracle feature and replenishes focus under standard rules; daily preparations reset it. Revelation focus spells do not all automatically increase cursebound under Remaster; check the trait. The legacy minor/moderate/major curse progression should not be combined with this system. Class entry: https://pathdb.net/classes/oracle

## 8.20 Psychic

INT or CHA spontaneous occult caster, with a two-slot-per-rank pattern rather than standard three. Conscious mind determines special psi cantrips and associated spells; subconscious mind establishes casting attribute and psyche-related ability. Psi cantrips auto-heighten and have special unamped effects. Amping spends a Focus Point to use the specified empowered variant; not every general cantrip can be amped. Unleash Psyche is a triggered free action under its requirements (normally after casting a spell on the preceding turn); lasts two rounds, increases damage for qualifying spells by a status bonus equal to twice spell rank, and enables psyche actions. When it ends, the psychic becomes stupefied 1 for two rounds and cannot immediately unleash again. Focus recovery has class-specific interactions. Class entry: https://pathdb.net/classes/psychic

## 8.21 Ranger

STR/DEX martial. Hunt Prey (1 action, concentrate) designate one creature within appropriate perception or known tracking circumstances; gain +2 circumstance to Seek/Track against it and ignore the penalty in the second range increment against it, plus the selected hunter's edge. Ordinarily one prey at a time until a new one is designated or daily preparations. Flurry reduces MAP against prey (normally −3/−6, agile −2/−4; improves further with mastery). Precision grants extra precision damage on the first successful hit per round against prey (1d8 initially, scaling with class progression). Outwit grants bonuses to relevant Deception, Intimidation, Stealth and Recall Knowledge against prey and a circumstance AC bonus against its attacks. Masterful Hunter upgrades the chosen edge. Feats provide animal companions, warden focus spells, twin attacks, archery and terrain/trap options. Hunt Prey does not itself confer precise knowledge of an undetected enemy's location. Class entry: https://pathdb.net/classes/ranger

## 8.22 Rogue

DEX or racket-specific key attribute, 8 HP, expert Perception and Reflex, trained Fortitude and expert Will in the standard chassis. Trained simple/martial weapons and unarmed, light armor and unarmored defense, and rogue class DC. Stealth and racket skills plus the class's additional skill training. Skill feat at each level, skill increase at each level after first. Sneak Attack: extra precision damage on a Strike against off-guard target with an agile/finesse melee or unarmed attack or a ranged weapon/unarmed attack, with racket and feat exceptions. If using a thrown melee weapon at range, the weapon must satisfy the applicable agile/finesse rule. Sneak Attack increases 1d6 at 1, 2d6 at 5, 3d6 at 11, 4d6 at 17. Surprise Attack makes creatures that have not yet acted off-guard against you in first round when using Deception or Stealth initiative.

Rackets include thief (DEX damage with qualifying finesse melee attacks), ruffian (STR option, broader weapon/armor usage under its restrictions), scoundrel (social/Feint benefits), mastermind (knowledge-based off-guard), and eldritch trickster (legacy archetype-based spellcasting option; check campaign compatibility). Debilitating Strike is triggered on a qualifying hit against an off-guard target and applies an available debilitation, with duration typically until end of next turn. At higher level Double Debilitation permits two simultaneously.

### Rogue-specific advancement (in addition to ancestry, general and attribute schedule)

| Level | Sneak Attack | Class-specific milestones |
|---:|---:|---|
| 1 | 1d6 | Racket, Surprise Attack, class feat, skill feat |
| 2 | 1d6 | Class feat, skill feat, skill increase |
| 3 | 1d6 | Deny Advantage, skill feat/increase |
| 4 | 1d6 | Class feat, skill feat/increase |
| 5 | 2d6 | Weapon Tricks, skill feat/increase |
| 6 | 2d6 | Class feat, skill feat/increase |
| 7 | 2d6 | Evasion, Vigilant Senses, Weapon Specialization, skill feat/increase |
| 8 | 2d6 | Class feat, skill feat/increase |
| 9 | 2d6 | Debilitating Strike, Rogue Resilience, skill feat/increase |
| 10 | 2d6 | Class feat, skill feat/increase |
| 11 | 3d6 | Rogue Expertise, skill feat/increase |
| 12 | 3d6 | Class feat, skill feat/increase |
| 13 | 3d6 | Improved Evasion, Incredible Senses, Master Tricks, skill feat/increase |
| 14 | 3d6 | Class feat, skill feat/increase |
| 15 | 3d6 | Greater Weapon Specialization, skill feat/increase |
| 16 | 3d6 | Class feat, skill feat/increase |
| 17 | 4d6 | Double Debilitation, skill feat/increase |
| 18 | 4d6 | Class feat, skill feat/increase |
| 19 | 4d6 | Light Armor Mastery, Master Strike, skill feat/increase |
| 20 | 4d6 | Class feat, skill feat/increase |

Deny Advantage prevents lower/equal-level hidden, undetected and flanking attackers from automatically making the rogue off-guard in the specified circumstances. Weapon Tricks improves weapon proficiency and grants applicable critical specialization. Debilitating Strike basic options include −10-foot status penalty to Speeds or enfeebled 1. Evasion raises Reflex to master, success becomes critical success; Improved Evasion raises it further with additional degree improvements. Master Strike has incapacitation-related restrictions and its own Fortitude outcomes. Class source: https://pf2orc.d20pfsrd.com/class/rogue/

## 8.23 Runesmith

INT class introduced in Impossible Magic (2026), centered on magical runes attached or applied to eligible subjects. Etched runes last according to their etching rules; traced runes are faster and temporary. Invoke Rune abilities activate a rune's defined magical effect; individual runes have their own origin, target, effect, and termination behavior. Use published rules for the number of etched/traced runes and allowed invocations rather than importing a playtest limit. The class grants class feats at level 1 and every even level; from 4 and every two levels afterward learns a formula for an armor or weapon property rune. The 2026 errata explicitly clarifies tracing a rune is not meant to require a hand. Ordinary equipment fundamental and property runes are still governed by equipment rules; class-created rune effects do not automatically occupy equipment rune slots. Class entry: https://pathdb.net/classes/runesmith ; errata: https://paizo.com/pathfinder/faq/

## 8.24 Sorcerer

CHA spontaneous caster. Bloodline determines tradition (arcane, divine, occult, primal), trained skills, granted spells, bloodline focus spells and blood magic effect. Sorcerers have a larger ordinary slot allotment than standard three-slot casters (typically three slots at first acquisition of rank, four from the next level, except rank 10). Granted spells are part of repertoire as specified. Signature spells permit flexible heightening. Sorcerous Potency adds a status bonus equal to spell rank to qualifying HP-restoring or damaging slotted spells, subject to feature restrictions; it is not an extra attack bonus. Blood magic triggers on eligible bloodline spell casting and creates a listed additional effect; not all spells trigger all blood magic options. Feats can add spells from outside the usual tradition or modify casting. Class entry: https://pathdb.net/classes/sorcerer

## 8.25 Summoner

CHA bounded spontaneous caster with eidolon. Eidolon type determines tradition and special attacks/abilities. Summoner and eidolon share HP, MAP, and action economy, but have separate positions and most other statistics. An effect hitting both simultaneously normally reduces shared HP only once using the larger applicable damage; apply separate non-HP effects as appropriate. Act Together (once per turn, tandem) spends one to three actions: one partner performs an activity of that cost and the other performs one single action; this effectively yields an extra action without granting two independent three-action turns. Manifest Eidolon (3 actions) brings it into eligible space; distance restrictions and unmanifesting rules apply. Tandem actions cannot generally be nested in other tandem actions. Evolution feats alter eidolon attacks, mobility or defenses. Bounded casting uses only a small number of highest-rank slots, with separate repertoire and signature rules. Class entry: https://pathdb.net/classes/summoner

## 8.26 Swashbuckler

DEX martial. Panache represents an advantage from stylish or daring actions. Remaster bravado trait actions can grant panache under their success or temporary failure rules. Tumble Through is a common source; style grants another (e.g. gymnast uses Athletics, fencer Feint, braggart Demoralize, battledancer Performance, wit Bon Mot, rascal trickery). Panache grants Speed and precision benefits under the feature. Precise Strike adds a small flat precision amount while possessing panache with qualifying weapons and a larger dice amount on a finisher, scaling by level. Confident Finisher consumes panache and has a failure effect dealing half its precise strike damage. After a finisher, no further attack-trait actions that turn unless explicit exception. Finishers require panache and appropriate weapon. The subclass and class feat determine exactly which daring actions have bravado and their restrictions. Class entry: https://pathdb.net/classes/swashbuckler

## 8.27 Thaumaturge

CHA martial occult specialist, without ordinary spell slots. Exploit Vulnerability (1 action, once per round, manipulate) selects a creature and uses Esoteric Lore against its standard level DC. On success identify a weakness and choose Mortal Weakness (trigger the creature's greatest suitable weakness even when the weapon would not normally qualify) or Personal Antithesis (create a personal weakness of 2 + half character level, rounded down, against your qualifying attacks). On failure Personal Antithesis remains available; critical failure has an adverse consequence. Exploit lasts until changed according to the feature. Esoteric Lore uses CHA and automatically improves proficiency with level. Implements: amulet, bell, chalice, lantern, mirror, regalia, tome, wand, weapon. Each gives an initiate benefit and may provide adept/paragon benefits at higher levels; additional implements become available at 5 and 15. Implement's Empowerment adds 2 damage per weapon damage die when wielding implements and appropriate one-handed weapons/unarmed attacks subject to hand restrictions. An implement's reaction has its own trigger and is not automatically shared among all implements. Class entry: https://pathdb.net/classes/thaumaturge

## 8.28 Witch

INT prepared caster; patron determines one tradition, a hex cantrip, a familiar ability and an associated skill. Familiar stores spells known in place of a conventional spellbook; teaches spells through the familiar learning rules. Cantrips and prepared spell slots are chosen during daily preparations. Familiar receives additional familiar abilities, including the patron ability, and is replaced according to the class's special rules if lost. Hex spells include hex cantrips and focus spells; normally only one hex can be cast each turn, whether cantrip or focus, subject to class-specific exceptions. Cackle and other feats can alter Sustain economy. Patron familiar effects often activate when casting or sustaining a hex, depending on patron. The familiar is not automatically an independent full combatant; minion and familiar rules apply. Class entry: https://pathdb.net/classes/witch

## 8.29 Wizard

INT prepared arcane caster. Spellbook begins with arcane cantrips and 1st-rank spells; adds spells during level advancement and can learn more using Arcana. Arcane school in Remaster is a curriculum, not the legacy eight-school spell categorization. The curriculum determines which spells qualify for an additional restricted spell slot per rank and school focus spell. Universal/civic or specialty curricula have specific rules. Arcane thesis: improved familiar attunement, spell substitution, spell blending, staff nexus, experimental spellshaping or another permitted thesis. Spell Substitution allows replacing a prepared unexpended spell through a 10-minute process; Spell Blending trades slots under its specified rank/quantity restrictions; Staff Nexus alters staff preparation. Drain Bonded Item (free action, once per day normally) allows casting one already-prepared and expended spell again, as permitted; not an extra slot for an unprepared spell. Class progression grants spellcasting expert at 7, master at 15 and legendary at 19 under the ordinary full-caster model. Class entry: https://pathdb.net/classes/wizard

# 9. Equipment, runes, and carrying capacity

## 9.1 Currency, access and inventory

1 pp = 10 gp; 1 gp = 10 sp = 100 cp. Item level measures complexity/power and availability, not a general requirement that the wielder's level equal the item level. A settlement typically stocks common items up to settlement level; uncommon and rare items require access or adjudication. Ordinary resale is usually half price; currency and trade goods can be exceptions. Consumables are used up when activated. An invested item must be invested to grant investment-dependent benefits; normally at most ten invested items per day. Investment usually occurs when equipping the item, and a removed item does not free the day's investment count for another item.

Bulk represents size/weight and awkwardness. L means light Bulk; ten L count as 1 Bulk (ignore remaining fraction when totaling), negligible items normally contribute nothing. Coins normally count 1 Bulk per 1,000 coins. Carrying limit before encumbered: 5 + STR Bulk; absolute carrying limit 10 + STR Bulk. Negative STR reduces both. Encumbered imposes clumsy 1 and −10 feet to Speeds (minimum 5 feet). Containers have capacity and may reduce effective Bulk according to their individual rules. Size changes the Bulk calculation for gear and carrying limits; equipment fitted for a significantly different size may be unusable or differently weighted.

Hands are a separate constraint from Bulk. Drawing, retrieving, swapping, regripping, loading, or activating an item may cost an Interact action. A worn item can still require a hand to activate. A stowed weapon cannot make a Strike until drawn. A two-handed weapon can be held in one hand without being wielded for its two-handed attacks; release is free, regrip normally Interact.

## 9.2 Weapons

Weapons have proficiency category (simple, martial, advanced), damage dice/type, hands, price, Bulk, group, traits, and sometimes range and reload. A weapon's attack rank is separate from its group. A thrown weapon has a range increment and usually returns only with a returning rune or a special ability. Reload 0 generally includes drawing/loading ammunition in the attack; reload 1 or greater requires the corresponding number of Interact actions. Ammunition is expended; special ammunition activation can cost an extra action. Repeating and capacity weapons have distinct magazine/barrel handling rules.

### Common weapon examples (base mundane statistics; not an exhaustive weapon list)

| Weapon | Category | Base damage | Hands | Notable traits |
|---|---|---|---:|---|
| Dagger | Simple | 1d4 P | 1 | Agile, finesse, thrown 10 ft, versatile S |
| Club | Simple | 1d6 B | 1 | Thrown 10 ft |
| Staff | Simple | 1d4 B | 1 | Two-hand d8 |
| Spear | Simple | 1d6 P | 1 | Thrown 20 ft |
| Longsword | Martial | 1d8 S | 1 | Versatile P |
| Shortsword | Martial | 1d6 P | 1 | Agile, finesse, versatile S |
| Rapier | Martial | 1d6 P | 1 | Deadly d8, disarm, finesse |
| Greatsword | Martial | 1d12 S | 2 | Versatile P |
| Greataxe | Martial | 1d12 S | 2 | Sweep |
| Glaive | Martial | 1d8 S | 2 | Deadly d8, forceful, reach |
| Longbow | Martial | 1d8 P | 1+ | Deadly d10, volley 30 ft; range 100 ft, reload 0 |
| Shortbow | Martial | 1d6 P | 1+ | Deadly d10; range 60 ft, reload 0 |
| Crossbow | Simple | 1d8 P | 2 | Range 120 ft, reload 1 |

B = bludgeoning, P = piercing, S = slashing. 1+ hands means one hand holds and another is needed to shoot. Item-specific price, Bulk and less-common traits remain in the weapon catalog.

### Weapon trait operation

| Trait | Effect |
|---|---|
| Agile | Current attack's MAP becomes −4/−8. |
| Finesse | Can use DEX instead of STR for melee attack roll; not ordinary damage. |
| Reach | Increases ordinary melee reach. |
| Thrown X | Weapon can be thrown with X-foot range increment; STR damage. |
| Propulsive | Add half positive STR to ranged damage, full negative STR. |
| Two-hand dX | Use listed damage die when held in both hands. |
| Versatile X | Choose ordinary damage type or indicated alternate type on attack. |
| Sweep | +1 circumstance to attack after already attacking a different target with this weapon this turn. |
| Backswing | +1 circumstance to next attack with weapon this turn after a miss. |
| Forceful | Second attack gains circumstance damage equal to base weapon dice count; third/later twice that count. |
| Backstabber | Extra 1 precision against off-guard target, increasing to 2 with +3 potency. |
| Deadly dX | Add one indicated die after doubled critical damage; greater striking adds two, major striking adds three. |
| Fatal dX | On critical hit change ordinary dice to dX before doubling, then add one further dX. |
| Trip, Shove, Grapple, Disarm, Reposition | Allow corresponding maneuver through weapon as specified, with weapon reach and item bonus. |
| Parry | Spend 1 action to gain +1 circumstance AC until next turn begins while weapon remains wielded. |
| Twin | After attack with another matching weapon this turn, add circumstance damage equal to base weapon dice count. |
| Nonlethal | Ordinary use is nonlethal; lethal use typically −2 circumstance attack. |
| Volley X | −2 attack penalty against targets within X feet. |
| Free-hand | Hand may be used for other purposes, but cannot Strike with weapon while hand occupied. |
| Unarmed | Bodily attack, not manufactured weapon; special rune handling. |
| Attached | Must be installed on appropriate other item. |
| Concussive | Apply physical resistance/immunity using the less restrictive of bludgeoning/piercing for applicable attack. |
| Kickback | Additional damage and STR requirement to avoid attack penalty; equipment can support it. |
| Scatter X | On hit, deals splash damage to creatures within specified distance per trait. |

Critical specialization effects are unlocked by class features/feats; they depend on weapon group and are not automatic for every critical hit. Examples: sword imposes off-guard until start of next turn; hammer/flail can knock prone subject to Remaster save; pick adds extra damage per weapon die; bow can pin target to nearby surface subject to requirements. Check group-specific text for saves, DC, duration, and immunity.

## 9.3 Armor and shields

Armor's item bonus, DEX cap, check penalty, Speed penalty, STR requirement, category and traits determine use. When meeting STR requirement, ignore armor check penalty and reduce Speed penalty by 5 feet. Check penalty applies to qualifying STR/DEX skill checks, not ordinary weapon attack rolls or saving throws. Flexible/noisy/comfort/bulwark and other traits have their own effects. Bulwark ordinarily replaces DEX contribution with +3 on damaging Reflex saves, not all Reflex checks. Unarmored defense is a proficiency category, not absence of an AC calculation.

| Mundane armor | Category | Item AC | DEX cap | Check penalty | Speed penalty | STR requirement |
|---|---|---:|---:|---:|---:|---:|
| Explorer's clothing | Unarmored | 0 | +5 | 0 | 0 | — |
| Leather | Light | +1 | +4 | −1 | 0 | +0 |
| Studded leather | Light | +2 | +3 | −1 | 0 | +1 |
| Chain shirt | Light | +2 | +3 | −1 | 0 | +1 |
| Hide | Medium | +3 | +2 | −2 | −5 ft | +2 |
| Scale mail | Medium | +3 | +2 | −2 | −5 ft | +2 |
| Chain mail | Medium | +4 | +1 | −2 | −5 ft | +3 |
| Breastplate | Medium | +4 | +1 | −2 | −5 ft | +3 |
| Splint mail | Heavy | +5 | +1 | −3 | −10 ft | +3 |
| Half plate | Heavy | +5 | +1 | −3 | −10 ft | +3 |
| Full plate | Heavy | +6 | +0 | −3 | −10 ft | +4 |

Shields do not require armor proficiency; they have their own hand, Bulk and Speed considerations. A buckler gives +1 circumstance AC when raised and has special free-hand requirements; standard wooden/steel shields give +2. A tower shield can be used with Take Cover to improve protection. Shield Block requires reaction and appropriate shield status. Repairs restore shield HP if not destroyed. Reinforcing runes increase shield Hardness/HP subject to their minimum and maximum rules; a shield's defensive bonus and Hardness are separate.

| Basic shield | Raised AC | Hardness | HP | BT |
|---|---:|---:|---:|---:|
| Buckler | +1 | 3 | 6 | 3 |
| Wooden shield | +2 | 3 | 12 | 6 |
| Steel shield | +2 | 5 | 20 | 10 |
| Tower shield | +2 | 5 | 20 | 10 |

## 9.4 Fundamental runes and item progression

| Rune | Level | Mechanical change |
|---|---:|---|
| Weapon potency +1 | 2 | +1 item to attack; 1 property slot |
| Weapon potency +2 | 10 | +2 item; 2 property slots |
| Weapon potency +3 | 16 | +3 item; 3 property slots |
| Striking | 4 | 2 ordinary weapon dice |
| Greater striking | 12 | 3 ordinary weapon dice |
| Major striking | 19 | 4 ordinary weapon dice |
| Armor potency +1 | 5 | +1 to armor item bonus; 1 property slot |
| Armor potency +2 | 11 | +2 to armor item bonus; 2 property slots |
| Armor potency +3 | 18 | +3 to armor item bonus; 3 property slots |
| Resilient | 8 | +1 item to saves |
| Greater resilient | 14 | +2 item to saves |
| Major resilient | 20 | +3 item to saves |

Property runes grant specific magical effects; potency determines normal capacity. Fundamental runes do not consume property slots. Transfer/etching uses Crafting and costs/time according to rune rules. A specific magic weapon or armor may restrict property rune customization. Handwraps of mighty blows allow appropriate fundamental/property rune benefits to unarmed attacks. Precious materials may affect weaknesses, resistances and crafting price. A weapon's striking dice count excludes extra precision, property or critical-only dice. Weapon specialization is separate from striking runes.

## 9.5 Magic item activation

Items list their activation cost, frequency, requirements and effect. An item with a spell activation can require Cast a Spell eligibility and appropriate tradition/list access. A scroll is consumed on use and normally requires its spell to be on the user's spell list (or Trick Magic Item or another exception). A wand provides a particular spell generally once per day; overcharging after normal use risks damage/destruction with a flat check under the wand rules. A staff is prepared during daily preparations, gains charges based on spellcasting rank and may be charged differently by prepared vs spontaneous casters; spend charges equal to spell rank, and use only eligible spells. A staff is not a general unlimited spellbook. Potions and elixirs generally use an Interact/activation action, can require an available hand, and are distinct magical/alchemical item types. Mutagens impose benefits and drawbacks, and polymorph restrictions can apply. Talismans are affixed and consumed upon their specified activation. Alchemical items need not be magical; their save DC is often an item statistic, not the user's class DC unless an ability substitutes it.

# 10. Exploration, downtime, and afflictions

## 10.1 Exploration activities

Exploration permits characters to perform one principal ongoing activity while traveling, subject to GM approval and feats. Traveling at half speed is common for activities requiring caution. The exploration activity may set initiative or a starting encounter benefit.

| Activity | Ordinary effect |
|---|---|
| Avoid Notice | Move half travel Speed, use Stealth for initiative when appropriate; compare to enemy Perception DCs for detection. |
| Defend | Move half travel Speed with shield raised; enter encounter with shield raised if appropriate. |
| Detect Magic | Repeat Detect Magic while traveling at half Speed or slower as needed to avoid missing auras. |
| Follow the Expert | Follow a willing expert-or-better ally in a repetitive skill task; add level even if untrained, plus circumstance bonus based on leader rank (+2 expert, +3 master, +4 legendary). |
| Hustle | Travel at twice ordinary travel speed for a limited period, usually minutes based on CON. |
| Investigate | Move half Speed, make secret Recall Knowledge checks for relevant clues at GM discretion. |
| Repeat a Spell | Repeatedly cast a suitable spell while traveling, usually half Speed; prolonged or taxing casting can cause fatigue. |
| Scout | Move half Speed to watch for danger; grant party +1 circumstance initiative when encounter begins. |
| Search | Move at reduced speed, make secret Perception checks for hidden objects/hazards where appropriate. |
| Track | Survival checks to follow signs; ordinarily half travel Speed. |
| Cover Tracks | Survival to hide trail while moving at half travel Speed. |

The GM decides travel pace, time and whether an activity can be maintained. A 25-foot Speed corresponds approximately to 2.5 miles/hour or 20 miles in eight hours under normal conditions; difficult terrain and fatigue affect this. Daily preparations normally take about one hour after rest, reset applicable daily resources, and allow spell preparation and familiar ability selection. An eight-hour rest is not the same as an automatic full HP reset. Food, water and exposure matter where relevant; long periods without rest can cause fatigued.

## 10.2 Downtime and earning money

Earn Income uses an appropriate trained Lore, Crafting, Performance, or other approved skill. Find a job of a level available in the settlement; this is not necessarily your character level. Make an initial check against task-level DC. Success earns the listed amount per day for the task level and proficiency; critical success uses the income for a task one level higher at the same proficiency; failure earns reduced pay; critical failure normally ends the job or damages prospects. Continue the same job without rerolling unless conditions change or GM calls for a new check. Tasks take actual downtime days and may require tools and access.

### Daily income benchmark (gp unless marked sp/cp)

| Task level | Failure | Trained | Expert | Master | Legendary |
|---:|---:|---:|---:|---:|---:|
| 0 | 1 cp | 5 cp | 5 cp | 5 cp | 5 cp |
| 1 | 2 cp | 2 sp | 2 sp | 2 sp | 2 sp |
| 2 | 4 cp | 3 sp | 3 sp | 3 sp | 3 sp |
| 3 | 8 cp | 5 sp | 5 sp | 5 sp | 5 sp |
| 4 | 1 sp | 7 sp | 8 sp | 8 sp | 8 sp |
| 5 | 2 sp | 9 sp | 1 | 1 | 1 |
| 6 | 3 sp | 1.5 | 2 | 2 | 2 |
| 7 | 4 sp | 2 | 2.5 | 2.5 | 2.5 |
| 8 | 5 sp | 2.5 | 3 | 3 | 3 |
| 9 | 6 sp | 3 | 4 | 4 | 4 |
| 10 | 7 sp | 4 | 5 | 6 | 6 |
| 11 | 8 sp | 5 | 6 | 8 | 8 |
| 12 | 9 sp | 6 | 8 | 10 | 10 |
| 13 | 1 | 7 | 10 | 15 | 15 |
| 14 | 1.5 | 8 | 15 | 20 | 20 |
| 15 | 2 | 10 | 20 | 28 | 28 |
| 16 | 2.5 | 13 | 25 | 36 | 40 |
| 17 | 3 | 15 | 30 | 45 | 55 |
| 18 | 4 | 20 | 45 | 70 | 90 |
| 19 | 6 | 30 | 60 | 100 | 130 |
| 20 | 8 | 40 | 75 | 150 | 200 |
| 21 | — | 50 | 90 | 175 | 300 |

The level 21 row is useful for a critical success at level 20; it is not a normal character-level cap change. Availability and minimum rank requirements still apply.

## 10.3 Crafting

To Craft, be trained in Crafting, have access to required tools/workshop and item, and ordinarily have item level no higher than own level. Level 9+ items require master Crafting, level 16+ require legendary. Magical Crafting and Alchemical Crafting are feats that unlock appropriate items. Common formulas are not universally required in Remaster; possessing a formula reduces preparation time (usually from two days to one). Pay at least half the item's Price in raw materials. After initial time, roll Crafting against item-level DC with relevant rarity and circumstance adjustments.

Critical success or success: can finish by paying remaining Price, or spend additional downtime days reducing remaining cost at the Earn Income rate using character level and proficiency (critical success uses one higher task level). Failure: no progress, materials can generally be recovered. Critical failure: ruin 10% of supplied materials and must restart. Multiple eligible consumables can be made as a batch, usually up to four identical items, paying their total cost and applying the batch rules. A formula can grant access only when it actually meets access requirements; knowing how an item works is not free access to every rare item. Specialty crafting variants and alchemical class production have separate mechanics.

## 10.4 Afflictions

A disease, poison or curse can be an affliction with listed save, DC, onset, maximum duration and stages. On exposure, roll initial save. Ordinarily success/critical success prevents affliction; failure starts stage 1, critical failure starts stage 2, after onset if applicable. At the end of each stage's listed interval roll another save. Critical success reduces stage by two, success by one, failure increases by one, critical failure increases by two. Reaching stage 0 ends affliction; maximum stage caps further increases but stage damage/effects can recur. Some diseases are virulent and require two consecutive successes to reduce stage; their critical-success rules differ. Multiple exposures to same poison can worsen stage under exposure rules, whereas diseases and curses generally do not behave identically. Apply each stage's damage and condition effects as stated; conditions can persist for their own duration after affliction ends. Treat Disease/Poison modifies the next save, not automatically removes affliction. Counteract, immunity and remedies apply only when eligible.

## 10.5 Hazards and environment

A hazard has level, detection/Stealth statistics, required minimum proficiency where applicable, disable methods, defenses, HP/Hardness if destructible, trigger and effect. A simple hazard normally resolves one triggered effect; a complex hazard rolls initiative and uses its routine each round until disabled or otherwise ended. Detection may require Search and an eligible rank. Each disable method has its own skill, DC, action cost and number of successes; critical success can count as two in applicable complex tasks. A critical failure can trigger the hazard. Destruction is not equivalent to safe disarming in every case. Environmental hazards can impose recurring damage, saves, terrain limitations, exposure, or fatigue; GM establishes appropriate scale and frequency rather than treating weather as an ordinary Strike.

# 11. Companions, familiars, summons and controlled creatures

## 11.1 Minions and command economy

A creature with the minion trait ordinarily has two actions on its controller's turn when commanded by the controller spending one action, and cannot use reactions unless specifically allowed. It cannot control another minion through ordinary minion rules. If not commanded, ordinarily takes no action except as expressly permitted. Commands to normal animals may need Nature checks; animal companions and summoned creatures use their own rules. A minion is not a second independently controlled three-action character. A companion's special one-action autonomy at mature advancement does not grant two independent actions without a command.

## 11.2 Animal companions

An animal companion starts young, with type-specific size, attributes, Speed, senses, attacks, support benefit and advanced maneuver. Its level matches the owner. Calculate HP from its ancestry/companion base plus level-based HP, including CON as specified in the companion rules. Its proficiency progression is not the owner's; use companion advancement (young, mature, nimble/savage or other specialized types). On Command an Animal, spend one action and companion gains two actions without a usual Nature check. Support costs one of the companion's actions and restricts its other action choices to movement that turn; it gives a type-specific benefit, not a universal attack bonus. Mature companion usually can Stride or Strike once on owner's turn when uncommanded. Mount-capable companions have restrictions on support and movement while mounted unless their features permit it. Companions cannot normally use arbitrary equipment/runes to duplicate PC scaling; only allowed item categories and bonuses apply.

## 11.3 Familiars

A familiar is a tiny magical companion using special stat rules and a daily ability selection. Standard familiar receives two abilities chosen daily (more through certain classes or feats), split among familiar abilities and master abilities. A familiar normally has 5 HP per owner level, uses owner's AC and save modifiers under its stat rules, and has Perception/Acrobatics/Stealth modifiers derived from owner's level and designated attribute. It does not ordinarily make Strikes. It can move, manipulate objects if granted suitable ability, deliver touch spells where permitted, assist exploration, or grant master abilities such as familiar focus. Specific familiars require a minimum number of abilities and preselect some. Witch familiar progression and replacement differ from ordinary familiar loss.

## 11.4 Summoning and eidolons

A summoned creature uses the summoned and minion restrictions. A summoning spell usually requires three actions, gives the creature immediate actions on arrival as specified, and is sustained to provide subsequent actions. The creature's level is restricted by the spell rank; it cannot automatically use every stat block ability (e.g. summoning more creatures or higher-rank spells under summoned restrictions). Losing Sustain ordinarily ends the spell and removes it. An eidolon is governed by Summoner rules, not ordinary minion action economy; see class entry. A construct innovation likewise uses its specific companion advancement.

# 12. Game Master procedures

## 12.1 Encounter budgets

Choose desired threat and adjust for party size. The standard budget assumes four PCs of the same level. Creature costs use creature level relative to party level, not creature hit points or number of attacks. Avoid using an extreme-threat encounter routinely: a single high-level opponent has large accuracy and critical-hit advantages, and an extreme encounter risks defeat even for a fresh party.

| Threat | Four-PC budget | Adjustment for each extra/fewer PC |
|---|---:|---:|
| Trivial | 40 or less | 10 |
| Low | 60 | 15 |
| Moderate | 80 | 20 |
| Severe | 120 | 30 |
| Extreme | 160 | 40 |

| Creature level minus party level | XP cost |
|---:|---:|
| −4 | 10 |
| −3 | 15 |
| −2 | 20 |
| −1 | 30 |
| 0 | 40 |
| +1 | 60 |
| +2 | 80 |
| +3 | 120 |
| +4 | 160 |

Examples: a party of four level-5 PCs facing two level-5 enemies has an 80-XP moderate encounter. A level-7 enemy plus a level-5 enemy costs 80 + 40 = 120 severe. For five PCs a moderate budget becomes 100; the normal reward remains 80 XP per PC, rather than 100 or dividing the budget by five. Add or remove creatures to adjust party size where possible rather than raising solo boss level. Award XP for overcoming threats, including negotiation, bypass or disable when appropriate. Complex hazards usually count as creatures of their level; simple hazards cost one fifth of corresponding creature XP. An accomplishment can grant 10 XP (minor), 30 XP (moderate), or 80 XP (major); do not double-count the same threat automatically. Trivial encounters may give little or no XP under GM discretion. Hero Points are separate from XP.

## 12.2 Wealth and rewards

Party treasure per level is the approximate value given during that level before reaching the next, not starting gold for each PC. For a standard party of four, most levels include two permanent items of party level + 1, two of party level, two consumables of each of levels +1, 0 and −1, and listed currency. Level 1 and 20 have special distributions. Adjust for party size; use treasure to support expected fundamental rune progression and usable equipment, not only items no PC can use. Treasure from defeated enemies counts against the budget. Awarded objects are valued at normal purchase price for budget purposes even if sold at half price.

### Four-character treasure targets (gp)

| Party level | Total approximate value | Currency component |
|---:|---:|---:|
| 1 | 175 | 40 |
| 2 | 300 | 70 |
| 3 | 500 | 120 |
| 4 | 850 | 200 |
| 5 | 1,350 | 320 |
| 6 | 2,000 | 500 |
| 7 | 2,900 | 720 |
| 8 | 4,000 | 1,000 |
| 9 | 5,700 | 1,400 |
| 10 | 8,000 | 2,000 |
| 11 | 11,500 | 2,800 |
| 12 | 16,500 | 4,000 |
| 13 | 25,000 | 6,000 |
| 14 | 36,500 | 9,000 |
| 15 | 54,500 | 13,000 |
| 16 | 82,500 | 20,000 |
| 17 | 128,000 | 30,000 |
| 18 | 208,000 | 48,000 |
| 19 | 355,000 | 80,000 |
| 20 | 490,000 | 140,000 |

At level 1 distribute two level-2 and two level-1 permanent items, two level-2 and three level-1 consumables, and currency. At level 20 the model uses four level-20 permanent items, four level-20 and two level-19 consumables, plus currency. Use the higher-level starting wealth table (a different table) when creating new PCs above level 1; do not give a new level-10 PC all previous party treasure totals.

## 12.3 Designing creatures and hazards

Creature building starts with level, role, size, traits and a coherent set of strengths/weaknesses. Choose numerical benchmarks for AC, attacks, damage, HP, saves, Perception, skills, spell DC and ability DC based on creature level. A creature can have extreme, high, moderate, low or terrible statistics depending on role; giving every statistic the extreme benchmark makes a substantially harder opponent. Monsters are not necessarily built through PC class levels. Assign sensible action costs, frequencies, triggers, cooldowns and damage budgets. Powerful control often has incapacitation, repeat saves or limited duration. Balance an ability's action efficiency and reliability against its damage. A hazard uses different benchmarks for Stealth, disable DC, AC, Hardness, HP and damage, and may need rank requirements. Use the actual GM Core building tables for benchmark numbers rather than extrapolating from PC formulas.

Elite adjustment commonly raises creature AC, attacks, DCs, saves, Perception and skill modifiers by 2; increases Strike and other offensive damage by 2 (4 for limited-use attacks); raises HP by a level-dependent amount. Weak adjustment reverses these changes. Treat an elite creature as one level higher and a weak creature as one lower for ordinary encounter planning, with special handling for the lowest levels. These adjustments affect statistics, not a full new set of class feats or spells.

## 12.4 Other GM systems

**Influence:** NPCs have influence thresholds, preferred/poor skills, resistances and discoverable information. Each round characters Discover or Influence with checks, accumulate progress, and unlock listed thresholds. **Research:** use research checks against library or topic DCs over defined rounds/time intervals; accumulate Research Points and reveal discoveries at thresholds. **Chases:** obstacles have checks and point thresholds; PCs accumulate enough progress to advance before pursuers catch them. **Infiltration:** track individual/group progress and awareness; failed checks can raise awareness and trigger complications. **Victory Points:** define a goal, available actions/checks, threshold and consequences; commonly success gives one point and critical success two, critical failure can subtract one, but each subsystem states its own scoring. **Reputation:** track standing with a faction and threshold-based effects; do not equate attitude of every member with numerical faction reputation. **Vehicles:** use pilot/crew requirements, movement, collision and vehicle defenses; naval, siege and other specialized systems use distinct entries. **Kingdom/army/mythic:** separate progression and action systems from expansions, not default character advancement. Mythic rules add mythic points/calling/destiny and mythic threats where a campaign uses them.

## 12.5 Variant rules

Free Archetype: separate archetype-restricted feat every even level from 2. Ancestral Paragon: additional ancestry feats according to its schedule. Gradual Attribute Boosts: distribute the four increases earned at a five-level milestone across intermediate levels according to variant timing, rather than increasing total boosts. Automatic Bonus Progression: grant level-based automatic potency/skill/defense/damage bonuses in place of specified item bonuses and fundamental runes; use variant-specific table and item restrictions. Proficiency Without Level: remove level from proficiency and use revised DC and encounter assumptions, not ordinary encounter budgets unchanged. Dual-class: combine two classes according to special rules, using best overlapping proficiencies and HP rather than summing two HP tracks. Stamina and Resolve: separate stamina from injury HP and introduce Resolve recovery actions. These are opt-in variants; their exact schedules must be taken from variant rules rather than stacked on ordinary progression indiscriminately.

# 13. Rules sources and catalog boundaries

Primary references for mechanical verification:

- Paizo, *Pathfinder Player Core* (character creation, eight initial Remaster classes, skills, feats, spells, equipment and play): https://paizo.com/pathfinder/getstarted
- Paizo, *Pathfinder Player Core 2* (further Remaster classes and character options).
- Paizo, *Pathfinder GM Core* (GM procedures, building encounters and creatures, rewards, hazards, subsystems and magic items).
- Paizo, *Pathfinder Monster Core* (creature statistics, abilities and creature families).
- Paizo official errata: https://paizo.com/pathfinder/faq/ and https://paizo.com/pathfinder/remaster/faq
- Archives of Nethys system reference: https://2e.aonprd.com/Rules.aspx ; classes https://2e.aonprd.com/Classes.aspx ; ancestries https://2e.aonprd.com/Ancestries.aspx ; backgrounds https://2e.aonprd.com/Backgrounds.aspx ; feats https://2e.aonprd.com/Feats.aspx ; spells https://2e.aonprd.com/Spells.aspx ; equipment https://2e.aonprd.com/Equipment.aspx ; creatures https://2e.aonprd.com/Monsters.aspx ; hazards https://2e.aonprd.com/Hazards.aspx ; archetypes https://2e.aonprd.com/Archetypes.aspx .
- Class cross-checks: https://pathdb.net/classes ; https://pf2orc.d20pfsrd.com/class/fighter/ ; https://pf2orc.d20pfsrd.com/class/rogue/ .
- Income reference: https://pathfinder2.dragonlash.com/rules/skills/general-skill-actions/earn-income-trained/ .
- Reward reference: https://pathfinder2.dragonlash.com/rules/game-mastering/rewards/treasure/treasure-by-level/ ; XP https://pathfinder2.dragonlash.com/rules/game-mastering/rewards/experience-points/ .
- Supplementary class releases include *Guns & Gears*, *Dark Archive*, *Secrets of Magic*, *Rage of Elements*, *War of Immortals*, *Battlecry!*, and *Impossible Magic*. Later errata supersedes earlier printings.

This independently worded document focuses on game mechanics; Pathfinder is a Paizo trademark, and this is not affiliated with or endorsed by Paizo. Open rules sources use the ORC License or OGL as applicable to the edition/publication; this reference does not reproduce publisher art, setting prose, or rulebook layouts. For licensing notices and original attributions, consult the publication and the relevant source's licensing pages. The shared rules are not a replacement for the individual option entries in the full catalogs, and unverified numbers should be checked against those sources before being used in a rules engine or disputed at the table.
