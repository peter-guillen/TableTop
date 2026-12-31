// Spells in the noetics school, generated from docs/design/POWER_CATALOG.md.
// The comment above each power is its catalog ID. Links (grantedPowers,
// requirements.requiredTraits) and conditions hold names here; power.seed.js
// swaps them for _ids.
import {
  STATS,
  DAMAGE_TYPES,
  EFFECT_TYPES,
  SPELL_SCHOOLS,
} from "../../shared/constants/constants.js";

export const spellsNoetics = [
  // NOE-01
  {
    name: "Thought Needle",
    kind: "spell",
    school: SPELL_SCHOOLS.NOETICS,
    description: "1d8 psychic",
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
        damageType: DAMAGE_TYPES.PSYCHIC,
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
  // NOE-02
  {
    name: "Telekinetic Shove",
    kind: "spell",
    school: SPELL_SCHOOLS.NOETICS,
    description: "1d4 force and prone 1 turn (at-will −2 condition rule)",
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
        damageType: DAMAGE_TYPES.FORCE,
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
    },
  },
  // NOE-03
  {
    name: "Whisper",
    kind: "spell",
    school: SPELL_SCHOOLS.NOETICS,
    description: "Utility. Send a short message only the target hears. It can reply.",
    targeting: {
      range: 120,
    },
    effectType: EFFECT_TYPES.UTILITY,
    activation: {
      action: "minor_action",
    },
    requirements: {
      powerLevel: 1,
    },
  },
  // NOE-04
  {
    name: "Sense Thoughts",
    kind: "spell",
    school: SPELL_SCHOOLS.NOETICS,
    description: "Utility. Read one creature's surface emotion (afraid, lying, hostile).",
    targeting: {
      range: 30,
    },
    effectType: EFFECT_TYPES.UTILITY,
    activation: {
      action: "major_action",
    },
    requirements: {
      powerLevel: 1,
    },
  },
  // NOE-05
  {
    name: "Beguile",
    kind: "spell",
    school: SPELL_SCHOOLS.NOETICS,
    description: "Charmed by you, save-ends (max 3 turns)",
    targeting: {
      targetCategory: "creature",
      range: 30,
    },
    effectType: EFFECT_TYPES.CONTROL,
    conditions: [
      {
        condition: "charmed",
        durationType: "turns",
        duration: 3,
      },
    ],
    activation: {
      action: "major_action",
      resource: "mp",
      cost: 3,
      concentration: true,
    },
    offensiveStat: STATS.DOMINANCE,
    requirements: {
      powerLevel: 1,
    },
  },
  // NOE-06
  {
    name: "Terrify",
    kind: "spell",
    school: SPELL_SCHOOLS.NOETICS,
    description: "Frightened of you, save-ends (max 3 turns)",
    targeting: {
      targetCategory: "point",
      shape: "cone",
      size: 15,
    },
    effectType: EFFECT_TYPES.CONTROL,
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
      cost: 3,
    },
    offensiveStat: STATS.DOMINANCE,
    requirements: {
      powerLevel: 1,
    },
  },
  // NOE-07
  {
    name: "Word of Halt",
    kind: "spell",
    school: SPELL_SCHOOLS.NOETICS,
    description: "Stunned 1 turn. No damage.",
    targeting: {
      targetCategory: "creature",
      range: 30,
    },
    effectType: EFFECT_TYPES.CONTROL,
    conditions: [
      {
        condition: "stunned",
        durationType: "turns",
        duration: 1,
      },
    ],
    activation: {
      action: "major_action",
      resource: "mp",
      cost: 4,
    },
    offensiveStat: STATS.DOMINANCE,
    requirements: {
      powerLevel: 1,
    },
  },
  // NOE-08
  {
    name: "Lull",
    kind: "spell",
    school: SPELL_SCHOOLS.NOETICS,
    description: "Unconscious 1 turn (wakes on damage)",
    targeting: {
      targetCategory: "creature",
      range: 60,
    },
    effectType: EFFECT_TYPES.CONTROL,
    conditions: [
      {
        condition: "unconscious",
        durationType: "turns",
        duration: 1,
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
  // NOE-09
  {
    name: "Mental Fortress",
    kind: "spell",
    school: SPELL_SCHOOLS.NOETICS,
    description: "Buff. An ally gets +2 Resolve on the save it's about to make.",
    targeting: {
      range: 30,
    },
    effectType: EFFECT_TYPES.BUFF,
    activation: {
      action: "reaction",
      resource: "mp",
      cost: 2,
    },
    requirements: {
      powerLevel: 1,
    },
  },
  // NOE-10
  {
    name: "Hurl",
    kind: "spell",
    school: SPELL_SCHOOLS.NOETICS,
    description: "2d6 bludgeoning. You fling a loose object at the target.",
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
        damageType: DAMAGE_TYPES.BLUDGEONING,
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
    },
  },
  // NOE-11
  {
    name: "Psychic Crush",
    kind: "spell",
    school: SPELL_SCHOOLS.NOETICS,
    description: "3d8 psychic",
    targeting: {
      targetCategory: "creature",
      range: 60,
    },
    effectType: EFFECT_TYPES.DAMAGE,
    healthEffects: [
      {
        direction: "damage",
        diceCount: 3,
        diceSize: 8,
        damageType: DAMAGE_TYPES.PSYCHIC,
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
  // NOE-12
  {
    name: "Deep Lull",
    kind: "spell",
    school: SPELL_SCHOOLS.NOETICS,
    description: "Unconscious (wakes on damage), save-ends (max 3 turns)",
    targeting: {
      targetCategory: "point",
      range: 60,
      shape: "sphere",
      size: 15,
    },
    effectType: EFFECT_TYPES.CONTROL,
    conditions: [
      {
        condition: "unconscious",
        durationType: "turns",
        duration: 3,
      },
    ],
    activation: {
      action: "major_action",
      resource: "mp",
      cost: 7,
    },
    offensiveStat: STATS.DOMINANCE,
    requirements: {
      powerLevel: 3,
    },
  },
  // NOE-13
  {
    name: "Mind Lock",
    kind: "spell",
    school: SPELL_SCHOOLS.NOETICS,
    description: "2d6 psychic and stunned, save-ends (max 2 turns)",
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
        damageType: DAMAGE_TYPES.PSYCHIC,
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
      cost: 6,
      concentration: true,
    },
    offensiveStat: STATS.DOMINANCE,
    requirements: {
      powerLevel: 3,
    },
  },
  // NOE-14
  {
    name: "Vanish",
    kind: "spell",
    school: SPELL_SCHOOLS.NOETICS,
    description: "Invisible 2 turns in combat, about 1 minute out of combat",
    targeting: {
      range: 0,
    },
    effectType: EFFECT_TYPES.CONTROL,
    conditions: [
      {
        condition: "invisible",
        durationType: "turns",
        duration: 2,
      },
    ],
    activation: {
      action: "minor_action",
      resource: "mp",
      cost: 6,
    },
    requirements: {
      powerLevel: 3,
    },
  },
  // NOE-15
  {
    name: "Many Selves",
    kind: "spell",
    school: SPELL_SCHOOLS.NOETICS,
    description: "Buff. Three illusory copies. Each attack against you that misses destroys one; while any remain, attacks against you take −2.",
    targeting: {
      range: 0,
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
  // NOE-16
  {
    name: "Shared Silence",
    kind: "spell",
    school: SPELL_SCHOOLS.NOETICS,
    description: "Utility. Everyone linked can talk mind-to-mind within 1 mile for 1 hour.",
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
  // NOE-17
  {
    name: "Mind Howl",
    kind: "spell",
    school: SPELL_SCHOOLS.NOETICS,
    description: "2d6 psychic and stunned 1 turn",
    targeting: {
      targetCategory: "point",
      range: 0,
      shape: "sphere",
      size: 20,
    },
    effectType: EFFECT_TYPES.DAMAGE,
    healthEffects: [
      {
        direction: "damage",
        diceCount: 2,
        diceSize: 6,
        damageType: DAMAGE_TYPES.PSYCHIC,
      },
    ],
    conditions: [
      {
        condition: "stunned",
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
  // NOE-18
  {
    name: "Mind Prison",
    kind: "spell",
    school: SPELL_SCHOOLS.NOETICS,
    description: "Incapacitated, save-ends (max 2 turns). The target sees a vivid illusion.",
    targeting: {
      targetCategory: "creature",
      range: 60,
    },
    effectType: EFFECT_TYPES.CONTROL,
    conditions: [
      {
        condition: "incapacitated",
        durationType: "turns",
        duration: 2,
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
  // NOE-19
  {
    name: "Greater Vanish",
    kind: "spell",
    school: SPELL_SCHOOLS.NOETICS,
    description: "Invisible 3 turns in combat",
    targeting: {
      range: 0,
    },
    effectType: EFFECT_TYPES.CONTROL,
    conditions: [
      {
        condition: "invisible",
        durationType: "turns",
        duration: 3,
      },
    ],
    activation: {
      action: "minor_action",
      resource: "mp",
      cost: 9,
    },
    requirements: {
      powerLevel: 4,
    },
  },
  // NOE-20
  {
    name: "Still the Mind",
    kind: "spell",
    school: SPELL_SCHOOLS.NOETICS,
    description: "Paralyzed 1 turn",
    targeting: {
      targetCategory: "creature",
      range: 60,
    },
    effectType: EFFECT_TYPES.CONTROL,
    conditions: [
      {
        condition: "paralyzed",
        durationType: "turns",
        duration: 1,
      },
    ],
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
  // NOE-21
  {
    name: "Seize the Will",
    kind: "spell",
    school: SPELL_SCHOOLS.NOETICS,
    description: "On its next turn, you choose the target's Major Action (it can't target itself). Save-ends (max 2 turns).",
    targeting: {
      targetCategory: "creature",
      range: 60,
    },
    activation: {
      action: "major_action",
      resource: "mp",
      cost: 15,
      concentration: true,
    },
    offensiveStat: STATS.DOMINANCE,
    requirements: {
      powerLevel: 5,
    },
  },
  // NOE-22
  {
    name: "Mindstorm",
    kind: "spell",
    school: SPELL_SCHOOLS.NOETICS,
    description: "3d10 psychic",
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
        diceCount: 3,
        diceSize: 10,
        damageType: DAMAGE_TYPES.PSYCHIC,
      },
    ],
    activation: {
      action: "major_action",
      resource: "mp",
      cost: 14,
    },
    offensiveStat: STATS.DOMINANCE,
    requirements: {
      powerLevel: 5,
    },
  },
  // NOE-23
  {
    name: "Mass Hysteria",
    kind: "spell",
    school: SPELL_SCHOOLS.NOETICS,
    description: "2d8 psychic and incapacitated 1 turn",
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
        diceSize: 8,
        damageType: DAMAGE_TYPES.PSYCHIC,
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
      cost: 14,
    },
    offensiveStat: STATS.DOMINANCE,
    requirements: {
      powerLevel: 5,
    },
  },
  // CON-01
  {
    name: "Spirit Hand",
    kind: "spell",
    school: SPELL_SCHOOLS.NOETICS,
    description: "Utility. A spectral hand lifts, carries or works small objects (up to 10 lb) for 1 minute.",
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
  // WAR-04
  {
    name: "Sentinel Thread",
    kind: "spell",
    school: SPELL_SCHOOLS.NOETICS,
    description: "Utility. You know when a creature enters the area. Lasts 8 hours.",
    targeting: {
      targetCategory: "point",
      shape: "cube",
      size: 20,
    },
    effectType: EFFECT_TYPES.UTILITY,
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
  // WAR-07
  {
    name: "Protective Circle",
    kind: "spell",
    school: SPELL_SCHOOLS.NOETICS,
    description: "Buff. Allies inside get +2 Resolve for 3 turns.",
    targeting: {
      targetCategory: "point",
      range: 0,
      shape: "sphere",
      size: 10,
    },
    effectType: EFFECT_TYPES.BUFF,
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
  // NOE-24
  {
    name: "Glamour",
    kind: "spell",
    school: SPELL_SCHOOLS.NOETICS,
    description: "Utility. A sound or a still image up to a 5 ft cube, for 1 minute. A creature that spends a Major Action studying it and beats your DC sees through it.",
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
  // NOE-25
  {
    name: "Figment Flicker",
    kind: "spell",
    school: SPELL_SCHOOLS.NOETICS,
    description: "1d4 psychic, and the target's next attack before the end of its next turn takes −2 (at-will control rule)",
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
        damageType: DAMAGE_TYPES.PSYCHIC,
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
  // NOE-26
  {
    name: "False Face",
    kind: "spell",
    school: SPELL_SCHOOLS.NOETICS,
    description: "Utility. Change a creature's look (face, clothes, ±1 ft of height) for 1 hour.",
    targeting: {
      range: 0,
    },
    effectType: EFFECT_TYPES.UTILITY,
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
  // NOE-27
  {
    name: "Imagined Wound",
    kind: "spell",
    school: SPELL_SCHOOLS.NOETICS,
    description: "2d6 psychic. The target believes it's been cut. No effect on a creature that can't see.",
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
        damageType: DAMAGE_TYPES.PSYCHIC,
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
    },
  },
  // NOE-28
  {
    name: "Living Picture",
    kind: "spell",
    school: SPELL_SCHOOLS.NOETICS,
    description: "Utility. A moving illusion of a creature or object for 3 turns. Seeing through it: a Major Action and beating your DC.",
    targeting: {
      targetCategory: "point",
      range: 60,
      shape: "cube",
      size: 15,
    },
    effectType: EFFECT_TYPES.UTILITY,
    activation: {
      action: "major_action",
      resource: "mp",
      cost: 3,
      concentration: true,
    },
    requirements: {
      powerLevel: 1,
    },
  },
  // NOE-29
  {
    name: "Blur",
    kind: "spell",
    school: SPELL_SCHOOLS.NOETICS,
    description: "Buff. Attacks against you take −1 for 3 turns.",
    targeting: {
      range: 0,
    },
    effectType: EFFECT_TYPES.BUFF,
    activation: {
      action: "minor_action",
      resource: "mp",
      cost: 3,
      concentration: true,
    },
    requirements: {
      powerLevel: 1,
    },
  },
  // NOE-30
  {
    name: "Spiral Trance",
    kind: "spell",
    school: SPELL_SCHOOLS.NOETICS,
    description: "Each creature is charmed by you with movement 0, save-ends (max 3 turns). Ends on a creature that takes damage.",
    targeting: {
      targetCategory: "point",
      range: 60,
      shape: "cube",
      size: 10,
    },
    effectType: EFFECT_TYPES.CONTROL,
    conditions: [
      {
        condition: "charmed",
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
  // NOE-31
  {
    name: "False Ground",
    kind: "spell",
    school: SPELL_SCHOOLS.NOETICS,
    description: "Utility. The ground looks different for 1 hour: a pit looks like floor, a wall like a doorway.",
    targeting: {
      targetCategory: "point",
      range: 120,
      shape: "cube",
      size: 30,
    },
    effectType: EFFECT_TYPES.UTILITY,
    activation: {
      action: "major_action",
      resource: "mp",
      cost: 5,
      concentration: true,
      ritual: true,
    },
    requirements: {
      powerLevel: 3,
    },
  },
  // NOE-32
  {
    name: "Decoy",
    kind: "spell",
    school: SPELL_SCHOOLS.NOETICS,
    description: "An illusory copy of one ally for 3 turns (no HP; destroyed by any hit). The first time the ally is targeted, the attacker saves or targets the copy instead.",
    targeting: {
      targetCategory: "creature",
      range: 30,
    },
    activation: {
      action: "minor_action",
      resource: "mp",
      cost: 5,
      concentration: true,
    },
    offensiveStat: STATS.DOMINANCE,
    requirements: {
      powerLevel: 3,
    },
  },
  // NOE-33
  {
    name: "Nightmare Image",
    kind: "spell",
    school: SPELL_SCHOOLS.NOETICS,
    description: "2d8 psychic and frightened, save-ends (max 3 turns). Each failed repeat save deals 1d8 psychic.",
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
        damageType: DAMAGE_TYPES.PSYCHIC,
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
      cost: 9,
      concentration: true,
    },
    offensiveStat: STATS.DOMINANCE,
    requirements: {
      powerLevel: 4,
    },
  },
  // NOE-34
  {
    name: "Left Behind",
    kind: "spell",
    school: SPELL_SCHOOLS.NOETICS,
    description: "Invisible 2 turns. An illusory double appears where you stood and moves and speaks as you direct for 3 turns.",
    targeting: {
      range: 0,
    },
    effectType: EFFECT_TYPES.CONTROL,
    conditions: [
      {
        condition: "invisible",
        durationType: "turns",
        duration: 2,
      },
    ],
    activation: {
      action: "minor_action",
      resource: "mp",
      cost: 9,
      concentration: true,
    },
    requirements: {
      powerLevel: 4,
    },
  },
  // NOE-35
  {
    name: "Veil of Faces",
    kind: "spell",
    school: SPELL_SCHOOLS.NOETICS,
    description: "Utility. Disguise every target for 1 hour.",
    targeting: {
      range: 30,
    },
    effectType: EFFECT_TYPES.UTILITY,
    activation: {
      action: "major_action",
      resource: "mp",
      cost: 8,
      ritual: true,
    },
    requirements: {
      powerLevel: 4,
    },
  },
  // NOE-36
  {
    name: "Waking Dream",
    kind: "spell",
    school: SPELL_SCHOOLS.NOETICS,
    description: "3d10 psychic as the area seems to burn and fall, and frightened 1 turn",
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
        diceCount: 3,
        diceSize: 10,
        damageType: DAMAGE_TYPES.PSYCHIC,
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
      cost: 14,
    },
    offensiveStat: STATS.DOMINANCE,
    requirements: {
      powerLevel: 5,
    },
  },
  // NOE-37
  {
    name: "Dreamed Country",
    kind: "spell",
    school: SPELL_SCHOOLS.NOETICS,
    description: "Utility. Wrap the area in a complete illusion (sight, sound and smell) for 1 hour. A creature sees through it only by saving when it interacts with something false.",
    targeting: {
      targetCategory: "point",
      range: 0,
      shape: "sphere",
      size: 60,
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
  // NOE-38
  {
    name: "Kinetic Tug",
    kind: "spell",
    school: SPELL_SCHOOLS.NOETICS,
    description: "Utility. Pull an unattended object of up to 10 lb to your hand.",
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
  // NOE-39
  {
    name: "Telekinetic Pull",
    kind: "spell",
    school: SPELL_SCHOOLS.NOETICS,
    description: "Pull one creature 10 ft toward you. No damage.",
    targeting: {
      targetCategory: "creature",
      range: 30,
    },
    activation: {
      action: "major_action",
    },
    offensiveStat: STATS.DOMINANCE,
    requirements: {
      powerLevel: 1,
    },
  },
  // NOE-40
  {
    name: "Uplift",
    kind: "spell",
    school: SPELL_SCHOOLS.NOETICS,
    description: "A creature or object up to 500 lb rises up to 20 ft and hovers for 3 turns. It moves only by pushing off things. An unwilling target saves, save-ends (max 3 turns).",
    targeting: {
      targetCategory: "creature",
      range: 60,
    },
    activation: {
      action: "major_action",
      resource: "mp",
      cost: 3,
      concentration: true,
    },
    offensiveStat: STATS.DOMINANCE,
    requirements: {
      powerLevel: 1,
    },
  },
  // NOE-41
  {
    name: "Disarming Pull",
    kind: "spell",
    school: SPELL_SCHOOLS.NOETICS,
    description: "The target drops one held item, and it flies to you.",
    targeting: {
      targetCategory: "creature",
      range: 30,
    },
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
  // NOE-42
  {
    name: "Kinetic Barrier",
    kind: "spell",
    school: SPELL_SCHOOLS.NOETICS,
    description: "+2 Resilience against the triggering hit",
    targeting: {
      range: 0,
    },
    activation: {
      action: "reaction",
      resource: "mp",
      cost: 2,
    },
    requirements: {
      powerLevel: 1,
    },
  },
  // NOE-43
  {
    name: "Crushing Grip",
    kind: "spell",
    school: SPELL_SCHOOLS.NOETICS,
    description: "2d6 bludgeoning and grappled by force, save-ends (max 3 turns). While it holds, spend a Minor Action to deal 1d6 bludgeoning to it.",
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
      cost: 6,
      concentration: true,
    },
    offensiveStat: STATS.DOMINANCE,
    requirements: {
      powerLevel: 3,
    },
  },
  // NOE-44
  {
    name: "Debris Storm",
    kind: "spell",
    school: SPELL_SCHOOLS.NOETICS,
    description: "2d8 bludgeoning from loose debris whirling through the area",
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
        damageType: DAMAGE_TYPES.BLUDGEONING,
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
  // NOE-45
  {
    name: "Fling",
    kind: "spell",
    school: SPELL_SCHOOLS.NOETICS,
    description: "Throw a creature 20 ft: 2d6 bludgeoning and prone. If it lands on another creature, that one saves or takes 2d6 too.",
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
      cost: 5,
    },
    offensiveStat: STATS.DOMINANCE,
    requirements: {
      powerLevel: 3,
    },
  },
  // NOE-46
  {
    name: "Telekinetic Flight",
    kind: "spell",
    school: SPELL_SCHOOLS.NOETICS,
    description: "Fly at your speed for 3 turns (description-only, like flight)",
    targeting: {
      range: 0,
    },
    activation: {
      action: "minor_action",
      resource: "mp",
      cost: 6,
      concentration: true,
    },
    requirements: {
      powerLevel: 3,
    },
  },
  // NOE-47
  {
    name: "Repulse",
    kind: "spell",
    school: SPELL_SCHOOLS.NOETICS,
    description: "3d8 force, pushed 20 ft and prone",
    targeting: {
      targetCategory: "point",
      range: 0,
      shape: "sphere",
      size: 15,
    },
    effectType: EFFECT_TYPES.DAMAGE,
    healthEffects: [
      {
        direction: "damage",
        diceCount: 3,
        diceSize: 8,
        damageType: DAMAGE_TYPES.FORCE,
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
      cost: 9,
    },
    offensiveStat: STATS.DOMINANCE,
    requirements: {
      powerLevel: 4,
    },
  },
  // NOE-48
  {
    name: "Kinetic Prison",
    kind: "spell",
    school: SPELL_SCHOOLS.NOETICS,
    description: "2d8 bludgeoning, and the target is lifted 10 ft and restrained, save-ends (max 3 turns). It falls when the effect ends.",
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
        damageType: DAMAGE_TYPES.BLUDGEONING,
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
      cost: 10,
      concentration: true,
    },
    offensiveStat: STATS.DOMINANCE,
    requirements: {
      powerLevel: 4,
    },
  },
  // NOE-49
  {
    name: "Fall to the Sky",
    kind: "spell",
    school: SPELL_SCHOOLS.NOETICS,
    description: "Each creature falls upward 40 ft (2d8 bludgeoning) and is restrained in the air, save-ends (max 3 turns). When it ends, it falls (2d8).",
    targeting: {
      targetCategory: "point",
      range: 120,
      shape: "cylinder",
      size: 20,
    },
    effectType: EFFECT_TYPES.DAMAGE,
    healthEffects: [
      {
        direction: "damage",
        diceCount: 2,
        diceSize: 8,
        damageType: DAMAGE_TYPES.BLUDGEONING,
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
      cost: 15,
      concentration: true,
    },
    offensiveStat: STATS.DOMINANCE,
    requirements: {
      powerLevel: 5,
    },
  },
  // NOE-50
  {
    name: "Telekinetic Rend",
    kind: "spell",
    school: SPELL_SCHOOLS.NOETICS,
    description: "4d10 bludgeoning. Or, with no roll, tear apart an unattended object up to a 10 ft cube.",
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
        damageType: DAMAGE_TYPES.BLUDGEONING,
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
  // NOE-51
  {
    name: "Glimpse",
    kind: "spell",
    school: SPELL_SCHOOLS.NOETICS,
    description: "Utility. Until the end of your turn, you see invisible creatures within 15 ft as faint outlines and know where they are.",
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
  // NOE-52
  {
    name: "Read the Room",
    kind: "spell",
    school: SPELL_SCHOOLS.NOETICS,
    description: "Utility. Learn the strongest feeling in the area (fear, anger, desire, grief) and who holds it most strongly.",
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
  // NOE-53
  {
    name: "Tongue of Thought",
    kind: "spell",
    school: SPELL_SCHOOLS.NOETICS,
    description: "Utility. For 1 hour, you understand any spoken language, and anyone who hears you understands you.",
    targeting: {
      range: 0,
    },
    effectType: EFFECT_TYPES.UTILITY,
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
  // NOE-54
  {
    name: "Decipher",
    kind: "spell",
    school: SPELL_SCHOOLS.NOETICS,
    description: "Utility. For 10 minutes, read any writing, code or cipher, including spell glyphs.",
    targeting: {
      range: 5,
    },
    effectType: EFFECT_TYPES.UTILITY,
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
  // NOE-55
  {
    name: "Object Memory",
    kind: "spell",
    school: SPELL_SCHOOLS.NOETICS,
    description: "Utility. Touch an object and see its last strong moment: who held it and what they felt.",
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
  // NOE-56
  {
    name: "Seek the Lost",
    kind: "spell",
    school: SPELL_SCHOOLS.NOETICS,
    description: "Utility. Name an object you've seen. For 10 minutes, you know its direction while it's in range.",
    targeting: {
      range: 0,
    },
    effectType: EFFECT_TYPES.UTILITY,
    activation: {
      action: "major_action",
      resource: "mp",
      cost: 3,
      concentration: true,
      ritual: true,
    },
    requirements: {
      powerLevel: 1,
    },
  },
  // NOE-57
  {
    name: "Know the Foe",
    kind: "spell",
    school: SPELL_SCHOOLS.NOETICS,
    description: "Learn the target's highest and lowest combat stats and one of its affinities. On a save, you learn only its highest stat.",
    targeting: {
      targetCategory: "creature",
      range: 60,
    },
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
  // NOE-58
  {
    name: "Truthsense",
    kind: "spell",
    school: SPELL_SCHOOLS.NOETICS,
    description: "When a creature you can hear speaks, learn whether it believes what it just said.",
    targeting: {
      targetCategory: "creature",
      range: 30,
    },
    activation: {
      action: "reaction",
      resource: "mp",
      cost: 2,
    },
    offensiveStat: STATS.DOMINANCE,
    requirements: {
      powerLevel: 1,
    },
  },
  // NOE-59
  {
    name: "Unclouded Eye",
    kind: "spell",
    school: SPELL_SCHOOLS.NOETICS,
    description: "Buff. For 3 turns, you see invisible creatures and see through illusions within 60 ft, and you know when a creature is disguised or in another shape.",
    targeting: {
      range: 0,
    },
    effectType: EFFECT_TYPES.BUFF,
    activation: {
      action: "minor_action",
      resource: "mp",
      cost: 6,
      concentration: true,
    },
    requirements: {
      powerLevel: 3,
    },
  },
  // NOE-60
  {
    name: "Distant Eye",
    kind: "spell",
    school: SPELL_SCHOOLS.NOETICS,
    description: "Utility. Send your sight to a place you've been or a creature you've met for up to 10 minutes. A watched creature senses it if it beats your DC.",
    effectType: EFFECT_TYPES.UTILITY,
    activation: {
      action: "major_action",
      resource: "mp",
      cost: 6,
      concentration: true,
      ritual: true,
    },
    requirements: {
      powerLevel: 3,
    },
  },
  // NOE-61
  {
    name: "Find the Mind",
    kind: "spell",
    school: SPELL_SCHOOLS.NOETICS,
    description: "Utility. Name a creature you've met. For 1 hour, you know its direction while it's in range.",
    targeting: {
      range: 0,
    },
    effectType: EFFECT_TYPES.UTILITY,
    activation: {
      action: "major_action",
      resource: "mp",
      cost: 5,
      concentration: true,
      ritual: true,
    },
    requirements: {
      powerLevel: 3,
    },
  },
  // NOE-62
  {
    name: "Open Book",
    kind: "spell",
    school: SPELL_SCHOOLS.NOETICS,
    description: "Utility. Read the target's surface thoughts for up to 3 turns. A target that saves knows you tried.",
    targeting: {
      targetCategory: "creature",
      range: 30,
    },
    effectType: EFFECT_TYPES.UTILITY,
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
  // NOE-63
  {
    name: "Mind's Map",
    kind: "spell",
    school: SPELL_SCHOOLS.NOETICS,
    description: "Utility. Learn the layout of rooms, passages and doors in range. It doesn't show creatures or traps.",
    targeting: {
      range: 0,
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
  // NOE-64
  {
    name: "Echoes of the Place",
    kind: "spell",
    school: SPELL_SCHOOLS.NOETICS,
    description: "Utility. See the area as it was up to a day ago: ghostly figures replay the strongest event that happened there. Out of combat only.",
    targeting: {
      targetCategory: "point",
      range: 0,
      shape: "sphere",
      size: 30,
    },
    effectType: EFFECT_TYPES.UTILITY,
    activation: {
      action: "major_action",
      resource: "mp",
      cost: 6,
      ritual: true,
      castTime: 1,
    },
    requirements: {
      powerLevel: 3,
    },
  },
  // NOE-65
  {
    name: "Memory Dive",
    kind: "spell",
    school: SPELL_SCHOOLS.NOETICS,
    description: "Utility. Search one memory from the target's last day: what it saw, heard and said. A target that saves knows you tried. Out of combat only.",
    targeting: {
      targetCategory: "creature",
      range: 5,
    },
    effectType: EFFECT_TYPES.UTILITY,
    activation: {
      action: "major_action",
      resource: "mp",
      cost: 9,
      castTime: 1,
    },
    offensiveStat: STATS.DOMINANCE,
    requirements: {
      powerLevel: 4,
    },
  },
  // NOE-66
  {
    name: "Far Sight",
    kind: "spell",
    school: SPELL_SCHOOLS.NOETICS,
    description: "Utility. As Distant Eye, at any distance, and you hear too. A watched creature senses it only if it beats your DC by 5.",
    effectType: EFFECT_TYPES.UTILITY,
    activation: {
      action: "major_action",
      resource: "mp",
      cost: 14,
      concentration: true,
      ritual: true,
      castTime: 1,
    },
    requirements: {
      powerLevel: 5,
    },
  },
  // NOE-67
  {
    name: "Size Up",
    kind: "spell",
    school: SPELL_SCHOOLS.NOETICS,
    description: "Utility. Learn whether a target's Evasion, Resilience or Resolve (your pick) is higher or lower than yours.",
    targeting: {
      range: 60,
    },
    effectType: EFFECT_TYPES.UTILITY,
    activation: {
      action: "minor_action",
    },
    requirements: {
      powerLevel: 1,
    },
  },
  // NOE-68
  {
    name: "Battle Cry",
    kind: "spell",
    school: SPELL_SCHOOLS.NOETICS,
    description: "Buff. Allies get +1 Accuracy until the end of your next turn.",
    targeting: {
      targetCategory: "point",
      range: 0,
      shape: "sphere",
      size: 30,
    },
    effectType: EFFECT_TYPES.BUFF,
    activation: {
      action: "minor_action",
      resource: "mp",
      cost: 2,
    },
    requirements: {
      powerLevel: 1,
    },
  },
  // NOE-69
  {
    name: "Intimidating Roar",
    kind: "spell",
    school: SPELL_SCHOOLS.NOETICS,
    description: "Frightened of you, save-ends (max 3 turns)",
    targeting: {
      targetCategory: "point",
      shape: "cone",
      size: 15,
    },
    effectType: EFFECT_TYPES.CONTROL,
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
      cost: 2,
    },
    offensiveStat: STATS.DOMINANCE,
    requirements: {
      powerLevel: 1,
    },
  },
  // NOE-70
  {
    name: "Challenge",
    kind: "spell",
    school: SPELL_SCHOOLS.NOETICS,
    description: "Taunt. The target takes −2 Accuracy against anyone but you, save-ends (max 3 turns).",
    targeting: {
      targetCategory: "creature",
      range: 30,
    },
    activation: {
      action: "minor_action",
      resource: "mp",
      cost: 2,
    },
    offensiveStat: STATS.DOMINANCE,
    requirements: {
      powerLevel: 1,
    },
  },
  // NOE-71
  {
    name: "Rally the Line",
    kind: "spell",
    school: SPELL_SCHOOLS.NOETICS,
    description: "Allies at 0 HP get +5 on their next rally roll. Every ally gets +2 Resolve for 1 turn.",
    targeting: {
      targetCategory: "point",
      range: 0,
      shape: "sphere",
      size: 30,
    },
    activation: {
      action: "major_action",
      resource: "mp",
      cost: 5,
    },
    recharge: "long_rest",
    requirements: {
      powerLevel: 3,
    },
  },
  // NOE-72
  {
    name: "Warlord's Order",
    kind: "spell",
    school: SPELL_SCHOOLS.NOETICS,
    description: "One ally uses its Reaction to make an at-will attack right away. (Was T2. Lowered so the Banneret can take it at L3; you trade your Major for an ally's at-will.)",
    targeting: {
      range: 30,
    },
    activation: {
      action: "major_action",
      resource: "mp",
      cost: 3,
    },
    requirements: {
      powerLevel: 1,
    },
  },
  // NOE-73
  {
    name: "Warcry of Kings",
    kind: "spell",
    school: SPELL_SCHOOLS.NOETICS,
    description: "Enemies are frightened, save-ends (max 3 turns). Allies get +1 Accuracy for 3 turns.",
    targeting: {
      targetCategory: "point",
      range: 0,
      shape: "sphere",
      size: 30,
    },
    effectType: EFFECT_TYPES.CONTROL,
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
      cost: 8,
    },
    recharge: "short_rest",
    offensiveStat: STATS.DOMINANCE,
    requirements: {
      powerLevel: 4,
    },
  },
  // NOE-74
  {
    name: "Quarry",
    kind: "spell",
    school: SPELL_SCHOOLS.NOETICS,
    description: "Mark one creature for the fight. You get +1 Accuracy against it. Moving the mark is a Minor Action.",
    targeting: {
      range: 90,
    },
    activation: {
      action: "minor_action",
      resource: "mp",
      cost: 2,
    },
    requirements: {
      powerLevel: 1,
    },
  },
  // NOE-75
  {
    name: "Misdirection",
    kind: "spell",
    school: SPELL_SCHOOLS.NOETICS,
    description: "When you're targeted by an attack, the attacker saves or the attack targets another creature within 5 ft of you",
    targeting: {
      targetCategory: "creature",
      range: 0,
    },
    activation: {
      action: "reaction",
      resource: "mp",
      cost: 3,
    },
    recharge: "short_rest",
    offensiveStat: STATS.DOMINANCE,
    requirements: {
      powerLevel: 1,
    },
  },
  // NOE-76
  {
    name: "Disappearing Act",
    kind: "spell",
    school: SPELL_SCHOOLS.NOETICS,
    description: "Invisible 2 turns",
    targeting: {
      range: 0,
    },
    effectType: EFFECT_TYPES.CONTROL,
    conditions: [
      {
        condition: "invisible",
        durationType: "turns",
        duration: 2,
      },
    ],
    activation: {
      action: "minor_action",
      resource: "mp",
      cost: 6,
    },
    recharge: "short_rest",
    requirements: {
      powerLevel: 3,
    },
  },
  // NOE-77
  {
    name: "Vanishing Trick",
    kind: "spell",
    school: SPELL_SCHOOLS.NOETICS,
    description: "Invisible 3 turns. Leave an illusory double behind that lasts 1 turn.",
    targeting: {
      range: 0,
    },
    effectType: EFFECT_TYPES.CONTROL,
    conditions: [
      {
        condition: "invisible",
        durationType: "turns",
        duration: 3,
      },
    ],
    activation: {
      action: "minor_action",
      resource: "mp",
      cost: 9,
    },
    recharge: "short_rest",
    requirements: {
      powerLevel: 4,
    },
  },
  // NOE-78
  {
    name: "Death Mark",
    kind: "spell",
    school: SPELL_SCHOOLS.NOETICS,
    description: "Debuff. The target's Evasion counts as 2 lower against your attacks, save-ends (max 3 turns). (Was T3. Hex, Hex, gives −2 to any stat at T1, so T2 is enough. The Assassin takes it at L6.)",
    targeting: {
      targetCategory: "creature",
      range: 60,
    },
    effectType: EFFECT_TYPES.DEBUFF,
    activation: {
      action: "minor_action",
      resource: "mp",
      cost: 6,
    },
    offensiveStat: STATS.DOMINANCE,
    requirements: {
      powerLevel: 3,
    },
  },
  // NOE-79
  {
    name: "Doom Glance",
    kind: "spell",
    school: SPELL_SCHOOLS.NOETICS,
    description: "1d8 psychic. +1d4 if the target is your Omens mark.",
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
        damageType: DAMAGE_TYPES.PSYCHIC,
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
  // NOE-80
  {
    name: "Ill Omen",
    kind: "spell",
    school: SPELL_SCHOOLS.NOETICS,
    description: "The target sees its own doom: frightened of you 1 turn",
    targeting: {
      targetCategory: "creature",
      range: 60,
    },
    effectType: EFFECT_TYPES.CONTROL,
    conditions: [
      {
        condition: "frightened",
        durationType: "turns",
        duration: 1,
      },
    ],
    activation: {
      action: "minor_action",
      resource: "mp",
      cost: 2,
    },
    offensiveStat: STATS.DOMINANCE,
    requirements: {
      powerLevel: 1,
    },
  },
  // NOE-81
  {
    name: "Foretold Doom",
    kind: "spell",
    school: SPELL_SCHOOLS.NOETICS,
    description: "The target saves or is doomed. At the end of its next turn it takes 4d8 psychic unless it has moved at least 30 ft from where it stood when doomed.",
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
        damageType: DAMAGE_TYPES.PSYCHIC,
      },
    ],
    activation: {
      action: "major_action",
      resource: "mp",
      cost: 8,
    },
    offensiveStat: STATS.DOMINANCE,
    requirements: {
      powerLevel: 4,
    },
  },
];
