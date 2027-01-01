// Types shared by more than one domain. They mirror
// server/shared/constants/constants.js and the sub-documents several models
// repeat. Types used by only one domain live in that domain's <x>Types.ts.
import type { Rarity, Quality, Materials } from "../../features/items/itemTypes";
import type {
  EffectType,
  OffensiveStat,
  SpellSchool,
  TraitDiscipline,
} from "../../features/powers/powerTypes";
import type { Armor } from "../../features/professions/professionTypes";

export type DamageType =
  | "slashing"
  | "piercing"
  | "bludgeoning"
  | "fire"
  | "ice"
  | "lightning"
  | "water"
  | "air"
  | "earth"
  | "light"
  | "dark"
  | "force"
  | "psychic"
  | "poison"
  | "acid"
  | "necrotic"
  | "blight";

export type DurationType = "turns" | "until_broken" | "permanent";

// Weapon properties: item properties, technique requirements,
// profession weapon proficiencies
export type Properties =
  | "finesse"
  | "heavy"
  | "light"
  | "reach"
  | "thrown"
  | "bladed"
  | "blunt"
  | "polearm"
  | "hafted"
  | "ranged"
  | "chained"
  | "shield";

export type Skills =
  | "acrobatics"
  | "arcana"
  | "athletics"
  | "crafting"
  | "deception"
  | "endurance"
  | "history"
  | "insight"
  | "intimidation"
  | "investigation"
  | "medicine"
  | "nature"
  | "perception"
  | "performance"
  | "persuasion"
  | "religion"
  | "larceny"
  | "stealth"
  | "survival"
  | "tactics"
  | "taming"
  | "warfare";

export type Stats =
  | "might"
  | "accuracy"
  | "dominance"
  | "evasion"
  | "resolve"
  | "resilience"
  | "movement"
  | "initiative"
  | "hp"
  | "hpMax"
  | "mp"
  | "mpMax"
  | "mom"
  | "momMax";

// statModifiers[] on powers, species, backgrounds and professions.
// Items widen `stat` to skills too (see itemTypes.ts).
// "" is the form's "nothing picked yet" value.
export interface StatModifier {
  stat: Stats | "";
  value: number;
  durationType?: DurationType | "";
  duration?: number;
  target?: string;
  description?: string;
}

// healthEffects[] on powers and items
export interface HealthEffect {
  direction: "damage" | "healing";
  damageType?: DamageType | "";
  diceSize?: number;
  diceCount?: number;
  flat?: number;
  persistent: boolean;
  durationType?: DurationType | "";
  duration?: number;
}

export type ResistanceRule =
  | "resistance"
  | "vulnerability"
  | "immunity"
  | "absorption";

// resistances[] on species and items
export interface Resistance {
  damageType: DamageType | "";
  rule: ResistanceRule | "";
}

export interface StatCategory {
  label: string;
  stats: Stats[];
}

export type PowerGroup = "spells" | "traits";

export interface LevelGrant {
  type: "auto" | "professionChoice" | "playerChoice";
  trait?: string;
  options?: string[];
}

export interface LevelReward {
  level: number;
  grants: LevelGrant[];
  statIncreases?: { stat: Stats; value: number }[];
  slotIncreases?: { group: PowerGroup; value: number }[];
}

// Response of GET /api/constants (server/shared/constants/constants.controller.js)
export interface Constants {
  PROFESSIONS: string[];

  STATS: Record<string, Stats>;
  OFFENSIVE_STATS: OffensiveStat[];
  STAT_CATEGORIES: Record<
    "OFFENSIVE" | "DEFENSIVE" | "MOBILITY" | "RESOURCES",
    StatCategory
  >;

  DAMAGE_TYPES: DamageType[];
  EFFECT_TYPES: EffectType[];
  SPELL_SCHOOLS: SpellSchool[];
  TRAIT_DISCIPLINES: TraitDiscipline[];
  SKILLS: Record<string, Skills>;

  RARITY: Rarity[];
  QUALITY: Quality[];
  MATERIALS: Materials[];

  PROPERTIES: Properties[];
  ARMOR: Armor[];

  MAX_LEVEL: number;
  // Power level (1-5) → the character level that unlocks it
  POWER_LEVEL_UNLOCKS: Record<number, number>;
  LEVEL_ONE_STAT_CAP: number;
  SKILL_RANK_BONUS: number;
  // One entry per level, starting at level 1
  SKILL_RANK_CAPS: number[];
  CLASSLESS_SKILL_RANKS: number;
  // One entry per level, starting at level 1
  TECHNIQUE_PICKS: number[];
  MAX_ACCESSORIES: number;
  SHORT_REST_RECOVERY: number;
  BASE_MOM_MAX: number;
  CLASSLESS_BASE_STATS: { stat: Stats; value: number }[];
  CLASSLESS_LEVEL_REWARDS: LevelReward[];
}
