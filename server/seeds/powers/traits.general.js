// General traits (sections 4.1 to 4.5 and 4.9), generated from docs/design/POWER_CATALOG.md.
// The comment above each power is its catalog ID. Links (grantedPowers,
// requirements.requiredTraits) and conditions hold names here; power.seed.js
// swaps them for _ids.
import {
  STATS,
  DAMAGE_TYPES,
  EFFECT_TYPES,
  TRAIT_DISCIPLINES,
} from "../../shared/constants/constants.js";

export const traitsGeneral = [
  // TRT-01
  {
    name: "Hold the Line",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.PROTECTION,
    description: "Opportunity attack: when an enemy leaves your reach, use your Reaction to make an at-will technique against it. On a hit, its movement drops to 0.",
    targeting: {
      targetCategory: "creature",
    },
    activation: {
      action: "reaction",
    },
    offensiveStat: STATS.ACCURACY,
    requirements: {
      powerLevel: 1,
    },
  },
  // TRT-02
  {
    name: "Challenger's Mark",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.PROTECTION,
    description: "Minor Action: mark one creature within 30 ft until you mark another. It takes −2 Accuracy against anyone but you. If it hits someone else, you can use your Reaction to make an at-will technique against it, if it's in your reach.",
    requirements: {
      powerLevel: 1,
    },
  },
  // TRT-03
  {
    name: "Shield Wall",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.PROTECTION,
    description: "Intercept: when an ally within 5 ft is hit, use your Reaction to take the hit instead. Your Resilience and affinities apply.",
    requirements: {
      powerLevel: 1,
    },
  },
  // TRT-04
  {
    name: "Oathbound Guard",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.PROTECTION,
    description: "When an ally within 10 ft makes a save, use your Reaction to give it +2 Resolve",
    requirements: {
      powerLevel: 1,
    },
  },
  // TRT-05
  {
    name: "Bloodied Fury",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.PROTECTION,
    description: "When an enemy within 5 ft of you hits an ally, it takes −2 Evasion against you until the end of your next turn",
    requirements: {
      powerLevel: 1,
    },
  },
  // TRT-06
  {
    name: "Immovable",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.FORTITUDE,
    description: "You can't be pushed, pulled or knocked prone against your will",
    requirements: {
      powerLevel: 2,
    },
  },
  // TRT-07
  {
    name: "Martyr's Resolve",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.PROTECTION,
    description: "When you use Shield Wall, you take half the damage after Resilience",
    requirements: {
      powerLevel: 4,
    },
  },
  // TRT-08
  {
    name: "Battle-Ready",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.FURY,
    description: "Start combat with 1 Momentum",
    requirements: {
      powerLevel: 1,
    },
  },
  // TRT-09
  {
    name: "Simmering",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.FURY,
    description: "Keep up to 1 Momentum after combat",
    requirements: {
      powerLevel: 1,
    },
  },
  // TRT-10
  {
    name: "Warlord's Tempo",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.FURY,
    description: "Start combat with 2 Momentum",
    requirements: {
      powerLevel: 2,
    },
  },
  // TRT-11
  {
    name: "Unbroken Rhythm",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.FURY,
    description: "Keep up to 2 Momentum after combat",
    requirements: {
      powerLevel: 2,
    },
  },
  // TRT-12
  {
    name: "Avalanche",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.FURY,
    description: "Start combat with 3 Momentum",
    requirements: {
      powerLevel: 3,
    },
  },
  // TRT-13
  {
    name: "Bloodrush",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.FURY,
    description: "+1 Momentum when you down a creature (once per round)",
    requirements: {
      powerLevel: 1,
    },
  },
  // TRT-14
  {
    name: "Killer's Precision",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.PRECISION,
    description: "+1 Momentum on a confirmed crit (once per round)",
    requirements: {
      powerLevel: 2,
    },
  },
  // TRT-15
  {
    name: "Second Breath",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.FORTITUDE,
    description: "+1 Momentum when you rally successfully",
    requirements: {
      powerLevel: 1,
    },
  },
  // TRT-16
  {
    name: "Counterflow",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.CUNNING,
    description: "+1 Momentum when an enemy's attack misses you (once per round)",
    requirements: {
      powerLevel: 2,
    },
  },
  // TRT-17
  {
    name: "Spell Rhythm",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.SPELLCRAFT,
    description: "+1 Momentum when an enemy fails a save against your spell and is downed by it (once per round)",
    requirements: {
      powerLevel: 2,
    },
  },
  // TRT-18
  {
    name: "Tactical Mind",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.PROTECTION,
    description: "Once per fight, give 1 of your Momentum to an ally within 30 ft as a Minor Action",
    requirements: {
      powerLevel: 3,
    },
  },
  // TRT-19
  {
    name: "Improved Critical",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.PRECISION,
    description: "Threat margin 8 on attack rolls. Doesn't stack with Keen.",
    requirements: {
      powerLevel: 3,
    },
  },
  // TRT-20
  {
    name: "Opportunist",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.PRECISION,
    description: "When an enemy within your reach is hit by an ally's melee attack, use your Reaction to make an at-will technique against it",
    requirements: {
      powerLevel: 2,
    },
  },
  // TRT-21
  {
    name: "Dual Wielder",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.PRECISION,
    description: "After a light technique, use your Minor Action for Twin Cut with your off-hand light weapon, at 1d4 once",
    requirements: {
      powerLevel: 1,
    },
  },
  // TRT-22
  {
    name: "Deadeye",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.PRECISION,
    description: "Your ranged techniques ignore half cover, and three-quarters cover counts as half",
    requirements: {
      powerLevel: 1,
    },
  },
  // TRT-23
  {
    name: "Quickdraw",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.CUNNING,
    description: "+2 Initiative. Drawing or stowing a weapon is free.",
    requirements: {
      powerLevel: 1,
    },
  },
  // TRT-24
  {
    name: "Thick Skin",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.FORTITUDE,
    description: "+1 Resilience against persistent damage ticks (normally they ignore Resilience)",
    requirements: {
      powerLevel: 1,
    },
  },
  // TRT-25
  {
    name: "Evasive Reflex",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.CUNNING,
    description: "Once per round, when an attack would hit you, it must beat your Evasion by 2 instead (no Reaction needed)",
    requirements: {
      powerLevel: 1,
    },
  },
  // TRT-26
  {
    name: "Last Stand",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.FURY,
    description: "After you rally, +2 Might until the end of the fight",
    requirements: {
      powerLevel: 3,
    },
  },
  // TRT-27
  {
    name: "Undying",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.FORTITUDE,
    description: "You can rally twice per fight. Breaks GB-18 on purpose, so it's a capstone only.",
    requirements: {
      powerLevel: 5,
    },
  },
  // TRT-28
  {
    name: "Spell Sniper",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.PRECISION,
    description: "Your single-target spells have double range and ignore half cover",
    requirements: {
      powerLevel: 2,
    },
  },
  // TRT-29
  {
    name: "Focused Mind",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.SPELLCRAFT,
    description: "+2 on concentration saves",
    requirements: {
      powerLevel: 1,
    },
  },
  // TRT-30
  {
    name: "Lingering Hex",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.SPELLCRAFT,
    description: "Your debuffs' repeat saves get +1 per repeat instead of +2",
    requirements: {
      powerLevel: 2,
    },
  },
  // TRT-31
  {
    name: "Psychic Static",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.SPELLCRAFT,
    description: "Once per round, the first creature to fail a save against you takes 1d4 psychic",
    requirements: {
      powerLevel: 3,
    },
  },
  // TRT-32
  {
    name: "Brawler",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.FURY,
    description: "Your unarmed strikes count as a light, blunt weapon for techniques",
    requirements: {
      powerLevel: 1,
    },
  },
  // TRT-33
  {
    name: "Elemental Focus",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.SPELLCRAFT,
    description: "Pick one damage type. Your spells of that type deal +1 damage per die.",
    requirements: {
      powerLevel: 1,
    },
  },
  // TRT-34
  {
    name: "Overwhelm",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.SPELLCRAFT,
    description: "When a target saves against your area spell, it takes 1 damage per die anyway (a chip, not half)",
    requirements: {
      powerLevel: 4,
    },
  },
  // TRT-35
  {
    name: "Relentless Pursuit",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.PRECISION,
    description: "Your Quarry can't benefit from invisible against you, and you always know its direction within 1 mile",
    requirements: {
      powerLevel: 2,
    },
  },
  // TRT-61
  {
    name: "Swift Technique",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.PRECISION,
    description: "Pick one T0 or T1 technique you know. Once per round, you can use it as a Minor Action instead of a Major Action.",
    requirements: {
      powerLevel: 3,
    },
  },
  // TRT-62
  {
    name: "Quickened Casting",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.SPELLCRAFT,
    description: "Once per short rest, cast a T1 or T2 spell as a Minor Action instead of a Major Action",
    requirements: {
      powerLevel: 4,
    },
  },
  // TRT-36
  {
    name: "Blood Magic",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.SPELLCRAFT,
    description: "You can pay any spell's MP cost with HP, 1 for 1",
    requirements: {
      powerLevel: 1,
    },
  },
  // TRT-37
  {
    name: "Arcane Reservoir",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.SPELLCRAFT,
    description: "+5 mpMax",
    requirements: {
      powerLevel: 1,
    },
  },
  // TRT-38
  {
    name: "Ritualist",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.SPELLCRAFT,
    description: "Rituals take 5 minutes instead of 10",
    requirements: {
      powerLevel: 1,
    },
  },
  // TRT-39
  {
    name: "Healer's Hands",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.SPELLCRAFT,
    description: "Your healing powers heal +1 per die",
    requirements: {
      powerLevel: 1,
    },
  },
  // TRT-41
  {
    name: "Patron's Gift",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.BINDING,
    description: "grantedPowers: one pact spell of your choice: Pact Bolt, Patron's Wrath, Blood Price, Infernal Bargain or Ill Omen. You can swap it on a long rest.",
    requirements: {
      powerLevel: 1,
    },
  },
  // TRT-42
  {
    name: "Witch's Familiar",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.BINDING,
    description: "grantedPowers: Familiar, cast for free once per long rest. You can deliver touch spells through it.",
    requirements: {
      powerLevel: 1,
    },
    grantedPowers: ["Familiar", "Familiar"],
  },
  // TRT-43
  {
    name: "Soulbond",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.BINDING,
    description: "Your summons use your Resolve for saves and gain +5 HP",
    requirements: {
      powerLevel: 3,
    },
  },
  // TRT-44
  {
    name: "Twin Bind",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.BINDING,
    description: "You can keep two summon spells' concentration up at once",
    requirements: {
      powerLevel: 4,
    },
  },
  // TRT-45
  {
    name: "Efficient Caster",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.SPELLCRAFT,
    description: "Once per short rest, cast a T1 spell for 0 MP",
    requirements: {
      powerLevel: 3,
    },
  },
  // TRT-46
  {
    name: "Mind Over Pain",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.FORTITUDE,
    description: "When you take damage, spend 2 MP to reduce it by 3",
    requirements: {
      powerLevel: 3,
    },
  },
  // TRT-47
  {
    name: "Misdirector",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.CUNNING,
    description: "The first time each fight you'd be targeted by an attack, the attacker takes −2 Accuracy on it",
    requirements: {
      powerLevel: 1,
    },
  },
  // TRT-48
  {
    name: "Darksight",
    kind: "trait",
    description: "See in darkness out to 60 ft",
    requirements: {
      powerLevel: 1,
    },
  },
  // TRT-49
  {
    name: "Amphibious",
    kind: "trait",
    description: "Breathe underwater and swim at normal speed (description-only, like flight)",
    requirements: {
      powerLevel: 1,
    },
  },
  // TRT-50
  {
    name: "Stonecunning",
    kind: "trait",
    description: "+2 on checks about stonework and underground paths (counts as one skill rank toward the cap)",
    requirements: {
      powerLevel: 1,
    },
  },
  // TRT-51
  {
    name: "Fey Step",
    kind: "trait",
    description: "grantedPowers: Fold Step, once per short rest, free",
    requirements: {
      powerLevel: 1,
    },
    grantedPowers: ["Fold Step"],
  },
  // TRT-52
  {
    name: "Ancestral Fury",
    kind: "trait",
    description: "Once per fight, when you're hit, your next damaging power deals +1d6",
    requirements: {
      powerLevel: 1,
    },
  },
  // TRT-53
  {
    name: "Hardy",
    kind: "trait",
    description: "+2 on saves against poisoned",
    requirements: {
      powerLevel: 1,
    },
  },
  // TRT-54
  {
    name: "Iron Lungs",
    kind: "trait",
    description: "Hold your breath for 10 minutes. Gases and clouds affect you on a natural 1 only.",
    requirements: {
      powerLevel: 1,
    },
  },
  // TRT-55
  {
    name: "Keen Senses",
    kind: "trait",
    description: "You can't be surprised while conscious",
    requirements: {
      powerLevel: 1,
    },
  },
  // TRT-56
  {
    name: "Street Rat",
    kind: "trait",
    description: "Once per day, find a safe place to hide or sleep in any town",
    requirements: {
      powerLevel: 1,
    },
  },
  // TRT-57
  {
    name: "Veteran",
    kind: "trait",
    description: "Once per fight, reroll your Initiative and use either roll",
    requirements: {
      powerLevel: 1,
    },
  },
  // TRT-58
  {
    name: "Scholar",
    kind: "trait",
    description: "Once per session, ask the GM one factual question about history or lore",
    requirements: {
      powerLevel: 1,
    },
  },
  // TRT-59
  {
    name: "Temple Raised",
    kind: "trait",
    description: "grantedPowers: Mend as a ritual only",
    requirements: {
      powerLevel: 1,
    },
    grantedPowers: ["Mend"],
  },
  // TRT-60
  {
    name: "Wanderer",
    kind: "trait",
    description: "Your party can travel at a fast pace without penalties",
    requirements: {
      powerLevel: 1,
    },
  },
  // TRT-260
  {
    name: "Dodge",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.CUNNING,
    description: "Attacks against you take −5 until your next turn",
    targeting: {
      range: 0,
    },
    activation: {
      action: "major_action",
    },
    requirements: {
      powerLevel: 1,
    },
  },
  // TRT-261
  {
    name: "Brace",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.FORTITUDE,
    description: "+1 Resilience until your next turn",
    targeting: {
      range: 0,
    },
    activation: {
      action: "minor_action",
    },
    requirements: {
      powerLevel: 1,
    },
  },
  // TRT-262
  {
    name: "Second Wind",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.FORTITUDE,
    description: "Heal 1d6 + your level",
    targeting: {
      range: 0,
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
    },
    recharge: "short_rest",
    requirements: {
      powerLevel: 1,
    },
  },
  // TRT-263
  {
    name: "Defensive Stance",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.FORTITUDE,
    description: "Stance. +2 Resilience and −2 Accuracy.",
    targeting: {
      range: 0,
    },
    activation: {
      action: "minor_action",
    },
    requirements: {
      powerLevel: 1,
    },
  },
  // TRT-264
  {
    name: "Reckless Stance",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.FURY,
    description: "Stance. +2 Might and −2 Evasion.",
    targeting: {
      range: 0,
    },
    activation: {
      action: "minor_action",
    },
    requirements: {
      powerLevel: 1,
    },
  },
  // TRT-265
  {
    name: "Iron Will",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.FORTITUDE,
    description: "+2 on a save you're about to make",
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
  // TRT-266
  {
    name: "Sprint",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.CUNNING,
    description: "Move twice your speed this turn",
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
  // TRT-267
  {
    name: "Unstoppable",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.FORTITUDE,
    description: "End grappled, restrained or prone on yourself, then move 10 ft",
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
  // TRT-268
  {
    name: "Bulwark Stance",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.PROTECTION,
    description: "Stance. Allies within 5 ft of you get +1 Evasion. Your movement is halved.",
    targeting: {
      range: 0,
    },
    activation: {
      action: "minor_action",
    },
    requirements: {
      powerLevel: 3,
    },
  },
  // TRT-269
  {
    name: "Indomitable",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.FORTITUDE,
    description: "Reroll a failed save",
    targeting: {
      range: 0,
    },
    activation: {
      action: "reaction",
    },
    recharge: "long_rest",
    requirements: {
      powerLevel: 4,
    },
  },
  // TRT-270
  {
    name: "Sleight",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.CUNNING,
    description: "Utility. Plant, palm or swap a small object",
    targeting: {
      range: 5,
    },
    effectType: EFFECT_TYPES.UTILITY,
    activation: {
      action: "minor_action",
    },
    requirements: {
      powerLevel: 1,
    },
  },
  // TRT-271
  {
    name: "Uncanny Escape",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.CUNNING,
    description: "When you fail a save against an area, move 10 ft first. If you leave the area, the effect misses you.",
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
  // TRT-272
  {
    name: "Overcharge",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.SPELLCRAFT,
    description: "Your next spell this turn gets +1 to its save DC",
    targeting: {
      range: 0,
    },
    activation: {
      action: "minor_action",
      resource: "hp",
      cost: 2,
    },
    requirements: {
      powerLevel: 1,
    },
  },
  // TRT-273
  {
    name: "Versatile",
    kind: "trait",
    description: "You have 1 extra skill rank to spend",
    bonusSkillRanks: 1,
    requirements: {
      powerLevel: 1,
    },
  },
  // TRT-274
  {
    name: "Dragon Breath",
    kind: "trait",
    description:
      "Breathe fire in a 15 ft cone. Each creature in it saves or takes 2d6 fire damage.",
    targeting: {
      targetCategory: "point",
      shape: "cone",
      size: 15,
    },
    effectType: EFFECT_TYPES.DAMAGE,
    healthEffects: [
      {
        direction: "damage",
        damageType: DAMAGE_TYPES.FIRE,
        diceCount: 2,
        diceSize: 6,
      },
    ],
    activation: {
      action: "major_action",
    },
    recharge: "long_rest",
    offensiveStat: STATS.DOMINANCE,
    requirements: {
      powerLevel: 1,
    },
  },
  // TRT-275
  {
    name: "Noble Bearing",
    kind: "trait",
    description:
      "Once per session, gain an audience or a night's lodging with someone of rank",
    requirements: {
      powerLevel: 1,
    },
  },
  // TRT-276
  {
    name: "Handy",
    kind: "trait",
    description: "Repair one broken nonmagical item during a short rest",
    requirements: {
      powerLevel: 1,
    },
  },
];
