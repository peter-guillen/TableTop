// Domains - DELETE when domain is setup

export const PROFESSIONS = [
  "warrior",
  "knight",
  "rogue",
  "ranger",
  "paladin",
  "warlock",
  "witch",
  "wizard",
  "sorcerer",
  "magician",
  "summoner",
  "psychic",
];

export const CONDITIONS = [
  "blinded",
  "charmed",
  "deafened",
  "frightened",
  "grappled",
  "incapacitated",
  "invisible",
  "paralyzed",
  "petrified",
  "poisoned",
  "prone",
  "restrained",
  "stunned",
  "unconscious",
];

// ------------------------- Global Constants -------------------------
// ------------------------- Global Constants -------------------------
// ------------------------- Global Constants -------------------------

export const EFFECT_TYPES = {
  DAMAGE: "damage",
  HEALING: "healing",
  BUFF: "buff",
  DEBUFF: "debuff",
  CONTROL: "control",
  UTILITY: "utility",
  SUMMON: "summon",
};

export const DAMAGE_TYPES = {
  SLASHING: "slashing",
  PIERCING: "piercing",
  BLUDGEONING: "bludgeoning",
  FIRE: "fire",
  ICE: "ice",
  LIGHTNING: "lightning",
  WATER: "water",
  AIR: "air",
  EARTH: "earth",
  LIGHT: "light",
  DARK: "dark",
  FORCE: "force",
  PSYCHIC: "psychic",
  POISON: "poison",
  ACID: "acid",
  NECROTIC: "necrotic",
  BLIGHT: "blight",
};

export const SPELL_SCHOOLS = {
  MANIFESTATION: "manifestation",
  TRANSMUTATION: "transmutation",
  MANIPULATION: "manipulation",
  NOETICS: "noetics",
  VITALISM: "vitalism",
};

// What a trait is about. Only a label for browsing: it has no effect in play,
// and a trait that fits none of these has no discipline
// (docs/design/POWER_CATALOG.md section 4)
export const TRAIT_DISCIPLINES = {
  PROTECTION: "protection",
  FORTITUDE: "fortitude",
  FURY: "fury",
  PRECISION: "precision",
  CUNNING: "cunning",
  SPELLCRAFT: "spellcraft",
  BINDING: "binding",
};

export const STATS = {
  MIGHT: "might",
  ACCURACY: "accuracy",
  DOMINANCE: "dominance",
  EVASION: "evasion",
  RESOLVE: "resolve",
  RESILIENCE: "resilience",
  MOVEMENT: "movement",
  INITIATIVE: "initiative",
  HP: "hp",
  HP_MAX: "hpMax",
  MP: "mp",
  MP_MAX: "mpMax",
  MOM: "mom",
  MOM_MAX: "momMax",
};

export const OFFENSIVE_STATS = [STATS.MIGHT, STATS.ACCURACY, STATS.DOMINANCE];
export const DEFENSIVE_STATS = [STATS.RESILIENCE, STATS.EVASION, STATS.RESOLVE];
export const MOBILITY_STATS = [STATS.MOVEMENT, STATS.INITIATIVE];
export const RESOURCE_STATS = [STATS.HP, STATS.MP, STATS.MOM];

export const STAT_CATEGORIES = {
  OFFENSIVE: { label: "Offense", stats: OFFENSIVE_STATS },
  DEFENSIVE: { label: "Defense", stats: DEFENSIVE_STATS },
  MOBILITY: { label: "Mobility", stats: MOBILITY_STATS },
  RESOURCES: { label: "Resources", stats: RESOURCE_STATS },
};

