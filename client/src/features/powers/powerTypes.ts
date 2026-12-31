import type {
  DurationType,
  HealthEffect,
  StatModifier,
} from "../../shared/constants/constantTypes";

export type PowerKind = "spell" | "technique" | "trait";

export type SpellSchool =
  | "manifestation"
  | "transmutation"
  | "manipulation"
  | "noetics"
  | "vitalism";

export type TraitDiscipline =
  | "protection"
  | "fortitude"
  | "fury"
  | "precision"
  | "cunning"
  | "spellcraft"
  | "binding";

export type EffectType =
  | "damage"
  | "healing"
  | "buff"
  | "debuff"
  | "control"
  | "utility"
  | "summon";

export type Recharge = "unlimited" | "short_rest" | "long_rest" | "daily";

export type OffensiveStat = "might" | "accuracy" | "dominance";

/* ------------------------------ Targeting ------------------------------ */
export type TargetCategory = "creature" | "object" | "point";

export type TargetShape =
  | "sphere"
  | "cone"
  | "line"
  | "cube"
  | "wall"
  | "cylinder";
export interface Targeting {
  targetCategory: TargetCategory;
  targetCount: number;
  range: number;
  shape?: TargetShape;
  size?: number;
}

/* ------------------------------ Condition ------------------------------ */

export interface Condition {
  condition: string;
  durationType: DurationType;
  duration?: number;
}

/* ------------------------------ Activation ------------------------------ */

export type Action = "major_action" | "minor_action" | "reaction";

export type Resource = "hp" | "mp";

export interface Activation {
  action: Action;
  ritual: boolean;
  concentration: boolean;
  channel: boolean;
  castTime: number;
  duration: number;
  resource: Resource;
  cost: number;
}

/* ------------------------------ Requirements ------------------------------ */
export interface Requirements {
  // 1-5. Constants.POWER_LEVEL_UNLOCKS gives the character level that
  // unlocks it. Required on the server; optional here for older records
  powerLevel?: number;
  requiredTraits?: string[];
  properties?: string[];
}

export interface Power {
  _id?: string;
  name: string;
  kind: PowerKind;
  description: string;
  // Spells only. null when an edit cleared it (a spell changed to another kind)
  school?: SpellSchool | null;
  // Traits only, and optional. null when an edit cleared it
  discipline?: TraitDiscipline | null;
  effectType?: EffectType;

  healthEffects: HealthEffect[];
  statModifiers: StatModifier[];
  conditions: Condition[];

  activation: Activation;
  recharge: Recharge;
  targeting: Targeting;
  offensiveStat: OffensiveStat;

  requirements: Requirements;
  grantedPowers: string[];
  // Traits only: extra skill ranks to spend
  bonusSkillRanks?: number;

  createdAt?: string;
  updatedAt?: string;
}
