// Spells in the manipulation school, generated from docs/design/POWER_CATALOG.md.
// The comment above each power is its catalog ID. Links (grantedPowers,
// requirements.requiredTraits) and conditions hold names here; power.seed.js
// swaps them for _ids.
import {
  STATS,
  DAMAGE_TYPES,
  EFFECT_TYPES,
  SPELL_SCHOOLS,
} from "../../shared/constants/constants.js";

export const spellsManipulation = [
  // MNP-01
  {
    name: "Force Bolt",
    kind: "spell",
    school: SPELL_SCHOOLS.MANIPULATION,
    description: "1d8 force",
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
  // MNP-02
  {
    name: "Nudge Fate",
    kind: "spell",
    school: SPELL_SCHOOLS.MANIPULATION,
    description: "Utility. An ally gets +1 on one d20 roll it just made. Once per round.",
    targeting: {
      range: 30,
    },
    effectType: EFFECT_TYPES.UTILITY,
    activation: {
      action: "reaction",
    },
    requirements: {
      powerLevel: 1,
    },
  },
  // MNP-03
  {
    name: "Fold Step",
    kind: "spell",
    school: SPELL_SCHOOLS.MANIPULATION,
    description: "Teleport up to 15 ft to a spot you can see.",
    targeting: {
      range: 0,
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
  // MNP-04
  {
    name: "Gambler's Bolt",
    kind: "spell",
    school: SPELL_SCHOOLS.MANIPULATION,
    description: "2d6. Roll a d8 for the type: fire, ice, lightning, water, air, earth, force, psychic (same table as unstable).",
    targeting: {
      targetCategory: "creature",
      range: 60,
    },
    effectType: EFFECT_TYPES.DAMAGE,
    // No damageType: the type is rolled on each cast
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
    },
  },
  // MNP-05
  {
    name: "Bend Luck",
    kind: "spell",
    school: SPELL_SCHOOLS.MANIPULATION,
    description: "A creature rerolls one d20 it just rolled and must use the new result.",
    targeting: {
      range: 60,
    },
    activation: {
      action: "reaction",
      resource: "mp",
      cost: 3,
    },
    recharge: "short_rest",
    requirements: {
      powerLevel: 1,
    },
  },
  // MNP-06
  {
    name: "Lock / Unlock",
    kind: "spell",
    school: SPELL_SCHOOLS.MANIPULATION,
    description: "Utility. Seal or open a door, lock or lid.",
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
  // MNP-07
  {
    name: "Leap the Seam",
    kind: "spell",
    school: SPELL_SCHOOLS.MANIPULATION,
    description: "Teleport up to 30 ft to a spot you can see.",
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
  // MNP-08
  {
    name: "Swift Hours",
    kind: "spell",
    school: SPELL_SCHOOLS.MANIPULATION,
    description: "Buff. One ally gets an extra Minor Action each turn and +2 Initiative for 3 turns.",
    targeting: {
      range: 30,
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
  // MNP-09
  {
    name: "Heavy Hours",
    kind: "spell",
    school: SPELL_SCHOOLS.MANIPULATION,
    description: "Debuff. The target loses its Minor Action and takes −2 Evasion, save-ends (max 3 turns).",
    targeting: {
      targetCategory: "creature",
      range: 60,
    },
    effectType: EFFECT_TYPES.DEBUFF,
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
  // MNP-10
  {
    name: "Offset",
    kind: "spell",
    school: SPELL_SCHOOLS.MANIPULATION,
    description: "Buff. Attacks against you take −2 until you're hit or 3 turns pass.",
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
  // MNP-11
  {
    name: "Swap",
    kind: "spell",
    school: SPELL_SCHOOLS.MANIPULATION,
    description: "Two creatures you can see trade places.",
    targeting: {
      targetCategory: "creature",
      range: 60,
    },
    activation: {
      action: "minor_action",
      resource: "mp",
      cost: 5,
    },
    offensiveStat: STATS.DOMINANCE,
    requirements: {
      powerLevel: 3,
    },
  },
  // MNP-12
  {
    name: "Gravity Well",
    kind: "spell",
    school: SPELL_SCHOOLS.MANIPULATION,
    description: "3d8 force. Pulls each creature to the center and knocks it prone.",
    targeting: {
      targetCategory: "point",
      range: 90,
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
  // MNP-13
  {
    name: "Rewind",
    kind: "spell",
    school: SPELL_SCHOOLS.MANIPULATION,
    description: "When an ally takes damage, it regains half of that damage. Counts as healing.",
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
  // MNP-14
  {
    name: "Far Threshold",
    kind: "spell",
    school: SPELL_SCHOOLS.MANIPULATION,
    description: "Teleport up to 300 ft to a spot you can picture.",
    targeting: {
      range: 0,
    },
    activation: {
      action: "major_action",
      resource: "mp",
      cost: 8,
    },
    requirements: {
      powerLevel: 4,
    },
  },
  // MNP-15
  {
    name: "Stasis",
    kind: "spell",
    school: SPELL_SCHOOLS.MANIPULATION,
    description: "Paralyzed 1 turn (time freezes around it).",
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
  // MNP-16
  {
    name: "Exile",
    kind: "spell",
    school: SPELL_SCHOOLS.MANIPULATION,
    description: "The target blinks out of reality for 1 turn: incapacitated, and it can't be targeted or harmed.",
    targeting: {
      targetCategory: "creature",
      range: 60,
    },
    effectType: EFFECT_TYPES.CONTROL,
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
      cost: 10,
      concentration: true,
    },
    offensiveStat: STATS.DOMINANCE,
    requirements: {
      powerLevel: 4,
    },
  },
  // MNP-17
  {
    name: "Stolen Moment",
    kind: "spell",
    school: SPELL_SCHOOLS.MANIPULATION,
    description: "Take one extra Major Action now. Doesn't cost Momentum, and it obeys the round-1 rule.",
    targeting: {
      range: 0,
    },
    activation: {
      action: "minor_action",
      resource: "mp",
      cost: 12,
    },
    recharge: "long_rest",
    requirements: {
      powerLevel: 5,
    },
  },
  // MNP-18
  {
    name: "Time Lock",
    kind: "spell",
    school: SPELL_SCHOOLS.MANIPULATION,
    description: "Paralyzed, save-ends (max 2 turns).",
    targeting: {
      targetCategory: "creature",
      range: 60,
    },
    effectType: EFFECT_TYPES.CONTROL,
    conditions: [
      {
        condition: "paralyzed",
        durationType: "turns",
        duration: 2,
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
  // MNP-19
  {
    name: "Collapse",
    kind: "spell",
    school: SPELL_SCHOOLS.MANIPULATION,
    description: "3d10 force. Area becomes difficult terrain.",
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
        damageType: DAMAGE_TYPES.FORCE,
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
  // MNP-20
  {
    name: "Waystone Circle",
    kind: "spell",
    school: SPELL_SCHOOLS.MANIPULATION,
    description: "Utility. Teleport everyone in the circle to a place you know well.",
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
  // CON-05
  {
    name: "Hovering Edge",
    kind: "spell",
    school: SPELL_SCHOOLS.MANIPULATION,
    description: "Summon (no HP; it can't be targeted) for up to 3 turns. Command: 1d6 force (Atk).",
    targeting: {
      range: 30,
    },
    effectType: EFFECT_TYPES.SUMMON,
    healthEffects: [
      {
        direction: "damage",
        diceCount: 1,
        diceSize: 6,
        damageType: DAMAGE_TYPES.FORCE,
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
  // WAR-01
  {
    name: "A Moment Sooner",
    kind: "spell",
    school: SPELL_SCHOOLS.MANIPULATION,
    description: "+2 Evasion against the triggering attack",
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
  // WAR-02
  {
    name: "Ward",
    kind: "spell",
    school: SPELL_SCHOOLS.MANIPULATION,
    description: "Buff. Resistance to one damage type of your choice for 10 minutes",
    targeting: {
      range: 5,
    },
    effectType: EFFECT_TYPES.BUFF,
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
  // WAR-06
  {
    name: "Unweave",
    kind: "spell",
    school: SPELL_SCHOOLS.MANIPULATION,
    description: "End one spell or enchantment on a creature or object",
    targeting: {
      targetCategory: "creature",
      range: 60,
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
  // WAR-08
  {
    name: "Unwritten",
    kind: "spell",
    school: SPELL_SCHOOLS.MANIPULATION,
    description: "A creature casting a spell saves (d20 + Resolve vs. your DC) or the spell fails",
    targeting: {
      targetCategory: "creature",
      range: 60,
    },
    activation: {
      action: "reaction",
      resource: "mp",
      cost: 8,
    },
    offensiveStat: STATS.DOMINANCE,
    requirements: {
      powerLevel: 4,
    },
  },
  // WAR-09
  {
    name: "Pane of Force",
    kind: "spell",
    school: SPELL_SCHOOLS.MANIPULATION,
    description: "Utility. An invisible wall nothing passes through for 3 turns",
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
      cost: 9,
      concentration: true,
    },
    requirements: {
      powerLevel: 4,
    },
  },
  // WAR-10
  {
    name: "Aegis Dome",
    kind: "spell",
    school: SPELL_SCHOOLS.MANIPULATION,
    description: "Buff. Allies inside take 3 less damage from each hit for 3 turns",
    targeting: {
      targetCategory: "point",
      range: 0,
      shape: "sphere",
      size: 15,
    },
    effectType: EFFECT_TYPES.BUFF,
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
  // WAR-11
  {
    name: "Null Circle",
    kind: "spell",
    school: SPELL_SCHOOLS.MANIPULATION,
    description: "Spells, granted powers and enchantments don't work inside. Masterwork and runes still do.",
    targeting: {
      targetCategory: "point",
      range: 0,
      shape: "sphere",
      size: 10,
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
  // MNP-21
  {
    name: "Quicken Step",
    kind: "spell",
    school: SPELL_SCHOOLS.MANIPULATION,
    description: "Utility. +5 ft movement this turn.",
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
  // MNP-22
  {
    name: "Hasten Decay",
    kind: "spell",
    school: SPELL_SCHOOLS.MANIPULATION,
    description: "1d8 necrotic. A moment of years passes in your touch.",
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
  // MNP-23
  {
    name: "Fast Forward",
    kind: "spell",
    school: SPELL_SCHOOLS.MANIPULATION,
    description: "Buff. For 3 turns, you can move twice your speed with one Minor Action.",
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
  // MNP-24
  {
    name: "Hold the Hour",
    kind: "spell",
    school: SPELL_SCHOOLS.MANIPULATION,
    description: "When a creature starts its turn, it saves or its turn moves to the end of the round.",
    targeting: {
      targetCategory: "creature",
      range: 60,
    },
    activation: {
      action: "reaction",
      resource: "mp",
      cost: 3,
    },
    offensiveStat: STATS.DOMINANCE,
    requirements: {
      powerLevel: 1,
    },
  },
  // MNP-25
  {
    name: "Precognition",
    kind: "spell",
    school: SPELL_SCHOOLS.MANIPULATION,
    description: "Buff. +1 Evasion for 3 turns. You see the blow a moment early.",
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
  // MNP-26
  {
    name: "Stiffen Joints",
    kind: "spell",
    school: SPELL_SCHOOLS.MANIPULATION,
    description: "Debuff. −2 Evasion, save-ends (max 3 turns), as years settle into its joints",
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
  // MNP-27
  {
    name: "Moment of Clarity",
    kind: "spell",
    school: SPELL_SCHOOLS.MANIPULATION,
    description: "When an ally is about to be hit or caught in an area, it moves up to half its speed first. If that takes it out of reach or out of the area, the attack misses it.",
    targeting: {
      range: 60,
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
  // MNP-28
  {
    name: "Echo Bolt",
    kind: "spell",
    school: SPELL_SCHOOLS.MANIPULATION,
    description: "2d6 force now and 2d6 force at the start of your next turn (the echo needs no roll; Might applies once)",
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
        damageType: DAMAGE_TYPES.FORCE,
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
  // MNP-29
  {
    name: "Freeze Frame",
    kind: "spell",
    school: SPELL_SCHOOLS.MANIPULATION,
    description: "When a creature starts to move or use a power, it saves or is stunned 1 turn. No damage.",
    targeting: {
      targetCategory: "creature",
      range: 60,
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
      action: "reaction",
      resource: "mp",
      cost: 8,
    },
    offensiveStat: STATS.DOMINANCE,
    requirements: {
      powerLevel: 4,
    },
  },
  // MNP-30
  {
    name: "Mire of Hours",
    kind: "spell",
    school: SPELL_SCHOOLS.MANIPULATION,
    description: "Debuff. Each creature loses its Minor Action and takes −2 Evasion, save-ends (max 3 turns).",
    targeting: {
      targetCategory: "point",
      range: 90,
      shape: "sphere",
      size: 20,
    },
    effectType: EFFECT_TYPES.DEBUFF,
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
  // MNP-31
  {
    name: "Rapid Aging",
    kind: "spell",
    school: SPELL_SCHOOLS.MANIPULATION,
    description: "2d8 necrotic and −2 Might, save-ends (max 3 turns)",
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
        damageType: DAMAGE_TYPES.NECROTIC,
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
  // MNP-32
  {
    name: "Timeless Ward",
    kind: "spell",
    school: SPELL_SCHOOLS.MANIPULATION,
    description: "One willing ally steps out of time for up to 2 turns: it's immune to damage and conditions, but it can't act or be targeted. You can end it early on your turn.",
    targeting: {
      range: 30,
    },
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
  // MNP-33
  {
    name: "Hour of Dust",
    kind: "spell",
    school: SPELL_SCHOOLS.MANIPULATION,
    description: "3d10 necrotic as years pass in seconds",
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
        damageType: DAMAGE_TYPES.NECROTIC,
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
  // MNP-34
  {
    name: "Cast Lots",
    kind: "spell",
    school: SPELL_SCHOOLS.MANIPULATION,
    description: "Utility. Cast lots over a choice in front of you (two doors, two paths). Learn which one the lots favor: the one with less immediate danger, as far as the GM knows.",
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
  // MNP-35
  {
    name: "Mark of Misfortune",
    kind: "spell",
    school: SPELL_SCHOOLS.MANIPULATION,
    description: "Debuff. −1 on every d20 roll, save-ends (max 3 turns)",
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
  // MNP-36
  {
    name: "Blessing of Chance",
    kind: "spell",
    school: SPELL_SCHOOLS.MANIPULATION,
    description: "Buff. +1 on d20 rolls until the end of your next turn",
    targeting: {
      range: 30,
    },
    effectType: EFFECT_TYPES.BUFF,
    activation: {
      action: "major_action",
      resource: "mp",
      cost: 3,
    },
    requirements: {
      powerLevel: 1,
    },
  },
  // MNP-37
  {
    name: "Heads or Tails",
    kind: "spell",
    school: SPELL_SCHOOLS.MANIPULATION,
    description: "2d6 force. Then flip a coin (d2): heads, the target takes +1d6; tails, you take 1d6 force.",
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
        damageType: DAMAGE_TYPES.FORCE,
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
    },
  },
  // MNP-38
  {
    name: "Fated Strike",
    kind: "spell",
    school: SPELL_SCHOOLS.MANIPULATION,
    description: "Buff. An ally's next attack roll before the end of its next turn is rolled twice, and it keeps the higher.",
    targeting: {
      range: 30,
    },
    effectType: EFFECT_TYPES.BUFF,
    activation: {
      action: "minor_action",
      resource: "mp",
      cost: 5,
    },
    requirements: {
      powerLevel: 3,
    },
  },
  // MNP-39
  {
    name: "Unlucky Day",
    kind: "spell",
    school: SPELL_SCHOOLS.MANIPULATION,
    description: "Debuff. A d20 roll of 1–3 by the target counts as a natural 1, save-ends (max 3 turns).",
    targeting: {
      targetCategory: "creature",
      range: 60,
    },
    effectType: EFFECT_TYPES.DEBUFF,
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
  // MNP-40
  {
    name: "Thread Cut",
    kind: "spell",
    school: SPELL_SCHOOLS.MANIPULATION,
    description: "4d8 force. If it misses, roll the attack again at the start of your next turn.",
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
        damageType: DAMAGE_TYPES.FORCE,
      },
    ],
    activation: {
      action: "major_action",
      resource: "mp",
      cost: 9,
    },
    offensiveStat: STATS.ACCURACY,
    requirements: {
      powerLevel: 4,
    },
  },
  // MNP-41
  {
    name: "Weave of Fate",
    kind: "spell",
    school: SPELL_SCHOOLS.MANIPULATION,
    description: "Swap the results of two d20 rolls made this round by creatures you can see.",
    targeting: {
      range: 60,
    },
    activation: {
      action: "reaction",
      resource: "mp",
      cost: 8,
    },
    recharge: "short_rest",
    requirements: {
      powerLevel: 4,
    },
  },
  // MNP-42
  {
    name: "Wheel of Fortune",
    kind: "spell",
    school: SPELL_SCHOOLS.MANIPULATION,
    description: "Each enemy that fails rolls a d6: 1–2, stunned 1 turn; 3–5, 3d10 force; 6, nothing. Each ally in the area gets +1 on its next d20 roll.",
    targeting: {
      targetCategory: "point",
      range: 60,
      shape: "sphere",
      size: 20,
    },
    effectType: EFFECT_TYPES.DAMAGE,
    healthEffects: [
      {
        direction: "damage",
        diceCount: 3,
        diceSize: 10,
        damageType: DAMAGE_TYPES.FORCE,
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
      cost: 14,
    },
    offensiveStat: STATS.DOMINANCE,
    requirements: {
      powerLevel: 5,
    },
  },
  // MNP-43
  {
    name: "Fate Written",
    kind: "spell",
    school: SPELL_SCHOOLS.MANIPULATION,
    description: "Name a number from 2 to 19. The target's d20 rolls become that number (no natural 1 or 20), save-ends (max 3 turns).",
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
  // MNP-44
  {
    name: "Feel the Current",
    kind: "spell",
    school: SPELL_SCHOOLS.MANIPULATION,
    description: "Utility. Until the end of your turn, sense every active spell, enchantment and magic item within 30 ft, and the school of each.",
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
  // MNP-45
  {
    name: "Read the Omens",
    kind: "spell",
    school: SPELL_SCHOOLS.MANIPULATION,
    description: "Utility. Ask whether one course of action in the next hour bodes well, ill, both or neither. The GM answers truthfully as far as they know.",
    targeting: {
      range: 0,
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
  // MNP-46
  {
    name: "Appraise the Work",
    kind: "spell",
    school: SPELL_SCHOOLS.MANIPULATION,
    description: "Utility. Learn an item's qualities, enchantments, runes, curse and charges, or which spell is affecting a creature.",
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
  // MNP-47
  {
    name: "Fray",
    kind: "spell",
    school: SPELL_SCHOOLS.MANIPULATION,
    description: "1d6 force, and one spell buff on the target ends.",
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
        damageType: DAMAGE_TYPES.FORCE,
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
  // MNP-48
  {
    name: "Folded Pocket",
    kind: "spell",
    school: SPELL_SCHOOLS.MANIPULATION,
    description: "Utility. A bag, box or pouch holds four times as much for 8 hours, with no extra weight.",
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
  // MNP-49
  {
    name: "Shortened Miles",
    kind: "spell",
    school: SPELL_SCHOOLS.MANIPULATION,
    description: "Utility. For 8 hours of travel, the group covers half again as much ground without tiring.",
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
  // MNP-50
  {
    name: "Hold the Spell",
    kind: "spell",
    school: SPELL_SCHOOLS.MANIPULATION,
    description: "When a creature casts a spell, it saves or the spell goes off at the end of the round instead of now.",
    targeting: {
      targetCategory: "creature",
      range: 60,
    },
    activation: {
      action: "reaction",
      resource: "mp",
      cost: 5,
    },
    offensiveStat: STATS.DOMINANCE,
    requirements: {
      powerLevel: 3,
    },
  },
  // MNP-51
  {
    name: "Closed Door",
    kind: "spell",
    school: SPELL_SCHOOLS.MANIPULATION,
    description: "Buff. Pick a school. For 1 hour, the target gets +2 on saves against that school's spells, and that school's attack spells take −2 against it.",
    targeting: {
      range: 5,
    },
    effectType: EFFECT_TYPES.BUFF,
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
  // MNP-52
  {
    name: "Hidden Room",
    kind: "spell",
    school: SPELL_SCHOOLS.MANIPULATION,
    description: "Utility. Open a door into a 10 ft room folded out of space, for 8 hours. Only creatures you allow can enter.",
    targeting: {
      range: 5,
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
  // MNP-53
  {
    name: "Homeward Knot",
    kind: "spell",
    school: SPELL_SCHOOLS.MANIPULATION,
    description: "Utility. Tie a knot in space where you stand. Within the next day, as a Major Action, you and one willing ally return to it from up to 1 mile away.",
    targeting: {
      range: 0,
    },
    effectType: EFFECT_TYPES.UTILITY,
    activation: {
      action: "major_action",
      resource: "mp",
      cost: 5,
    },
    recharge: "daily",
    requirements: {
      powerLevel: 3,
    },
  },
  // MNP-54
  {
    name: "Lay a Curse",
    kind: "spell",
    school: SPELL_SCHOOLS.MANIPULATION,
    description: "Utility. Curse an object for a week. The next creature to take it without your leave is under Mark of Misfortune for 1 day, with no save.",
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
  // MNP-55
  {
    name: "Lift the Curse",
    kind: "spell",
    school: SPELL_SCHOOLS.MANIPULATION,
    description: "End one curse on a creature. Or quiet a cursed item for 1 day: its twist stops, and so does its power.",
    targeting: {
      range: 5,
    },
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
  // MNP-56
  {
    name: "Thread Reading",
    kind: "spell",
    school: SPELL_SCHOOLS.MANIPULATION,
    description: "Utility. Ask one question about a person, place or thing, and get a short, true, cryptic answer.",
    targeting: {
      range: 0,
    },
    effectType: EFFECT_TYPES.UTILITY,
    activation: {
      action: "major_action",
      resource: "mp",
      cost: 9,
      ritual: true,
      castTime: 1,
    },
    recharge: "daily",
    requirements: {
      powerLevel: 4,
    },
  },
  // MNP-57
  {
    name: "Folded Road",
    kind: "spell",
    school: SPELL_SCHOOLS.MANIPULATION,
    description: "Utility. Fold a day's journey into an hour, along a road or path you've traveled before.",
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
  // MNP-58
  {
    name: "Bind a Spell",
    kind: "spell",
    school: SPELL_SCHOOLS.MANIPULATION,
    description: "Utility. Store one T1 or T2 spell you know in an object for up to a week. Whoever holds it can release it once as a Major Action, using your stats.",
    targeting: {
      range: 5,
    },
    effectType: EFFECT_TYPES.UTILITY,
    activation: {
      action: "major_action",
      ritual: true,
      castTime: 1,
    },
    requirements: {
      powerLevel: 4,
    },
  },
  // MNP-59
  {
    name: "Turn the Spell",
    kind: "spell",
    school: SPELL_SCHOOLS.MANIPULATION,
    description: "When a single-target spell targets you, its caster saves or the spell targets the caster instead.",
    targeting: {
      targetCategory: "creature",
      range: 0,
    },
    activation: {
      action: "reaction",
      resource: "mp",
      cost: 10,
    },
    recharge: "long_rest",
    offensiveStat: STATS.DOMINANCE,
    requirements: {
      powerLevel: 4,
    },
  },
  // MNP-60
  {
    name: "Last Bastion",
    kind: "spell",
    school: SPELL_SCHOOLS.MANIPULATION,
    description: "Until your next turn, you resist all damage and allies within 10 ft resist the first hit each takes",
    targeting: {
      range: 0,
    },
    activation: {
      action: "minor_action",
    },
    recharge: "long_rest",
    requirements: {
      powerLevel: 5,
    },
  },
  // MNP-61
  {
    name: "Ki Burst",
    kind: "spell",
    school: SPELL_SCHOOLS.MANIPULATION,
    description: "Move 10 ft. Attacks against you take −2 until your next turn.",
    targeting: {
      range: 0,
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
  // MNP-62
  {
    name: "Shadowstep",
    kind: "spell",
    school: SPELL_SCHOOLS.MANIPULATION,
    description: "Teleport from one patch of dim light or darkness to another within 30 ft",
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
  // MNP-63
  {
    name: "Raw Surge",
    kind: "spell",
    school: SPELL_SCHOOLS.MANIPULATION,
    description: "1d8 force. On a natural 1 you take 1d4 force.",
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
  // MNP-64
  {
    name: "Wild Surge",
    kind: "spell",
    school: SPELL_SCHOOLS.MANIPULATION,
    description: "2d8. Roll a d8 for the type (unstable table).",
    targeting: {
      targetCategory: "point",
      range: 60,
      shape: "sphere",
      size: 15,
    },
    effectType: EFFECT_TYPES.DAMAGE,
    // No damageType: the type is rolled on each cast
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
      cost: 6,
    },
    offensiveStat: STATS.DOMINANCE,
    requirements: {
      powerLevel: 3,
    },
  },
  // MNP-65
  {
    name: "Twist the Thread",
    kind: "spell",
    school: SPELL_SCHOOLS.MANIPULATION,
    description: "When a creature you can see rolls a natural 20, it counts as a 10 instead",
    targeting: {
      range: 60,
    },
    activation: {
      action: "reaction",
      resource: "mp",
      cost: 5,
    },
    recharge: "short_rest",
    requirements: {
      powerLevel: 3,
    },
  },
];