export const SKILLS = {
  ACROBATICS: "acrobatics",
  ARCANA: "arcana",
  ATHLETICS: "athletics",
  CRAFTING: "crafting",
  DECEPTION: "deception",
  ENDURANCE: "endurance",
  HISTORY: "history",
  INSIGHT: "insight",
  INTIMIDATION: "intimidation",
  INVESTIGATION: "investigation",
  MEDICINE: "medicine",
  NATURE: "nature",
  PERCEPTION: "perception",
  PERFORMANCE: "performance",
  PERSUASION: "persuasion",
  RELIGION: "religion",
  LARCENY: "larceny",
  STEALTH: "stealth",
  SURVIVAL: "survival",
  TACTICS: "tactics",
  TAMING: "taming",
  WARFARE: "warfare",
};

// ------------------------- Item Constants -------------------------
// ------------------------- Item Constants -------------------------
// ------------------------- Item Constants -------------------------

export const MATERIALS = {
  SILVERED: "silvered",
  ADAMANDTINE: "adamantine",
  STEEL: "steel",
  IRON: "iron",
  MITHRIL: "mithril",
  ORICHALCUM: "orichalcum",
  DRAGONSCALE: "dragonscale",
  BONE: "bone",
  LEATHER: "leather",
  WOOD: "wood",
  SILVER: "silver",
};

export const QUALITY = {
  ENCHANTED: "enchanted",
  BLESSED: "blessed",
  CURSED: "cursed",
  DIVINE: "divine",
  MASTERWORK: "masterwork",
  RUNED: "runed",
  CORRUPTED: "corrupted",
  SENTIENT: "sentient",
  UNSTABLE: "unstable",
  ANCESTRAL: "ancestral",
  FORBIDDEN: "forbidden",
  RELIC: "relic",
};

export const RARITY = {
  COMMON: "common",
  UNCOMMON: "uncommon",
  RARE: "rare",
  HEROIC: "heroic",
  EPIC: "epic",
  LEGENDARY: "legendary",
  MYTHIC: "mythic",
};

// Weapon form tags (GAME_RULES §10). A weapon offers a technique when they
// share one. Handedness (one_handed, versatile, ...) is the item's own field.
export const PROPERTIES = {
  FINESSE: "finesse",
  HEAVY: "heavy",
  LIGHT: "light",
  REACH: "reach",
  THROWN: "thrown",
  BLADED: "bladed",
  BLUNT: "blunt",
  POLEARM: "polearm",
  HAFTED: "hafted",
  RANGED: "ranged",
  CHAINED: "chained",
  SHIELD: "shield",
};

export const ARMOR = [
  "light_armor",
  "medium_armor",
  "heavy_armor",
  "unarmored",
];

export const MAX_LEVEL = 10;

// A power's level (1-5) and the character level that unlocks it. Powers
// unlock on odd levels: power level 3 needs character level 5
export const POWER_LEVEL_UNLOCKS = { 1: 1, 2: 3, 3: 5, 4: 7, 5: 9 };

// Each character group starts with this many power slots; levelRewards[].slotIncreases add to it
export const BASE_POWER_SLOTS = 3;

// No combat stat can be above this at level 1, gear included
export const LEVEL_ONE_STAT_CAP = 5;

// Skill ranks (docs/design/GAME_RULES.md section 11). Each rank adds this much
// to a check, every level gives one rank to spend, and a skill can't go above
// the cap for the character's level (the first entry is level 1).
export const SKILL_RANK_BONUS = 2;
export const SKILL_RANK_CAPS = [2, 2, 2, 3, 3, 3, 4, 4, 4, 5];

// How many techniques a character can pick from its equipped weapons, both hands
// together (the first entry is level 1). Techniques with no cost and no recharge
// are always available and don't count (docs/design/GAME_RULES.md section 9).
export const TECHNIQUE_PICKS = [2, 2, 3, 3, 4, 4, 5, 5, 6, 6];

// Extra ranks a classless character has to spend, in place of class skills
export const CLASSLESS_SKILL_RANKS = 2;

// How many accessories a character can wear at once
export const MAX_ACCESSORIES = 2;

