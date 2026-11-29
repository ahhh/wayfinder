/* ═══════════════════════════════════════════════════════════════
   names & personality — original tables written for this tool
   (no setting prose reproduced). Names are assembled from syllable
   sets that evoke each ancestry's sound, so any seed gives a fresh one.
   ═══════════════════════════════════════════════════════════════ */
"use strict";

PF.NAMES = {
  _default: { a: ["Al", "Bran", "Cor", "Da", "El", "Fen", "Gar", "Hal", "Is", "Jor", "Ka", "Lor", "Mar", "Nes", "Or", "Pel", "Ren", "Sel", "Tor", "Ul", "Vel", "Wen"],
    b: ["a", "e", "i", "o", "ia", "ae", "en", "an", "ar", "or", "el", "is"], c: ["n", "s", "th", "r", "l", "ric", "don", "wyn", "ra", "na", "mir", "ven", "dra", "lin"],
    last: ["Ashdown", "Barrow", "Coldwater", "Dunmore", "Fairweather", "Greaves", "Hollins", "Ironwood", "Kettle", "Larkspur", "Merrow", "Northgate", "Oakes", "Pike", "Redfern", "Stillwater", "Thorne", "Underhill", "Vance", "Wick"] },
  human: { a: ["Al", "Bel", "Cas", "Dar", "Ed", "Fai", "Gwen", "Hen", "Ilse", "Jun", "Kel", "Lia", "Mor", "Nad", "Os", "Pia", "Quin", "Ros", "Sav", "Tam", "Ulr", "Vas", "Yel", "Zor"],
    b: ["a", "e", "i", "o", "ar", "en", "ia", "ri", "ma", "le"], c: ["n", "s", "ric", "ina", "an", "ek", "mund", "ra", "eth", "os", "lyn", "ard"],
    last: ["Akerman", "Benedikt", "Castellan", "Dorrin", "Estovar", "Falkner", "Gallowglass", "Harrowgate", "Ivanescu", "Juhani", "Kaltenbach", "Lindqvist", "Marenko", "Novak", "Okonkwo", "Petrakis", "Quillon", "Rasmussen", "Salazar", "Tavish", "Ulvestad", "Valcourt", "Whitlock", "Yaroslav"] },
  elf: { a: ["Ae", "Ca", "El", "Fae", "Ila", "Lae", "Mae", "Nae", "Sai", "Tae", "Va", "Yri", "Thal", "Iri", "Sha"],
    b: ["la", "ri", "lan", "the", "ndi", "ra", "si", "ve", "lia", "rae"], c: ["ndra", "riel", "thas", "lian", "vyn", "sar", "nor", "wyn", "ria", "lis", "thien"],
    last: ["Aelvaris", "Thessarin", "Lyrandel", "Caeloth", "Ithrasse", "Vaelithar", "Starbloom", "Moonwhisper", "Dawnmantle", "Silverfrond", "Sorrowmere", "Quellanor"] },
  dwarf: { a: ["Bar", "Bor", "Dag", "Dor", "Gar", "Gim", "Har", "Kil", "Mor", "Thor", "Tor", "Ul", "Vond", "Bru", "Hel", "Ag"],
    b: ["a", "i", "o", "u", "ra", "di", "ga", "ri"], c: ["din", "grim", "rak", "dek", "mund", "na", "hild", "dis", "rin", "gar", "brek", "ra"],
    last: ["Anvilheart", "Cairnbreaker", "Coppervein", "Deepdelver", "Emberforge", "Flintbeard", "Goldmantle", "Gravelsong", "Slagwarden", "Stonebrow", "Thunderhelm", "Veinseeker"] },
  gnome: { a: ["Bim", "Fen", "Gil", "Jix", "Kip", "Lin", "Nib", "Pip", "Quil", "Tik", "Wiz", "Zan", "Fizz", "Mop", "Dob"],
    b: ["a", "i", "o", "le", "li", "bo", "zi", "pa"], c: ["bles", "wick", "nock", "ple", "zle", "ix", "my", "bit", "dle", "pop", "sprocket"],
    last: ["Bramblebuckle", "Cogwhistle", "Dazzlewit", "Fizzlepop", "Gimbleglim", "Lanternflick", "Mossbottom", "Puddlejump", "Quickquill", "Thistledown"] },
  goblin: { a: ["Grub", "Nik", "Rak", "Sniv", "Zug", "Bok", "Krik", "Mog", "Pog", "Skrit", "Vex", "Yip"],
    b: ["a", "i", "o", "u", "ee", "ag"], c: ["s", "k", "x", "zz", "nik", "gob", "rat", "snap", "chomp", "bit"],
    last: ["Ashsniffer", "Bootchewer", "Candlegrab", "Flinteye", "Gutsnatch", "Knotteeth", "Puddlestomp", "Scrapjaw", "Shinybug", "Twistear"] },
  halfling: { a: ["Al", "Bree", "Cad", "Dil", "Esme", "Fin", "Hob", "Lav", "Mer", "Nel", "Pim", "Rosie", "Sam", "Tob", "Wil"],
    b: ["a", "e", "o", "y", "ie", "ri", "ly"], c: ["do", "ric", "ton", "bert", "wise", "low", "kin", "da", "bell", "more", "co"],
    last: ["Applebrook", "Butterchurn", "Cobblemeadow", "Hearthwhistle", "Kettlecress", "Littlefoot", "Mapleshade", "Pennyroyal", "Quiltmaker", "Sweetbriar", "Warmhearth"] },
  orc: { a: ["Gro", "Kar", "Mak", "Nar", "Ruk", "Sha", "Thok", "Ur", "Vol", "Yur", "Zar", "Brak", "Dur", "Gha"],
    b: ["a", "o", "u", "ra", "ka", "go"], c: ["gash", "nak", "rok", "tha", "ga", "mash", "rek", "dush", "zag", "na"],
    last: ["Ashfang", "Bloodtusk", "Cindermaw", "Ironhide", "Quickblade", "Redaxe", "Skullsplitter", "Stormcaller", "Thunderstride", "Wolfsong"] },
  leshy: { a: ["Bramble", "Clover", "Fern", "Hazel", "Lichen", "Moss", "Nettle", "Oak", "Pine", "Reed", "Sorrel", "Thistle", "Willow", "Yarrow"],
    b: [""], c: [""], last: ["of the Glade", "Seedborn", "Greenroot", "Dewcatcher", "Sunleaf", "Barkskin", "Rainsong"] },
  kobold: { a: ["Ik", "Kur", "Mek", "Pok", "Sik", "Tik", "Vrak", "Yip", "Zek", "Drik", "Gix"],
    b: ["a", "i", "o", "ri", "ra"], c: ["k", "x", "sik", "zik", "tal", "rix", "mek"],
    last: ["Scalebright", "Trapwright", "Tunnelkin", "Eggwarden", "Coinkeeper", "Clawstep"] },
  catfolk: { a: ["Ama", "Ka", "Mia", "Nyr", "Pur", "Ri", "Sha", "Tem", "Zu", "Lio"], b: ["a", "i", "u", "ri", "mi"], c: ["ra", "sh", "n", "ku", "li", "ri", "ro"],
    last: ["Sunwhisker", "Quickpaw", "Velvetear", "Duskstalker", "Brightclaw", "Softstep"] },
  ratfolk: { a: ["Chik", "Kiz", "Nim", "Pik", "Ris", "Sni", "Tik", "Vix", "Whis"], b: ["a", "i", "e", "ri"], c: ["kit", "sik", "ble", "rit", "nik", "ch"],
    last: ["Cheesehoard", "Gearnibble", "Longtail", "Quickwhisker", "Scrapkeeper", "Tunneltrader"] },
  tengu: { a: ["Ka", "Ko", "Ra", "Su", "Ta", "Ya", "Hi", "Mo", "Ku"], b: ["ra", "ki", "na", "te", "shi"], c: ["ku", "ro", "ma", "ka", "ri", "to"],
    last: ["Blackfeather", "Windcutter", "Stormwing", "Brightbeak", "Cloudrunner"] },
};
PF.NAMES["half-elf"] = PF.NAMES.elf;
PF.NAMES["half-orc"] = PF.NAMES.orc;

