// Spells in the transmutation school, generated from docs/design/POWER_CATALOG.md.
// The comment above each power is its catalog ID. Links (grantedPowers,
// requirements.requiredTraits) and conditions hold names here; power.seed.js
// swaps them for _ids.
import {
  STATS,
  DAMAGE_TYPES,
  EFFECT_TYPES,
  SPELL_SCHOOLS,
} from "../../shared/constants/constants.js";

export const spellsTransmutation = [
  // TRA-01
  {
    name: "Stone Toss",
    kind: "spell",
    school: SPELL_SCHOOLS.TRANSMUTATION,
    description: "1d8 earth",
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
        damageType: DAMAGE_TYPES.EARTH,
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
  // TRA-02
  {
    name: "Caustic Fleck",
    kind: "spell",
    school: SPELL_SCHOOLS.TRANSMUTATION,
    description: "1d8 acid",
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
        damageType: DAMAGE_TYPES.ACID,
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
  // TRA-03
  {
    name: "Gale Push",
    kind: "spell",
    school: SPELL_SCHOOLS.TRANSMUTATION,
    description: "Utility. Push one creature 10 ft away from you. No damage.",
    targeting: {
      targetCategory: "creature",
      range: 30,
    },
    effectType: EFFECT_TYPES.UTILITY,
    activation: {
      action: "major_action",
    },
    offensiveStat: STATS.DOMINANCE,
    requirements: {
      powerLevel: 1,
    },
  },
  // TRA-04
  {
    name: "Coax Water",
    kind: "spell",
    school: SPELL_SCHOOLS.TRANSMUTATION,
    description: "Utility. Move, freeze or shape up to a 5 ft cube of water.",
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
  // TRA-05
  {
    name: "Corrosive Bolt",
    kind: "spell",
    school: SPELL_SCHOOLS.TRANSMUTATION,
    description: "2d6 acid",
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
        damageType: DAMAGE_TYPES.ACID,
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
  // TRA-06
  {
    name: "Granite Hide",
    kind: "spell",
    school: SPELL_SCHOOLS.TRANSMUTATION,
    description: "Buff. +1 Resilience for 3 turns.",
    targeting: {
      range: 5,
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
  // TRA-07
  {
    name: "Mud Mire",
    kind: "spell",
    school: SPELL_SCHOOLS.TRANSMUTATION,
    description: "Prone. The area is difficult terrain for 3 turns.",
    targeting: {
      targetCategory: "point",
      range: 60,
      shape: "cube",
      size: 15,
    },
    effectType: EFFECT_TYPES.CONTROL,
    conditions: [
      {
        condition: "prone",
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
  // TRA-08
  {
    name: "Tidal Grasp",
    kind: "spell",
    school: SPELL_SCHOOLS.TRANSMUTATION,
    description: "1d6 water and grappled, save-ends (max 3 turns)",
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
        damageType: DAMAGE_TYPES.WATER,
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
  // TRA-09
  {
    name: "Thistledown",
    kind: "spell",
    school: SPELL_SCHOOLS.TRANSMUTATION,
    description: "Utility. When a creature falls, it drifts down and takes no falling damage.",
    targeting: {
      range: 0,
    },
    effectType: EFFECT_TYPES.UTILITY,
    activation: {
      action: "reaction",
      resource: "mp",
      cost: 2,
      ritual: true,
    },
    requirements: {
      powerLevel: 1,
    },
  },
  // TRA-10
  {
    name: "Earthen Spikes",
    kind: "spell",
    school: SPELL_SCHOOLS.TRANSMUTATION,
    description: "2d8 earth. The line becomes difficult terrain.",
    targeting: {
      targetCategory: "point",
      shape: "line",
      size: 30,
    },
    effectType: EFFECT_TYPES.DAMAGE,
    healthEffects: [
      {
        direction: "damage",
        diceCount: 2,
        diceSize: 8,
        damageType: DAMAGE_TYPES.EARTH,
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
  // TRA-11
  {
    name: "Crushing Wave",
    kind: "spell",
    school: SPELL_SCHOOLS.TRANSMUTATION,
    description: "1d8 water and prone",
    targeting: {
      targetCategory: "point",
      shape: "cone",
      size: 15,
    },
    effectType: EFFECT_TYPES.DAMAGE,
    healthEffects: [
      {
        direction: "damage",
        diceCount: 1,
        diceSize: 8,
        damageType: DAMAGE_TYPES.WATER,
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
      cost: 7,
    },
    offensiveStat: STATS.DOMINANCE,
    requirements: {
      powerLevel: 3,
    },
  },
  // TRA-12
  {
    name: "Gale Screen",
    kind: "spell",
    school: SPELL_SCHOOLS.TRANSMUTATION,
    description: "Utility. Ranged attacks through the wall take −5. Lasts 3 turns.",
    targeting: {
      targetCategory: "point",
      range: 60,
      shape: "wall",
      size: 30,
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
  // TRA-13
  {
    name: "Iron Body",
    kind: "spell",
    school: SPELL_SCHOOLS.TRANSMUTATION,
    description: "Buff. +2 Resilience and −1 Evasion for 3 turns.",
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
  // TRA-14
  {
    name: "Rust Touch",
    kind: "spell",
    school: SPELL_SCHOOLS.TRANSMUTATION,
    description: "Debuff. −1 Resilience, save-ends (max 3 turns). Metal armor only (description).",
    targeting: {
      targetCategory: "creature",
      range: 5,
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
  // TRA-15
  {
    name: "Waterbreath",
    kind: "spell",
    school: SPELL_SCHOOLS.TRANSMUTATION,
    description: "Utility. Breathe underwater for 1 hour.",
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
  // TRA-16
  {
    name: "Stonewright",
    kind: "spell",
    school: SPELL_SCHOOLS.TRANSMUTATION,
    description: "Utility. Reshape up to a 10 ft cube of stone: a door, a stair, a wall.",
    targeting: {
      range: 5,
    },
    effectType: EFFECT_TYPES.UTILITY,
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
  // TRA-17
  {
    name: "Acid Rain",
    kind: "spell",
    school: SPELL_SCHOOLS.TRANSMUTATION,
    description: "3d8 acid, then 1d6 acid persistent next turn (no Might or Resilience on the tick)",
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
        diceCount: 3,
        diceSize: 8,
        damageType: DAMAGE_TYPES.ACID,
        persistent: true,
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
  // TRA-18
  {
    name: "Calcify",
    kind: "spell",
    school: SPELL_SCHOOLS.TRANSMUTATION,
    description: "Temporary petrified, save-ends (max 2 turns). Single target.",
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
  // TRA-19
  {
    name: "Tornado",
    kind: "spell",
    school: SPELL_SCHOOLS.TRANSMUTATION,
    description: "3d8 air. Pulls each creature 10 ft toward the center. Repeats each turn you channel.",
    targeting: {
      targetCategory: "point",
      range: 90,
      shape: "cylinder",
      size: 15,
    },
    effectType: EFFECT_TYPES.DAMAGE,
    healthEffects: [
      {
        direction: "damage",
        diceCount: 3,
        diceSize: 8,
        damageType: DAMAGE_TYPES.AIR,
      },
    ],
    activation: {
      action: "major_action",
      resource: "mp",
      cost: 9,
      channel: true,
    },
    offensiveStat: STATS.DOMINANCE,
    requirements: {
      powerLevel: 4,
    },
  },
  // TRA-20
  {
    name: "Sundered Earth",
    kind: "spell",
    school: SPELL_SCHOOLS.TRANSMUTATION,
    description: "3d10 earth and prone. The area is difficult terrain.",
    targeting: {
      targetCategory: "point",
      range: 120,
      shape: "sphere",
      size: 40,
    },
    effectType: EFFECT_TYPES.DAMAGE,
    healthEffects: [
      {
        direction: "damage",
        diceCount: 3,
        diceSize: 10,
        damageType: DAMAGE_TYPES.EARTH,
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
      cost: 14,
    },
    offensiveStat: STATS.DOMINANCE,
    requirements: {
      powerLevel: 5,
    },
  },
  // TRA-21
  {
    name: "Medusa's Gaze",
    kind: "spell",
    school: SPELL_SCHOOLS.TRANSMUTATION,
    description: "Permanent petrification by progression (§12: restrained, then temporary petrified, then permanent).",
    targeting: {
      targetCategory: "creature",
      range: 60,
    },
    effectType: EFFECT_TYPES.CONTROL,
    conditions: [
      {
        condition: "petrified",
        durationType: "permanent",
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
  // TRA-22
  {
    name: "Drowning Tide",
    kind: "spell",
    school: SPELL_SCHOOLS.TRANSMUTATION,
    description: "3d10 water and pushed 20 ft",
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
        diceSize: 10,
        damageType: DAMAGE_TYPES.WATER,
      },
    ],
    activation: {
      action: "major_action",
      resource: "mp",
      cost: 15,
    },
    offensiveStat: STATS.DOMINANCE,
    requirements: {
      powerLevel: 5,
    },
  },
  // WAR-12
  {
    name: "Bastion",
    kind: "spell",
    school: SPELL_SCHOOLS.TRANSMUTATION,
    description: "Buff. One ally becomes immune to one damage type for 3 turns",
    targeting: {
      range: 60,
    },
    effectType: EFFECT_TYPES.BUFF,
    activation: {
      action: "major_action",
      resource: "mp",
      cost: 12,
      concentration: true,
    },
    requirements: {
      powerLevel: 5,
    },
  },
  // TRA-23
  {
    name: "Beast Claws",
    kind: "spell",
    school: SPELL_SCHOOLS.TRANSMUTATION,
    description: "Utility. Until the end of your next turn, your unarmed strikes count as a light, bladed weapon for techniques.",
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
  // TRA-24
  {
    name: "Flesh Rend",
    kind: "spell",
    school: SPELL_SCHOOLS.TRANSMUTATION,
    description: "1d8 slashing. Your arm twists into a blade for a moment.",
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
        damageType: DAMAGE_TYPES.SLASHING,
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
  // TRA-25
  {
    name: "Fleshcraft",
    kind: "spell",
    school: SPELL_SCHOOLS.TRANSMUTATION,
    description: "Utility. For 1 hour, pick one: gills (breathe water), spider grip (climbing costs no extra movement), cat eyes (see in darkness 60 ft), or long legs (+1 movement).",
    targeting: {
      range: 0,
    },
    effectType: EFFECT_TYPES.UTILITY,
    activation: {
      action: "minor_action",
      resource: "mp",
      cost: 3,
      ritual: true,
    },
    requirements: {
      powerLevel: 1,
    },
  },
  // TRA-26
  {
    name: "Swell / Dwindle",
    kind: "spell",
    school: SPELL_SCHOOLS.TRANSMUTATION,
    description: "Buff or debuff for 3 turns. Enlarge: +1 Might, −1 Evasion. Shrink: +1 Evasion, −1 Might. An unwilling target can only be shrunk, save-ends (max 3 turns).",
    targeting: {
      targetCategory: "creature",
      range: 30,
    },
    effectType: EFFECT_TYPES.BUFF,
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
  // TRA-27
  {
    name: "Bone Spurs",
    kind: "spell",
    school: SPELL_SCHOOLS.TRANSMUTATION,
    description: "For 3 turns, a creature that hits you with a melee attack takes 1d4 piercing.",
    targeting: {
      range: 0,
    },
    effectType: EFFECT_TYPES.DAMAGE,
    healthEffects: [
      {
        direction: "damage",
        diceCount: 1,
        diceSize: 4,
        damageType: DAMAGE_TYPES.PIERCING,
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
  // TRA-28
  {
    name: "Borrowed Shape",
    kind: "spell",
    school: SPELL_SCHOOLS.TRANSMUTATION,
    description: "Take one beast form (wolf, bear or cat; POWER_CATALOG 4.7) for 3 turns under the shapeshifting rule (GAME_RULES §9). You keep concentration but can't cast other spells while in form.",
    targeting: {
      range: 0,
    },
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
  // TRA-29
  {
    name: "Muscle Surge",
    kind: "spell",
    school: SPELL_SCHOOLS.TRANSMUTATION,
    description: "Buff. +2 Might for 3 turns.",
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
  // TRA-30
  {
    name: "Flesh Warp",
    kind: "spell",
    school: SPELL_SCHOOLS.TRANSMUTATION,
    description: "2d6 slashing, and movement −10 ft as its legs twist, save-ends (max 3 turns)",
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
        damageType: DAMAGE_TYPES.SLASHING,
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
  // TRA-31
  {
    name: "Toad Hex",
    kind: "spell",
    school: SPELL_SCHOOLS.TRANSMUTATION,
    description: "The target turns into a small, harmless animal: incapacitated, save-ends (max 2 turns). Ends early if it takes 10 or more damage from one hit.",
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
      cost: 10,
      concentration: true,
    },
    offensiveStat: STATS.DOMINANCE,
    requirements: {
      powerLevel: 4,
    },
  },
  // TRA-32
  {
    name: "Regrowth",
    kind: "spell",
    school: SPELL_SCHOOLS.TRANSMUTATION,
    description: "Utility. Regrow a lost limb, eye or organ over 1 hour. Out of combat only.",
    targeting: {
      range: 5,
    },
    effectType: EFFECT_TYPES.UTILITY,
    activation: {
      action: "major_action",
      resource: "mp",
      cost: 9,
      ritual: true,
    },
    requirements: {
      powerLevel: 4,
    },
  },
  // TRA-33
  {
    name: "Chimera Form",
    kind: "spell",
    school: SPELL_SCHOOLS.TRANSMUTATION,
    description: "For 3 turns: wings (fly, description-only), claws (a heavy, bladed natural weapon), and scales (+2 Resilience). Uses the shapeshifting rule.",
    targeting: {
      range: 0,
    },
    activation: {
      action: "major_action",
      resource: "mp",
      cost: 14,
      concentration: true,
    },
    requirements: {
      powerLevel: 5,
    },
  },
  // TRA-34
  {
    name: "Unmake",
    kind: "spell",
    school: SPELL_SCHOOLS.TRANSMUTATION,
    description: "4d10 slashing as the target's flesh tears itself apart",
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
        damageType: DAMAGE_TYPES.SLASHING,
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
  // TRA-35
  {
    name: "Draw Water",
    kind: "spell",
    school: SPELL_SCHOOLS.TRANSMUTATION,
    description: "Utility. Pull up to 2 gallons of clean water out of the air, the ground or anything damp.",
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
  // TRA-36
  {
    name: "Seamless",
    kind: "spell",
    school: SPELL_SCHOOLS.TRANSMUTATION,
    description: "Utility. Repair one break or tear in a nonmagical object: a torn cloak, a snapped strap, a cracked pot.",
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
  // TRA-37
  {
    name: "Make Do",
    kind: "spell",
    school: SPELL_SCHOOLS.TRANSMUTATION,
    description: "Utility. Shape a simple object (rope, spike, key blank, crowbar, plank) from raw material at hand. It crumbles after 1 hour.",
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
  // TRA-38
  {
    name: "Bounty",
    kind: "spell",
    school: SPELL_SCHOOLS.TRANSMUTATION,
    description: "Utility. Turn bark, grass or roots into plain, filling food for up to 6 creatures for a day.",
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
  // TRA-39
  {
    name: "Rampart",
    kind: "spell",
    school: SPELL_SCHOOLS.TRANSMUTATION,
    description: "Utility. Raise a wall of earth 10 ft long and 5 ft high (half cover), or a 5 ft pillar. It's real terrain and lasts until destroyed.",
    targeting: {
      range: 60,
    },
    effectType: EFFECT_TYPES.UTILITY,
    activation: {
      action: "major_action",
      resource: "mp",
      cost: 3,
    },
    requirements: {
      powerLevel: 1,
    },
  },
  // TRA-40
  {
    name: "Mist Veil",
    kind: "spell",
    school: SPELL_SCHOOLS.TRANSMUTATION,
    description: "Utility. Fog fills the area for 3 turns. Attacks into, out of or inside it take −5.",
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
      cost: 3,
      concentration: true,
    },
    requirements: {
      powerLevel: 1,
    },
  },
  // TRA-41
  {
    name: "Mole's Path",
    kind: "spell",
    school: SPELL_SCHOOLS.TRANSMUTATION,
    description: "For 3 turns, you dig through loose earth and sand at half speed, leaving a tunnel behind.",
    targeting: {
      range: 0,
    },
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
  // TRA-42
  {
    name: "Hollow Hill",
    kind: "spell",
    school: SPELL_SCHOOLS.TRANSMUTATION,
    description: "Utility. Raise a dome of stone or packed earth for 8 hours, with a door, air holes and room for 8.",
    targeting: {
      range: 0,
    },
    effectType: EFFECT_TYPES.UTILITY,
    activation: {
      action: "major_action",
      resource: "mp",
      cost: 5,
      ritual: true,
      castTime: 1,
    },
    requirements: {
      powerLevel: 3,
    },
  },
  // TRA-43
  {
    name: "Smithless Forge",
    kind: "spell",
    school: SPELL_SCHOOLS.TRANSMUTATION,
    description: "Utility. Reshape up to 10 lb of metal: mend a broken blade, seal a lock, bend bars. Out of combat only.",
    targeting: {
      range: 5,
    },
    effectType: EFFECT_TYPES.UTILITY,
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
  // TRA-44
  {
    name: "Glassing",
    kind: "spell",
    school: SPELL_SCHOOLS.TRANSMUTATION,
    description: "Sand, soil or dust in the area fuses into slick glass (difficult terrain). A creature standing in it saves or is restrained, save-ends (max 3 turns).",
    targeting: {
      targetCategory: "point",
      range: 60,
      shape: "cube",
      size: 10,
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
      cost: 6,
    },
    offensiveStat: STATS.DOMINANCE,
    requirements: {
      powerLevel: 3,
    },
  },
  // TRA-45
  {
    name: "Tread the Tide",
    kind: "spell",
    school: SPELL_SCHOOLS.TRANSMUTATION,
    description: "Utility. Walk on water, mud and snow as if on solid ground for 1 hour.",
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
  // TRA-46
  {
    name: "Weathercall",
    kind: "spell",
    school: SPELL_SCHOOLS.TRANSMUTATION,
    description: "Utility. Over 10 minutes, shift the weather one step (clear, cloudy, rain, storm) for 8 hours. Out of combat only.",
    targeting: {
      range: 0,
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
  // TRA-47
  {
    name: "Stone Swimmer",
    kind: "spell",
    school: SPELL_SCHOOLS.TRANSMUTATION,
    description: "For 3 turns, move through earth and stone (not metal) at half speed. If it ends while you're inside, you're pushed to the nearest open space and take 2d6 earth.",
    targeting: {
      range: 0,
    },
    effectType: EFFECT_TYPES.DAMAGE,
    healthEffects: [
      {
        direction: "damage",
        diceCount: 2,
        diceSize: 6,
        damageType: DAMAGE_TYPES.EARTH,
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
  // TRA-48
  {
    name: "Turn Base",
    kind: "spell",
    school: SPELL_SCHOOLS.TRANSMUTATION,
    description: "Utility. Change one nonmagical material into another of similar hardness (wood to stone, stone to mud, iron to lead) for 1 hour. Cast it every day for a week and the change is permanent.",
    targeting: {
      targetCategory: "point",
      range: 5,
      shape: "cube",
      size: 5,
    },
    effectType: EFFECT_TYPES.UTILITY,
    activation: {
      action: "major_action",
      resource: "mp",
      cost: 9,
      ritual: true,
      castTime: 1,
    },
    requirements: {
      powerLevel: 4,
    },
  },
  // TRA-49
  {
    name: "Ride the Wind",
    kind: "spell",
    school: SPELL_SCHOOLS.TRANSMUTATION,
    description: "Utility. You become a wind and travel at about 30 miles an hour for up to 8 hours. Out of combat only.",
    effectType: EFFECT_TYPES.UTILITY,
    activation: {
      action: "major_action",
      resource: "mp",
      cost: 10,
      ritual: true,
      castTime: 1,
    },
    requirements: {
      powerLevel: 4,
    },
  },
];
