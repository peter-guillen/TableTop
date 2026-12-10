import { describe, expect, it } from "vitest";

import type { Constants } from "../../shared/constants/constantTypes";
import type { Background } from "../backgrounds/backgroundTypes";
import type { Item } from "../items/itemTypes";
import type { Power } from "../powers/powerTypes";
import type { Profession } from "../professions/professionTypes";
import type { Species } from "../species/speciesTypes";
import { defaultCharacterFormData } from "./characterDefaults";
import { getCharacterSkills, getCharacterStats } from "./characterStats";

// Only what the calculation reads
const library = {
  species: [
    {
      _id: "dwarf",
      statModifiers: [
        { stat: "resilience", value: 1 },
        { stat: "resolve", value: 1 },
      ],
    },
    {
      _id: "human",
      statModifiers: [
        { stat: "hpMax", value: 5 },
        { stat: "mpMax", value: 5 },
      ],
    },
  ] as unknown as Species[],
  backgrounds: [
    { _id: "hermit", statModifiers: [{ stat: "resilience", value: 1 }] },
  ] as unknown as Background[],
  professions: [
    {
      _id: "knight",
      statModifiers: [
        { stat: "might", value: 1 },
        { stat: "resilience", value: 3 },
        { stat: "hpMax", value: 30 },
        { stat: "mpMax", value: 10 },
      ],
      levelRewards: [
        {
          level: 2,
          statIncreases: [
            { stat: "hpMax", value: 8 },
            { stat: "mpMax", value: 2 },
          ],
        },
        { level: 3, statIncreases: [{ stat: "hpMax", value: 8 }] },
      ],
    },
  ] as unknown as Profession[],
  items: [
    {
      _id: "plate",
      statModifiers: [
        { stat: "resilience", value: 2, durationType: "permanent" },
        { stat: "stealth", value: -2, durationType: "permanent" },
      ],
    },
    {
      _id: "greatsword",
      statModifiers: [{ stat: "might", value: 2, durationType: "permanent" }],
    },
    {
      _id: "amulet",
      statModifiers: [{ stat: "accuracy", value: 2, durationType: "turns" }],
    },
    {
      _id: "husk",
      statModifiers: [{ stat: "momMax", value: -9, durationType: "permanent" }],
    },
  ] as unknown as Item[],
  constants: {
    BASE_MOM_MAX: 5,
    LEVEL_ONE_STAT_CAP: 5,
    STAT_CATEGORIES: {
      OFFENSIVE: { stats: ["might", "accuracy", "dominance"] },
      DEFENSIVE: { stats: ["resilience", "evasion", "resolve"] },
    },
    CLASSLESS_BASE_STATS: [
      { stat: "might", value: 1 },
      { stat: "hpMax", value: 24 },
    ],
    CLASSLESS_LEVEL_REWARDS: [
      { level: 2, statIncreases: [{ stat: "hpMax", value: 5 }] },
    ],
  } as unknown as Constants,
};

const knight = {
  ...defaultCharacterFormData,
  origin: { species: "dwarf", background: "hermit" },
  archetype: { profession: "knight" },
};
const noGear = defaultCharacterFormData.equipment;