PF.makeName = function (r, ancestryId) {
  const t = PF.NAMES[ancestryId] || PF.NAMES._default;
  let first = r.pick(t.a) + (t.b[0] ? r.pick(t.b) : "") + (t.c[0] ? r.pick(t.c) : "");
  if (r.chance(0.25) && t.b[0]) first = r.pick(t.a) + r.pick(t.c);
  first = first.charAt(0).toUpperCase() + first.slice(1).toLowerCase();
  return { first, last: r.pick(t.last), full: `${first} ${r.pick(t.last)}`.trim() };
};

PF.FLAVOR = {
  pronouns: ["she/her", "he/him", "they/them", "she/her", "he/him", "they/them", "she/they", "he/they"],
  build: ["wiry", "stocky", "lanky", "broad-shouldered", "slight", "heavyset", "athletic", "willowy", "compact", "rangy", "soft-bodied", "gaunt"],
  feature: ["a crooked nose", "ink-stained fingers", "a braid threaded with copper rings", "a burn scar along one forearm", "mismatched eyes",
    "an easy, lopsided grin", "a voice like gravel", "immaculate boots", "freckles everywhere", "a chipped front tooth", "a faded tattoo of a compass",
    "a constant squint", "a nervous habit of cracking knuckles", "a melodic laugh", "hair cropped close", "a missing earlobe", "a well-loved hat",
    "rings on every finger", "calloused, enormous hands", "a perfectly waxed moustache", "flour on their sleeves", "a walking stick carved with names"],
  traits: ["curious", "blunt", "patient", "suspicious", "generous", "proud", "jovial", "pragmatic", "reckless", "pious", "sardonic", "kind-hearted",
    "ambitious", "anxious", "stubborn", "loyal", "flirtatious", "secretive", "honest to a fault", "melancholy", "boastful", "meticulous", "dreamy", "cunning"],
  ideals: ["Protect those who can't protect themselves.", "Knowledge should be shared, not hoarded.", "Every debt must be repaid.",
    "Freedom is worth any price.", "Family comes first, always.", "Power is the only real safety.", "Leave every place better than you found it.",
    "Tradition keeps the dark at bay.", "Fortune favours the bold.", "Truth matters more than comfort.", "The faith will provide.", "Coin talks; everything else whispers."],
  flaws: ["can't resist a wager", "holds grudges for years", "lies when the truth would do", "trusts the wrong people", "freezes when plans fall apart",
    "drinks to forget", "picks fights with authority", "hoards trinkets", "takes credit for others' work", "cannot keep a secret", "is terrified of the dark",
    "would sell out a friend to save their own skin", "obsessed with an old rival", "assumes the worst of everyone"],
  goals: ["pay off a crushing debt", "find a sibling who vanished", "earn a place in a prestigious lodge", "atone for a past betrayal",
    "map a region no one has charted", "recover a stolen family heirloom", "prove a mentor wrong", "open a little shop of their own",
    "see the ocean before they die", "become a legend in song", "break a curse on their bloodline", "keep their village safe through the winter"],
  mannerisms: ["hums while thinking", "talks with their hands", "never sits with their back to a door", "quotes proverbs constantly",
    "speaks very softly", "laughs at their own jokes", "taps a coin across their knuckles", "names their weapons", "over-explains everything",
    "keeps a running tally of favours owed", "sniffs food before eating it", "always arrives a little early"],
  attitudes: ["friendly", "indifferent", "indifferent", "unfriendly", "helpful", "indifferent", "friendly", "unfriendly"],
};

