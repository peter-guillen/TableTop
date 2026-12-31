// Profession traits: cores, paths and path tracks (sections 4.6 to 4.8), generated from docs/design/POWER_CATALOG.md.
// The comment above each power is its catalog ID. Links (grantedPowers,
// requirements.requiredTraits) and conditions hold names here; power.seed.js
// swaps them for _ids.
import {
  STATS,
  DAMAGE_TYPES,
  EFFECT_TYPES,
  TRAIT_DISCIPLINES,
} from "../../shared/constants/constants.js";

export const traitsProfessions = [
  // TRT-63
  {
    name: "Arsenal",
    kind: "trait",
    description: "You can keep up to 3 weapons ready (held, sheathed or slung). Once per turn, swapping your held weapon for a ready one is free. You're proficient with every weapon property.",
    requirements: {
      powerLevel: 1,
    },
  },
  // TRT-64
  {
    name: "Weapon Flow",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.FURY,
    description: "When you use a technique with a different weapon than the last technique you used this fight, gain 1 Momentum. Once per round.",
    requirements: {
      powerLevel: 1,
    },
  },
  // TRT-65
  {
    name: "Battle-Hardened",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.FORTITUDE,
    description: "You catch your breath mid-fight, and your fists are weapons too.",
    requirements: {
      powerLevel: 2,
    },
    grantedPowers: ["Second Wind", "Brawler"],
  },
  // TRT-66
  {
    name: "Rolling Steel",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.FURY,
    description: "Weapon Flow also triggers on Reaction techniques (still once per round). Swapping to a ready weapon as part of a Reaction is free.",
    requirements: {
      powerLevel: 3,
    },
  },
  // TRT-67
  {
    name: "Master of Arms",
    kind: "trait",
    description: "When you use a technique, your held weapon also counts as having one property of another weapon you have ready, for deciding which techniques it offers. Riders still come from the held weapon only.",
    requirements: {
      powerLevel: 5,
    },
  },
  // TRT-68
  {
    name: "Formation",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.PROTECTION,
    description: "Your Formation is the area within 5 ft of you. Allies inside it get +1 Evasion (doesn't stack with Bulwark Stance, Bulwark Stance). When an enemy enters or leaves your Formation, you can use your Reaction to make an at-will technique against it. The Knight's tank protection (§11).",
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
  // TRT-69
  {
    name: "Shield Training",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.PROTECTION,
    description: "Anyone can bash with a shield; you're trained to fight with one.",
    requirements: {
      powerLevel: 2,
    },
    grantedPowers: ["Shield Slam", "Challenge"],
  },
  // TRT-70
  {
    name: "Wider Line",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.PROTECTION,
    description: "Your Formation grows to 10 ft. The first ally hit inside it each round takes 2 less damage from that hit.",
    requirements: {
      powerLevel: 3,
    },
  },
  // TRT-71
  {
    name: "Unbreakable Line",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.PROTECTION,
    description: "Allies in your Formation can't be moved or knocked prone against their will. Once per round, a Formation Reaction doesn't spend your Reaction.",
    requirements: {
      powerLevel: 5,
    },
  },
  // TRT-72
  {
    name: "Bear the Burden",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.PROTECTION,
    description: "When an ally within 10 ft is hit by an attack, you take the hit instead; your Resilience and affinities apply. Or, when an ally within 10 ft fails a save against a condition or debuff, you take the effect instead and roll the save again with your own Resolve. Either way, gain 1 Conviction (max 3). The Paladin's tank protection (§11).",
    activation: {
      action: "reaction",
    },
    requirements: {
      powerLevel: 1,
    },
  },
  // TRT-73
  {
    name: "Vows",
    kind: "trait",
    description: "At the start of each fight, swear one vow you know (table below). While it's unbroken, you get its boon. If you break it, you lose the boon and take its penalty for the rest of the fight. You know the first three vows.",
    requirements: {
      powerLevel: 1,
    },
  },
  // TRT-74
  {
    name: "Unbowed",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.FORTITUDE,
    description: "At the start of your turn, you can spend 1 Conviction to end one condition on yourself.",
    requirements: {
      powerLevel: 2,
    },
  },
  // TRT-75
  {
    name: "Heavier Burdens",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.PROTECTION,
    description: "Bear the Burden reaches 30 ft (the burden passes to you; you don't move). Conviction max 5. You learn the last two vows.",
    requirements: {
      powerLevel: 3,
    },
  },
  // TRT-76
  {
    name: "Saint's Endurance",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.FORTITUDE,
    description: "At the start of each of your turns, if your vow is unbroken, gain 1 Conviction. Once per fight, if you're downed while carrying a burden (a condition you took with Bear the Burden, or a hit you took with it this round), your rally roll succeeds automatically. It still counts as your one rally (GB-18).",
    requirements: {
      powerLevel: 5,
    },
  },
  // TRT-77
  {
    name: "Debt",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.FURY,
    description: "Once per round, draw on your broken oath for one of these and add 1 Debt: +1d6 damage on a damaging power you're using; +2 on a d20 roll you just made, before the result is known; reduce damage you're about to take by 1d6; or the creature you just hit saves or is frightened of you for 1 turn. Max Debt 3. At the end of the fight, lose 1d6 HP per Debt (no Resilience). This can drop you to 0 HP but never kills you. Then Debt resets.",
    requirements: {
      powerLevel: 1,
    },
  },
  // TRT-78
  {
    name: "Dread",
    kind: "trait",
    description: "Creatures frightened of you take −1 on saves against your powers.",
    requirements: {
      powerLevel: 1,
    },
  },
  // TRT-79
  {
    name: "Borrowed Time",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.FURY,
    description: "Pay off any amount of Debt now: lose 1d6 HP per Debt paid (no Resilience).",
    activation: {
      action: "minor_action",
    },
    requirements: {
      powerLevel: 2,
    },
    grantedPowers: ["Blood Price"],
  },
  // TRT-80
  {
    name: "Deeper Debt",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.FURY,
    description: "Max Debt 5. Two new draws: your power ignores the target's resistance to its damage type (not immunity); or, once per fight, take an extra Minor Action.",
    requirements: {
      powerLevel: 3,
    },
  },
  // TRT-81
  {
    name: "Debt Collector",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.FURY,
    description: "When a creature frightened of you is downed, cancel 2 Debt.",
    requirements: {
      powerLevel: 5,
    },
  },
  // TRT-82
  {
    name: "Openings",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.PRECISION,
    description: "Once per turn, when you hit with a technique a target that has any condition (from any source), choose one effect: the hit threatens a crit if it beats the target by 8 (doesn't stack with Keen or Improved Critical); the target saves or drops one held weapon, which lands within 5 ft; you take one small item it carries that isn't held; its movement is −10 ft until the end of its next turn; or it bleeds for 1d4 persistent for 2 turns.",
    requirements: {
      powerLevel: 1,
    },
    grantedPowers: ["Feint"],
  },
  // TRT-83
  {
    name: "Tumble",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.CUNNING,
    description: "You can move through enemies' spaces (you can't end your move in one). Climbing costs no extra movement.",
    requirements: {
      powerLevel: 2,
    },
  },
  // TRT-84
  {
    name: "Double Opening",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.PRECISION,
    description: "Once per turn, pick two different Opening effects on one hit.",
    requirements: {
      powerLevel: 3,
    },
  },
  // TRT-85
  {
    name: "Every Weakness",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.PRECISION,
    description: "A creature an ally has hit since the end of your last turn counts as having a condition for Openings.",
    requirements: {
      powerLevel: 5,
    },
  },
  // TRT-86
  {
    name: "The Hunt",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.PRECISION,
    description: "At the end of each of your turns that your Quarry is in sight, you learn the next of these: (1) its Evasion, Resilience and Resolve; (2) its affinities; (3) its weak point: your powers deal +1d6 damage to it (once per turn) for the rest of the fight. Moving the mark starts over.",
    requirements: {
      powerLevel: 1,
    },
    grantedPowers: ["Quarry"],
  },
  // TRT-87
  {
    name: "Fieldcraft",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.CUNNING,
    description: "When a fight starts, before Initiative, prepare one feature within 30 ft of you: cover (a 5 ft spot that gives half cover; you built it, so it's terrain under §6), a snare (a 5 ft square; the first enemy to enter it saves or is restrained 1 turn), or a perch (a 5 ft spot; your ranged powers used from it get +30 ft range). With 10 minutes out of combat, you can prepare it ahead of time.",
    requirements: {
      powerLevel: 1,
    },
  },
  // TRT-88
  {
    name: "Tracker",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.PRECISION,
    description: "+2 on checks to track creatures (counts as one skill rank toward the cap).",
    requirements: {
      powerLevel: 2,
    },
    grantedPowers: ["Relentless Pursuit"],
  },
  // TRT-89
  {
    name: "Seasoned Hunter",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.CUNNING,
    description: "Prepare two Fieldcraft features. What you learn about a Quarry carries into later fights against that same creature.",
    requirements: {
      powerLevel: 3,
    },
  },
  // TRT-90
  {
    name: "Apex Hunter",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.PRECISION,
    description: "When your Quarry is downed, mark a new one with no action and no cost. You already know step 1 about it.",
    requirements: {
      powerLevel: 5,
    },
  },
  // TRT-91
  {
    name: "Spellbook",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.SPELLCRAFT,
    description: "Your spellbook holds every spell you have slotted, plus 2 more. It grows by 1 at L3, L5 and L8 (when you gain spell slots). After a long rest, choose which book spells fill your slots. Out of combat, you can cast a book spell with the Ritual flag as a ritual even if it isn't slotted.",
    requirements: {
      powerLevel: 1,
    },
  },
  // TRT-92
  {
    name: "Glyphs",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.SPELLCRAFT,
    description: "When you cast a spell, you can write one glyph into it (table below). Each glyph adds its MP to the spell's cost, so a glyph on an at-will spell makes it a costed spell. The same glyph can't go into one spell twice. You know Extend and Widen.",
    requirements: {
      powerLevel: 1,
    },
  },
  // TRT-93
  {
    name: "Scribe",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.SPELLCRAFT,
    description: "Copy a spell into your book from a scroll or a willing caster, 1 hour per tier. You can copy only spells of a tier you could learn.",
    requirements: {
      powerLevel: 2,
    },
    grantedPowers: ["Ritualist"],
  },
  // TRT-94
  {
    name: "Fluent",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.SPELLCRAFT,
    description: "Two glyphs per spell. You learn Split and Shift.",
    requirements: {
      powerLevel: 3,
    },
  },
  // TRT-95
  {
    name: "Grammar of Magic",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.SPELLCRAFT,
    description: "Three glyphs per spell. On a short rest, you can swap one slotted spell. You learn Delay and Seal; if you already know both (Warden), you can keep one more sealed spell active.",
    requirements: {
      powerLevel: 5,
    },
  },
  // TRT-96
  {
    name: "Foresight",
    kind: "trait",
    description: "At the start of each of your turns, roll a d20 and set it aside as your foresight die (an unused one is lost). As a Reaction, replace any d20 roll you can see with it, after the roll but before the result is known. A foresight 20 or 1 counts as a natural 20 or 1.",
    activation: {
      action: "reaction",
    },
    requirements: {
      powerLevel: 1,
    },
  },
  // TRT-97
  {
    name: "Omens",
    kind: "trait",
    description: "Mark a creature within 60 ft (one mark at a time; it lasts the fight or until you mark another). The first time each round it fails a d20 roll, it gains an omen (max 3). Your damaging powers deal +1 damage per omen to it. Moving the mark clears its omens.",
    activation: {
      action: "minor_action",
    },
    requirements: {
      powerLevel: 1,
    },
  },
  // TRT-98
  {
    name: "Fate Surge",
    kind: "trait",
    description: "When you roll a natural 1 or 20 on a spell's attack, or a creature rolls a natural 1 or 20 on a save against your spell, roll on the fate table below. Replaces Wild Magic.",
    requirements: {
      powerLevel: 2,
    },
    grantedPowers: ["Nudge Fate"],
  },
  // TRT-99
  {
    name: "Two Fates",
    kind: "trait",
    description: "Roll two foresight dice each turn. You still use only one per Reaction. Unused dice are lost at the start of your next turn.",
    requirements: {
      powerLevel: 3,
    },
  },
  // TRT-100
  {
    name: "Fate Sealed",
    kind: "trait",
    description: "Once per round, using a foresight die doesn't spend your Reaction.",
    requirements: {
      powerLevel: 5,
    },
  },
  // TRT-101
  {
    name: "Moon Phase",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.SPELLCRAFT,
    description: "In a fight you track the moon: new, waxing, full, waning. Choose the starting phase when the fight starts. It advances one step at the end of each of your turns (waning wraps to new). Witch powers with a phase bonus work only in that phase. Call the Moon: once per round, as a Minor Action, jump to the phase you choose.",
    activation: {
      action: "minor_action",
    },
    requirements: {
      powerLevel: 1,
    },
  },
  // TRT-102
  {
    name: "Cauldron",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.SPELLCRAFT,
    description: "During a long rest, brew 2 brews (3 from L5, 4 from L9) from the list below. Brews last until your next long rest. Anyone can use one as a Minor Action.",
    requirements: {
      powerLevel: 2,
    },
  },
  // TRT-103
  {
    name: "Phase Echo",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.SPELLCRAFT,
    description: "When the phase changes, the previous phase's bonuses last until the end of your next turn. The cauldron brews one more.",
    requirements: {
      powerLevel: 3,
    },
  },
  // TRT-104
  {
    name: "Eclipse",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.SPELLCRAFT,
    description: "Once per fight: two phases of your choice are active until the end of your next turn. The cauldron brews one more.",
    activation: {
      action: "minor_action",
    },
    requirements: {
      powerLevel: 5,
    },
  },
  // TRT-105
  {
    name: "Doubles",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.CUNNING,
    description: "Minor: create an illusory double of yourself in a space within 30 ft (max 1). It lasts the fight, has your Evasion, and is destroyed by any hit or failed save. When you move, you can move it the same distance. Enemies can't tell which is real until one is hit. Reaction: when you're targeted by an attack or a single-target power, swap places with a double within 60 ft. The attack or power targets the double instead.",
    requirements: {
      powerLevel: 1,
    },
  },
  // TRT-106
  {
    name: "Sleight of Hand",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.CUNNING,
    description: "Your spells can start from a double's space (range and line of sight count from there).",
    requirements: {
      powerLevel: 2,
    },
    grantedPowers: ["Sleight"],
  },
  // TRT-107
  {
    name: "Second Double",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.CUNNING,
    description: "Up to two doubles at once.",
    requirements: {
      powerLevel: 3,
    },
  },
  // TRT-108
  {
    name: "Which One Is Real",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.CUNNING,
    description: "Once per round, one double uses one of your at-will powers from its space, with your stats (like commanding a summon, PB-4).",
    activation: {
      action: "minor_action",
    },
    requirements: {
      powerLevel: 5,
    },
  },
  // TRT-109
  {
    name: "True Names",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.BINDING,
    description: "You know two spirits' true names: two spells of your choice from the spirits table (1.5) that you're high enough level to cast. They don't use spell slots. On a long rest, you can trade one name for another.",
    requirements: {
      powerLevel: 1,
    },
    grantedPowers: ["Spirit Wolf", "Spirit Spark"],
  },
  // TRT-110
  {
    name: "Bond",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.BINDING,
    description: "With a spirit you summoned: see through its senses until the end of your turn (Minor); swap places with it within 60 ft (Minor); or release it (no action, once per turn). A released spirit vanishes with one final effect centered on it: a burst (sphere 5 ft, save: 1d6 force for a T1 spirit, 1d8 T2, 2d6 T3, 2d8 T4), a heal (one ally within 5 ft heals 1d6, or 2d6 for a T3+ spirit), or a shield (one ally within 5 ft takes 3 less damage from the next hit before your next turn).",
    targeting: {
      targetCategory: "creature",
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
      action: "minor_action",
    },
    offensiveStat: STATS.DOMINANCE,
    requirements: {
      powerLevel: 1,
    },
  },
  // TRT-111
  {
    name: "Another Name",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.BINDING,
    description: "You learn a third name.",
    requirements: {
      powerLevel: 2,
    },
    grantedPowers: ["Spirit Hand"],
  },
  // TRT-112
  {
    name: "The Web",
    kind: "trait",
    description: "Link a mind within 60 ft to yours (up to 2 links). A willing ally links with no roll and stays linked for the fight while within 120 ft. An enemy saves or is linked, save-ends (max 3 turns). Linked allies talk mind to mind. Your powers can start from a linked enemy's space.",
    targeting: {
      targetCategory: "creature",
    },
    activation: {
      action: "minor_action",
    },
    offensiveStat: STATS.DOMINANCE,
    requirements: {
      powerLevel: 1,
    },
    grantedPowers: ["Whisper"],
  },
  // TRT-113
  {
    name: "Read Intent",
    kind: "trait",
    description: "At the start of a linked enemy's turn, the GM tells you who or what it means to target first.",
    requirements: {
      powerLevel: 2,
    },
    grantedPowers: ["Sense Thoughts"],
  },
  // TRT-114
  {
    name: "Wider Web",
    kind: "trait",
    description: "Up to 4 links. Once per round, a linked ally can give 1 of its Momentum to another linked ally (no action).",
    requirements: {
      powerLevel: 3,
    },
  },
  // TRT-115
  {
    name: "Hive",
    kind: "trait",
    description: "Up to 6 links. Once per round, when a single-target power of yours hits a linked enemy (or it fails the save), the power also affects another linked enemy within 30 ft of it, which rolls separately.",
    requirements: {
      powerLevel: 5,
    },
  },
  // TRT-116
  {
    name: "Path of the Armsmaster",
    kind: "trait",
    description: "Combination training: you learn combo techniques, which work only after a technique with a different property.",
    requirements: {
      powerLevel: 1,
    },
    grantedPowers: ["Haul and Hammer"],
  },
  // TRT-117
  {
    name: "Path of the Juggernaut",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.FORTITUDE,
    description: "Unyielding: you can't be disarmed. Being hit by a melee attack also triggers Weapon Flow (still once per round).",
    requirements: {
      powerLevel: 1,
    },
  },
  // TRT-118
  {
    name: "Path of the Skirmisher",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.CUNNING,
    description: "Returning Throw: weapons you throw return to your hand (or a ready slot) at the end of your turn.",
    requirements: {
      powerLevel: 1,
    },
  },
  // TRT-119
  {
    name: "Path of the Bulwark",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.PROTECTION,
    description: "Iron Shell: while you hold a shield, the first hit you take each round deals 2 less damage.",
    requirements: {
      powerLevel: 1,
    },
    grantedPowers: ["Shield Wall"],
  },
  // TRT-120
  {
    name: "Path of the Cavalier",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.BINDING,
    description: "Bonded Steed: a warhorse, a lasting companion mount with speed 50 ft. While mounted, your Formation moves with you and you can still use its Reaction.",
    requirements: {
      powerLevel: 1,
    },
  },
  // TRT-121
  {
    name: "Path of the Banneret",
    kind: "trait",
    description: "Raise the Banner: plant a banner within 5 ft (one at a time; picking it up is a Minor Action). At the start of your turn, choose whether your Formation centers on you or on the banner. An enemy can knock the banner down by hitting it (it uses your Evasion).",
    activation: {
      action: "minor_action",
    },
    requirements: {
      powerLevel: 1,
    },
    grantedPowers: ["Battle Cry"],
  },
  // TRT-122
  {
    name: "Path of the Martyr",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.PROTECTION,
    description: "Lay Down Burdens: an ally within 30 ft heals 1d6 per Conviction you spend, or you spend 1 Conviction to end one condition on it.",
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
    requirements: {
      powerLevel: 1,
    },
  },
  // TRT-123
  {
    name: "Path of the Inquisitor",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.PROTECTION,
    description: "Verdict: spend 1 Conviction. A condition you're carrying from Bear the Burden ends on you, and the creature that caused it saves at −2 or gains it for the time it had left (save-ends, max 3 turns).",
    targeting: {
      targetCategory: "creature",
    },
    activation: {
      action: "minor_action",
    },
    offensiveStat: STATS.DOMINANCE,
    requirements: {
      powerLevel: 1,
    },
  },
  // TRT-124
  {
    name: "Path of the Pilgrim",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.PROTECTION,
    description: "Aura of Endurance: allies within 10 ft of you get +1 Resolve, or +2 while you carry a burden (a condition or hit you took with Bear the Burden this round).",
    requirements: {
      powerLevel: 1,
    },
  },
  // TRT-125
  {
    name: "Path of the Usurper",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.CUNNING,
    description: "Steal the Crown: a new Debt draw. When you hit a creature, end one of its active buffs and gain it yourself for the time it had left. If its caster's concentration ends, so does yours.",
    requirements: {
      powerLevel: 1,
    },
  },
  // TRT-126
  {
    name: "Path of the Fallen Knight",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.FURY,
    description: "Black Steel: your techniques can deal dark damage instead of their physical type (choose each time).",
    requirements: {
      powerLevel: 1,
    },
  },
  // TRT-127
  {
    name: "Path of the Pactbound",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.BINDING,
    description: "Soul Collateral: your soul is already sold, so you borrow deeper: max Debt +2, and at the end of a fight you lose 1d4 HP per Debt instead of 1d6.",
    requirements: {
      powerLevel: 1,
    },
    grantedPowers: ["Patron's Gift"],
  },
  // TRT-128
  {
    name: "Path of the Duelist",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.CUNNING,
    description: "En Garde: +1 Evasion while only one enemy is within your reach. You can use Riposte with any melee weapon, not only finesse or bladed ones.",
    requirements: {
      powerLevel: 1,
    },
    grantedPowers: ["Riposte"],
  },
  // TRT-129
  {
    name: "Path of the Assassin",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.PRECISION,
    description: "Venom Kit: coat your held weapon, 3 times per long rest. Its next hit within 1 minute: the target saves or is poisoned, save-ends (max 3 turns). The poison lands before damage, so that hit already counts as an opening.",
    targeting: {
      targetCategory: "creature",
    },
    effectType: EFFECT_TYPES.CONTROL,
    conditions: [
      {
        condition: "poisoned",
        durationType: "turns",
        duration: 3,
      },
    ],
    activation: {
      action: "minor_action",
    },
    offensiveStat: STATS.DOMINANCE,
    requirements: {
      powerLevel: 1,
    },
  },
  // TRT-130
  {
    name: "Path of the Saboteur",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.CUNNING,
    description: "Bag of Tricks: each once per short rest. Caltrops: a 10 ft square within 15 ft; a creature entering it saves or takes 1d4 piercing and stops moving. Flash powder: one creature within 5 ft saves or is blinded 1 turn. Tripwire: strung between two points within 15 ft; the first enemy to cross it saves or falls prone.",
    targeting: {
      targetCategory: "creature",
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
    conditions: [
      {
        condition: "blinded",
        durationType: "turns",
        duration: 1,
      },
    ],
    activation: {
      action: "minor_action",
    },
    offensiveStat: STATS.DOMINANCE,
    requirements: {
      powerLevel: 1,
    },
    grantedPowers: ["Smoke Bomb"],
  },
  // TRT-131
  {
    name: "Path of the Marksman",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.PRECISION,
    description: "Steady Aim: your next ranged attack this turn gets +2 Accuracy. You can't move this turn.",
    activation: {
      action: "minor_action",
    },
    requirements: {
      powerLevel: 1,
    },
    grantedPowers: ["Deadeye"],
  },
  // TRT-132
  {
    name: "Path of the Beastmaster",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.BINDING,
    description: "Animal Companion: a lasting companion. Pick one. Wolf: its command can trip instead of biting (Save, prone 1 turn). Hawk: flies (description-only, like flight); its command can harry instead of attacking (the next attack against the target before your next turn gets +2). Bear: its HP is ¾ of your hpMax instead of half.",
    requirements: {
      powerLevel: 1,
    },
  },
  // TRT-133
  {
    name: "Path of the Trapper",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.CUNNING,
    description: "Snares: twice per fight, hide a snare in a 5 ft square within 30 ft. The first enemy to enter it saves or is restrained, save-ends (max 3 turns).",
    targeting: {
      targetCategory: "creature",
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
      action: "minor_action",
    },
    offensiveStat: STATS.DOMINANCE,
    requirements: {
      powerLevel: 1,
    },
  },
  // TRT-134
  {
    name: "Path of the Scholar",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.SPELLCRAFT,
    description: "Vast Library: +1 spell slot, and your spellbook holds 2 more spells.",
    requirements: {
      powerLevel: 1,
    },
  },
  // TRT-135
  {
    name: "Path of the Glyphwright",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.SPELLCRAFT,
    description: "Glyph Fluency: learn Split or Shift now. The first glyph you write each turn costs 1 less MP.",
    requirements: {
      powerLevel: 1,
    },
  },
  // TRT-136
  {
    name: "Path of the Warden",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.SPELLCRAFT,
    description: "Sealed Words: learn Delay and Seal now. You can keep 2 sealed spells active.",
    requirements: {
      powerLevel: 1,
    },
  },
  // TRT-137
  {
    name: "Path of the Doomsayer",
    kind: "trait",
    description: "Pronounce Doom: your mark takes −1 on every d20 roll per omen it carries (max −3).",
    requirements: {
      powerLevel: 1,
    },
  },
  // TRT-138
  {
    name: "Path of the Chronomancer",
    kind: "trait",
    description: "Borrowed Seconds: +2 Initiative, and you win Initiative ties.",
    requirements: {
      powerLevel: 1,
    },
  },
  // TRT-139
  {
    name: "Path of the Stormcaller",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.SPELLCRAFT,
    description: "Black Sky: each omen on your mark adds another +1 damage to your lightning and force spells against it (+2 per omen with the core bonus).",
    requirements: {
      powerLevel: 1,
    },
  },
  // TRT-140
  {
    name: "Path of Life",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.SPELLCRAFT,
    description: "Bloom: in the waxing and full moon, your healing heals +1 per die (doesn't stack with Healer's Hands, Healer's Hands). Your familiar is a hare or an owl.",
    requirements: {
      powerLevel: 1,
    },
    grantedPowers: ["Mend"],
  },
  // TRT-141
  {
    name: "Path of Death",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.SPELLCRAFT,
    description: "Curse Craft: in the new moon, creatures take −1 on saves against your debuffs. Your familiar is a raven or a toad.",
    requirements: {
      powerLevel: 1,
    },
    grantedPowers: ["Hex"],
  },
  // TRT-142
  {
    name: "Path of the Wild",
    kind: "trait",
    description: "Beast Shape: take or leave your beast form (GAME_RULES §9, shapeshifting). Learn one form below. Under the full moon, you get +1 Might and +1 Resilience in form. Your familiar is a wolf or a cat.",
    activation: {
      action: "major_action",
    },
    requirements: {
      powerLevel: 1,
    },
  },
  // TRT-143
  {
    name: "Path of the Illusionist",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.CUNNING,
    description: "Phantasm: create a still illusion within 60 ft, up to a 10 ft cube: a wall, an object or a figure. It lasts until you make another, or the fight ends (about 1 minute out of combat). It isn't solid and gives no cover, but it blocks sight for anyone who believes it. A creature that touches it, or spends a Major Action studying it and beats your DC, sees through it.",
    activation: {
      action: "minor_action",
    },
    requirements: {
      powerLevel: 1,
    },
  },
  // TRT-144
  {
    name: "Path of the Escapist",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.CUNNING,
    description: "Escape Artist: +2 on saves against grappled and restrained, and Fold Step ends both on you.",
    requirements: {
      powerLevel: 1,
    },
    grantedPowers: ["Fold Step"],
  },
  // TRT-145
  {
    name: "Path of the Misdirector",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.CUNNING,
    description: "Wrong Target: an attack you redirect (with Misdirection or a double) can't crit, and the next attack against the attacker before its next turn gets +2.",
    requirements: {
      powerLevel: 1,
    },
    grantedPowers: ["Misdirection"],
  },
  // TRT-146
  {
    name: "Path of the Legion",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.BINDING,
    description: "Swarm Call: call three tiny spirits within 30 ft for 3 turns (1 HP each, PB-4 stats, no concentration). One Minor commands one: 1d4 force (Atk), or help (an ally next to it gets +1 on its next attack). A tiny spirit's Bond release uses d4s.",
    effectType: EFFECT_TYPES.DAMAGE,
    healthEffects: [
      {
        direction: "damage",
        diceCount: 1,
        diceSize: 4,
        damageType: DAMAGE_TYPES.FORCE,
      },
    ],
    activation: {
      action: "major_action",
      resource: "mp",
      cost: 2,
    },
    requirements: {
      powerLevel: 1,
    },
  },
  // TRT-147
  {
    name: "Path of the Binder",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.BINDING,
    description: "Bound Spirit: call your one great spirit within 30 ft. It uses the lasting-companion stats (GAME_RULES §9: half your hpMax, at-will dice for your level), with a damage type you choose when you take this path (light, dark or force). It lasts until the fight ends or it drops to 0 HP, with no concentration. Calling it again costs the MP again.",
    activation: {
      action: "major_action",
      resource: "mp",
      cost: 4,
    },
    requirements: {
      powerLevel: 1,
    },
  },
  // TRT-148
  {
    name: "Path of the Medium",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.BINDING,
    description: "Possession: channel a spirit whose name you know into yourself for 3 turns (no concentration). You gain its gift: Spirit Wolf +2 movement, and once per turn a melee hit can knock the target prone (Save); Spirit Spark your at-will spells can deal force and ignore half cover; Hovering Edge +1 Accuracy with techniques; Bound Elemental resistance to its element; Guardian Spirit +1 Resilience. One spirit at a time.",
    activation: {
      action: "minor_action",
      resource: "mp",
      cost: 3,
    },
    requirements: {
      powerLevel: 1,
    },
  },
  // TRT-149
  {
    name: "Path of the Dominator",
    kind: "trait",
    description: "Hold Fast: your charm doesn't end when your allies harm the target. Instead, it makes a repeat save at once.",
    requirements: {
      powerLevel: 1,
    },
    grantedPowers: ["Beguile"],
  },
  // TRT-150
  {
    name: "Path of the Telekinetic",
    kind: "trait",
    description: "Lift: move an unattended object of up to 50 lb within 30 ft up to 30 ft. Hurl can fling any loose object within 30 ft, without your holding it.",
    activation: {
      action: "minor_action",
    },
    requirements: {
      powerLevel: 1,
    },
    grantedPowers: ["Hurl"],
  },
  // TRT-151
  {
    name: "Path of the Empath",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.PROTECTION,
    description: "Share Pain: when a linked ally takes damage, split it (after Resilience) as you like among willing linked allies, you included.",
    activation: {
      action: "reaction",
    },
    requirements: {
      powerLevel: 1,
    },
  },
  // TRT-152
  {
    name: "Second Combination",
    kind: "trait",
    description: "You learn a second combo.",
    requirements: {
      powerLevel: 2,
      requiredTraits: ["Path of the Armsmaster"],
    },
    grantedPowers: ["Sweep and Crush"],
  },
  // TRT-153
  {
    name: "Weapon Dance",
    kind: "trait",
    description: "Two free weapon swaps per turn instead of one.",
    requirements: {
      powerLevel: 4,
      requiredTraits: ["Path of the Armsmaster"],
    },
  },
  // TRT-154
  {
    name: "Grand Combination",
    kind: "trait",
    description: "LR. Make three techniques, each with a different ready weapon, against one or more targets. Pay each technique's cost.",
    activation: {
      action: "major_action",
    },
    recharge: "long_rest",
    requirements: {
      powerLevel: 5,
      requiredTraits: ["Path of the Armsmaster"],
    },
  },
  // TRT-155
  {
    name: "Iron Hide",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.FORTITUDE,
    description: "When you're hit, use Brace before the damage is rolled.",
    activation: {
      action: "reaction",
    },
    requirements: {
      powerLevel: 2,
      requiredTraits: ["Path of the Juggernaut"],
    },
    grantedPowers: ["Brace"],
  },
  // TRT-156
  {
    name: "Wrecking Ball",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.FURY,
    description: "When a heavy technique hits, the target saves or is pushed 10 ft, and you can move with it without spending movement.",
    targeting: {
      targetCategory: "creature",
    },
    offensiveStat: STATS.DOMINANCE,
    requirements: {
      powerLevel: 4,
      requiredTraits: ["Path of the Juggernaut"],
    },
  },
  // TRT-157
  {
    name: "Unstoppable Force",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.FORTITUDE,
    description: "LR. For 3 turns, you can't be slowed, moved, grappled, restrained or knocked prone, and each heavy technique also hits one creature next to the target (roll separately).",
    activation: {
      action: "minor_action",
    },
    recharge: "long_rest",
    requirements: {
      powerLevel: 5,
      requiredTraits: ["Path of the Juggernaut"],
    },
  },
  // TRT-158
  {
    name: "Hit and Run",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.CUNNING,
    description: "After you use a technique, move 10 ft. This doesn't use your Minor Action.",
    requirements: {
      powerLevel: 2,
      requiredTraits: ["Path of the Skirmisher"],
    },
  },
  // TRT-159
  {
    name: "Steel Rain",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.PRECISION,
    description: "Once per turn, a single-target thrown technique can target two creatures within 10 ft of each other. Roll for each; each hit deals half the dice (rounded down), and Might applies to the first only.",
    targeting: {
      targetCategory: "creature",
    },
    offensiveStat: STATS.ACCURACY,
    requirements: {
      powerLevel: 4,
      requiredTraits: ["Path of the Skirmisher"],
    },
  },
  // TRT-160
  {
    name: "Storm of Blades",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.FURY,
    description: "LR. Throw every ready weapon: one technique per weapon, at the same or different targets. Each counts as thrown for this, and all of them return.",
    targeting: {
      targetCategory: "creature",
    },
    activation: {
      action: "major_action",
    },
    recharge: "long_rest",
    offensiveStat: STATS.ACCURACY,
    requirements: {
      powerLevel: 5,
      requiredTraits: ["Path of the Skirmisher"],
    },
  },
  // TRT-161
  {
    name: "Stand Firm",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.FORTITUDE,
    description: "Nothing moves you.",
    requirements: {
      powerLevel: 2,
      requiredTraits: ["Path of the Bulwark"],
    },
    grantedPowers: ["Immovable"],
  },
  // TRT-162
  {
    name: "Bastion Step",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.PROTECTION,
    description: "Shield Wall reaches allies within 10 ft, and you move to a space next to the ally as part of the Reaction.",
    requirements: {
      powerLevel: 4,
      requiredTraits: ["Path of the Bulwark"],
    },
  },
  // TRT-163
  {
    name: "The Last Wall",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.PROTECTION,
    description: "The final stand.",
    requirements: {
      powerLevel: 5,
      requiredTraits: ["Path of the Bulwark"],
    },
    grantedPowers: ["Last Bastion"],
  },
  // TRT-164
  {
    name: "Lance Charge",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.FURY,
    description: "While mounted, once per turn, a technique made right after your mount moves at least 20 ft in a straight line deals +1d8, and that movement doesn't use your Minor Action.",
    requirements: {
      powerLevel: 2,
      requiredTraits: ["Path of the Cavalier"],
    },
  },
  // TRT-165
  {
    name: "Ride Them Down",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.FURY,
    description: "While mounted, you can move through enemies' spaces. Each enemy you pass saves or falls prone (once per creature per turn).",
    targeting: {
      targetCategory: "creature",
    },
    offensiveStat: STATS.DOMINANCE,
    requirements: {
      powerLevel: 4,
      requiredTraits: ["Path of the Cavalier"],
    },
  },
  // TRT-166
  {
    name: "Thunder of Hooves",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.FURY,
    description: "LR. Charge in a 60 ft line. Each creature in the line saves or takes 3d10 and falls prone. Allies in your Formation when you start move with you and end in your Formation.",
    targeting: {
      targetCategory: "creature",
    },
    activation: {
      action: "major_action",
    },
    recharge: "long_rest",
    offensiveStat: STATS.DOMINANCE,
    requirements: {
      powerLevel: 5,
      requiredTraits: ["Path of the Cavalier"],
    },
  },
  // TRT-167
  {
    name: "Field Commander",
    kind: "trait",
    description: "Your word moves the line.",
    requirements: {
      powerLevel: 2,
      requiredTraits: ["Path of the Banneret"],
    },
    grantedPowers: ["Warlord's Order"],
  },
  // TRT-168
  {
    name: "Tactical Mind+",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.PROTECTION,
    description: "Tactical Mind works once per round instead of once per fight.",
    requirements: {
      powerLevel: 4,
      requiredTraits: ["Path of the Banneret"],
    },
    grantedPowers: ["Tactical Mind"],
  },
  // TRT-169
  {
    name: "Rally to Me",
    kind: "trait",
    description: "LR. Every ally who can see you or your banner takes an extra Major Action on its next turn. Not in round 1.",
    activation: {
      action: "major_action",
    },
    recharge: "long_rest",
    requirements: {
      powerLevel: 5,
      requiredTraits: ["Path of the Banneret"],
    },
  },
  // TRT-170
  {
    name: "Shared Relief",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.PROTECTION,
    description: "Lay Down Burdens healing can be split, a whole die at a time, among allies within 30 ft.",
    requirements: {
      powerLevel: 2,
      requiredTraits: ["Path of the Martyr"],
    },
  },
  // TRT-171
  {
    name: "Rally Cry of the Martyr",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.PROTECTION,
    description: "Hold the line together.",
    requirements: {
      powerLevel: 4,
      requiredTraits: ["Path of the Martyr"],
    },
    grantedPowers: ["Rally the Line"],
  },
  // TRT-172
  {
    name: "Martyrdom",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.PROTECTION,
    description: "LR. Until your next turn, every condition aimed at an ally within 30 ft comes to you instead (you save with your Resolve), and every hit on one of them is split: half to them, half to you (after your Resilience). Each burden gives Conviction as usual.",
    activation: {
      action: "minor_action",
    },
    recharge: "long_rest",
    requirements: {
      powerLevel: 5,
      requiredTraits: ["Path of the Martyr"],
    },
  },
  // TRT-173
  {
    name: "Accusation",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.PROTECTION,
    description: "Mark a foe within 60 ft (one at a time). When it uses a harmful power on one of your allies, gain 1 Conviction (once per round).",
    activation: {
      action: "minor_action",
    },
    requirements: {
      powerLevel: 2,
      requiredTraits: ["Path of the Inquisitor"],
    },
  },
  // TRT-174
  {
    name: "Sentence",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.PROTECTION,
    description: "Verdict can send two conditions at once, each to its own source, for 1 Conviction each.",
    targeting: {
      targetCategory: "creature",
    },
    offensiveStat: STATS.DOMINANCE,
    requirements: {
      powerLevel: 4,
      requiredTraits: ["Path of the Inquisitor"],
    },
  },
  // TRT-175
  {
    name: "Final Judgment",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.PROTECTION,
    description: "LR. Every condition you carry from Bear the Burden ends on you and returns to its source, which saves at −2 against each.",
    targeting: {
      targetCategory: "creature",
    },
    activation: {
      action: "major_action",
    },
    recharge: "long_rest",
    offensiveStat: STATS.DOMINANCE,
    requirements: {
      powerLevel: 5,
      requiredTraits: ["Path of the Inquisitor"],
    },
  },
  // TRT-176
  {
    name: "Pilgrim's Guard",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.PROTECTION,
    description: "Steady the ones beside you.",
    requirements: {
      powerLevel: 2,
      requiredTraits: ["Path of the Pilgrim"],
    },
    grantedPowers: ["Oathbound Guard"],
  },
  // TRT-177
  {
    name: "The Long Road",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.PROTECTION,
    description: "Your Aura of Endurance grows to 20 ft. Allies in it take 1 less from each persistent damage tick (minimum 0).",
    requirements: {
      powerLevel: 4,
      requiredTraits: ["Path of the Pilgrim"],
    },
  },
  // TRT-178
  {
    name: "Sanctuary of the Road",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.PROTECTION,
    description: "LR. For 3 turns, your aura is 30 ft, and allies in it can't be frightened or charmed (those conditions end on them).",
    activation: {
      action: "minor_action",
    },
    recharge: "long_rest",
    requirements: {
      powerLevel: 5,
      requiredTraits: ["Path of the Pilgrim"],
    },
  },
  // TRT-179
  {
    name: "Siphon",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.CUNNING,
    description: "Once per fight, an enemy within 30 ft saves or loses 1 Momentum, and you gain 1.",
    targeting: {
      targetCategory: "creature",
    },
    activation: {
      action: "minor_action",
    },
    offensiveStat: STATS.DOMINANCE,
    requirements: {
      powerLevel: 2,
      requiredTraits: ["Path of the Usurper"],
    },
  },
  // TRT-180
  {
    name: "Wear Their Strength",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.FURY,
    description: "When you down a foe, gain +1 to one combat stat of your choice for the rest of the fight. A new one replaces the old.",
    requirements: {
      powerLevel: 4,
      requiredTraits: ["Path of the Usurper"],
    },
  },
  // TRT-181
  {
    name: "Throne of Ash",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.CUNNING,
    description: "LR. Every enemy within 30 ft saves or loses all its active buffs, and you gain them for the time they had left (no stacking: only the highest per stat applies).",
    targeting: {
      targetCategory: "creature",
    },
    activation: {
      action: "major_action",
    },
    recharge: "long_rest",
    offensiveStat: STATS.DOMINANCE,
    requirements: {
      powerLevel: 5,
      requiredTraits: ["Path of the Usurper"],
    },
  },
  // TRT-182
  {
    name: "Aura of Dread",
    kind: "trait",
    description: "When a fight starts, and the first time each enemy comes within 10 ft of you, it saves or is frightened of you for 1 turn.",
    targeting: {
      targetCategory: "creature",
    },
    effectType: EFFECT_TYPES.CONTROL,
    conditions: [
      {
        condition: "frightened",
        durationType: "turns",
        duration: 1,
      },
    ],
    offensiveStat: STATS.DOMINANCE,
    requirements: {
      powerLevel: 2,
      requiredTraits: ["Path of the Fallen Knight"],
    },
  },
  // TRT-183
  {
    name: "Cursed Blade",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.FURY,
    description: "A Debt draw made on a technique adds no Debt.",
    requirements: {
      powerLevel: 4,
      requiredTraits: ["Path of the Fallen Knight"],
    },
  },
  // TRT-184
  {
    name: "Ruin Knight",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.FURY,
    description: "LR. For 3 turns, your Debt draws add no Debt, and creatures frightened of you can't move away from you.",
    activation: {
      action: "minor_action",
    },
    recharge: "long_rest",
    requirements: {
      powerLevel: 5,
      requiredTraits: ["Path of the Fallen Knight"],
    },
  },
  // TRT-185
  {
    name: "Blood Pact",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.SPELLCRAFT,
    description: "Pay in blood.",
    requirements: {
      powerLevel: 2,
      requiredTraits: ["Path of the Pactbound"],
    },
    grantedPowers: ["Blood Magic"],
  },
  // TRT-186
  {
    name: "The Bargain",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.BINDING,
    description: "The patron raises the stakes.",
    requirements: {
      powerLevel: 4,
      requiredTraits: ["Path of the Pactbound"],
    },
    grantedPowers: ["Infernal Bargain"],
  },
  // TRT-187
  {
    name: "Patron Made Manifest",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.BINDING,
    description: "LR. Your patron's avatar appears within 30 ft for 3 turns: a summon (40 HP, PB-4 stats, no concentration). Command: 3d8 of a damage type you choose when you take this path: dark, fire or psychic (Atk), or a 2d8 sphere 10 ft (Save).",
    activation: {
      action: "major_action",
    },
    recharge: "long_rest",
    requirements: {
      powerLevel: 5,
      requiredTraits: ["Path of the Pactbound"],
    },
  },
  // TRT-188
  {
    name: "Feint Mastery",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.PRECISION,
    description: "A target that fails its save against your Feint counts as having a condition for Openings until the end of your turn.",
    requirements: {
      powerLevel: 2,
      requiredTraits: ["Path of the Duelist"],
    },
  },
  // TRT-189
  {
    name: "Bind the Blade",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.PRECISION,
    description: "When your Riposte hits, the attacker also saves or drops its weapon.",
    targeting: {
      targetCategory: "creature",
    },
    offensiveStat: STATS.DOMINANCE,
    requirements: {
      powerLevel: 4,
      requiredTraits: ["Path of the Duelist"],
    },
  },
  // TRT-190
  {
    name: "Untouchable",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.CUNNING,
    description: "LR. For 3 turns, when a melee attack misses you, you make Riposte at no cost and without spending your Reaction.",
    targeting: {
      targetCategory: "creature",
    },
    activation: {
      action: "minor_action",
    },
    recharge: "long_rest",
    offensiveStat: STATS.ACCURACY,
    requirements: {
      powerLevel: 5,
      requiredTraits: ["Path of the Duelist"],
    },
  },
  // TRT-191
  {
    name: "From the Shadows",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.PRECISION,
    description: "Attacking a creature that can't see you counts as an opening.",
    requirements: {
      powerLevel: 2,
      requiredTraits: ["Path of the Assassin"],
    },
  },
  // TRT-192
  {
    name: "Marked for Death",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.PRECISION,
    description: "Choose your mark.",
    requirements: {
      powerLevel: 4,
      requiredTraits: ["Path of the Assassin"],
    },
    grantedPowers: ["Death Mark"],
  },
  // TRT-193
  {
    name: "Killing Stroke",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.PRECISION,
    description: "LR. When you hit a target with an opening and the hit leaves it below ¼ of its hpMax, it's downed.",
    recharge: "long_rest",
    requirements: {
      powerLevel: 5,
      requiredTraits: ["Path of the Assassin"],
    },
  },
  // TRT-194
  {
    name: "Cut the Straps",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.CUNNING,
    description: "A new Opening effect: the target saves or takes −1 Resilience, save-ends (max 3 turns).",
    targeting: {
      targetCategory: "creature",
    },
    offensiveStat: STATS.DOMINANCE,
    requirements: {
      powerLevel: 2,
      requiredTraits: ["Path of the Saboteur"],
    },
  },
  // TRT-195
  {
    name: "Dirty Fighting",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.CUNNING,
    description: "Allies' hits on a creature affected by one of your tricks (Bag of Tricks, Smoke Bomb, Cut the Straps) deal +1d4 (once per ally per turn).",
    requirements: {
      powerLevel: 4,
      requiredTraits: ["Path of the Saboteur"],
    },
  },
  // TRT-196
  {
    name: "Grand Heist",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.CUNNING,
    description: "LR. A creature within 5 ft saves or loses one item it holds or wears (not worn armor) to you, or one use of a granted power: you can use it once this fight, and it can't until it takes a long rest.",
    targeting: {
      targetCategory: "creature",
    },
    activation: {
      action: "major_action",
    },
    recharge: "long_rest",
    offensiveStat: STATS.DOMINANCE,
    requirements: {
      powerLevel: 5,
      requiredTraits: ["Path of the Saboteur"],
    },
  },
  // TRT-197
  {
    name: "Called Shot",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.PRECISION,
    description: "Once you know your Quarry's weak point, a hit on it can also cripple it. It saves or takes one, save-ends (max 3 turns): leg −10 ft movement, arm −2 Accuracy, or hand it drops what it holds.",
    targeting: {
      targetCategory: "creature",
    },
    offensiveStat: STATS.DOMINANCE,
    requirements: {
      powerLevel: 2,
      requiredTraits: ["Path of the Marksman"],
    },
  },
  // TRT-198
  {
    name: "Far Shot",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.PRECISION,
    description: "Your ranged techniques have double range.",
    requirements: {
      powerLevel: 4,
      requiredTraits: ["Path of the Marksman"],
    },
  },
  // TRT-199
  {
    name: "One Shot",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.PRECISION,
    description: "LR. Your next ranged attack against your Quarry hits automatically and is a critical threat (roll to confirm as usual).",
    targeting: {
      targetCategory: "creature",
    },
    recharge: "long_rest",
    offensiveStat: STATS.ACCURACY,
    requirements: {
      powerLevel: 5,
      requiredTraits: ["Path of the Marksman"],
    },
  },
  // TRT-200
  {
    name: "Pack Hunt",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.BINDING,
    description: "You and your companion each get +1 Accuracy against a target the other hit this round.",
    requirements: {
      powerLevel: 2,
      requiredTraits: ["Path of the Beastmaster"],
    },
  },
  // TRT-201
  {
    name: "Wild Bond",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.BINDING,
    description: "Once per round, your companion acts without a command, at the end of your turn.",
    requirements: {
      powerLevel: 4,
      requiredTraits: ["Path of the Beastmaster"],
    },
  },
  // TRT-202
  {
    name: "Alpha",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.BINDING,
    description: "LR. For 3 turns, your companion grows huge: +20 HP, its attack deals 4d10, and it acts every turn without a command.",
    activation: {
      action: "minor_action",
    },
    recharge: "long_rest",
    requirements: {
      powerLevel: 5,
      requiredTraits: ["Path of the Beastmaster"],
    },
  },
  // TRT-203
  {
    name: "Lay of the Land",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.CUNNING,
    description: "Difficult terrain doesn't slow you. Prepare one more Fieldcraft feature.",
    requirements: {
      powerLevel: 2,
      requiredTraits: ["Path of the Trapper"],
    },
  },
  // TRT-204
  {
    name: "Killing Ground",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.CUNNING,
    description: "Enemies within 10 ft of a Fieldcraft feature or snare you placed take −2 on saves against your traps.",
    requirements: {
      powerLevel: 4,
      requiredTraits: ["Path of the Trapper"],
    },
  },
  // TRT-205
  {
    name: "The Pit",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.CUNNING,
    description: "LR. The ground collapses in a 15 ft sphere within 60 ft. Each creature saves or takes 3d10 bludgeoning and is prone and restrained, save-ends (max 3 turns). The area becomes difficult terrain.",
    targeting: {
      targetCategory: "creature",
    },
    effectType: EFFECT_TYPES.DAMAGE,
    healthEffects: [
      {
        direction: "damage",
        diceCount: 3,
        diceSize: 10,
        damageType: DAMAGE_TYPES.BLUDGEONING,
      },
    ],
    conditions: [
      {
        condition: "prone",
        durationType: "turns",
        duration: 3,
      },
      {
        condition: "restrained",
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
      requiredTraits: ["Path of the Trapper"],
    },
  },
  // TRT-206
  {
    name: "Quick Study",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.SPELLCRAFT,
    description: "Once per long rest, cast a spell from your book that isn't slotted.",
    requirements: {
      powerLevel: 2,
      requiredTraits: ["Path of the Scholar"],
    },
  },
  // TRT-207
  {
    name: "Arcane Analysis",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.SPELLCRAFT,
    description: "Learn the affinities of a creature within 60 ft.",
    activation: {
      action: "minor_action",
    },
    requirements: {
      powerLevel: 4,
      requiredTraits: ["Path of the Scholar"],
    },
  },
  // TRT-208
  {
    name: "Archmage's Recall",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.SPELLCRAFT,
    description: "LR. Until the fight ends, you can cast any spell in your book, slotted or not, and your first spell each turn costs half its MP (rounded up).",
    activation: {
      action: "minor_action",
    },
    recharge: "long_rest",
    requirements: {
      powerLevel: 5,
      requiredTraits: ["Path of the Scholar"],
    },
  },
  // TRT-209
  {
    name: "Compose",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.SPELLCRAFT,
    description: "Invent one new glyph with the GM. Examples: Echo (+3 MP, the spell repeats at the start of your next turn at half dice) or Linger (+2 MP, an area lasts one more turn).",
    requirements: {
      powerLevel: 2,
      requiredTraits: ["Path of the Glyphwright"],
    },
  },
  // TRT-210
  {
    name: "Stacked Script",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.SPELLCRAFT,
    description: "+1 glyph per spell.",
    requirements: {
      powerLevel: 4,
      requiredTraits: ["Path of the Glyphwright"],
    },
  },
  // TRT-211
  {
    name: "Masterwork Spell",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.SPELLCRAFT,
    description: "LR. Write every glyph you know into one spell, and the glyphs cost no MP.",
    recharge: "long_rest",
    requirements: {
      powerLevel: 5,
      requiredTraits: ["Path of the Glyphwright"],
    },
  },
  // TRT-212
  {
    name: "Warden's Watch",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.SPELLCRAFT,
    description: "You sense glyphs, magical traps and sealed spells within 30 ft.",
    requirements: {
      powerLevel: 2,
      requiredTraits: ["Path of the Warden"],
    },
    grantedPowers: ["Sentinel Thread"],
  },
  // TRT-213
  {
    name: "Warding Circle",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.PROTECTION,
    description: "A sealed spell can instead be a 10 ft protective circle: allies inside get +1 Resolve. It lasts until your next long rest.",
    requirements: {
      powerLevel: 4,
      requiredTraits: ["Path of the Warden"],
    },
  },
  // TRT-214
  {
    name: "Fortress of Script",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.SPELLCRAFT,
    description: "You can keep up to 5 sealed spells active, and you can set one off as a Reaction if you can see it.",
    activation: {
      action: "reaction",
    },
    requirements: {
      powerLevel: 5,
      requiredTraits: ["Path of the Warden"],
    },
  },
  // TRT-215
  {
    name: "Twist of Fate",
    kind: "trait",
    description: "Lend luck, or take it away.",
    requirements: {
      powerLevel: 2,
      requiredTraits: ["Path of the Doomsayer"],
    },
    grantedPowers: ["Bend Luck"],
  },
  // TRT-216
  {
    name: "Prophecy",
    kind: "trait",
    description: "Once per fight, declare what will happen to a creature before the fight ends (\"you will fall\", \"you will flee\"). If it comes true, regain 5 MP. The GM judges.",
    activation: {
      action: "minor_action",
    },
    requirements: {
      powerLevel: 4,
      requiredTraits: ["Path of the Doomsayer"],
    },
  },
  // TRT-217
  {
    name: "Doom Fulfilled",
    kind: "trait",
    description: "Once per fight, when your mark gains its third omen, it automatically fails its next save against you.",
    requirements: {
      powerLevel: 5,
      requiredTraits: ["Path of the Doomsayer"],
    },
  },
  // TRT-218
  {
    name: "Echo",
    kind: "trait",
    description: "Once per short rest, undo your last movement: return to where it started. Anything it set off still happens.",
    activation: {
      action: "reaction",
    },
    requirements: {
      powerLevel: 2,
      requiredTraits: ["Path of the Chronomancer"],
    },
  },
  // TRT-219
  {
    name: "Stutter Time",
    kind: "trait",
    description: "Once per fight, when a creature starts its turn, cast Heavy Hours on it as a Reaction (pay its MP).",
    targeting: {
      targetCategory: "creature",
    },
    activation: {
      action: "reaction",
    },
    offensiveStat: STATS.DOMINANCE,
    requirements: {
      powerLevel: 4,
      requiredTraits: ["Path of the Chronomancer"],
    },
    grantedPowers: ["Heavy Hours"],
  },
  // TRT-220
  {
    name: "The Stolen Hour",
    kind: "trait",
    description: "Steal a moment from time.",
    requirements: {
      powerLevel: 5,
      requiredTraits: ["Path of the Chronomancer"],
    },
    grantedPowers: ["Stolen Moment"],
  },
  // TRT-221
  {
    name: "Storm Focus",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.SPELLCRAFT,
    description: "The storm answers.",
    requirements: {
      powerLevel: 2,
      requiredTraits: ["Path of the Stormcaller"],
    },
    grantedPowers: ["Elemental Focus"],
  },
  // TRT-222
  {
    name: "Storm Pressure",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.SPELLCRAFT,
    description: "Nothing escapes untouched.",
    requirements: {
      powerLevel: 4,
      requiredTraits: ["Path of the Stormcaller"],
    },
    grantedPowers: ["Overwhelm"],
  },
  // TRT-223
  {
    name: "Eye of the Storm",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.SPELLCRAFT,
    description: "Become the storm.",
    requirements: {
      powerLevel: 5,
      requiredTraits: ["Path of the Stormcaller"],
    },
    grantedPowers: ["Living Storm"],
  },
  // TRT-224
  {
    name: "Rooting",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.SPELLCRAFT,
    description: "In the waxing moon, creatures take −1 on saves against your restrained, grappled and prone effects.",
    requirements: {
      powerLevel: 2,
      requiredTraits: ["Path of Life"],
    },
  },
  // TRT-225
  {
    name: "Green Sanctuary",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.SPELLCRAFT,
    description: "In the full moon, at the start of each of your turns, one ally within 10 ft of your familiar heals 1d4. At most 3 times per fight (healing is never at-will).",
    requirements: {
      powerLevel: 4,
      requiredTraits: ["Path of Life"],
    },
  },
  // TRT-226
  {
    name: "Spring Eternal",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.SPELLCRAFT,
    description: "LR. For 3 turns the moon stays full, and each creature you heal in that time heals 1d4 again at the start of its next turn.",
    effectType: EFFECT_TYPES.HEALING,
    healthEffects: [
      {
        direction: "healing",
        diceCount: 1,
        diceSize: 4,
      },
    ],
    activation: {
      action: "minor_action",
    },
    recharge: "long_rest",
    requirements: {
      powerLevel: 5,
      requiredTraits: ["Path of Life"],
    },
  },
  // TRT-227
  {
    name: "Long Curse",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.SPELLCRAFT,
    description: "Your curses hang on.",
    requirements: {
      powerLevel: 2,
      requiredTraits: ["Path of Death"],
    },
    grantedPowers: ["Lingering Hex"],
  },
  // TRT-228
  {
    name: "Rot Spreads",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.SPELLCRAFT,
    description: "When a creature with one of your debuffs is downed, the debuff jumps to another creature within 30 ft for the time it had left (that creature saves).",
    targeting: {
      targetCategory: "creature",
    },
    offensiveStat: STATS.DOMINANCE,
    requirements: {
      powerLevel: 4,
      requiredTraits: ["Path of Death"],
    },
  },
  // TRT-229
  {
    name: "Black Moon",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.SPELLCRAFT,
    description: "LR. Every enemy within 30 ft saves or is hexed (Hex, you choose the stat for each), save-ends (max 3 turns).",
    targeting: {
      targetCategory: "creature",
    },
    activation: {
      action: "major_action",
    },
    recharge: "long_rest",
    offensiveStat: STATS.DOMINANCE,
    requirements: {
      powerLevel: 5,
      requiredTraits: ["Path of Death"],
    },
  },
  // TRT-230
  {
    name: "Feral Familiar",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.BINDING,
    description: "Your familiar becomes a lasting companion (GAME_RULES §9) that can fight. It can still scout.",
    requirements: {
      powerLevel: 2,
      requiredTraits: ["Path of the Wild"],
    },
  },
  // TRT-231
  {
    name: "Second Skin",
    kind: "trait",
    description: "Learn a second beast form. Switching between forms is a Minor Action.",
    requirements: {
      powerLevel: 4,
      requiredTraits: ["Path of the Wild"],
    },
  },
  // TRT-232
  {
    name: "Moonbeast",
    kind: "trait",
    description: "LR. For 3 turns you become a great beast of the moon: in any form you get +2 Might, +2 Resilience and 10 ft reach with your natural weapon, and the full-moon bonus applies whatever the phase.",
    activation: {
      action: "minor_action",
    },
    recharge: "long_rest",
    requirements: {
      powerLevel: 5,
      requiredTraits: ["Path of the Wild"],
    },
  },
  // TRT-233
  {
    name: "Convincing",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.CUNNING,
    description: "Seeing through your illusions always takes a save against your DC, even by touch. Your Phantasm can move up to 30 ft (Minor) and make sounds.",
    targeting: {
      targetCategory: "creature",
    },
    offensiveStat: STATS.DOMINANCE,
    requirements: {
      powerLevel: 2,
      requiredTraits: ["Path of the Illusionist"],
    },
  },
  // TRT-234
  {
    name: "Hall of Mirrors",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.CUNNING,
    description: "More of you.",
    requirements: {
      powerLevel: 4,
      requiredTraits: ["Path of the Illusionist"],
    },
    grantedPowers: ["Many Selves"],
  },
  // TRT-235
  {
    name: "Grand Illusion",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.CUNNING,
    description: "LR. For 3 turns, an illusory scene fills up to a 60 ft cube: terrain, walls, creatures. An enemy that enters or starts its turn inside saves or treats it as real until the end of its next turn (illusory walls block it, illusory pits stop it).",
    targeting: {
      targetCategory: "creature",
    },
    activation: {
      action: "major_action",
    },
    recharge: "long_rest",
    offensiveStat: STATS.DOMINANCE,
    requirements: {
      powerLevel: 5,
      requiredTraits: ["Path of the Illusionist"],
    },
  },
  // TRT-236
  {
    name: "Through the Mirror",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.CUNNING,
    description: "Swap places with any double you can see, at any distance.",
    activation: {
      action: "minor_action",
    },
    requirements: {
      powerLevel: 2,
      requiredTraits: ["Path of the Escapist"],
    },
  },
  // TRT-237
  {
    name: "Now You See Me",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.CUNNING,
    description: "Gone.",
    requirements: {
      powerLevel: 4,
      requiredTraits: ["Path of the Escapist"],
    },
    grantedPowers: ["Disappearing Act"],
  },
  // TRT-238
  {
    name: "The Final Trick",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.CUNNING,
    description: "While Vanishing Trick keeps you invisible, your doubles can still act (Which One Is Real), and that doesn't end your invisibility.",
    requirements: {
      powerLevel: 5,
      requiredTraits: ["Path of the Escapist"],
    },
    grantedPowers: ["Vanishing Trick"],
  },
  // TRT-239
  {
    name: "Look Over There",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.CUNNING,
    description: "An enemy within 30 ft saves or loses its next Minor Action.",
    targeting: {
      targetCategory: "creature",
    },
    activation: {
      action: "minor_action",
    },
    offensiveStat: STATS.DOMINANCE,
    requirements: {
      powerLevel: 2,
      requiredTraits: ["Path of the Misdirector"],
    },
  },
  // TRT-240
  {
    name: "Switcheroo",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.CUNNING,
    description: "Swap them.",
    requirements: {
      powerLevel: 4,
      requiredTraits: ["Path of the Misdirector"],
    },
    grantedPowers: ["Swap"],
  },
  // TRT-241
  {
    name: "The Prestige",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.CUNNING,
    description: "LR. Until your next turn, each enemy attack against you or an ally within 30 ft makes the attacker save, or the attack targets another creature of your choice within 5 ft of the original target.",
    targeting: {
      targetCategory: "creature",
    },
    activation: {
      action: "minor_action",
    },
    recharge: "long_rest",
    offensiveStat: STATS.DOMINANCE,
    requirements: {
      powerLevel: 5,
      requiredTraits: ["Path of the Misdirector"],
    },
  },
  // TRT-242
  {
    name: "Many Hands",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.BINDING,
    description: "One Minor Action commands two of your T1 or tiny spirits.",
    requirements: {
      powerLevel: 2,
      requiredTraits: ["Path of the Legion"],
    },
  },
  // TRT-243
  {
    name: "Pack Call",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.BINDING,
    description: "When you summon a T1 spirit, two of it appear (one Minor still commands one).",
    requirements: {
      powerLevel: 4,
      requiredTraits: ["Path of the Legion"],
    },
  },
  // TRT-244
  {
    name: "Endless Host",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.BINDING,
    description: "LR. For 3 turns, each of your T1 or tiny spirits that's destroyed returns at the start of your turn.",
    activation: {
      action: "minor_action",
    },
    recharge: "long_rest",
    requirements: {
      powerLevel: 5,
      requiredTraits: ["Path of the Legion"],
    },
  },
  // TRT-245
  {
    name: "Evolve",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.BINDING,
    description: "Your Bound Spirit gains one: wings (flies), armor (+1 Resilience), reach (10 ft), or menace (its hit makes the target save or be frightened 1 turn).",
    requirements: {
      powerLevel: 2,
      requiredTraits: ["Path of the Binder"],
    },
  },
  // TRT-246
  {
    name: "Shared Senses",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.BINDING,
    description: "Your Bound Spirit uses your Resolve, not 0, and you can see and hear through it at any distance with no action.",
    requirements: {
      powerLevel: 4,
      requiredTraits: ["Path of the Binder"],
    },
  },
  // TRT-247
  {
    name: "True Form",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.BINDING,
    description: "When you cast Call the Host, it's your Bound Spirit's true form: no concentration, and it keeps your Evolve choice.",
    requirements: {
      powerLevel: 5,
      requiredTraits: ["Path of the Binder"],
    },
    grantedPowers: ["Call the Host"],
  },
  // TRT-248
  {
    name: "Lend a Spirit",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.BINDING,
    description: "Possession can target a willing ally within 30 ft instead of you.",
    requirements: {
      powerLevel: 2,
      requiredTraits: ["Path of the Medium"],
    },
  },
  // TRT-249
  {
    name: "Two Within",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.BINDING,
    description: "A creature can hold two Possession gifts at once.",
    requirements: {
      powerLevel: 4,
      requiredTraits: ["Path of the Medium"],
    },
  },
  // TRT-250
  {
    name: "Ascension",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.BINDING,
    description: "LR. For 3 turns you become a spirit: you move through creatures and objects, resist bludgeoning, piercing and slashing damage, and have the gift of every spirit whose name you know.",
    activation: {
      action: "minor_action",
    },
    recharge: "long_rest",
    requirements: {
      powerLevel: 5,
      requiredTraits: ["Path of the Medium"],
    },
  },
  // TRT-251
  {
    name: "Iron Grip",
    kind: "trait",
    description: "Linked enemies take −1 on saves against your powers.",
    requirements: {
      powerLevel: 2,
      requiredTraits: ["Path of the Dominator"],
    },
  },
  // TRT-252
  {
    name: "Lock the Mind",
    kind: "trait",
    description: "Seize them.",
    requirements: {
      powerLevel: 4,
      requiredTraits: ["Path of the Dominator"],
    },
    grantedPowers: ["Mind Lock"],
  },
  // TRT-253
  {
    name: "Absolute Rule",
    kind: "trait",
    description: "Their will is yours.",
    requirements: {
      powerLevel: 5,
      requiredTraits: ["Path of the Dominator"],
    },
    grantedPowers: ["Seize the Will"],
  },
  // TRT-254
  {
    name: "Grip",
    kind: "trait",
    description: "A creature within 60 ft saves or is lifted and moved 10 ft in any direction, up included. It drops at the end of your turn.",
    targeting: {
      targetCategory: "creature",
    },
    activation: {
      action: "major_action",
      resource: "mp",
      cost: 3,
    },
    offensiveStat: STATS.DOMINANCE,
    requirements: {
      powerLevel: 2,
      requiredTraits: ["Path of the Telekinetic"],
    },
  },
  // TRT-255
  {
    name: "Kinetic Shield",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.PROTECTION,
    description: "When a ranged attack or thrown object targets you or an ally within 30 ft, stop it in the air: the attack misses.",
    activation: {
      action: "reaction",
      resource: "mp",
      cost: 2,
    },
    requirements: {
      powerLevel: 4,
      requiredTraits: ["Path of the Telekinetic"],
    },
  },
  // TRT-256
  {
    name: "Mountain Mover",
    kind: "trait",
    description: "LR. Lift everything loose in a 20 ft sphere within 120 ft and hurl it. Each creature in the area saves or takes 3d10 bludgeoning, is pushed 20 ft in a direction you choose, and falls prone.",
    targeting: {
      targetCategory: "creature",
    },
    effectType: EFFECT_TYPES.DAMAGE,
    healthEffects: [
      {
        direction: "damage",
        diceCount: 3,
        diceSize: 10,
        damageType: DAMAGE_TYPES.BLUDGEONING,
      },
    ],
    activation: {
      action: "major_action",
    },
    recharge: "long_rest",
    offensiveStat: STATS.DOMINANCE,
    requirements: {
      powerLevel: 5,
      requiredTraits: ["Path of the Telekinetic"],
    },
  },
  // TRT-257
  {
    name: "Steady Minds",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.PROTECTION,
    description: "Hold them together.",
    requirements: {
      powerLevel: 2,
      requiredTraits: ["Path of the Empath"],
    },
    grantedPowers: ["Mental Fortress"],
  },
  // TRT-258
  {
    name: "Common Mind",
    kind: "trait",
    discipline: TRAIT_DISCIPLINES.PROTECTION,
    description: "Linked allies roll saves with the best Resolve among linked creatures.",
    requirements: {
      powerLevel: 4,
      requiredTraits: ["Path of the Empath"],
    },
  },
  // TRT-259
  {
    name: "One Mind",
    kind: "trait",
    description: "LR. For 3 turns, each linked ally can hold its Major Action and use it during another linked ally's turn.",
    activation: {
      action: "minor_action",
    },
    recharge: "long_rest",
    requirements: {
      powerLevel: 5,
      requiredTraits: ["Path of the Empath"],
    },
  },
];
