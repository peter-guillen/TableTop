import type { Constants, Stats } from "../../shared/constants/constantTypes";
import type { Background } from "../backgrounds/backgroundTypes";
import type { Item } from "../items/itemTypes";
import type { Profession } from "../professions/professionTypes";
import type { Species } from "../species/speciesTypes";
import type { CharacterInput } from "./charactersTypes";

// A character's stats are never saved: they're added up from what the character
// is made of, so swapping gear or rebalancing a class updates everyone.
// Shared by the builder, the sheet and the list (decided 2026-12-09).
//
// class (or the classless base line) + species + background + rewards claimed
// so far + equipped gear, then the level 1 cap (GAME_RULES sections 2 and 11)
export function getCharacterStats(
  character: CharacterInput,
  library: {
    species: Species[];
    backgrounds: Background[];
    professions: Profession[];
    items: Item[];
    constants: Constants;
  },
): Record<Stats, number> {
  const { origin, archetype, mode, progression, equipment } = character;
  const { constants } = library;

  const profession =
    mode === "classed"
      ? library.professions.find((p) => p._id === archetype?.profession)
      : undefined;
  const track =
    mode === "classless"
      ? constants.CLASSLESS_LEVEL_REWARDS
      : (profession?.levelRewards ?? []);
  const claimedLevel = Math.min(progression.claimedLevel, progression.level);

  // A two-handed weapon fills both hands but counts once
  const equippedIds = new Set([
    equipment.weapons.mainHand,
    equipment.weapons.offHand,
    equipment.armor,
    ...equipment.accessories,
  ]);

  const modifiers = [
    ...(mode === "classless"
      ? constants.CLASSLESS_BASE_STATS
      : (profession?.statModifiers ?? [])),
    ...(library.species.find((s) => s._id === origin.species)?.statModifiers ??
      []),
    ...(library.backgrounds.find((b) => b._id === origin.background)
      ?.statModifiers ?? []),
    ...track
      .filter((reward) => reward.level <= claimedLevel)
      .flatMap((reward) => reward.statIncreases ?? []),
    // A "turns" modifier is an effect the player triggers, not a constant bonus
    ...library.items
      .filter((item) => item._id && equippedIds.has(item._id))
      .flatMap((item) => item.statModifiers)
      .filter((modifier) => modifier.durationType !== "turns"),
  ];

  const totals: Record<Stats, number> = {
    might: 0,
    accuracy: 0,
    dominance: 0,
    resilience: 0,
    evasion: 0,
    resolve: 0,
    movement: 0,
    initiative: 0,
    hp: 0,
    hpMax: 0,
    mp: 0,
    mpMax: 0,
    mom: 0,
    momMax: constants.BASE_MOM_MAX,
  };
  for (const { stat, value } of modifiers) {
    // Items can also raise skills, which aren't stats
    if (stat in totals) totals[stat as Stats] += value;
  }

  if (progression.level === 1) {
    for (const stat of [
      ...constants.STAT_CATEGORIES.OFFENSIVE.stats,
      ...constants.STAT_CATEGORIES.DEFENSIVE.stats,
    ]) {
      totals[stat] = Math.min(totals[stat], constants.LEVEL_ONE_STAT_CAP);
    }
  }
  for (const max of ["hpMax", "mpMax", "momMax"] as const) {
    totals[max] = Math.max(0, totals[max]);
  }

  // Current values. Saved HP or MP is missing while the character is at full,
  // and a saved value can be above a maximum that has since dropped.
  const { hp, mp, mom } = character.stats.resources;
  totals.hp = Math.min(hp ?? totals.hpMax, totals.hpMax);
  totals.mp = Math.min(mp ?? totals.mpMax, totals.mpMax);
  totals.mom = Math.min(mom, totals.momMax);

  return totals;
}
