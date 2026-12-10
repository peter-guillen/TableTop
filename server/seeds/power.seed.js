import mongoose from "mongoose";
import Power from "../domains/powers/power.model.js";
import Condition from "../domains/conditions/condition.model.js";
import { spellsManifestation } from "./powers/spells.manifestation.js";
import { spellsTransmutation } from "./powers/spells.transmutation.js";
import { spellsManipulation } from "./powers/spells.manipulation.js";
import { spellsNoetics } from "./powers/spells.noetics.js";
import { spellsVitalism } from "./powers/spells.vitalism.js";
import { techniques } from "./powers/techniques.js";
import { traitsGeneral } from "./powers/traits.general.js";
import { traitsProfessions } from "./powers/traits.professions.js";

// Every power in docs/design/POWER_CATALOG.md. The data files in ./powers hold
// names where the model wants _ids: grantedPowers, requirements.requiredTraits
// and conditions[].condition. seedPowers swaps them, so run condition.seed.js
// first.
export const powerSeeds = [
  ...spellsManifestation,
  ...spellsTransmutation,
  ...spellsManipulation,
  ...spellsNoetics,
  ...spellsVitalism,
  ...techniques,
  ...traitsGeneral,
  ...traitsProfessions,
];

export const seedPowers = async () => {
  const names = powerSeeds.map((power) => power.name);
  const duplicates = names.filter((name, i) => names.indexOf(name) !== i);
  if (duplicates.length > 0) {
    throw new Error(
      `Duplicate power names: ${[...new Set(duplicates)].join(", ")}`,
    );
  }

  // Each power gets its _id up front, so powers can point at each other
  // (a trait granting a technique, a path grant requiring its path trait)
  const powerIds = new Map(
    names.map((name) => [name, new mongoose.Types.ObjectId()]),
  );
  const conditions = await Condition.find({}, "name");

  const missingPowers = powerSeeds
    .flatMap((power) => [
      ...(power.grantedPowers ?? []),
      ...(power.requirements?.requiredTraits ?? []),
    ])
    .filter((name) => !powerIds.has(name));
  const missingConditions = powerSeeds
    .flatMap((power) => (power.conditions ?? []).map((c) => c.condition))
    .filter((name) => !conditions.some((c) => c.name === name));
  if (missingPowers.length > 0) {
    throw new Error(
      `Linked powers not found in the seed data: ${[...new Set(missingPowers)].join(", ")}`,
    );
  }
  if (missingConditions.length > 0) {
    throw new Error(
      `Conditions not found: ${[...new Set(missingConditions)].join(", ")} — seed the conditions first (npm run seed)`,
    );
  }

  const seeds = powerSeeds.map((power) => ({
    ...power,
    _id: powerIds.get(power.name),
    grantedPowers: (power.grantedPowers ?? []).map((name) =>
      powerIds.get(name),
    ),
    conditions: (power.conditions ?? []).map((c) => ({
      ...c,
      condition: conditions.find((cond) => cond.name === c.condition)._id,
    })),
    requirements: {
      ...power.requirements,
      requiredTraits: (power.requirements?.requiredTraits ?? []).map((name) =>
        powerIds.get(name),
      ),
    },
  }));

  await Power.deleteMany({});
  const created = await Power.insertMany(seeds);
  console.log(`Seeded ${created.length} powers.`);
  return created;
};
