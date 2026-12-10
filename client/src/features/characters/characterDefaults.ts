import type {
  Archetype,
  CharacterInput,
  Identity,
  Origin,
  Progression,
  Stats,
} from "./charactersTypes";

export const defaultIdentity: Identity = {
  name: "",
  age: 30,
  subjectPronoun: "they",
  objectPronoun: "them",
  portrait: "",
};

export const defaultOrigin: Origin = {};

export const defaultArchetype: Archetype = {};

export const defaultProgression: Progression = {
  level: 1,
  claimedLevel: 0,
  powerSlots: { spells: 3, traits: 3 },
};

export const defaultStats: Stats = {
  resources: { mom: 0 },
};

export const defaultCharacterFormData: CharacterInput = {
  identity: defaultIdentity,
  mode: "classed",
  origin: defaultOrigin,
  archetype: defaultArchetype,
  progression: defaultProgression,
  stats: defaultStats,
  conditions: [],
  inventory: [],
  equipment: {
    weapons: { mainHand: null, offHand: null },
    armor: null,
    accessories: [],
  },
  powers: {
    spells: [],
    traits: [],
  },
  skillRanks: [],
};
