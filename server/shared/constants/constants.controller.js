import {
  PROFESSIONS,
  DAMAGE_TYPES,
  SPELL_SCHOOLS,
  STATS,
  OFFENSIVE_STATS,
  STAT_CATEGORIES,
  SKILLS,
  RARITY,
  QUALITY,
  MATERIALS,
  PROPERTIES,
  ARMOR,
  MAX_LEVEL,
  LEVEL_ONE_STAT_CAP,
  SKILL_RANK_BONUS,
  SKILL_RANK_CAPS,
  CLASSLESS_SKILL_RANKS,
  BASE_MOM_MAX,
  CLASSLESS_BASE_STATS,
  CLASSLESS_LEVEL_REWARDS,
} from "./constants.js";

export const getConstants = (req, res) => {
  // The client renders these as lists, so send their values as arrays.
  // STATS and SKILLS stay as objects (the client reads them with Object.values).
  res.json({
    PROFESSIONS,
    DAMAGE_TYPES: Object.values(DAMAGE_TYPES),
    SPELL_SCHOOLS: Object.values(SPELL_SCHOOLS),
    STATS,
    OFFENSIVE_STATS,
    STAT_CATEGORIES,
    SKILLS,
    RARITY: Object.values(RARITY),
    QUALITY: Object.values(QUALITY),
    MATERIALS: Object.values(MATERIALS),
    PROPERTIES: Object.values(PROPERTIES),
    ARMOR,
    MAX_LEVEL,
    LEVEL_ONE_STAT_CAP,
    SKILL_RANK_BONUS,
    SKILL_RANK_CAPS,
    CLASSLESS_SKILL_RANKS,
    BASE_MOM_MAX,
    CLASSLESS_BASE_STATS,
    CLASSLESS_LEVEL_REWARDS,
  });
};