// The share of maximum HP and MP a short rest gives back, rounded down. A long
// rest gives back everything.
export const SHORT_REST_RECOVERY = 0.25;

// Momentum maximum before any bonus. Current Momentum starts at 0.
export const BASE_MOM_MAX = 5;

// What a class's statModifiers are to a classed character
// (docs/design/PROFESSION_CATALOG.md section 1). The extra free point isn't
// here yet: how it's assigned is still open ([CL-3] in DECISIONS.md).
export const CLASSLESS_BASE_STATS = [
  { stat: STATS.MIGHT, value: 1 },
  { stat: STATS.ACCURACY, value: 1 },
  { stat: STATS.DOMINANCE, value: 1 },
  { stat: STATS.RESILIENCE, value: 1 },
  { stat: STATS.EVASION, value: 1 },
  { stat: STATS.RESOLVE, value: 1 },
  { stat: STATS.HP_MAX, value: 24 },
  { stat: STATS.MP_MAX, value: 16 },
];

export const POWER_GROUPS = ["spells", "traits"];

// Classless characters have no profession, so they follow this track instead.
// Same shape as Profession.levelRewards.
export const CLASSLESS_LEVEL_REWARDS = [
  { level: 1, grants: [{ type: "playerChoice" }], statIncreases: [], slotIncreases: [] },
  {
    level: 2,
    grants: [{ type: "playerChoice" }],
    statIncreases: [
      { stat: STATS.HP_MAX, value: 5 },
      { stat: STATS.MP_MAX, value: 5 },
    ],
    slotIncreases: [],
  },
  {
    level: 3,
    grants: [{ type: "playerChoice" }],
    statIncreases: [
      { stat: STATS.HP_MAX, value: 5 },
      { stat: STATS.MP_MAX, value: 5 },
    ],
    slotIncreases: [{ group: "spells", value: 1 }],
  },
  {
    level: 4,
    grants: [{ type: "playerChoice" }],
    statIncreases: [
      { stat: STATS.HP_MAX, value: 5 },
      { stat: STATS.MP_MAX, value: 5 },
      { stat: STATS.EVASION, value: 1 },
    ],
    slotIncreases: [],
  },
  {
    level: 5,
    grants: [{ type: "playerChoice" }],
    statIncreases: [
      { stat: STATS.HP_MAX, value: 5 },
      { stat: STATS.MP_MAX, value: 5 },
    ],
    slotIncreases: [],
  },
  {
    level: 6,
    grants: [{ type: "playerChoice" }],
    statIncreases: [
      { stat: STATS.HP_MAX, value: 5 },
      { stat: STATS.MP_MAX, value: 5 },
    ],
    slotIncreases: [{ group: "spells", value: 1 }],
  },
  {
    level: 7,
    grants: [{ type: "playerChoice" }],
    statIncreases: [
      { stat: STATS.HP_MAX, value: 5 },
      { stat: STATS.MP_MAX, value: 5 },
      { stat: STATS.INITIATIVE, value: 1 },
    ],
    slotIncreases: [],
  },
  {
    level: 8,
    grants: [{ type: "playerChoice" }],
    statIncreases: [
      { stat: STATS.HP_MAX, value: 5 },
      { stat: STATS.MP_MAX, value: 5 },
    ],
    slotIncreases: [],
  },
  {
    level: 9,
    grants: [{ type: "playerChoice" }],
    statIncreases: [
      { stat: STATS.HP_MAX, value: 5 },
      { stat: STATS.MP_MAX, value: 5 },
    ],
    slotIncreases: [{ group: "traits", value: 1 }],
  },
  {
    level: 10,
    grants: [{ type: "playerChoice" }],
    statIncreases: [
      { stat: STATS.HP_MAX, value: 5 },
      { stat: STATS.MP_MAX, value: 5 },
      { stat: STATS.MOM_MAX, value: 1 },
    ],
    slotIncreases: [],
  },
];
