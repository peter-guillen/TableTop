// Spells in the vitalism school, generated from docs/design/POWER_CATALOG.md.
// The comment above each power is its catalog ID. Links (grantedPowers,
// requirements.requiredTraits) and conditions hold names here; power.seed.js
// swaps them for _ids.
import {
  STATS,
  DAMAGE_TYPES,
  EFFECT_TYPES,
  SPELL_SCHOOLS,
} from "../../shared/constants/constants.js";

export const spellsVitalism = [
  // VIT-01
  {
    name: "Withering Touch",
    kind: "spell",
    school: SPELL_SCHOOLS.VITALISM,
    description: "1d8 necrotic",
    targeting: {
      targetCategory: "creature",
      range: 5,
    },
    effectType: EFFECT_TYPES.DAMAGE,
    healthEffects: [
      {
        direction: "damage",
        diceCount: 1,
        diceSize: 8,
        damageType: DAMAGE_TYPES.NECROTIC,
      },
    ],
    activation: {
      action: "major_action",
    },
    offensiveStat: STATS.ACCURACY,
    requirements: {
      powerLevel: 1,
    },
  },
  // VIT-02
  {
    name: "Thorn Lash",
    kind: "spell",
    school: SPELL_SCHOOLS.VITALISM,
    description: "1d8 blight",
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
        damageType: DAMAGE_TYPES.BLIGHT,
      },
    ],
    activation: {
      action: "major_action",
    },
    offensiveStat: STATS.ACCURACY,
    requirements: {
      powerLevel: 1,
    },
  },
  // VIT-03
  {
    name: "Venom Dart",
    kind: "spell",
    school: SPELL_SCHOOLS.VITALISM,
    description: "1d8 poison",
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
        damageType: DAMAGE_TYPES.POISON,
      },
    ],
    activation: {
      action: "major_action",
    },
    offensiveStat: STATS.ACCURACY,
    requirements: {
      powerLevel: 1,
    },
  },
  // VIT-04
  {
    name: "Stabilize",
    kind: "spell",
    school: SPELL_SCHOOLS.VITALISM,
    description: "Utility. A downed or unconscious ally at 0 HP gets +2 on its rally roll. No healing.",
    targeting: {
      range: 5,
    },
    effectType: EFFECT_TYPES.UTILITY,
    activation: {
      action: "major_action",
    },
    requirements: {
      powerLevel: 1,
    },
  },
  // VIT-05
  {
    name: "Mend",
    kind: "spell",
    school: SPELL_SCHOOLS.VITALISM,
    description: "Heal 1d6",
    targeting: {
      range: 5,
    },
    effectType: EFFECT_TYPES.HEALING,
    healthEffects: [
      {
        direction: "healing",
        diceCount: 1,
        diceSize: 6,
      },
    ],
    activation: {
      action: "major_action",
      resource: "mp",
      cost: 3,
      ritual: true,
    },
    requirements: {
      powerLevel: 1,
    },
  },
  // VIT-06
  {
    name: "Kindle Life",
    kind: "spell",
    school: SPELL_SCHOOLS.VITALISM,
    description: "Heal 1d6",
    targeting: {
      range: 30,
    },
    effectType: EFFECT_TYPES.HEALING,
    healthEffects: [
      {
        direction: "healing",
        diceCount: 1,
        diceSize: 6,
      },
    ],
    activation: {
      action: "minor_action",
      resource: "mp",
      cost: 4,
    },
    requirements: {
      powerLevel: 1,
    },
  },
  // VIT-07
  {
    name: "Purge",
    kind: "spell",
    school: SPELL_SCHOOLS.VITALISM,
    description: "End poisoned or one −2 condition",
    targeting: {
      range: 5,
    },
    activation: {
      action: "major_action",
      resource: "mp",
      cost: 2,
      ritual: true,
    },
    requirements: {
      powerLevel: 1,
    },
  },
  // VIT-08
  {
    name: "Rot",
    kind: "spell",
    school: SPELL_SCHOOLS.VITALISM,
    description: "1d4 necrotic persistent for 3 turns, save-ends",
    targeting: {
      targetCategory: "creature",
      range: 30,
    },
    effectType: EFFECT_TYPES.DAMAGE,
    healthEffects: [
      {
        direction: "damage",
        diceCount: 1,
        diceSize: 4,
        damageType: DAMAGE_TYPES.NECROTIC,
        persistent: true,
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
    },
  },
  // VIT-09
  {
    name: "Sicken",
    kind: "spell",
    school: SPELL_SCHOOLS.VITALISM,
    description: "1d6 poison and poisoned, save-ends (max 3 turns)",
    targeting: {
      targetCategory: "creature",
      range: 30,
    },
    effectType: EFFECT_TYPES.DAMAGE,
    healthEffects: [
      {
        direction: "damage",
        diceCount: 1,
        diceSize: 6,
        damageType: DAMAGE_TYPES.POISON,
      },
    ],
    conditions: [
      {
        condition: "poisoned",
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
    },
  },
  // VIT-10
  {
    name: "Life Tap",
    kind: "spell",
    school: SPELL_SCHOOLS.VITALISM,
    description: "Gain 3 MP. Once per round, in combat only.",
    targeting: {
      range: 0,
    },
    activation: {
      action: "minor_action",
      resource: "hp",
      cost: 4,
    },
    requirements: {
      powerLevel: 1,
    },
  },
  // VIT-11
  {
    name: "Leech Touch",
    kind: "spell",
    school: SPELL_SCHOOLS.VITALISM,
    description: "3d8 necrotic. You heal half the damage dealt (max 7).",
    targeting: {
      targetCategory: "creature",
      range: 5,
    },
    effectType: EFFECT_TYPES.DAMAGE,
    healthEffects: [
      {
        direction: "damage",
        diceCount: 3,
        diceSize: 8,
        damageType: DAMAGE_TYPES.NECROTIC,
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
    },
  },
  // VIT-12
  {
    name: "Blight Bloom",
    kind: "spell",
    school: SPELL_SCHOOLS.VITALISM,
    description: "2d8 blight. The area becomes difficult terrain (thorns).",
    targeting: {
      targetCategory: "point",
      range: 60,
      shape: "sphere",
      size: 15,
    },
    effectType: EFFECT_TYPES.DAMAGE,
    healthEffects: [
      {
        direction: "damage",
        diceCount: 2,
        diceSize: 8,
        damageType: DAMAGE_TYPES.BLIGHT,
      },
    ],
    activation: {
      action: "major_action",
      resource: "mp",
      cost: 6,
    },
    offensiveStat: STATS.DOMINANCE,
    requirements: {
      powerLevel: 3,
    },
  },
  // VIT-13
  {
    name: "Knit Flesh",
    kind: "spell",
    school: SPELL_SCHOOLS.VITALISM,
    description: "Heal 2d6",
    targeting: {
      range: 5,
    },
    effectType: EFFECT_TYPES.HEALING,
    healthEffects: [
      {
        direction: "healing",
        diceCount: 2,
        diceSize: 6,
      },
    ],
    activation: {
      action: "major_action",
      resource: "mp",
      cost: 6,
      ritual: true,
    },
    requirements: {
      powerLevel: 3,
    },
  },
  // VIT-14
  {
    name: "Enfeeble",
    kind: "spell",
    school: SPELL_SCHOOLS.VITALISM,
    description: "Debuff. −2 Might, save-ends (max 3 turns).",
    targeting: {
      targetCategory: "creature",
      range: 60,
    },
    effectType: EFFECT_TYPES.DEBUFF,
    activation: {
      action: "major_action",
      resource: "mp",
      cost: 5,
    },
    offensiveStat: STATS.DOMINANCE,
    requirements: {
      powerLevel: 3,
    },
  },
  // VIT-15
  {
    name: "Ask the Bones",
    kind: "spell",
    school: SPELL_SCHOOLS.VITALISM,
    description: "Utility. A corpse answers up to 3 questions.",
    targeting: {
      range: 5,
    },
    effectType: EFFECT_TYPES.UTILITY,
    activation: {
      action: "major_action",
      resource: "mp",
      cost: 5,
      ritual: true,
    },
    requirements: {
      powerLevel: 3,
    },
  },
  // VIT-16
  {
    name: "Plague Cloud",
    kind: "spell",
    school: SPELL_SCHOOLS.VITALISM,
    description: "2d6 poison and poisoned, save-ends (max 3 turns)",
    targeting: {
      targetCategory: "point",
      range: 90,
      shape: "sphere",
      size: 20,
    },
    effectType: EFFECT_TYPES.DAMAGE,
    healthEffects: [
      {
        direction: "damage",
        diceCount: 2,
        diceSize: 6,
        damageType: DAMAGE_TYPES.POISON,
      },
    ],
    conditions: [
      {
        condition: "poisoned",
        durationType: "turns",
        duration: 3,
      },
    ],
    activation: {
      action: "major_action",
      resource: "mp",
      cost: 9,
    },
    offensiveStat: STATS.DOMINANCE,
    requirements: {
      powerLevel: 4,
    },
  },
  // VIT-17
  {
    name: "Sap Rising",
    kind: "spell",
    school: SPELL_SCHOOLS.VITALISM,
    description: "Heal 1d6 at the start of each of the target's turns for 3 turns (persistent)",
    targeting: {
      range: 5,
    },
    effectType: EFFECT_TYPES.HEALING,
    healthEffects: [
      {
        direction: "healing",
        diceCount: 1,
        diceSize: 6,
        persistent: true,
      },
    ],
    activation: {
      action: "major_action",
      resource: "mp",
      cost: 9,
      concentration: true,
    },
    requirements: {
      powerLevel: 4,
    },
  },
  // VIT-18
  {
    name: "Not Yet",
    kind: "spell",
    school: SPELL_SCHOOLS.VITALISM,
    description: "Buff. The next time the target would drop to 0 HP within 1 hour, it drops to 1 instead.",
    targeting: {
      range: 5,
    },
    effectType: EFFECT_TYPES.BUFF,
    activation: {
      action: "major_action",
      resource: "mp",
      cost: 8,
    },
    recharge: "long_rest",
    requirements: {
      powerLevel: 4,
    },
  },
  // VIT-19
  {
    name: "Soul Siphon",
    kind: "spell",
    school: SPELL_SCHOOLS.VITALISM,
    description: "4d8 necrotic. One ally within 30 ft heals 1d8.",
    targeting: {
      targetCategory: "creature",
      range: 60,
    },
    effectType: EFFECT_TYPES.DAMAGE,
    healthEffects: [
      {
        direction: "damage",
        diceCount: 4,
        diceSize: 8,
        damageType: DAMAGE_TYPES.NECROTIC,
      },
    ],
    activation: {
      action: "major_action",
      resource: "mp",
      cost: 10,
    },
    offensiveStat: STATS.ACCURACY,
    requirements: {
      powerLevel: 4,
    },
  },
  // VIT-20
  {
    name: "Call Back the Breath",
    kind: "spell",
    school: SPELL_SCHOOLS.VITALISM,
    description: "Resurrection. A creature dead for under 1 minute returns at 1 HP.",
    targeting: {
      range: 5,
    },
    activation: {
      action: "major_action",
      resource: "mp",
      cost: 10,
    },
    recharge: "long_rest",
    requirements: {
      powerLevel: 4,
    },
  },
  // VIT-21
  {
    name: "Bloomtide",
    kind: "spell",
    school: SPELL_SCHOOLS.VITALISM,
    description: "Each ally in the area heals 2d8",
    targeting: {
      targetCategory: "point",
      range: 0,
      shape: "sphere",
      size: 30,
    },
    effectType: EFFECT_TYPES.HEALING,
    healthEffects: [
      {
        direction: "healing",
        diceCount: 2,
        diceSize: 8,
      },
    ],
    activation: {
      action: "major_action",
      resource: "mp",
      cost: 15,
    },
    recharge: "long_rest",
    requirements: {
      powerLevel: 5,
    },
  },
  // VIT-22
  {
    name: "Wildgrowth",
    kind: "spell",
    school: SPELL_SCHOOLS.VITALISM,
    description: "2d8 blight and restrained, save-ends (max 3 turns)",
    targeting: {
      targetCategory: "point",
      range: 120,
      shape: "sphere",
      size: 30,
    },
    effectType: EFFECT_TYPES.DAMAGE,
    healthEffects: [
      {
        direction: "damage",
        diceCount: 2,
        diceSize: 8,
        damageType: DAMAGE_TYPES.BLIGHT,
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
      cost: 14,
      concentration: true,
    },
    offensiveStat: STATS.DOMINANCE,
    requirements: {
      powerLevel: 5,
    },
  },
  // VIT-23
  {
    name: "Grave Call",
    kind: "spell",
    school: SPELL_SCHOOLS.VITALISM,
    description: "4d10 necrotic. If this downs the target, the death threshold counts as met.",
    targeting: {
      targetCategory: "creature",
      range: 60,
    },
    effectType: EFFECT_TYPES.DAMAGE,
    healthEffects: [
      {
        direction: "damage",
        diceCount: 4,
        diceSize: 10,
        damageType: DAMAGE_TYPES.NECROTIC,
      },
    ],
    activation: {
      action: "major_action",
      resource: "mp",
      cost: 15,
    },
    offensiveStat: STATS.ACCURACY,
    requirements: {
      powerLevel: 5,
    },
  },
  // VIT-24
  {
    name: "Second Dawn",
    kind: "spell",
    school: SPELL_SCHOOLS.VITALISM,
    description: "A creature dead for up to 1 day returns at ¼ hpMax",
    targeting: {
      range: 5,
    },
    activation: {
      action: "major_action",
      resource: "mp",
      cost: 15,
      ritual: true,
      castTime: 1,
    },
    requirements: {
      powerLevel: 5,
    },
  },
  // WAR-03
  {
    name: "Shelter",
    kind: "spell",
    school: SPELL_SCHOOLS.VITALISM,
    description: "Buff. Attacks against one ally take −2 until it attacks or 3 turns pass.",
    targeting: {
      range: 30,
    },
    effectType: EFFECT_TYPES.BUFF,
    activation: {
      action: "minor_action",
      resource: "mp",
      cost: 3,
    },
    requirements: {
      powerLevel: 1,
    },
  },
  // VIT-25
  {
    name: "Sense Life",
    kind: "spell",
    school: SPELL_SCHOOLS.VITALISM,
    description: "Utility. You sense where living creatures are within 60 ft, even through walls, until the end of your turn.",
    targeting: {
      range: 0,
    },
    effectType: EFFECT_TYPES.UTILITY,
    activation: {
      action: "minor_action",
    },
    requirements: {
      powerLevel: 1,
    },
  },
  // VIT-26
  {
    name: "Bramble Snare",
    kind: "spell",
    school: SPELL_SCHOOLS.VITALISM,
    description: "1d4 blight and restrained 1 turn (at-will control rule)",
    targeting: {
      targetCategory: "creature",
      range: 30,
    },
    effectType: EFFECT_TYPES.DAMAGE,
    healthEffects: [
      {
        direction: "damage",
        diceCount: 1,
        diceSize: 4,
        damageType: DAMAGE_TYPES.BLIGHT,
      },
    ],
    conditions: [
      {
        condition: "restrained",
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
    },
  },
  // VIT-27
  {
    name: "Soothing Balm",
    kind: "spell",
    school: SPELL_SCHOOLS.VITALISM,
    description: "Heal 1d6 and end poisoned",
    targeting: {
      range: 5,
    },
    effectType: EFFECT_TYPES.HEALING,
    healthEffects: [
      {
        direction: "healing",
        diceCount: 1,
        diceSize: 6,
      },
    ],
    activation: {
      action: "minor_action",
      resource: "mp",
      cost: 3,
    },
    requirements: {
      powerLevel: 1,
    },
  },
  // VIT-28
  {
    name: "Lifebloom",
    kind: "spell",
    school: SPELL_SCHOOLS.VITALISM,
    description: "Heal 1d4 now and 1d4 at the start of the target's next turn (persistent)",
    targeting: {
      range: 30,
    },
    effectType: EFFECT_TYPES.HEALING,
    healthEffects: [
      {
        direction: "healing",
        diceCount: 1,
        diceSize: 4,
        persistent: true,
      },
    ],
    activation: {
      action: "major_action",
      resource: "mp",
      cost: 4,
      concentration: true,
    },
    requirements: {
      powerLevel: 1,
    },
  },
  // VIT-29
  {
    name: "Give of Yourself",
    kind: "spell",
    school: SPELL_SCHOOLS.VITALISM,
    description: "When an ally takes damage, lose up to 5 HP and the ally heals that much. Counts as healing.",
    targeting: {
      range: 30,
    },
    activation: {
      action: "reaction",
    },
    requirements: {
      powerLevel: 1,
    },
  },
  // VIT-30
  {
    name: "Wilt",
    kind: "spell",
    school: SPELL_SCHOOLS.VITALISM,
    description: "1d6 blight and −1 Resilience, save-ends (max 3 turns)",
    targeting: {
      targetCategory: "creature",
      range: 30,
    },
    effectType: EFFECT_TYPES.DAMAGE,
    healthEffects: [
      {
        direction: "damage",
        diceCount: 1,
        diceSize: 6,
        damageType: DAMAGE_TYPES.BLIGHT,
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
    },
  },
  // VIT-31
  {
    name: "Circle of Renewal",
    kind: "spell",
    school: SPELL_SCHOOLS.VITALISM,
    description: "Each ally in the area heals 1d6",
    targeting: {
      targetCategory: "point",
      range: 0,
      shape: "sphere",
      size: 15,
    },
    effectType: EFFECT_TYPES.HEALING,
    healthEffects: [
      {
        direction: "healing",
        diceCount: 1,
        diceSize: 6,
      },
    ],
    activation: {
      action: "major_action",
      resource: "mp",
      cost: 7,
    },
    requirements: {
      powerLevel: 3,
    },
  },
  // VIT-32
  {
    name: "Oakhide",
    kind: "spell",
    school: SPELL_SCHOOLS.VITALISM,
    description: "Buff. +2 Resilience and −5 ft movement for 3 turns",
    targeting: {
      range: 5,
    },
    effectType: EFFECT_TYPES.BUFF,
    activation: {
      action: "minor_action",
      resource: "mp",
      cost: 5,
      concentration: true,
    },
    requirements: {
      powerLevel: 3,
    },
  },
  // VIT-33
  {
    name: "Pollen Cloud",
    kind: "spell",
    school: SPELL_SCHOOLS.VITALISM,
    description: "Enemies in the area are poisoned, save-ends (max 3 turns). Allies in it heal 1d4.",
    targeting: {
      targetCategory: "point",
      range: 60,
      shape: "sphere",
      size: 15,
    },
    effectType: EFFECT_TYPES.HEALING,
    healthEffects: [
      {
        direction: "healing",
        diceCount: 1,
        diceSize: 4,
      },
    ],
    conditions: [
      {
        condition: "poisoned",
        durationType: "turns",
        duration: 3,
      },
    ],
    activation: {
      action: "major_action",
      resource: "mp",
      cost: 6,
    },
    offensiveStat: STATS.DOMINANCE,
    requirements: {
      powerLevel: 3,
    },
  },
  // VIT-34
  {
    name: "Make Whole",
    kind: "spell",
    school: SPELL_SCHOOLS.VITALISM,
    description: "End one condition (up to incapacitated) or one debuff",
    targeting: {
      range: 5,
    },
    activation: {
      action: "major_action",
      resource: "mp",
      cost: 6,
      ritual: true,
    },
    requirements: {
      powerLevel: 3,
    },
  },
  // VIT-35
  {
    name: "Life Link",
    kind: "spell",
    school: SPELL_SCHOOLS.VITALISM,
    description: "For 3 turns, damage either ally takes is split evenly between them",
    targeting: {
      range: 60,
    },
    activation: {
      action: "major_action",
      resource: "mp",
      cost: 9,
      concentration: true,
    },
    requirements: {
      powerLevel: 4,
    },
  },
  // VIT-36
  {
    name: "Heartwood Grove",
    kind: "spell",
    school: SPELL_SCHOOLS.VITALISM,
    description: "Allies in the area heal 1d6. For 3 turns, an ally that starts its turn inside heals 1d4.",
    targeting: {
      targetCategory: "point",
      range: 30,
      shape: "sphere",
      size: 10,
    },
    effectType: EFFECT_TYPES.HEALING,
    healthEffects: [
      {
        direction: "healing",
        diceCount: 1,
        diceSize: 6,
      },
    ],
    activation: {
      action: "major_action",
      resource: "mp",
      cost: 10,
      concentration: true,
    },
    requirements: {
      powerLevel: 4,
    },
  },
  // VIT-37
  {
    name: "Rebirth Seed",
    kind: "spell",
    school: SPELL_SCHOOLS.VITALISM,
    description: "The next time the target drops to 0 HP within 1 hour, it heals 2d8 instead",
    targeting: {
      range: 5,
    },
    effectType: EFFECT_TYPES.HEALING,
    healthEffects: [
      {
        direction: "healing",
        diceCount: 2,
        diceSize: 8,
      },
    ],
    activation: {
      action: "major_action",
      resource: "mp",
      cost: 9,
    },
    recharge: "long_rest",
    requirements: {
      powerLevel: 4,
    },
  },
  // VIT-38
  {
    name: "Spring's Return",
    kind: "spell",
    school: SPELL_SCHOOLS.VITALISM,
    description: "Each ally in the area heals 2d8 and ends one condition",
    targeting: {
      targetCategory: "point",
      range: 0,
      shape: "sphere",
      size: 30,
    },
    effectType: EFFECT_TYPES.HEALING,
    healthEffects: [
      {
        direction: "healing",
        diceCount: 2,
        diceSize: 8,
      },
    ],
    activation: {
      action: "major_action",
      resource: "mp",
      cost: 15,
    },
    recharge: "long_rest",
    requirements: {
      powerLevel: 5,
    },
  },
  // VIT-39
  {
    name: "Blood Trail",
    kind: "spell",
    school: SPELL_SCHOOLS.VITALISM,
    description: "Utility. For 10 minutes, follow fresh blood or a wounded creature's trail like a scent.",
    targeting: {
      range: 0,
    },
    effectType: EFFECT_TYPES.UTILITY,
    activation: {
      action: "minor_action",
    },
    requirements: {
      powerLevel: 1,
    },
  },
  // VIT-66
  {
    name: "Evil Eye",
    kind: "spell",
    school: SPELL_SCHOOLS.VITALISM,
    description: "The target takes −2 on its next d20 roll (1 turn)",
    targeting: {
      targetCategory: "creature",
      range: 30,
    },
    activation: {
      action: "minor_action",
    },
    offensiveStat: STATS.DOMINANCE,
    requirements: {
      powerLevel: 1,
    },
  },
  // VIT-67
  {
    name: "Hex",
    kind: "spell",
    school: SPELL_SCHOOLS.VITALISM,
    description: "Debuff. −2 on one stat of your choice (any combat stat), save-ends (max 3 turns).",
    targeting: {
      targetCategory: "creature",
      range: 60,
    },
    effectType: EFFECT_TYPES.DEBUFF,
    activation: {
      action: "minor_action",
      resource: "mp",
      cost: 3,
    },
    offensiveStat: STATS.DOMINANCE,
    requirements: {
      powerLevel: 1,
    },
  },
  // VIT-68
  {
    name: "Blood Price",
    kind: "spell",
    school: SPELL_SCHOOLS.VITALISM,
    description: "Your next damaging power this turn deals +1d6",
    targeting: {
      range: 0,
    },
    activation: {
      action: "minor_action",
      resource: "hp",
      cost: 4,
    },
    requirements: {
      powerLevel: 1,
    },
  },
  // VIT-69
  {
    name: "Witch's Curse",
    kind: "spell",
    school: SPELL_SCHOOLS.VITALISM,
    description: "2d6 necrotic and poisoned, save-ends (max 3 turns)",
    targeting: {
      targetCategory: "creature",
      range: 60,
    },
    effectType: EFFECT_TYPES.DAMAGE,
    healthEffects: [
      {
        direction: "damage",
        diceCount: 2,
        diceSize: 6,
        damageType: DAMAGE_TYPES.NECROTIC,
      },
    ],
    conditions: [
      {
        condition: "poisoned",
        durationType: "turns",
        duration: 3,
      },
    ],
    activation: {
      action: "major_action",
      resource: "mp",
      cost: 6,
    },
    offensiveStat: STATS.DOMINANCE,
    requirements: {
      powerLevel: 3,
    },
  },
  // VIT-70
  {
    name: "Infernal Bargain",
    kind: "spell",
    school: SPELL_SCHOOLS.VITALISM,
    description: "Your next damaging power this turn rolls its dice twice and takes the higher total. (Was T3 / 10 HP. Lowered so the Pactbound can take it at L6.)",
    targeting: {
      range: 0,
    },
    activation: {
      action: "minor_action",
      resource: "hp",
      cost: 8,
    },
    recharge: "long_rest",
    requirements: {
      powerLevel: 3,
    },
  },
  // VIT-71
  {
    name: "Coven Hex",
    kind: "spell",
    school: SPELL_SCHOOLS.VITALISM,
    description: "Debuff. −2 on two stats of your choice, save-ends (max 3 turns)",
    targeting: {
      targetCategory: "creature",
      range: 60,
    },
    effectType: EFFECT_TYPES.DEBUFF,
    activation: {
      action: "major_action",
      resource: "mp",
      cost: 9,
    },
    offensiveStat: STATS.DOMINANCE,
    requirements: {
      powerLevel: 4,
    },
  },
  // CON-02
  {
    name: "Spirit Spark",
    kind: "spell",
    school: SPELL_SCHOOLS.VITALISM,
    description: "1d8 force from a darting minor spirit",
    targeting: {
      targetCategory: "creature",
      range: 60,
    },
    effectType: EFFECT_TYPES.DAMAGE,
    healthEffects: [
      {
        direction: "damage",
        diceCount: 1,
        diceSize: 8,
        damageType: DAMAGE_TYPES.FORCE,
      },
    ],
    activation: {
      action: "major_action",
    },
    offensiveStat: STATS.ACCURACY,
    requirements: {
      powerLevel: 1,
    },
  },
  // CON-03
  {
    name: "Familiar",
    kind: "spell",
    school: SPELL_SCHOOLS.VITALISM,
    description: "Utility. Bind a tiny spirit animal (1 HP). It can scout, and you see through its eyes.",
    targeting: {
      range: 5,
    },
    effectType: EFFECT_TYPES.UTILITY,
    activation: {
      action: "major_action",
      resource: "mp",
      cost: 3,
      ritual: true,
    },
    requirements: {
      powerLevel: 1,
    },
  },
  // CON-04
  {
    name: "Spirit Wolf",
    kind: "spell",
    school: SPELL_SCHOOLS.VITALISM,
    description: "Summon (10 HP). Command: bite 1d8 piercing (Atk) or knock prone (Save, 1 turn).",
    targeting: {
      range: 30,
    },
    effectType: EFFECT_TYPES.SUMMON,
    healthEffects: [
      {
        direction: "damage",
        diceCount: 1,
        diceSize: 8,
        damageType: DAMAGE_TYPES.PIERCING,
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
      cost: 4,
      concentration: true,
    },
    requirements: {
      powerLevel: 1,
    },
  },
  // CON-06
  {
    name: "Binding Chains",
    kind: "spell",
    school: SPELL_SCHOOLS.VITALISM,
    description: "1d6 force and grappled by spirit chains, save-ends (max 3 turns)",
    targeting: {
      targetCategory: "creature",
      range: 30,
    },
    effectType: EFFECT_TYPES.DAMAGE,
    healthEffects: [
      {
        direction: "damage",
        diceCount: 1,
        diceSize: 6,
        damageType: DAMAGE_TYPES.FORCE,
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
      cost: 3,
    },
    offensiveStat: STATS.DOMINANCE,
    requirements: {
      powerLevel: 1,
    },
  },
  // CON-07
  {
    name: "Swarm",
    kind: "spell",
    school: SPELL_SCHOOLS.VITALISM,
    description: "1d8 piercing (persistent each turn in the area) and poisoned 1 turn. Lasts 3 turns.",
    targeting: {
      targetCategory: "point",
      range: 60,
      shape: "cube",
      size: 10,
    },
    effectType: EFFECT_TYPES.DAMAGE,
    healthEffects: [
      {
        direction: "damage",
        diceCount: 1,
        diceSize: 8,
        damageType: DAMAGE_TYPES.PIERCING,
        persistent: true,
      },
    ],
    conditions: [
      {
        condition: "poisoned",
        durationType: "turns",
        duration: 1,
      },
    ],
    activation: {
      action: "major_action",
      resource: "mp",
      cost: 6,
      concentration: true,
    },
    offensiveStat: STATS.DOMINANCE,
    requirements: {
      powerLevel: 3,
    },
  },
  // CON-08
  {
    name: "Bound Elemental",
    kind: "spell",
    school: SPELL_SCHOOLS.VITALISM,
    description: "Summon (20 HP), pick fire, water, air or earth when cast. Command: 2d6 of its type (Atk), or 1d8 area 10 ft (Save).",
    targeting: {
      range: 30,
    },
    effectType: EFFECT_TYPES.SUMMON,
    activation: {
      action: "major_action",
      resource: "mp",
      cost: 7,
      concentration: true,
    },
    requirements: {
      powerLevel: 3,
    },
  },
  // CON-09
  {
    name: "Pale Horse",
    kind: "spell",
    school: SPELL_SCHOOLS.VITALISM,
    description: "Utility. A spectral horse (movement 60 ft) for 1 hour.",
    targeting: {
      range: 30,
    },
    effectType: EFFECT_TYPES.UTILITY,
    activation: {
      action: "major_action",
      resource: "mp",
      cost: 5,
      ritual: true,
    },
    requirements: {
      powerLevel: 3,
    },
  },
  // CON-10
  {
    name: "Guardian Spirit",
    kind: "spell",
    school: SPELL_SCHOOLS.VITALISM,
    description: "Summon (25 HP). As your Reaction, it takes a hit meant for an ally within 10 ft of it.",
    targeting: {
      range: 30,
    },
    effectType: EFFECT_TYPES.SUMMON,
    activation: {
      action: "major_action",
      resource: "mp",
      cost: 9,
      concentration: true,
    },
    requirements: {
      powerLevel: 4,
    },
  },
  // CON-11
  {
    name: "Spirit Pack",
    kind: "spell",
    school: SPELL_SCHOOLS.VITALISM,
    description: "Summon three Spirit Wolves (10 HP each). One Minor Action commands all of them.",
    targeting: {
      range: 30,
    },
    effectType: EFFECT_TYPES.SUMMON,
    activation: {
      action: "major_action",
      resource: "mp",
      cost: 10,
      concentration: true,
    },
    requirements: {
      powerLevel: 4,
    },
  },
  // CON-12
  {
    name: "Unbinding Circle",
    kind: "spell",
    school: SPELL_SCHOOLS.VITALISM,
    description: "A summoned creature in the circle is dismissed. Any other creature is restrained, save-ends (max 3 turns).",
    targeting: {
      targetCategory: "creature",
      range: 60,
    },
    effectType: EFFECT_TYPES.CONTROL,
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
      cost: 9,
      concentration: true,
    },
    offensiveStat: STATS.DOMINANCE,
    requirements: {
      powerLevel: 4,
    },
  },
  // CON-13
  {
    name: "Call the Host",
    kind: "spell",
    school: SPELL_SCHOOLS.VITALISM,
    description: "Summon a greater spirit (40 HP). Command: 4d10 of light, dark or force (Atk), or a 3d10 sphere 20 ft (Save).",
    targeting: {
      range: 60,
    },
    effectType: EFFECT_TYPES.SUMMON,
    activation: {
      action: "major_action",
      resource: "mp",
      cost: 15,
      concentration: true,
      castTime: 1,
    },
    requirements: {
      powerLevel: 5,
    },
  },
  // CON-14
  {
    name: "Pact of Service",
    kind: "spell",
    school: SPELL_SCHOOLS.VITALISM,
    description: "Utility. Bind a spirit to serve for 1 day. The GM decides what it can do.",
    targeting: {
      range: 5,
    },
    effectType: EFFECT_TYPES.UTILITY,
    activation: {
      action: "major_action",
      resource: "mp",
      cost: 15,
      ritual: true,
      castTime: 1,
    },
    requirements: {
      powerLevel: 5,
    },
  },
  // VIT-40
  {
    name: "Sinew Cord",
    kind: "spell",
    school: SPELL_SCHOOLS.VITALISM,
    description: "1d4 necrotic, and the target's muscles seize: grappled 1 turn (at-will control rule).",
    targeting: {
      targetCategory: "creature",
      range: 30,
    },
    effectType: EFFECT_TYPES.DAMAGE,
    healthEffects: [
      {
        direction: "damage",
        diceCount: 1,
        diceSize: 4,
        damageType: DAMAGE_TYPES.NECROTIC,
      },
    ],
    conditions: [
      {
        condition: "grappled",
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
    },
  },
  // VIT-41
  {
    name: "Bone Shackles",
    kind: "spell",
    school: SPELL_SCHOOLS.VITALISM,
    description: "1d6 piercing as bone bursts from the ground and locks around the target: restrained, save-ends (max 3 turns).",
    targeting: {
      targetCategory: "creature",
      range: 30,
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
      cost: 3,
    },
    offensiveStat: STATS.DOMINANCE,
    requirements: {
      powerLevel: 1,
    },
  },
  // VIT-42
  {
    name: "Rigor",
    kind: "spell",
    school: SPELL_SCHOOLS.VITALISM,
    description: "The target's body stiffens like a corpse: stunned, save-ends (max 2 turns). No damage.",
    targeting: {
      targetCategory: "creature",
      range: 60,
    },
    effectType: EFFECT_TYPES.CONTROL,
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
      cost: 6,
      concentration: true,
    },
    offensiveStat: STATS.DOMINANCE,
    requirements: {
      powerLevel: 3,
    },
  },
  // VIT-43
  {
    name: "Bloodbind",
    kind: "spell",
    school: SPELL_SCHOOLS.VITALISM,
    description: "Bind the target's blood to yours, save-ends (max 3 turns). Whenever you take damage, it takes half that much necrotic (no roll).",
    targeting: {
      targetCategory: "creature",
      range: 60,
    },
    activation: {
      action: "major_action",
      resource: "mp",
      cost: 6,
      concentration: true,
    },
    offensiveStat: STATS.DOMINANCE,
    requirements: {
      powerLevel: 3,
    },
  },
  // VIT-44
  {
    name: "Marionette",
    kind: "spell",
    school: SPELL_SCHOOLS.VITALISM,
    description: "You take hold of the target's body, not its mind, save-ends (max 2 turns). On its turn, you move it up to its speed, and it can't take Reactions. It still chooses its own actions.",
    targeting: {
      targetCategory: "creature",
      range: 60,
    },
    activation: {
      action: "major_action",
      resource: "mp",
      cost: 10,
      concentration: true,
    },
    offensiveStat: STATS.DOMINANCE,
    requirements: {
      powerLevel: 4,
    },
  },
  // VIT-45
  {
    name: "Ossuary Cage",
    kind: "spell",
    school: SPELL_SCHOOLS.VITALISM,
    description: "Cages of bone erupt: 2d8 piercing and restrained, save-ends (max 3 turns). The empty cages stay as terrain (half cover) until destroyed.",
    targeting: {
      targetCategory: "point",
      range: 120,
      shape: "sphere",
      size: 20,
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
      cost: 14,
      concentration: true,
    },
    offensiveStat: STATS.DOMINANCE,
    requirements: {
      powerLevel: 5,
    },
  },
  // VIT-46
  {
    name: "Twitch",
    kind: "spell",
    school: SPELL_SCHOOLS.VITALISM,
    description: "Utility. Make a corpse or bones move for 1 minute: a hand points, a jaw speaks your words, a body sits up. It can't attack.",
    targeting: {
      range: 30,
    },
    effectType: EFFECT_TYPES.UTILITY,
    activation: {
      action: "minor_action",
    },
    requirements: {
      powerLevel: 1,
    },
  },
  // VIT-47
  {
    name: "Embalm",
    kind: "spell",
    school: SPELL_SCHOOLS.VITALISM,
    description: "Utility. A corpse doesn't decay for 10 days. Days it spends embalmed don't count toward the limit of Second Dawn.",
    targeting: {
      range: 5,
    },
    effectType: EFFECT_TYPES.UTILITY,
    activation: {
      action: "major_action",
    },
    requirements: {
      powerLevel: 1,
    },
  },
  // VIT-48
  {
    name: "Bone Servant",
    kind: "spell",
    school: SPELL_SCHOOLS.VITALISM,
    description: "Utility. A skeleton carries, digs, holds a door or stands watch for 8 hours (1 HP). It doesn't fight.",
    targeting: {
      range: 5,
    },
    effectType: EFFECT_TYPES.UTILITY,
    activation: {
      action: "major_action",
      resource: "mp",
      cost: 3,
      ritual: true,
    },
    requirements: {
      powerLevel: 1,
    },
  },
  // VIT-49
  {
    name: "Raise the Fallen",
    kind: "spell",
    school: SPELL_SCHOOLS.VITALISM,
    description: "Summon (10 HP) from a corpse, for up to 1 hour. Command: 1d8 bludgeoning (Atk), or grab (Save, grappled, max 3 turns).",
    targeting: {
      range: 5,
    },
    effectType: EFFECT_TYPES.SUMMON,
    healthEffects: [
      {
        direction: "damage",
        diceCount: 1,
        diceSize: 8,
        damageType: DAMAGE_TYPES.BLUDGEONING,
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
      cost: 4,
      concentration: true,
    },
    requirements: {
      powerLevel: 1,
    },
  },
  // VIT-50
  {
    name: "Corpse Burst",
    kind: "spell",
    school: SPELL_SCHOOLS.VITALISM,
    description: "A corpse bursts in shards of bone: 2d8 piercing to each creature within 10 ft of it. You can burst one of your own raised summons instead.",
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
      cost: 6,
    },
    offensiveStat: STATS.DOMINANCE,
    requirements: {
      powerLevel: 3,
    },
  },
  // VIT-51
  {
    name: "Grave Host",
    kind: "spell",
    school: SPELL_SCHOOLS.VITALISM,
    description: "Summon three risen dead (10 HP each). One Minor Action commands all of them.",
    targeting: {
      range: 30,
    },
    effectType: EFFECT_TYPES.SUMMON,
    activation: {
      action: "major_action",
      resource: "mp",
      cost: 10,
      concentration: true,
    },
    requirements: {
      powerLevel: 4,
    },
  },
  // VIT-52
  {
    name: "Last Errand",
    kind: "spell",
    school: SPELL_SCHOOLS.VITALISM,
    description: "When an ally is downed, its spirit holds its body up: on its next turn it acts as if it had 1 HP (it doesn't rally), then falls unconscious.",
    targeting: {
      range: 60,
    },
    activation: {
      action: "reaction",
      resource: "mp",
      cost: 8,
    },
    recharge: "long_rest",
    requirements: {
      powerLevel: 4,
    },
  },
  // VIT-53
  {
    name: "Stitched Colossus",
    kind: "spell",
    school: SPELL_SCHOOLS.VITALISM,
    description: "Summon a hulking stitched corpse (40 HP, +2 Resilience) for up to 1 hour. Command: 4d10 bludgeoning (Atk), or a sweep in a 15 ft cone for 3d10 (Save).",
    targeting: {
      range: 5,
    },
    effectType: EFFECT_TYPES.SUMMON,
    healthEffects: [
      {
        direction: "damage",
        diceCount: 4,
        diceSize: 10,
        damageType: DAMAGE_TYPES.BLUDGEONING,
      },
    ],
    activation: {
      action: "major_action",
      resource: "mp",
      cost: 15,
      concentration: true,
      castTime: 1,
    },
    requirements: {
      powerLevel: 5,
    },
  },
  // VIT-54
  {
    name: "Grave Eyes",
    kind: "spell",
    school: SPELL_SCHOOLS.VITALISM,
    description: "Utility. Until the end of your turn, you see spirits, summons and possessed creatures within 60 ft for what they are.",
    targeting: {
      range: 0,
    },
    effectType: EFFECT_TYPES.UTILITY,
    activation: {
      action: "minor_action",
    },
    requirements: {
      powerLevel: 1,
    },
  },
  // VIT-55
  {
    name: "Spirit Lash",
    kind: "spell",
    school: SPELL_SCHOOLS.VITALISM,
    description: "1d8 necrotic, straight to the spirit. A summon takes double.",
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
        damageType: DAMAGE_TYPES.NECROTIC,
      },
    ],
    activation: {
      action: "major_action",
    },
    offensiveStat: STATS.ACCURACY,
    requirements: {
      powerLevel: 1,
    },
  },
  // VIT-56
  {
    name: "Death's Witness",
    kind: "spell",
    school: SPELL_SCHOOLS.VITALISM,
    description: "Utility. See the corpse's last minute of life through its eyes.",
    targeting: {
      range: 5,
    },
    effectType: EFFECT_TYPES.UTILITY,
    activation: {
      action: "major_action",
      resource: "mp",
      cost: 3,
      ritual: true,
    },
    requirements: {
      powerLevel: 1,
    },
  },
  // VIT-57
  {
    name: "Soul Tether",
    kind: "spell",
    school: SPELL_SCHOOLS.VITALISM,
    description: "Tie the target's spirit to a point within 30 ft of it, save-ends (max 3 turns). It can't move more than 15 ft from the point, and teleporting fails.",
    targeting: {
      targetCategory: "creature",
      range: 60,
    },
    activation: {
      action: "major_action",
      resource: "mp",
      cost: 6,
      concentration: true,
    },
    offensiveStat: STATS.DOMINANCE,
    requirements: {
      powerLevel: 3,
    },
  },
  // VIT-58
  {
    name: "Haunt",
    kind: "spell",
    school: SPELL_SCHOOLS.VITALISM,
    description: "Bind a restless spirit to the target: frightened of you, save-ends (max 3 turns). Each turn it stays frightened, it takes 1d6 necrotic.",
    targeting: {
      targetCategory: "creature",
      range: 60,
    },
    effectType: EFFECT_TYPES.DAMAGE,
    healthEffects: [
      {
        direction: "damage",
        diceCount: 1,
        diceSize: 6,
        damageType: DAMAGE_TYPES.NECROTIC,
      },
    ],
    conditions: [
      {
        condition: "frightened",
        durationType: "turns",
        duration: 3,
      },
    ],
    activation: {
      action: "major_action",
      resource: "mp",
      cost: 6,
      concentration: true,
    },
    offensiveStat: STATS.DOMINANCE,
    requirements: {
      powerLevel: 3,
    },
  },
  // VIT-59
  {
    name: "Ancestor's Guard",
    kind: "spell",
    school: SPELL_SCHOOLS.VITALISM,
    description: "When an ally is hit, a spirit steps between them: the hit deals 2d6 less.",
    targeting: {
      range: 30,
    },
    activation: {
      action: "reaction",
      resource: "mp",
      cost: 5,
    },
    requirements: {
      powerLevel: 3,
    },
  },
  // VIT-60
  {
    name: "Cast Out",
    kind: "spell",
    school: SPELL_SCHOOLS.VITALISM,
    description: "A summon, or a spirit possessing or bound into a creature or object, saves or is driven out and dismissed.",
    targeting: {
      targetCategory: "creature",
      range: 30,
    },
    activation: {
      action: "major_action",
      resource: "mp",
      cost: 6,
    },
    offensiveStat: STATS.DOMINANCE,
    requirements: {
      powerLevel: 3,
    },
  },
  // VIT-61
  {
    name: "Soul Oath",
    kind: "spell",
    school: SPELL_SCHOOLS.VITALISM,
    description: "Utility. Bind a promise into both spirits for up to 30 days. Whoever breaks it takes −1 on every d20 roll until they make amends.",
    targeting: {
      range: 5,
    },
    effectType: EFFECT_TYPES.UTILITY,
    activation: {
      action: "major_action",
      resource: "mp",
      cost: 5,
      ritual: true,
    },
    requirements: {
      powerLevel: 3,
    },
  },
  // VIT-62
  {
    name: "Soul Cage",
    kind: "spell",
    school: SPELL_SCHOOLS.VITALISM,
    description: "When a creature in range dies, trap its spirit in a gem or vessel you hold. While you hold it, the creature can't be brought back, and once per day you can question it (as Ask the Bones, Ask the Bones).",
    targeting: {
      range: 60,
    },
    activation: {
      action: "reaction",
      resource: "mp",
      cost: 9,
    },
    recharge: "long_rest",
    requirements: {
      powerLevel: 4,
    },
  },
  // VIT-63
  {
    name: "Wear the Dead",
    kind: "spell",
    school: SPELL_SCHOOLS.VITALISM,
    description: "Buff. For 3 turns, a spirit you've bound, or the spirit of a corpse within 5 ft, shares your body. Pick one: +2 to one combat stat, or +4 on one skill it knew in life.",
    targeting: {
      range: 0,
    },
    effectType: EFFECT_TYPES.BUFF,
    activation: {
      action: "major_action",
      resource: "mp",
      cost: 9,
      concentration: true,
    },
    requirements: {
      powerLevel: 4,
    },
  },
  // VIT-64
  {
    name: "Wailing Host",
    kind: "spell",
    school: SPELL_SCHOOLS.VITALISM,
    description: "3d8 necrotic and frightened 1 turn as the dead wail.",
    targeting: {
      targetCategory: "point",
      range: 90,
      shape: "sphere",
      size: 20,
    },
    effectType: EFFECT_TYPES.DAMAGE,
    healthEffects: [
      {
        direction: "damage",
        diceCount: 3,
        diceSize: 8,
        damageType: DAMAGE_TYPES.NECROTIC,
      },
    ],
    conditions: [
      {
        condition: "frightened",
        durationType: "turns",
        duration: 1,
      },
    ],
    activation: {
      action: "major_action",
      resource: "mp",
      cost: 10,
    },
    offensiveStat: STATS.DOMINANCE,
    requirements: {
      powerLevel: 4,
    },
  },
  // VIT-65
  {
    name: "Soul Rend",
    kind: "spell",
    school: SPELL_SCHOOLS.VITALISM,
    description: "4d10 necrotic. A creature downed by it can't rally this fight.",
    targeting: {
      targetCategory: "creature",
      range: 60,
    },
    effectType: EFFECT_TYPES.DAMAGE,
    healthEffects: [
      {
        direction: "damage",
        diceCount: 4,
        diceSize: 10,
        damageType: DAMAGE_TYPES.NECROTIC,
      },
    ],
    activation: {
      action: "major_action",
      resource: "mp",
      cost: 14,
    },
    offensiveStat: STATS.ACCURACY,
    requirements: {
      powerLevel: 5,
    },
  },
];