describe("getCharacterStats", () => {
  it("adds class, species and background, at full HP and no Momentum", () => {
    expect(getCharacterStats(knight, library)).toMatchObject({
      might: 1,
      resilience: 5,
      resolve: 1,
      accuracy: 0,
      hp: 30,
      hpMax: 30,
      mp: 10,
      mpMax: 10,
      mom: 0,
      momMax: 5,
    });
  });

  it("raises HP and MP for a species that gives those instead", () => {
    const human = { ...knight, origin: { species: "human" } };
    expect(getCharacterStats(human, library)).toMatchObject({
      hpMax: 35,
      mpMax: 15,
    });
  });

  it("caps combat stats at 5 at level 1, gear included, and not after", () => {
    const armored = { ...knight, equipment: { ...noGear, armor: "plate" } };
    expect(getCharacterStats(armored, library).resilience).toBe(5);
    expect(
      getCharacterStats(
        { ...armored, progression: { ...knight.progression, level: 2 } },
        library,
      ).resilience,
    ).toBe(7);
  });

  it("counts only the rewards of claimed levels", () => {
    const progression = { ...knight.progression, level: 3, claimedLevel: 2 };
    expect(getCharacterStats({ ...knight, progression }, library)).toMatchObject(
      { hpMax: 38, mpMax: 12 },
    );
  });

  it("counts a two-handed weapon once and leaves out timed effects", () => {
    const equipment = {
      ...noGear,
      weapons: { mainHand: "greatsword", offHand: "greatsword" },
      accessories: ["amulet"],
    };
    expect(getCharacterStats({ ...knight, equipment }, library)).toMatchObject({
      might: 3,
      accuracy: 0,
    });
  });

  it("uses the classless base line and track, ignoring any class", () => {
    const classless = {
      ...knight,
      mode: "classless" as const,
      origin: {},
      progression: { ...knight.progression, level: 2, claimedLevel: 2 },
    };
    expect(getCharacterStats(classless, library)).toMatchObject({
      might: 1,
      resilience: 0,
      hpMax: 29,
    });
  });

  it("keeps saved HP, but never above the maximum or below zero maximums", () => {
    const stats = { resources: { hp: 12, mp: 99, mom: 3 } };
    const equipment = { ...noGear, armor: "husk" };
    expect(
      getCharacterStats({ ...knight, stats, equipment }, library),
    ).toMatchObject({ hp: 12, mp: 10, mom: 0, momMax: 0 });
  });
});

describe("getCharacterSkills", () => {
  const skillLibrary = {
    ...library,
    species: [
      { _id: "human", statModifiers: [], traits: ["versatile"] },
    ] as unknown as Species[],
    backgrounds: [
      {
        _id: "scholar",
        statModifiers: [],
        traits: [],
        skillProficiencies: ["arcana", "history"],
      },
    ] as unknown as Background[],
    professions: [
      { _id: "wizard", skillProficiencies: ["arcana"] },
    ] as unknown as Profession[],
    powers: [{ _id: "versatile", bonusSkillRanks: 1 }] as unknown as Power[],
    constants: {
      SKILLS: { ARCANA: "arcana", HISTORY: "history", STEALTH: "stealth" },
      SKILL_RANK_BONUS: 2,
      SKILL_RANK_CAPS: [2, 2, 2, 3, 3, 3, 4, 4, 4, 5],
      CLASSLESS_SKILL_RANKS: 2,
    } as unknown as Constants,
  };
  const wizard = {
    ...defaultCharacterFormData,
    origin: { species: "human", background: "scholar" },
    archetype: { profession: "wizard" },
  };
  const skill = (result: ReturnType<typeof getCharacterSkills>, name: string) =>
    result.skills.find((s) => s.skill === name);

  it("adds class, background and spent ranks, at +2 each", () => {
    const result = getCharacterSkills(
      { ...wizard, skillRanks: [{ skill: "history", ranks: 1 }] },
      skillLibrary,
    );
    expect(skill(result, "arcana")).toMatchObject({ rank: 2, bonus: 4 });
    expect(skill(result, "history")).toMatchObject({ rank: 2, bonus: 4 });
    expect(skill(result, "stealth")).toMatchObject({ rank: 0, bonus: 0 });
  });

  it("counts ranks to spend from levels, traits and classless", () => {
    expect(getCharacterSkills(wizard, skillLibrary).available).toBe(2);
    expect(
      getCharacterSkills(
        {
          ...wizard,
          mode: "classless",
          progression: { ...wizard.progression, level: 4 },
        },
        skillLibrary,
      ),
    ).toMatchObject({ available: 7, cap: 3 });
  });

  it("keeps a gear bonus within the rank cap, and applies penalties", () => {
    const equipment = { ...noGear, armor: "plate" };
    const items = [
      {
        _id: "plate",
        statModifiers: [
          { stat: "arcana", value: 2, durationType: "permanent" },
          { stat: "stealth", value: -2, durationType: "permanent" },
        ],
      },
    ] as unknown as Item[];
    const result = getCharacterSkills(
      { ...wizard, equipment },
      { ...skillLibrary, items },
    );
    expect(skill(result, "arcana")?.bonus).toBe(4);
    expect(skill(result, "stealth")?.bonus).toBe(-2);
  });
});
