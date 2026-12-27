// Spells in the manifestation school, generated from docs/design/POWER_CATALOG.md.
// The comment above each power is its catalog ID. Links (grantedPowers,
// requirements.requiredTraits) and conditions hold names here; power.seed.js
// swaps them for _ids.
import {
  STATS,
  DAMAGE_TYPES,
  EFFECT_TYPES,
  SPELL_SCHOOLS,
} from "../../shared/constants/constants.js";

export const spellsManifestation = [
  // MAN-01
  {
    name: "Ember Bolt", // Change to flame bolt and add something otherwise frost shard is better
    kind: "spell",
    school: SPELL_SCHOOLS.MANIFESTATION,
    description: "1d8 fire",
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
        damageType: DAMAGE_TYPES.FIRE,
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
  // MAN-02
  {
    name: "Frost Shard",
    kind: "spell",
    school: SPELL_SCHOOLS.MANIFESTATION,
    description:
      "1d8 ice. On a hit, the target's movement is −5 ft until the start of your next turn.",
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
        damageType: DAMAGE_TYPES.ICE,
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
  // MAN-03
  {
    name: "Spark",
    kind: "spell",
    school: SPELL_SCHOOLS.MANIFESTATION,
    description: "1d8 lightning. Ignores half cover.",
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
        damageType: DAMAGE_TYPES.LIGHTNING,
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
  // MAN-04
  {
    name: "Shadow Dart", // Night dart and Add an effect like +2 if used in the dark
    kind: "spell",
    school: SPELL_SCHOOLS.MANIFESTATION,
    description: "1d8 dark",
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
        damageType: DAMAGE_TYPES.DARK,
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
  // MAN-05
  {
    name: "Glimmer Mote", // Glimmering Mote
    kind: "spell",
    school: SPELL_SCHOOLS.MANIFESTATION,
    description:
      "Utility. A floating light lights 20 ft for 10 minutes and follows your direction.",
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
  // MAN-06
  {
    name: "Scorching Lance",
    kind: "spell",
    school: SPELL_SCHOOLS.MANIFESTATION,
    description: "2d6 fire",
    targeting: {
      targetCategory: "creature",
      range: 90,
    },
    effectType: EFFECT_TYPES.DAMAGE,
    healthEffects: [
      {
        direction: "damage",
        diceCount: 2,
        diceSize: 6,
        damageType: DAMAGE_TYPES.FIRE,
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
  // MAN-07
  {
    name: "Lightning Line", // Lightning bolt
    kind: "spell",
    school: SPELL_SCHOOLS.MANIFESTATION,
    description: "1d8 lightning",
    targeting: {
      targetCategory: "point",
      shape: "line",
      size: 30,
    },
    effectType: EFFECT_TYPES.DAMAGE,
    healthEffects: [
      {
        direction: "damage",
        diceCount: 1,
        diceSize: 8,
        damageType: DAMAGE_TYPES.LIGHTNING,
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
  // MAN-08
  {
    name: "Flare",
    kind: "spell",
    school: SPELL_SCHOOLS.MANIFESTATION,
    description: "Blinded 1 turn. No damage.",
    targeting: {
      targetCategory: "point",
      shape: "cone",
      size: 15,
    },
    effectType: EFFECT_TYPES.CONTROL,
    conditions: [
      {
        condition: "blinded",
        durationType: "turns",
        duration: 1,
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
  // MAN-09
  {
    name: "Skycrack",
    kind: "spell",
    school: SPELL_SCHOOLS.MANIFESTATION,
    description: "1d4 lightning and deafened 1 turn",
    targeting: {
      targetCategory: "point",
      range: 0,
      shape: "sphere",
      size: 10,
    },
    effectType: EFFECT_TYPES.DAMAGE,
    healthEffects: [
      {
        direction: "damage",
        diceCount: 1,
        diceSize: 4,
        damageType: DAMAGE_TYPES.LIGHTNING,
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
      resource: "mp",
      cost: 3,
    },
    offensiveStat: STATS.DOMINANCE,
    requirements: {
      powerLevel: 1,
    },
  },
  // MAN-10
  {
    name: "Chill Grip", // Icy Grip
    kind: "spell",
    school: SPELL_SCHOOLS.MANIFESTATION,
    description: "1d6 ice and restrained, save-ends (max 3 turns)",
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
        damageType: DAMAGE_TYPES.ICE,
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
      concentration: true,
    },
    offensiveStat: STATS.DOMINANCE,
    requirements: {
      powerLevel: 1,
    },
  },
  // MAN-11
  {
    name: "Shadow Grasp", // Grasping Shadows
    kind: "spell",
    school: SPELL_SCHOOLS.MANIFESTATION,
    description: "1d6 dark and frightened of you, save-ends (max 3 turns)",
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
        damageType: DAMAGE_TYPES.DARK,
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
      cost: 3,
    },
    offensiveStat: STATS.DOMINANCE,
    requirements: {
      powerLevel: 1,
    },
  },
  // MAN-12
  {
    name: "Dawn Spear",
    kind: "spell",
    school: SPELL_SCHOOLS.MANIFESTATION,
    description: "3d8 light",
    targeting: {
      targetCategory: "creature",
      range: 90,
    },
    effectType: EFFECT_TYPES.DAMAGE,
    healthEffects: [
      {
        direction: "damage",
        diceCount: 3,
        diceSize: 8,
        damageType: DAMAGE_TYPES.LIGHT,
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
  // MAN-13
  {
    name: "Cinderburst",
    kind: "spell",
    school: SPELL_SCHOOLS.MANIFESTATION,
    description: "2d8 fire. Replaces the old 8d6 seed (§9 re-tier note).",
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
        damageType: DAMAGE_TYPES.FIRE,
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
  // MAN-14
  {
    name: "Rime Breath",
    kind: "spell",
    school: SPELL_SCHOOLS.MANIFESTATION,
    description: "2d8 ice",
    targeting: {
      targetCategory: "point",
      shape: "cone",
      size: 15,
    },
    effectType: EFFECT_TYPES.DAMAGE,
    healthEffects: [
      {
        direction: "damage",
        diceCount: 2,
        diceSize: 8,
        damageType: DAMAGE_TYPES.ICE,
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
  // MAN-15
  {
    name: "Glacial Shackles",
    kind: "spell",
    school: SPELL_SCHOOLS.MANIFESTATION,
    description: "2d6 ice and restrained, save-ends (max 3 turns)",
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
        damageType: DAMAGE_TYPES.ICE,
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
      cost: 5,
      concentration: true,
    },
    offensiveStat: STATS.DOMINANCE,
    requirements: {
      powerLevel: 3,
    },
  },
  // MAN-16
  {
    name: "Blinding Nova",
    kind: "spell",
    school: SPELL_SCHOOLS.MANIFESTATION,
    description: "1d8 light and blinded, save-ends (max 2 turns)",
    targeting: {
      targetCategory: "point",
      range: 0,
      shape: "sphere",
      size: 10,
    },
    effectType: EFFECT_TYPES.DAMAGE,
    healthEffects: [
      {
        direction: "damage",
        diceCount: 1,
        diceSize: 8,
        damageType: DAMAGE_TYPES.LIGHT,
      },
    ],
    conditions: [
      {
        condition: "blinded",
        durationType: "turns",
        duration: 2,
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
  // MAN-17
  {
    name: "Umbral Veil",
    kind: "spell",
    school: SPELL_SCHOOLS.MANIFESTATION,
    description:
      "Utility. Magical darkness for 3 turns. Attacks into, out of or inside it take −5 unless the attacker can see in darkness.",
    targeting: {
      targetCategory: "point",
      range: 60,
      shape: "sphere",
      size: 20,
    },
    effectType: EFFECT_TYPES.UTILITY,
    activation: {
      action: "major_action",
      resource: "mp",
      cost: 5,
      concentration: true,
    },
    requirements: {
      powerLevel: 3,
    },
  },
  // MAN-18
  {
    name: "Searing Brand",
    kind: "spell",
    school: SPELL_SCHOOLS.MANIFESTATION,
    description:
      "3d8 fire. On a hit, the target sheds light and can't benefit from invisible until the end of your next turn.",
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
        damageType: DAMAGE_TYPES.FIRE,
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
  // MAN-19
  {
    name: "Forked Sky",
    kind: "spell",
    school: SPELL_SCHOOLS.MANIFESTATION,
    description:
      "4d8 lightning to the first target (Atk). Up to 2 others within 15 ft of it save or take 2d8 lightning.",
    targeting: {
      targetCategory: "creature",
      range: 90,
    },
    effectType: EFFECT_TYPES.DAMAGE,
    healthEffects: [
      {
        direction: "damage",
        diceCount: 4,
        diceSize: 8,
        damageType: DAMAGE_TYPES.LIGHTNING,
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
  // MAN-20
  {
    name: "Pyre Wall", // Burning Wall
    kind: "spell",
    school: SPELL_SCHOOLS.MANIFESTATION,
    description:
      "A creature that enters the wall or starts its turn in it takes 3d8 fire (one save per turn). Lasts 3 turns.",
    targeting: {
      targetCategory: "point",
      range: 90,
      shape: "wall",
      size: 40,
    },
    effectType: EFFECT_TYPES.DAMAGE,
    healthEffects: [
      {
        direction: "damage",
        diceCount: 3,
        diceSize: 8,
        damageType: DAMAGE_TYPES.FIRE,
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
  // MAN-21
  {
    name: "Nightfall Lance",
    kind: "spell",
    school: SPELL_SCHOOLS.MANIFESTATION,
    description: "3d8 dark",
    targeting: {
      targetCategory: "point",
      shape: "line",
      size: 60,
    },
    effectType: EFFECT_TYPES.DAMAGE,
    healthEffects: [
      {
        direction: "damage",
        diceCount: 3,
        diceSize: 8,
        damageType: DAMAGE_TYPES.DARK,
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
  // MAN-22
  {
    name: "Frozen Tomb",
    kind: "spell",
    school: SPELL_SCHOOLS.MANIFESTATION,
    description:
      "Temporary petrified (encased in ice), save-ends (max 2 turns). Single target.",
    targeting: {
      targetCategory: "creature",
      range: 60,
    },
    effectType: EFFECT_TYPES.CONTROL,
    conditions: [
      {
        condition: "petrified",
        durationType: "turns",
        duration: 2,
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
  // MAN-23
  {
    name: "Zenith",
    kind: "spell",
    school: SPELL_SCHOOLS.MANIFESTATION,
    description: "3d10 light and blinded 1 turn",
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
        diceCount: 3,
        diceSize: 10,
        damageType: DAMAGE_TYPES.LIGHT,
      },
    ],
    conditions: [
      {
        condition: "blinded",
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
  // MAN-24
  {
    name: "Falling Star",
    kind: "spell",
    school: SPELL_SCHOOLS.MANIFESTATION,
    description: "3d10 fire. Lands at the start of your next turn.",
    targeting: {
      targetCategory: "point",
      range: 300,
      shape: "sphere",
      size: 20,
    },
    effectType: EFFECT_TYPES.DAMAGE,
    healthEffects: [
      {
        direction: "damage",
        diceCount: 3,
        diceSize: 10,
        damageType: DAMAGE_TYPES.FIRE,
      },
    ],
    activation: {
      action: "major_action",
      resource: "mp",
      cost: 15,
      castTime: 1,
    },
    offensiveStat: STATS.DOMINANCE,
    requirements: {
      powerLevel: 5,
    },
  },
  // MAN-25
  {
    name: "Stormcall",
    kind: "spell",
    school: SPELL_SCHOOLS.MANIFESTATION,
    description: "3d10 lightning. Repeats each turn you keep channeling.",
    targeting: {
      targetCategory: "point",
      range: 120,
      shape: "cylinder",
      size: 10,
    },
    effectType: EFFECT_TYPES.DAMAGE,
    healthEffects: [
      {
        direction: "damage",
        diceCount: 3,
        diceSize: 10,
        damageType: DAMAGE_TYPES.LIGHTNING,
      },
    ],
    activation: {
      action: "major_action",
      resource: "mp",
      cost: 12,
      channel: true,
    },
    offensiveStat: STATS.DOMINANCE,
    requirements: {
      powerLevel: 5,
    },
  },
  // MAN-26
  {
    name: "Absolute Zero",
    kind: "spell",
    school: SPELL_SCHOOLS.MANIFESTATION,
    description: "2d8 ice and restrained, save-ends (max 3 turns)",
    targeting: {
      targetCategory: "point",
      shape: "cone",
      size: 30,
    },
    effectType: EFFECT_TYPES.DAMAGE,
    healthEffects: [
      {
        direction: "damage",
        diceCount: 2,
        diceSize: 8,
        damageType: DAMAGE_TYPES.ICE,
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
  // WAR-05
  {
    name: "Weather the Blow",
    kind: "spell",
    school: SPELL_SCHOOLS.MANIFESTATION,
    description: "You resist the triggering hit's elemental type",
    targeting: {
      range: 0,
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
  // MAN-27
  {
    name: "Lantern Eye",
    kind: "spell",
    school: SPELL_SCHOOLS.MANIFESTATION,
    description:
      "Utility. Your eyes shed bright light in a 30 ft cone for 10 minutes. A creature in the light can't hide from you.",
    targeting: {
      targetCategory: "point",
      range: 0,
      shape: "cone",
      size: 30,
    },
    effectType: EFFECT_TYPES.UTILITY,
    activation: {
      action: "minor_action",
    },
    requirements: {
      powerLevel: 1,
    },
  },
  // MAN-28
  {
    name: "Glint",
    kind: "spell",
    school: SPELL_SCHOOLS.MANIFESTATION,
    description:
      "1d4 light, and the target takes −2 Accuracy until the end of its next turn (at-will control rule).",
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
        damageType: DAMAGE_TYPES.LIGHT,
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
  // MAN-29
  {
    name: "Exposing Light",
    kind: "spell",
    school: SPELL_SCHOOLS.MANIFESTATION,
    description:
      "Utility. For 3 turns, invisible creatures in the area are outlined in light and can be targeted, and illusions in it flicker so anyone can tell they're false.",
    targeting: {
      targetCategory: "point",
      range: 60,
      shape: "sphere",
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
  // MAN-30
  {
    name: "Hard Light",
    kind: "spell",
    school: SPELL_SCHOOLS.MANIFESTATION,
    description:
      "Utility. Shape light into a solid object up to a 5 ft cube for 10 minutes: a step, a plank, or a pane that gives half cover.",
    targeting: {
      range: 60,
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
  // MAN-31
  {
    name: "Halo of Glare",
    kind: "spell",
    school: SPELL_SCHOOLS.MANIFESTATION,
    description:
      "Buff. For 3 turns, the first creature each round that attacks you from within 10 ft takes −2 on that attack.",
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
  // MAN-32
  {
    name: "Night Eyes",
    kind: "spell",
    school: SPELL_SCHOOLS.MANIFESTATION,
    description:
      "Utility. The target sees in darkness out to 60 ft for 1 hour.",
    targeting: {
      range: 5,
    },
    effectType: EFFECT_TYPES.UTILITY,
    activation: {
      action: "minor_action",
      resource: "mp",
      cost: 2,
      ritual: true,
    },
    requirements: {
      powerLevel: 1,
    },
  },
  // MAN-33
  {
    name: "Hungering Dark",
    kind: "spell",
    school: SPELL_SCHOOLS.MANIFESTATION,
    description:
      "1d8 dark. The area stays dim for 3 turns, and a creature that starts its turn in it takes 1d4 dark (no save).",
    targeting: {
      targetCategory: "point",
      range: 60,
      shape: "sphere",
      size: 10,
    },
    effectType: EFFECT_TYPES.DAMAGE,
    healthEffects: [
      {
        direction: "damage",
        diceCount: 1,
        diceSize: 8,
        damageType: DAMAGE_TYPES.DARK,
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
  // MAN-34
  {
    name: "Swallow the Light",
    kind: "spell",
    school: SPELL_SCHOOLS.MANIFESTATION,
    description:
      "Utility. Every nonmagical light in the area goes out, and the area stays dim for 10 minutes.",
    targeting: {
      targetCategory: "point",
      range: 60,
      shape: "sphere",
      size: 30,
    },
    effectType: EFFECT_TYPES.UTILITY,
    activation: {
      action: "major_action",
      resource: "mp",
      cost: 2,
    },
    requirements: {
      powerLevel: 1,
    },
  },
  // MAN-35
  {
    name: "Cloak of Dusk",
    kind: "spell",
    school: SPELL_SCHOOLS.MANIFESTATION,
    description:
      "Utility. In dim light or darkness, shadows cling to you for 1 minute: +2 on stealth checks.",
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
  // MAN-36
  {
    name: "Hearthfire",
    kind: "spell",
    school: SPELL_SCHOOLS.MANIFESTATION,
    description:
      "Utility. Light or snuff a small flame, warm a room, dry clothes or heat a meal.",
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
  // MAN-37
  {
    name: "Frost Bridge",
    kind: "spell",
    school: SPELL_SCHOOLS.MANIFESTATION,
    description:
      "Utility. Freeze a path of water 5 ft wide and up to 60 ft long, solid enough to walk on, for 10 minutes. Or ice a 10 ft square of ground into difficult terrain.",
    targeting: {
      range: 60,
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
  // MAN-38
  {
    name: "Bolt Step",
    kind: "spell",
    school: SPELL_SCHOOLS.MANIFESTATION,
    description:
      "Move up to 30 ft in a straight line as a streak of lightning. This movement doesn't trigger Reactions. Each creature you pass through saves or takes 1d6 lightning.",
    targeting: {
      targetCategory: "point",
      range: 0,
      shape: "line",
      size: 30,
    },
    effectType: EFFECT_TYPES.DAMAGE,
    healthEffects: [
      {
        direction: "damage",
        diceCount: 1,
        diceSize: 6,
        damageType: DAMAGE_TYPES.LIGHTNING,
      },
    ],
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
  // MAN-39
  {
    name: "Charge the Steel",
    kind: "spell",
    school: SPELL_SCHOOLS.MANIFESTATION,
    description:
      "Buff. For 3 turns, techniques made with the touched weapon deal +1d4 fire, ice or lightning (pick one).",
    targeting: {
      range: 5,
    },
    effectType: EFFECT_TYPES.BUFF,
    healthEffects: [
      {
        direction: "damage",
        diceCount: 1,
        diceSize: 4,
        damageType: DAMAGE_TYPES.FIRE,
      },
    ],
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
  // MAN-40
  {
    name: "Prism Lance",
    kind: "spell",
    school: SPELL_SCHOOLS.MANIFESTATION,
    description:
      "3d8 light. On a hit, the beam splits: one other creature within 15 ft of the target saves or takes 1d8 light.",
    targeting: {
      targetCategory: "creature",
      range: 90,
    },
    effectType: EFFECT_TYPES.DAMAGE,
    healthEffects: [
      {
        direction: "damage",
        diceCount: 3,
        diceSize: 8,
        damageType: DAMAGE_TYPES.LIGHT,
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
  // MAN-41
  {
    name: "Burning Truth",
    kind: "spell",
    school: SPELL_SCHOOLS.MANIFESTATION,
    description:
      "2d6 light. Until the end of its next turn, the target takes 1d6 light each time it says something it believes is false.",
    targeting: {
      targetCategory: "creature",
      range: 30,
    },
    effectType: EFFECT_TYPES.DAMAGE,
    healthEffects: [
      {
        direction: "damage",
        diceCount: 2,
        diceSize: 6,
        damageType: DAMAGE_TYPES.LIGHT,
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
  // MAN-42
  {
    name: "Shadow Passage",
    kind: "spell",
    school: SPELL_SCHOOLS.MANIFESTATION,
    description:
      "Teleport from dim light or darkness to another patch of dim light or darkness you can see within 60 ft.",
    targeting: {
      range: 0,
    },
    activation: {
      action: "minor_action",
      resource: "mp",
      cost: 5,
    },
    requirements: {
      powerLevel: 3,
    },
  },
  // MAN-43
  {
    name: "Dread Shade",
    kind: "spell",
    school: SPELL_SCHOOLS.MANIFESTATION,
    description:
      "2d6 dark and frightened of you, save-ends (max 3 turns). While frightened, its own shadow drags at it: movement −10 ft.",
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
        damageType: DAMAGE_TYPES.DARK,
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
  // MAN-44
  {
    name: "Peeled Shadow",
    kind: "spell",
    school: SPELL_SCHOOLS.MANIFESTATION,
    description:
      "Summon (no HP; it can't be targeted; it ends in bright light) for up to 3 turns: your shadow peels away and fights. Command: 1d8 dark (Atk), or hold (Save, grappled, max 3 turns).",
    targeting: {
      range: 30,
    },
    effectType: EFFECT_TYPES.SUMMON,
    healthEffects: [
      {
        direction: "damage",
        diceCount: 1,
        diceSize: 8,
        damageType: DAMAGE_TYPES.DARK,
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
    requirements: {
      powerLevel: 3,
    },
  },
  // MAN-45
  {
    name: "Heat the Metal",
    kind: "spell",
    school: SPELL_SCHOOLS.MANIFESTATION,
    description:
      "2d6 fire to a creature wearing or holding metal. On a failed save it also drops one held metal item. While you concentrate, spend a Minor Action to deal 1d6 fire to it again (no save).",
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
        damageType: DAMAGE_TYPES.FIRE,
      },
    ],
    activation: {
      action: "major_action",
      resource: "mp",
      cost: 5,
      concentration: true,
    },
    offensiveStat: STATS.DOMINANCE,
    requirements: {
      powerLevel: 3,
    },
  },
  // MAN-46
  {
    name: "Stored Lightning",
    kind: "spell",
    school: SPELL_SCHOOLS.MANIFESTATION,
    description:
      "For up to 1 minute, the next creature that hits you with a melee attack takes 2d6 lightning.",
    targeting: {
      range: 0,
    },
    effectType: EFFECT_TYPES.DAMAGE,
    healthEffects: [
      {
        direction: "damage",
        diceCount: 2,
        diceSize: 6,
        damageType: DAMAGE_TYPES.LIGHTNING,
      },
    ],
    activation: {
      action: "minor_action",
      resource: "mp",
      cost: 5,
    },
    requirements: {
      powerLevel: 3,
    },
  },
  // MAN-47
  {
    name: "Rime Wall",
    kind: "spell",
    school: SPELL_SCHOOLS.MANIFESTATION,
    description:
      "Utility. A wall of ice for 10 minutes. Each 10 ft section breaks after 20 damage; fire deals double to it.",
    targeting: {
      targetCategory: "point",
      range: 90,
      shape: "wall",
      size: 30,
    },
    effectType: EFFECT_TYPES.UTILITY,
    activation: {
      action: "major_action",
      resource: "mp",
      cost: 6,
      concentration: true,
    },
    requirements: {
      powerLevel: 3,
    },
  },
  // MAN-48
  {
    name: "Daybreak",
    kind: "spell",
    school: SPELL_SCHOOLS.MANIFESTATION,
    description:
      "3d8 light to enemies. Magical darkness in the area ends, and invisible creatures in it become visible until the end of your next turn.",
    targeting: {
      targetCategory: "point",
      range: 0,
      shape: "sphere",
      size: 30,
    },
    effectType: EFFECT_TYPES.DAMAGE,
    healthEffects: [
      {
        direction: "damage",
        diceCount: 3,
        diceSize: 8,
        damageType: DAMAGE_TYPES.LIGHT,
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
  // MAN-49
  {
    name: "Lightbridge",
    kind: "spell",
    school: SPELL_SCHOOLS.MANIFESTATION,
    description:
      "Utility. A bridge or stair of solid light, 5 ft wide and up to 120 ft long, for 10 minutes.",
    targeting: {
      range: 120,
    },
    effectType: EFFECT_TYPES.UTILITY,
    activation: {
      action: "major_action",
      resource: "mp",
      cost: 8,
      concentration: true,
    },
    requirements: {
      powerLevel: 4,
    },
  },
  // MAN-50
  {
    name: "Devouring Dark",
    kind: "spell",
    school: SPELL_SCHOOLS.MANIFESTATION,
    description:
      "3d8 dark and blinded 1 turn. Magical light in the area goes out.",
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
        damageType: DAMAGE_TYPES.DARK,
      },
    ],
    conditions: [
      {
        condition: "blinded",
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
  // MAN-51
  {
    name: "Nail the Shadow",
    kind: "spell",
    school: SPELL_SCHOOLS.MANIFESTATION,
    description:
      "2d8 dark. The target's shadow is nailed to the ground: restrained, save-ends (max 3 turns). Bright light on the shadow ends it.",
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
        damageType: DAMAGE_TYPES.DARK,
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
      cost: 9,
      concentration: true,
    },
    offensiveStat: STATS.DOMINANCE,
    requirements: {
      powerLevel: 4,
    },
  },
  // MAN-52
  {
    name: "Whiteout",
    kind: "spell",
    school: SPELL_SCHOOLS.MANIFESTATION,
    description:
      "A blizzard for 3 turns. The area is difficult terrain, and attacks into, out of or inside it take −5. A creature that starts its turn inside saves or takes 2d6 ice.",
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
        diceSize: 6,
        damageType: DAMAGE_TYPES.ICE,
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
  // MAN-53
  {
    name: "Pillar of Dawn",
    kind: "spell",
    school: SPELL_SCHOOLS.MANIFESTATION,
    description:
      "3d10 light. For 3 turns the pillar stays, and no magical darkness or invisible works within 30 ft of it.",
    targeting: {
      targetCategory: "point",
      range: 120,
      shape: "cylinder",
      size: 10,
    },
    effectType: EFFECT_TYPES.DAMAGE,
    healthEffects: [
      {
        direction: "damage",
        diceCount: 3,
        diceSize: 10,
        damageType: DAMAGE_TYPES.LIGHT,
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
  // MAN-54
  {
    name: "Endless Night",
    kind: "spell",
    school: SPELL_SCHOOLS.MANIFESTATION,
    description:
      "Magical darkness for 3 turns that only you see through. An enemy that starts its turn inside saves or takes 2d8 dark and is frightened 1 turn.",
    targeting: {
      targetCategory: "point",
      range: 0,
      shape: "sphere",
      size: 60,
    },
    effectType: EFFECT_TYPES.DAMAGE,
    healthEffects: [
      {
        direction: "damage",
        diceCount: 2,
        diceSize: 8,
        damageType: DAMAGE_TYPES.DARK,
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
      cost: 15,
      concentration: true,
    },
    offensiveStat: STATS.DOMINANCE,
    requirements: {
      powerLevel: 5,
    },
  },
  // MAN-55
  {
    name: "Smoke Bomb",
    kind: "spell",
    school: SPELL_SCHOOLS.MANIFESTATION,
    description: "Blinded 1 turn. The cloud blocks sight until your next turn.",
    targeting: {
      targetCategory: "point",
      range: 30,
      shape: "sphere",
      size: 10,
    },
    effectType: EFFECT_TYPES.CONTROL,
    conditions: [
      {
        condition: "blinded",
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
  // MAN-56
  {
    name: "Pact Bolt", // Shadow Bolt
    kind: "spell",
    school: SPELL_SCHOOLS.MANIFESTATION,
    description: "1d8 dark",
    targeting: {
      targetCategory: "creature",
      range: 90,
    },
    effectType: EFFECT_TYPES.DAMAGE,
    healthEffects: [
      {
        direction: "damage",
        diceCount: 1,
        diceSize: 8,
        damageType: DAMAGE_TYPES.DARK,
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
  // MAN-57
  {
    name: "Patron's Wrath", // Umbral Wrath
    kind: "spell",
    school: SPELL_SCHOOLS.MANIFESTATION,
    description:
      "3d8 dark. On a hit, the target can't regain HP until the end of its next turn.",
    targeting: {
      targetCategory: "creature",
      range: 90,
    },
    effectType: EFFECT_TYPES.DAMAGE,
    healthEffects: [
      {
        direction: "damage",
        diceCount: 3,
        diceSize: 8,
        damageType: DAMAGE_TYPES.DARK,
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
  // MAN-58
  {
    name: "Living Storm",
    kind: "spell",
    school: SPELL_SCHOOLS.MANIFESTATION,
    description:
      "Until your next turn, each spell you cast also deals 1d10 lightning to one creature within 10 ft of you",
    targeting: {
      range: 0,
    },
    effectType: EFFECT_TYPES.DAMAGE,
    healthEffects: [
      {
        direction: "damage",
        diceCount: 1,
        diceSize: 10,
        damageType: DAMAGE_TYPES.LIGHTNING,
      },
    ],
    activation: {
      action: "minor_action",
    },
    recharge: "long_rest",
    requirements: {
      powerLevel: 5,
    },
  },
];