/** NPC roles: steer class, background and skill choices toward an occupation. */
PF.ROLES = {
  any: { label: "Any adventurer", classes: null },
  guard: { label: "Guard / soldier", classes: ["fighter", "champion", "guardian", "ranger", "commander"], skills: ["athletics", "intimidation", "perception"], bg: ["guard", "soldier", "watch", "militia", "warrior"] },
  priest: { label: "Priest / acolyte", classes: ["cleric", "champion", "oracle", "animist"], skills: ["religion", "medicine", "diplomacy"], bg: ["acolyte", "pilgrim", "cleric", "temple"] },
  scholar: { label: "Scholar / sage", classes: ["wizard", "investigator", "witch", "alchemist", "psychic"], skills: ["arcana", "society", "occultism"], bg: ["scholar", "scribe", "academy", "librarian", "student"] },
  thief: { label: "Thief / rogue", classes: ["rogue", "swashbuckler", "investigator"], skills: ["thievery", "stealth", "deception"], bg: ["criminal", "street", "thief", "urchin", "smuggler"] },
  hunter: { label: "Hunter / scout", classes: ["ranger", "druid", "gunslinger", "barbarian"], skills: ["survival", "nature", "stealth"], bg: ["hunter", "scout", "trapper", "nomad", "herbalist"] },
  mage: { label: "Hedge mage", classes: ["wizard", "sorcerer", "witch", "magus", "psychic", "necromancer", "kineticist"], skills: ["arcana", "occultism"], bg: ["hermit", "scholar", "witch", "magic", "arcan"] },
  healer: { label: "Healer", classes: ["cleric", "druid", "oracle", "alchemist", "bard"], skills: ["medicine", "nature", "religion"], bg: ["herbalist", "healer", "physician", "nurse", "acolyte"] },
  performer: { label: "Performer", classes: ["bard", "swashbuckler", "sorcerer"], skills: ["performance", "deception", "diplomacy"], bg: ["entertainer", "performer", "acrobat", "artist", "barkeep"] },
  noble: { label: "Noble / courtier", classes: ["bard", "swashbuckler", "commander", "sorcerer", "investigator", "champion"], skills: ["society", "diplomacy", "deception"], bg: ["noble", "courtier", "aristocrat", "emissary", "merchant"] },
  brute: { label: "Thug / brawler", classes: ["barbarian", "fighter", "monk", "guardian"], skills: ["athletics", "intimidation"], bg: ["criminal", "gladiator", "laborer", "bouncer", "street"] },
  mystic: { label: "Mystic / seer", classes: ["oracle", "psychic", "animist", "thaumaturge", "witch", "monk"], skills: ["occultism", "religion", "nature"], bg: ["hermit", "fortune", "pilgrim", "mystic", "seer"] },
  tinker: { label: "Tinkerer / artisan", classes: ["inventor", "alchemist", "runesmith", "gunslinger"], skills: ["crafting", "thievery"], bg: ["artisan", "tinker", "smith", "engineer", "apprentice"] },
};

PF.makePersonality = function (r, ancestry) {
  const F = PF.FLAVOR;
  return {
    pronouns: r.pick(F.pronouns),
    age: null,
    appearance: `${PF.cap(r.pick(F.build))}, with ${r.pick(F.feature)}`,
    traits: r.sample(F.traits, 2).join(", "),
    ideal: r.pick(F.ideals),
    flaw: PF.cap(r.pick(F.flaws)),
    goal: PF.cap(r.pick(F.goals)),
    mannerism: PF.cap(r.pick(F.mannerisms)),
    attitude: r.pick(F.attitudes),
  };
};

/** Age range by ancestry lifespan (rough bands; flavour only). */
PF.ageFor = function (r, anc) {
  const long = { elf: [60, 400], dwarf: [35, 250], gnome: [30, 300], leshy: [5, 40], goblin: [12, 40], halfling: [20, 110], kobold: [12, 70], orc: [14, 60] };
  const band = long[anc] || [17, 70];
  const lo = band[0], hi = band[1];
  return Math.round(lo + Math.pow(r.float(), 1.6) * (hi - lo));
};
