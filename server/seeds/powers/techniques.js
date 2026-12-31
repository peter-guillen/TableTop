// Techniques (section 3, plus the trait-only techniques in 4.6 to 4.8), generated from docs/design/POWER_CATALOG.md.
// The comment above each power is its catalog ID. Links (grantedPowers,
// requirements.requiredTraits) and conditions hold names here; power.seed.js
// swaps them for _ids.
import {
  STATS,
  DAMAGE_TYPES,
  EFFECT_TYPES,
} from "../../shared/constants/constants.js";

export const techniques = [
  // TEC-01
  {
    name: "Slash",
    kind: "technique",
    description: "1d8 slashing",
    targeting: {
      targetCategory: "creature",
    },
    effectType: EFFECT_TYPES.DAMAGE,
    healthEffects: [
      {
        direction: "damage",
        diceCount: 1,
        diceSize: 8,
        damageType: DAMAGE_TYPES.SLASHING,
      },
    ],
    activation: {
      action: "major_action",
    },
    offensiveStat: STATS.ACCURACY,
    requirements: {
      powerLevel: 1,
      properties: ["bladed"],
    },
  },
  // TEC-02
  {
    name: "Smash",
    kind: "technique",
    description: "1d8 bludgeoning",
    targeting: {
      targetCategory: "creature",
    },
    effectType: EFFECT_TYPES.DAMAGE,
    healthEffects: [
      {
        direction: "damage",
        diceCount: 1,
        diceSize: 8,
        damageType: DAMAGE_TYPES.BLUDGEONING,
      },
    ],
    activation: {
      action: "major_action",
    },
    offensiveStat: STATS.ACCURACY,
    requirements: {
      powerLevel: 1,
      properties: ["blunt", "hafted"],
    },
  },
  // TEC-03
  {
    name: "Thrust",
    kind: "technique",
    description: "1d8 piercing",
    targeting: {
      targetCategory: "creature",
    },
    effectType: EFFECT_TYPES.DAMAGE,
    healthEffects: [
      {
        direction: "damage",
        diceCount: 1,
        diceSize: 8,
        damageType: DAMAGE_TYPES.PIERCING,
      },
    ],
    activation: {
      action: "major_action",
    },
    offensiveStat: STATS.ACCURACY,
    requirements: {
      powerLevel: 1,
      properties: ["polearm", "finesse"],
    },
  },
  // TEC-04
  {
    name: "Quick Shot",
    kind: "technique",
    description: "1d8 piercing, 80 ft",
    targeting: {
      targetCategory: "creature",
      range: 80,
    },
    effectType: EFFECT_TYPES.DAMAGE,
    healthEffects: [
      {
        direction: "damage",
        diceCount: 1,
        diceSize: 8,
        damageType: DAMAGE_TYPES.PIERCING,
      },
    ],
    activation: {
      action: "major_action",
    },
    offensiveStat: STATS.ACCURACY,
    requirements: {
      powerLevel: 1,
      properties: ["ranged"],
    },
  },
  // TEC-05
  {
    name: "Hurl Weapon",
    kind: "technique",
    description: "1d8 piercing, 30 ft",
    targeting: {
      targetCategory: "creature",
      range: 30,
    },
    effectType: EFFECT_TYPES.DAMAGE,
    healthEffects: [
      {
        direction: "damage",
        diceCount: 1,
        diceSize: 8,
        damageType: DAMAGE_TYPES.PIERCING,
      },
    ],
    activation: {
      action: "major_action",
    },
    offensiveStat: STATS.ACCURACY,
    requirements: {
      powerLevel: 1,
      properties: ["thrown"],
    },
  },
  // TEC-06
  {
    name: "Lash",
    kind: "technique",
    description: "1d8 bludgeoning",
    targeting: {
      targetCategory: "creature",
    },
    effectType: EFFECT_TYPES.DAMAGE,
    healthEffects: [
      {
        direction: "damage",
        diceCount: 1,
        diceSize: 8,
        damageType: DAMAGE_TYPES.BLUDGEONING,
      },
    ],
    activation: {
      action: "major_action",
    },
    offensiveStat: STATS.ACCURACY,
    requirements: {
      powerLevel: 1,
      properties: ["chained", "reach"],
    },
  },
  // TEC-07
  {
    name: "Twin Cut",
    kind: "technique",
    description: "Two attacks at 1d4 each (roll each separately)",
    targeting: {
      targetCategory: "creature",
    },
    effectType: EFFECT_TYPES.DAMAGE,
    healthEffects: [
      {
        direction: "damage",
        diceCount: 1,
        diceSize: 4,
      },
    ],
    activation: {
      action: "major_action",
    },
    offensiveStat: STATS.ACCURACY,
    requirements: {
      powerLevel: 1,
      properties: ["light"],
    },
  },
  // TEC-08
  {
    name: "Heavy Swing",
    kind: "technique",
    description: "1d10, and −1 Accuracy on this attack",
    targeting: {
      targetCategory: "creature",
    },
    effectType: EFFECT_TYPES.DAMAGE,
    healthEffects: [
      {
        direction: "damage",
        diceCount: 1,
        diceSize: 10,
      },
    ],
    activation: {
      action: "major_action",
    },
    offensiveStat: STATS.ACCURACY,
    requirements: {
      powerLevel: 1,
      properties: ["heavy"],
    },
  },
  // TEC-09
  {
    name: "Trip",
    kind: "technique",
    description: "1d4 and prone 1 turn",
    targeting: {
      targetCategory: "creature",
    },
    effectType: EFFECT_TYPES.DAMAGE,
    healthEffects: [
      {
        direction: "damage",
        diceCount: 1,
        diceSize: 4,
      },
    ],
    conditions: [
      {
        condition: "prone",
        durationType: "turns",
        duration: 1,
      },
    ],
    activation: {
      action: "major_action",
    },
    offensiveStat: STATS.DOMINANCE,
    requirements: {
      powerLevel: 1,
      properties: ["chained", "polearm", "reach"],
    },
  },
  // TEC-10
  {
    name: "Shove",
    kind: "technique",
    description: "Push 10 ft. No damage.",
    targeting: {
      targetCategory: "creature",
    },
    activation: {
      action: "major_action",
    },
    offensiveStat: STATS.DOMINANCE,
    requirements: {
      powerLevel: 1,
      properties: ["blunt", "heavy", "polearm"],
    },
  },
  // TEC-11
  {
    name: "Pommel Strike",
    kind: "technique",
    description: "1d4 bludgeoning and deafened 1 turn (ringing head)",
    targeting: {
      targetCategory: "creature",
    },
    effectType: EFFECT_TYPES.DAMAGE,
    healthEffects: [
      {
        direction: "damage",
        diceCount: 1,
        diceSize: 4,
        damageType: DAMAGE_TYPES.BLUDGEONING,
      },
    ],
    conditions: [
      {
        condition: "deafened",
        durationType: "turns",
        duration: 1,
      },
    ],
    activation: {
      action: "major_action",
    },
    offensiveStat: STATS.DOMINANCE,
    requirements: {
      powerLevel: 1,
      properties: ["bladed", "hafted"],
    },
  },
  // TEC-57
  {
    name: "Shield Bash",
    kind: "technique",
    description: "1d4 bludgeoning and push 5 ft",
    targeting: {
      targetCategory: "creature",
    },
    effectType: EFFECT_TYPES.DAMAGE,
    healthEffects: [
      {
        direction: "damage",
        diceCount: 1,
        diceSize: 4,
        damageType: DAMAGE_TYPES.BLUDGEONING,
      },
    ],
    activation: {
      action: "major_action",
    },
    offensiveStat: STATS.DOMINANCE,
    requirements: {
      powerLevel: 1,
      properties: ["shield"],
    },
  },
  // TEC-61
  {
    name: "Feint",
    kind: "technique",
    description: "On a fail, your next attack against that target this turn gets +2",
    targeting: {
      targetCategory: "creature",
    },
    activation: {
      action: "minor_action",
    },
    offensiveStat: STATS.DOMINANCE,
    requirements: {
      powerLevel: 1,
      properties: ["finesse", "light"],
    },
  },
  // TEC-12
  {
    name: "Power Strike",
    kind: "technique",
    description: "2d6",
    targeting: {
      targetCategory: "creature",
    },
    effectType: EFFECT_TYPES.DAMAGE,
    healthEffects: [
      {
        direction: "damage",
        diceCount: 2,
        diceSize: 6,
      },
    ],
    activation: {
      action: "major_action",
      resource: "mp",
      cost: 2,
    },
    offensiveStat: STATS.ACCURACY,
    requirements: {
      powerLevel: 1,
      properties: ["heavy", "blunt", "bladed", "hafted"],
    },
  },
  // TEC-13
  {
    name: "Aimed Shot",
    kind: "technique",
    description: "2d6, range ×2. Ignores half cover.",
    targeting: {
      targetCategory: "creature",
    },
    effectType: EFFECT_TYPES.DAMAGE,
    healthEffects: [
      {
        direction: "damage",
        diceCount: 2,
        diceSize: 6,
      },
    ],
    activation: {
      action: "major_action",
      resource: "mp",
      cost: 2,
    },
    offensiveStat: STATS.ACCURACY,
    requirements: {
      powerLevel: 1,
      properties: ["ranged", "thrown"],
    },
  },
  // TEC-14
  {
    name: "Precise Strike",
    kind: "technique",
    description: "2d6. Threat margin 8 on this attack (doesn't stack with Keen).",
    targeting: {
      targetCategory: "creature",
    },
    effectType: EFFECT_TYPES.DAMAGE,
    healthEffects: [
      {
        direction: "damage",
        diceCount: 2,
        diceSize: 6,
      },
    ],
    activation: {
      action: "major_action",
      resource: "mp",
      cost: 2,
    },
    offensiveStat: STATS.ACCURACY,
    requirements: {
      powerLevel: 1,
      properties: ["finesse"],
    },
  },
  // TEC-15
  {
    name: "Cleave",
    kind: "technique",
    description: "2d6 to one target, then a separate attack for 1d8 against a second target within reach",
    targeting: {
      targetCategory: "creature",
    },
    effectType: EFFECT_TYPES.DAMAGE,
    healthEffects: [
      {
        direction: "damage",
        diceCount: 2,
        diceSize: 6,
      },
    ],
    activation: {
      action: "major_action",
      resource: "mp",
      cost: 3,
    },
    offensiveStat: STATS.ACCURACY,
    requirements: {
      powerLevel: 1,
      properties: ["heavy", "bladed"],
    },
  },
  // TEC-16
  {
    name: "Lunge",
    kind: "technique",
    description: "Move 10 ft and attack for 2d6. Your reach is +5 ft for this attack.",
    targeting: {
      targetCategory: "creature",
    },
    effectType: EFFECT_TYPES.DAMAGE,
    healthEffects: [
      {
        direction: "damage",
        diceCount: 2,
        diceSize: 6,
      },
    ],
    activation: {
      action: "major_action",
      resource: "mp",
      cost: 2,
    },
    offensiveStat: STATS.ACCURACY,
    requirements: {
      powerLevel: 1,
      properties: ["finesse", "polearm"],
    },
  },
  // TEC-17
  {
    name: "Hamstring Cut",
    kind: "technique",
    description: "1d6 slashing and restrained, save-ends (max 3 turns)",
    targeting: {
      targetCategory: "creature",
    },
    effectType: EFFECT_TYPES.DAMAGE,
    healthEffects: [
      {
        direction: "damage",
        diceCount: 1,
        diceSize: 6,
        damageType: DAMAGE_TYPES.SLASHING,
      },
    ],
    conditions: [
      {
        condition: "restrained",
        durationType: "turns",
        duration: 3,
      },
    ],
    activation: {
      action: "major_action",
      resource: "mp",
      cost: 2,
    },
    offensiveStat: STATS.DOMINANCE,
    requirements: {
      powerLevel: 1,
      properties: ["bladed", "finesse", "light"],
    },
  },
  // TEC-18
  {
    name: "Sunder Armor",
    kind: "technique",
    description: "1d6 and −1 Resilience, save-ends (max 3 turns)",
    targeting: {
      targetCategory: "creature",
    },
    effectType: EFFECT_TYPES.DAMAGE,
    healthEffects: [
      {
        direction: "damage",
        diceCount: 1,
        diceSize: 6,
      },
    ],
    activation: {
      action: "major_action",
      resource: "mp",
      cost: 3,
    },
    offensiveStat: STATS.DOMINANCE,
    requirements: {
      powerLevel: 1,
      properties: ["heavy", "hafted", "blunt"],
    },
  },
  // TEC-19
  {
    name: "Pinning Shot",
    kind: "technique",
    description: "1d6 piercing and restrained, save-ends (max 3 turns)",
    targeting: {
      targetCategory: "creature",
    },
    effectType: EFFECT_TYPES.DAMAGE,
    healthEffects: [
      {
        direction: "damage",
        diceCount: 1,
        diceSize: 6,
        damageType: DAMAGE_TYPES.PIERCING,
      },
    ],
    conditions: [
      {
        condition: "restrained",
        durationType: "turns",
        duration: 3,
      },
    ],
    activation: {
      action: "major_action",
      resource: "mp",
      cost: 2,
    },
    offensiveStat: STATS.DOMINANCE,
    requirements: {
      powerLevel: 1,
      properties: ["ranged", "thrown"],
    },
  },
  // TEC-20
  {
    name: "Disarm",
    kind: "technique",
    description: "1d4. The target drops one held item.",
    targeting: {
      targetCategory: "creature",
    },
    effectType: EFFECT_TYPES.DAMAGE,
    healthEffects: [
      {
        direction: "damage",
        diceCount: 1,
        diceSize: 4,
      },
    ],
    activation: {
      action: "major_action",
      resource: "mp",
      cost: 2,
    },
    offensiveStat: STATS.DOMINANCE,
    requirements: {
      powerLevel: 1,
      properties: ["finesse", "chained"],
    },
  },
  // TEC-21
  {
    name: "Chain Pull",
    kind: "technique",
    description: "1d6. Pull the target 10 ft toward you.",
    targeting: {
      targetCategory: "creature",
    },
    effectType: EFFECT_TYPES.DAMAGE,
    healthEffects: [
      {
        direction: "damage",
        diceCount: 1,
        diceSize: 6,
      },
    ],
    activation: {
      action: "major_action",
      resource: "mp",
      cost: 2,
    },
    offensiveStat: STATS.DOMINANCE,
    requirements: {
      powerLevel: 1,
      properties: ["chained", "reach"],
    },
  },
  // TEC-22
  {
    name: "Shield Breaker",
    kind: "technique",
    description: "2d6. If the target is holding a shield, it gets no Evasion from it until your next turn.",
    targeting: {
      targetCategory: "creature",
    },
    effectType: EFFECT_TYPES.DAMAGE,
    healthEffects: [
      {
        direction: "damage",
        diceCount: 2,
        diceSize: 6,
      },
    ],
    activation: {
      action: "major_action",
      resource: "mp",
      cost: 2,
    },
    offensiveStat: STATS.ACCURACY,
    requirements: {
      powerLevel: 1,
      properties: ["hafted", "heavy"],
    },
  },
  // TEC-23
  {
    name: "Riposte",
    kind: "technique",
    description: "When a melee attack misses you, attack the attacker for 2d6",
    targeting: {
      targetCategory: "creature",
    },
    effectType: EFFECT_TYPES.DAMAGE,
    healthEffects: [
      {
        direction: "damage",
        diceCount: 2,
        diceSize: 6,
      },
    ],
    activation: {
      action: "reaction",
      resource: "mp",
      cost: 2,
    },
    offensiveStat: STATS.ACCURACY,
    requirements: {
      powerLevel: 1,
      properties: ["finesse", "bladed"],
    },
  },
  // TEC-24
  {
    name: "Spear Wall",
    kind: "technique",
    description: "When an enemy moves into your reach, attack it for 1d8. On a hit, its movement drops to 0 this turn.",
    targeting: {
      targetCategory: "creature",
    },
    effectType: EFFECT_TYPES.DAMAGE,
    healthEffects: [
      {
        direction: "damage",
        diceCount: 1,
        diceSize: 8,
      },
    ],
    activation: {
      action: "reaction",
      resource: "mp",
      cost: 2,
    },
    offensiveStat: STATS.ACCURACY,
    requirements: {
      powerLevel: 1,
      properties: ["polearm", "reach"],
    },
  },
  // TEC-25
  {
    name: "Reckless Blow",
    kind: "technique",
    description: "2d6 + 2. Attacks against you get +2 until your next turn.",
    targeting: {
      targetCategory: "creature",
    },
    effectType: EFFECT_TYPES.DAMAGE,
    healthEffects: [
      {
        direction: "damage",
        diceCount: 2,
        diceSize: 6,
      },
    ],
    activation: {
      action: "major_action",
      resource: "hp",
      cost: 3,
    },
    offensiveStat: STATS.ACCURACY,
    requirements: {
      powerLevel: 1,
      properties: ["heavy", "blunt", "bladed"],
    },
  },
  // TEC-26
  {
    name: "Hunter's Shot",
    kind: "technique",
    description: "2d6. +2 Accuracy against your Quarry.",
    targeting: {
      targetCategory: "creature",
    },
    effectType: EFFECT_TYPES.DAMAGE,
    healthEffects: [
      {
        direction: "damage",
        diceCount: 2,
        diceSize: 6,
      },
    ],
    activation: {
      action: "major_action",
      resource: "mp",
      cost: 2,
    },
    offensiveStat: STATS.ACCURACY,
    requirements: {
      powerLevel: 1,
      properties: ["ranged"],
    },
  },
  // TEC-27
  {
    name: "Radiant Smite",
    kind: "technique",
    description: "2d6 + 1d6 light",
    targeting: {
      targetCategory: "creature",
    },
    effectType: EFFECT_TYPES.DAMAGE,
    healthEffects: [
      {
        direction: "damage",
        diceCount: 2,
        diceSize: 6,
      },
    ],
    activation: {
      action: "major_action",
      resource: "mp",
      cost: 3,
    },
    offensiveStat: STATS.ACCURACY,
    requirements: {
      powerLevel: 1,
      properties: ["bladed", "blunt", "hafted", "polearm"],
    },
  },
  // TEC-62
  {
    name: "Hamstring",
    kind: "technique",
    description: "1d6 slashing. Movement −10 ft, save-ends (max 3 turns).",
    targeting: {
      targetCategory: "creature",
    },
    effectType: EFFECT_TYPES.DAMAGE,
    healthEffects: [
      {
        direction: "damage",
        diceCount: 1,
        diceSize: 6,
        damageType: DAMAGE_TYPES.SLASHING,
      },
    ],
    activation: {
      action: "major_action",
      resource: "mp",
      cost: 2,
    },
    offensiveStat: STATS.DOMINANCE,
    requirements: {
      powerLevel: 1,
      properties: ["bladed"],
    },
  },
  // TEC-28
  {
    name: "Crushing Blow",
    kind: "technique",
    description: "3d8 bludgeoning",
    targeting: {
      targetCategory: "creature",
    },
    effectType: EFFECT_TYPES.DAMAGE,
    healthEffects: [
      {
        direction: "damage",
        diceCount: 3,
        diceSize: 8,
        damageType: DAMAGE_TYPES.BLUDGEONING,
      },
    ],
    activation: {
      action: "major_action",
      resource: "mp",
      cost: 5,
    },
    offensiveStat: STATS.ACCURACY,
    requirements: {
      powerLevel: 3,
      properties: ["heavy", "blunt"],
    },
  },
  // TEC-29
  {
    name: "Whirlwind",
    kind: "technique",
    description: "2d8 to every creature within your reach",
    targeting: {
      targetCategory: "creature",
    },
    effectType: EFFECT_TYPES.DAMAGE,
    healthEffects: [
      {
        direction: "damage",
        diceCount: 2,
        diceSize: 8,
      },
    ],
    activation: {
      action: "major_action",
      resource: "mp",
      cost: 5,
    },
    offensiveStat: STATS.DOMINANCE,
    requirements: {
      powerLevel: 3,
      properties: ["heavy", "bladed", "polearm"],
    },
  },
  // TEC-30
  {
    name: "Piercing Shot",
    kind: "technique",
    description: "2d8 piercing in a line 60 ft × 5 ft",
    targeting: {
      targetCategory: "creature",
      range: 60,
    },
    effectType: EFFECT_TYPES.DAMAGE,
    healthEffects: [
      {
        direction: "damage",
        diceCount: 2,
        diceSize: 8,
        damageType: DAMAGE_TYPES.PIERCING,
      },
    ],
    activation: {
      action: "major_action",
      resource: "mp",
      cost: 5,
    },
    offensiveStat: STATS.DOMINANCE,
    requirements: {
      powerLevel: 3,
      properties: ["ranged"],
    },
  },
  // TEC-31
  {
    name: "Volley",
    kind: "technique",
    description: "2d8 piercing, 90 ft, sphere 10 ft",
    targeting: {
      targetCategory: "creature",
      range: 90,
    },
    effectType: EFFECT_TYPES.DAMAGE,
    healthEffects: [
      {
        direction: "damage",
        diceCount: 2,
        diceSize: 8,
        damageType: DAMAGE_TYPES.PIERCING,
      },
    ],
    activation: {
      action: "major_action",
      resource: "mp",
      cost: 5,
    },
    offensiveStat: STATS.DOMINANCE,
    requirements: {
      powerLevel: 3,
      properties: ["ranged", "thrown"],
    },
  },
  // TEC-32
  {
    name: "Skull Crack",
    kind: "technique",
    description: "2d6 bludgeoning and stunned, save-ends (max 2 turns)",
    targeting: {
      targetCategory: "creature",
    },
    effectType: EFFECT_TYPES.DAMAGE,
    healthEffects: [
      {
        direction: "damage",
        diceCount: 2,
        diceSize: 6,
        damageType: DAMAGE_TYPES.BLUDGEONING,
      },
    ],
    conditions: [
      {
        condition: "stunned",
        durationType: "turns",
        duration: 2,
      },
    ],
    activation: {
      action: "major_action",
      resource: "mp",
      cost: 5,
    },
    offensiveStat: STATS.DOMINANCE,
    requirements: {
      powerLevel: 3,
      properties: ["blunt", "hafted"],
    },
  },
  // TEC-33
  {
    name: "Impale",
    kind: "technique",
    description: "2d6 piercing and grappled on your weapon, save-ends (max 3 turns). You can't use the weapon while it holds them.",
    targeting: {
      targetCategory: "creature",
    },
    effectType: EFFECT_TYPES.DAMAGE,
    healthEffects: [
      {
        direction: "damage",
        diceCount: 2,
        diceSize: 6,
        damageType: DAMAGE_TYPES.PIERCING,
      },
    ],
    conditions: [
      {
        condition: "grappled",
        durationType: "turns",
        duration: 3,
      },
    ],
    activation: {
      action: "major_action",
      resource: "mp",
      cost: 5,
    },
    offensiveStat: STATS.DOMINANCE,
    requirements: {
      powerLevel: 3,
      properties: ["polearm", "bladed"],
    },
  },
  // TEC-34
  {
    name: "Ricochet",
    kind: "technique",
    description: "3d8 to one target, then the weapon bounces to a second target within 15 ft for 1d8 (roll Atk again)",
    targeting: {
      targetCategory: "creature",
      range: 15,
    },
    effectType: EFFECT_TYPES.DAMAGE,
    healthEffects: [
      {
        direction: "damage",
        diceCount: 3,
        diceSize: 8,
      },
    ],
    activation: {
      action: "major_action",
      resource: "mp",
      cost: 5,
    },
    offensiveStat: STATS.ACCURACY,
    requirements: {
      powerLevel: 3,
      properties: ["thrown"],
    },
  },
  // TEC-35
  {
    name: "Flurry",
    kind: "technique",
    description: "Three attacks at 1d8 each (roll each separately)",
    targeting: {
      targetCategory: "creature",
    },
    effectType: EFFECT_TYPES.DAMAGE,
    healthEffects: [
      {
        direction: "damage",
        diceCount: 1,
        diceSize: 8,
      },
    ],
    activation: {
      action: "major_action",
      resource: "mp",
      cost: 5,
    },
    offensiveStat: STATS.ACCURACY,
    requirements: {
      powerLevel: 3,
      properties: ["light", "finesse"],
    },
  },
  // TEC-36
  {
    name: "Sweeping Strike",
    kind: "technique",
    description: "1d8 and prone to each creature in a 10 ft cone",
    targeting: {
      targetCategory: "creature",
    },
    effectType: EFFECT_TYPES.DAMAGE,
    healthEffects: [
      {
        direction: "damage",
        diceCount: 1,
        diceSize: 8,
      },
    ],
    conditions: [
      {
        condition: "prone",
      },
    ],
    activation: {
      action: "major_action",
      resource: "mp",
      cost: 5,
    },
    offensiveStat: STATS.DOMINANCE,
    requirements: {
      powerLevel: 3,
      properties: ["reach", "polearm", "chained"],
    },
  },
  // TEC-37
  {
    name: "Vital Strike",
    kind: "technique",
    description: "3d8. Against a target that's prone, restrained, grappled or stunned, the threat margin is 8.",
    targeting: {
      targetCategory: "creature",
    },
    effectType: EFFECT_TYPES.DAMAGE,
    healthEffects: [
      {
        direction: "damage",
        diceCount: 3,
        diceSize: 8,
      },
    ],
    activation: {
      action: "major_action",
      resource: "mp",
      cost: 5,
    },
    offensiveStat: STATS.ACCURACY,
    requirements: {
      powerLevel: 3,
      properties: ["finesse", "light"],
    },
  },
  // TEC-38
  {
    name: "Gut Punch",
    kind: "technique",
    description: "2d6 bludgeoning and incapacitated 1 turn",
    targeting: {
      targetCategory: "creature",
    },
    effectType: EFFECT_TYPES.DAMAGE,
    healthEffects: [
      {
        direction: "damage",
        diceCount: 2,
        diceSize: 6,
        damageType: DAMAGE_TYPES.BLUDGEONING,
      },
    ],
    conditions: [
      {
        condition: "incapacitated",
        durationType: "turns",
        duration: 1,
      },
    ],
    activation: {
      action: "major_action",
      resource: "mp",
      cost: 5,
    },
    offensiveStat: STATS.DOMINANCE,
    requirements: {
      powerLevel: 3,
      properties: ["blunt"],
    },
  },
  // TEC-39
  {
    name: "Bloodletting",
    kind: "technique",
    description: "3d8 slashing, plus 1d4 slashing persistent for 2 turns",
    targeting: {
      targetCategory: "creature",
    },
    effectType: EFFECT_TYPES.DAMAGE,
    healthEffects: [
      {
        direction: "damage",
        diceCount: 3,
        diceSize: 8,
        damageType: DAMAGE_TYPES.SLASHING,
        persistent: true,
      },
    ],
    activation: {
      action: "major_action",
      resource: "mp",
      cost: 5,
    },
    offensiveStat: STATS.ACCURACY,
    requirements: {
      powerLevel: 3,
      properties: ["bladed"],
    },
  },
  // TEC-40
  {
    name: "Charge",
    kind: "technique",
    description: "Move up to your speed in a straight line, then 2d6 and prone",
    targeting: {
      targetCategory: "creature",
    },
    effectType: EFFECT_TYPES.DAMAGE,
    healthEffects: [
      {
        direction: "damage",
        diceCount: 2,
        diceSize: 6,
      },
    ],
    conditions: [
      {
        condition: "prone",
      },
    ],
    activation: {
      action: "major_action",
      resource: "mp",
      cost: 5,
    },
    offensiveStat: STATS.DOMINANCE,
    requirements: {
      powerLevel: 3,
      properties: ["heavy", "polearm"],
    },
  },
  // TEC-41
  {
    name: "Sapping Strike",
    kind: "technique",
    description: "3d8. The target loses 3 MP (or its next spell costs 3 more).",
    targeting: {
      targetCategory: "creature",
    },
    effectType: EFFECT_TYPES.DAMAGE,
    healthEffects: [
      {
        direction: "damage",
        diceCount: 3,
        diceSize: 8,
      },
    ],
    activation: {
      action: "major_action",
      resource: "mp",
      cost: 6,
    },
    offensiveStat: STATS.ACCURACY,
    requirements: {
      powerLevel: 3,
      properties: ["bladed", "blunt", "hafted", "polearm"],
    },
  },
  // TEC-42
  {
    name: "Execute",
    kind: "technique",
    description: "4d8. Against a target below half its hpMax, +2d8.",
    targeting: {
      targetCategory: "creature",
    },
    effectType: EFFECT_TYPES.DAMAGE,
    healthEffects: [
      {
        direction: "damage",
        diceCount: 4,
        diceSize: 8,
      },
    ],
    activation: {
      action: "major_action",
    },
    recharge: "short_rest",
    offensiveStat: STATS.ACCURACY,
    requirements: {
      powerLevel: 4,
      properties: ["heavy", "bladed"],
    },
  },
  // TEC-43
  {
    name: "Earthshaker",
    kind: "technique",
    description: "3d8 bludgeoning and prone, self sphere 15 ft",
    targeting: {
      targetCategory: "creature",
    },
    effectType: EFFECT_TYPES.DAMAGE,
    healthEffects: [
      {
        direction: "damage",
        diceCount: 3,
        diceSize: 8,
        damageType: DAMAGE_TYPES.BLUDGEONING,
      },
    ],
    conditions: [
      {
        condition: "prone",
      },
    ],
    activation: {
      action: "major_action",
    },
    recharge: "short_rest",
    offensiveStat: STATS.DOMINANCE,
    requirements: {
      powerLevel: 4,
      properties: ["heavy", "blunt"],
    },
  },
  // TEC-44
  {
    name: "Blade Dance",
    kind: "technique",
    description: "Up to four attacks at 1d8 each, each against a different target or the same one. Move 5 ft between attacks.",
    targeting: {
      targetCategory: "creature",
    },
    effectType: EFFECT_TYPES.DAMAGE,
    healthEffects: [
      {
        direction: "damage",
        diceCount: 1,
        diceSize: 8,
      },
    ],
    activation: {
      action: "major_action",
    },
    recharge: "short_rest",
    offensiveStat: STATS.ACCURACY,
    requirements: {
      powerLevel: 4,
      properties: ["light", "finesse"],
    },
  },
  // TEC-45
  {
    name: "Storm of Arrows",
    kind: "technique",
    description: "3d8 piercing, 150 ft, cylinder 20 ft",
    targeting: {
      targetCategory: "creature",
      range: 150,
    },
    effectType: EFFECT_TYPES.DAMAGE,
    healthEffects: [
      {
        direction: "damage",
        diceCount: 3,
        diceSize: 8,
        damageType: DAMAGE_TYPES.PIERCING,
      },
    ],
    activation: {
      action: "major_action",
    },
    recharge: "short_rest",
    offensiveStat: STATS.DOMINANCE,
    requirements: {
      powerLevel: 4,
      properties: ["ranged"],
    },
  },
  // TEC-46
  {
    name: "Reaping Arc",
    kind: "technique",
    description: "3d8 slashing, cone 15 ft",
    targeting: {
      targetCategory: "creature",
    },
    effectType: EFFECT_TYPES.DAMAGE,
    healthEffects: [
      {
        direction: "damage",
        diceCount: 3,
        diceSize: 8,
        damageType: DAMAGE_TYPES.SLASHING,
      },
    ],
    activation: {
      action: "major_action",
    },
    recharge: "short_rest",
    offensiveStat: STATS.DOMINANCE,
    requirements: {
      powerLevel: 4,
      properties: ["polearm", "reach", "bladed"],
    },
  },
  // TEC-47
  {
    name: "Heartseeker",
    kind: "technique",
    description: "4d8. Ignores cover and the −5 against invisible targets, if you know where they are.",
    targeting: {
      targetCategory: "creature",
    },
    effectType: EFFECT_TYPES.DAMAGE,
    healthEffects: [
      {
        direction: "damage",
        diceCount: 4,
        diceSize: 8,
      },
    ],
    activation: {
      action: "major_action",
    },
    recharge: "short_rest",
    offensiveStat: STATS.ACCURACY,
    requirements: {
      powerLevel: 4,
      properties: ["ranged", "finesse"],
    },
  },
  // TEC-48
  {
    name: "Whirling Chain",
    kind: "technique",
    description: "2d6 and restrained, save-ends (max 3 turns), to every creature within 10 ft",
    targeting: {
      targetCategory: "creature",
    },
    effectType: EFFECT_TYPES.DAMAGE,
    healthEffects: [
      {
        direction: "damage",
        diceCount: 2,
        diceSize: 6,
      },
    ],
    conditions: [
      {
        condition: "restrained",
        durationType: "turns",
        duration: 3,
      },
    ],
    activation: {
      action: "major_action",
    },
    recharge: "short_rest",
    offensiveStat: STATS.DOMINANCE,
    requirements: {
      powerLevel: 4,
      properties: ["chained"],
    },
  },
  // TEC-49
  {
    name: "Juggernaut",
    kind: "technique",
    description: "Move up to your speed. Each creature you pass saves or takes 2d6 and falls prone.",
    targeting: {
      targetCategory: "creature",
    },
    effectType: EFFECT_TYPES.DAMAGE,
    healthEffects: [
      {
        direction: "damage",
        diceCount: 2,
        diceSize: 6,
      },
    ],
    activation: {
      action: "major_action",
    },
    recharge: "short_rest",
    offensiveStat: STATS.DOMINANCE,
    requirements: {
      powerLevel: 4,
      properties: ["heavy"],
    },
  },
  // TEC-50
  {
    name: "Sacred Judgment",
    kind: "technique",
    description: "4d8 + 2d6 light",
    targeting: {
      targetCategory: "creature",
    },
    effectType: EFFECT_TYPES.DAMAGE,
    healthEffects: [
      {
        direction: "damage",
        diceCount: 4,
        diceSize: 8,
      },
    ],
    activation: {
      action: "major_action",
    },
    recharge: "short_rest",
    offensiveStat: STATS.ACCURACY,
    requirements: {
      powerLevel: 4,
      properties: ["bladed", "blunt", "hafted", "polearm"],
    },
  },
  // TEC-51
  {
    name: "Titan Breaker",
    kind: "technique",
    description: "4d10. Ignores 2 of the target's Resilience (doesn't stack with adamantine).",
    targeting: {
      targetCategory: "creature",
    },
    effectType: EFFECT_TYPES.DAMAGE,
    healthEffects: [
      {
        direction: "damage",
        diceCount: 4,
        diceSize: 10,
      },
    ],
    activation: {
      action: "major_action",
    },
    recharge: "long_rest",
    offensiveStat: STATS.ACCURACY,
    requirements: {
      powerLevel: 5,
      properties: ["heavy", "hafted", "blunt"],
    },
  },
  // TEC-52
  {
    name: "Thousand Cuts",
    kind: "technique",
    description: "Five attacks at 1d8 each against one target",
    targeting: {
      targetCategory: "creature",
    },
    effectType: EFFECT_TYPES.DAMAGE,
    healthEffects: [
      {
        direction: "damage",
        diceCount: 1,
        diceSize: 8,
      },
    ],
    activation: {
      action: "major_action",
    },
    recharge: "long_rest",
    offensiveStat: STATS.ACCURACY,
    requirements: {
      powerLevel: 5,
      properties: ["light", "finesse", "bladed"],
    },
  },
  // TEC-53
  {
    name: "Rain of Ruin",
    kind: "technique",
    description: "3d10 piercing, 300 ft, sphere 20 ft",
    targeting: {
      targetCategory: "creature",
      range: 300,
    },
    effectType: EFFECT_TYPES.DAMAGE,
    healthEffects: [
      {
        direction: "damage",
        diceCount: 3,
        diceSize: 10,
        damageType: DAMAGE_TYPES.PIERCING,
      },
    ],
    activation: {
      action: "major_action",
    },
    recharge: "long_rest",
    offensiveStat: STATS.DOMINANCE,
    requirements: {
      powerLevel: 5,
      properties: ["ranged", "thrown"],
    },
  },
  // TEC-54
  {
    name: "Dragon Coil",
    kind: "technique",
    description: "2d10 and grappled, save-ends (max 3 turns). While grappled, the target takes 1d10 at the start of each of its turns.",
    targeting: {
      targetCategory: "creature",
    },
    effectType: EFFECT_TYPES.DAMAGE,
    healthEffects: [
      {
        direction: "damage",
        diceCount: 2,
        diceSize: 10,
      },
    ],
    conditions: [
      {
        condition: "grappled",
        durationType: "turns",
        duration: 3,
      },
    ],
    activation: {
      action: "major_action",
    },
    recharge: "long_rest",
    offensiveStat: STATS.DOMINANCE,
    requirements: {
      powerLevel: 5,
      properties: ["chained", "reach"],
    },
  },
  // TEC-55
  {
    name: "Unbroken Line",
    kind: "technique",
    description: "When any enemy moves within your reach, attack it for 2d10. Lasts until your next turn: one attack per enemy.",
    targeting: {
      targetCategory: "creature",
    },
    effectType: EFFECT_TYPES.DAMAGE,
    healthEffects: [
      {
        direction: "damage",
        diceCount: 2,
        diceSize: 10,
      },
    ],
    activation: {
      action: "reaction",
    },
    recharge: "long_rest",
    offensiveStat: STATS.ACCURACY,
    requirements: {
      powerLevel: 5,
      properties: ["polearm", "reach"],
    },
  },
  // TEC-56
  {
    name: "Worldsplitter",
    kind: "technique",
    description: "3d10 slashing, line 60 ft × 10 ft",
    targeting: {
      targetCategory: "creature",
    },
    effectType: EFFECT_TYPES.DAMAGE,
    healthEffects: [
      {
        direction: "damage",
        diceCount: 3,
        diceSize: 10,
        damageType: DAMAGE_TYPES.SLASHING,
      },
    ],
    activation: {
      action: "major_action",
    },
    recharge: "long_rest",
    offensiveStat: STATS.DOMINANCE,
    requirements: {
      powerLevel: 5,
      properties: ["heavy", "bladed"],
    },
  },
  // TEC-58
  {
    name: "Shield Slam",
    kind: "technique",
    description: "1d6 bludgeoning and prone. Trait-only.",
    targeting: {
      targetCategory: "creature",
    },
    effectType: EFFECT_TYPES.DAMAGE,
    healthEffects: [
      {
        direction: "damage",
        diceCount: 1,
        diceSize: 6,
        damageType: DAMAGE_TYPES.BLUDGEONING,
      },
    ],
    conditions: [
      {
        condition: "prone",
      },
    ],
    activation: {
      action: "major_action",
      resource: "mp",
      cost: 2,
    },
    offensiveStat: STATS.DOMINANCE,
    requirements: {
      powerLevel: 1,
      properties: ["shield"],
      requiredTraits: ["Shield Training"],
    },
  },
  // TEC-59
  {
    name: "Haul and Hammer",
    kind: "technique",
    description: "2d6 + 1d6. Usable only if your last technique, since the start of your previous turn, had the reach or chained property. Trait-only.",
    targeting: {
      targetCategory: "creature",
    },
    effectType: EFFECT_TYPES.DAMAGE,
    healthEffects: [
      {
        direction: "damage",
        diceCount: 2,
        diceSize: 6,
      },
    ],
    activation: {
      action: "major_action",
      resource: "mp",
      cost: 2,
    },
    offensiveStat: STATS.ACCURACY,
    requirements: {
      powerLevel: 1,
      properties: ["heavy"],
      requiredTraits: ["Path of the Armsmaster"],
    },
  },
  // TEC-60
  {
    name: "Sweep and Crush",
    kind: "technique",
    description: "2d6 + 1d6, and +1d6 more if the target is prone. Usable only if your last technique, since the start of your previous turn, had the polearm property. Trait-only.",
    targeting: {
      targetCategory: "creature",
    },
    effectType: EFFECT_TYPES.DAMAGE,
    healthEffects: [
      {
        direction: "damage",
        diceCount: 2,
        diceSize: 6,
      },
    ],
    activation: {
      action: "major_action",
      resource: "mp",
      cost: 3,
    },
    offensiveStat: STATS.ACCURACY,
    requirements: {
      powerLevel: 1,
      properties: ["blunt"],
      requiredTraits: ["Second Combination"],
    },
  },
];
