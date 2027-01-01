import type { Background } from "../backgrounds/backgroundTypes";
import type { Item } from "../items/itemTypes";
import type { Profession } from "../professions/professionTypes";
import type { Species } from "../species/speciesTypes";
import {
  Skills,
  Constants,
  PowerGroup,
} from "../../shared/constants/constantTypes";

export type Id = string;

export interface Identity {
  name: string;
  age?: number;
  subjectPronoun?: string;
  objectPronoun?: string;
  portrait?: string;
}

export interface Origin {
  species?: Id;
  background?: Id;
}

export interface Archetype {
  profession?: Id;
}

export interface Progression {
  level: number;
  // Highest level whose rewards have been applied; below `level` means rewards are pending
  claimedLevel: number;
  powerSlots: Record<PowerGroup, number>;
}

export type ResourceKey = "hp" | "mp" | "mom";

// Current values only. Everything else is added up by getCharacterStats
// (characterStats.ts). hp and mp are missing while the character is at full.
export interface Stats {
  resources: {
    hp?: number;
    mp?: number;
    mom: number;
  };
}

export interface InventoryItem {
  item: Id;
  quantity: number;
  // The techniques picked for a weapon. Missing until one is picked
  techniques?: Id[];
}

export interface Equipment {
  weapons: {
    mainHand: Id | null;
    offHand: Id | null;
  };
  armor: Id | null;
  accessories: Id[];
}

export interface Powers {
  spells: Id[];
  traits: Id[];
}

export interface SkillRanks {
  skill: Skills;
  ranks: number;
}

export interface CharacterInput {
  identity: Identity;
  origin: Origin;
  mode: "classed" | "classless";
  archetype: Archetype;
  progression: Progression;
  stats: Stats;
  // Active conditions
  conditions: Id[];
  inventory: InventoryItem[];
  equipment: Equipment;
  powers: Powers;
  // Only ranks the player spent; getCharacterSkills adds the rest
  skillRanks: SkillRanks[];
}

export interface Character extends CharacterInput {
  _id: Id;
  userId: Id;
  createdAt: string;
  updatedAt: string;
}

// What changes during play, saved from the sheet without the editor
export type PlayState = Pick<CharacterInput, "stats" | "conditions">;

export type PatchForm = (updated: Partial<CharacterInput>) => void;

export interface CharacterBaseProps {
  formData: CharacterInput;
  patchForm: PatchForm;
}

export interface CharacterSectionProps extends CharacterBaseProps {
  constants: Constants;
}

export interface CharacterArchetypeProps extends CharacterBaseProps {
  species: Species[];
  backgrounds: Background[];
  professions: Profession[];
  items: Item[];
  // A saved character keeps its gear when its class or background changes
  isEditing: boolean;
}
