import { useState } from "react";

import type { CharacterArchetypeProps, Id } from "../charactersTypes";
import { defaultProgression, defaultStats } from "../characterDefaults";

export const CharacterArchetype = ({
  formData,
  patchForm,
  species,
  backgrounds,
  professions,
  items,
  isEditing,
}: CharacterArchetypeProps) => {
  const { origin, archetype, mode, progression, powers, skillRanks } =
    formData;
  // Classless characters start with the gear of any one class
  const [gearClass, setGearClass] = useState<Id | undefined>(undefined);

  // Changing track wipes claimed rewards, so ask first once there is progress to lose
  const hasProgress =
    progression.claimedLevel > 0 ||
    progression.level > 1 ||
    powers.spells.length + powers.traits.length + skillRanks.length > 0;
  const confirmReset = () =>
    !hasProgress ||
    window.confirm(
      "Changing this resets level, powers, skills and stats back to the start. Continue?",
    );

  // Swaps the old class's and background's gear for the new ones', and keeps
  // what the player added. A saved character may have lost or sold some, so its
  // gear is left alone.
  function startingInventory(classId?: Id, backgroundId?: Id) {
    if (isEditing) return {};
    const inventory = formData.inventory.map((entry) => ({ ...entry }));
    const oldClass = mode === "classless" ? gearClass : archetype.profession;
    for (const { item, quantity } of [
      ...(professions.find((p) => p._id === oldClass)?.startingItems ?? []),
      ...(backgrounds.find((b) => b._id === origin.background)?.startingItems ??
        []),
    ]) {
      const entry = inventory.find((e) => e.item === item);
      if (entry) entry.quantity -= quantity;
    }
    const kept = inventory.filter((entry) => entry.quantity > 0);
    for (const { item, quantity } of [
      ...(professions.find((p) => p._id === classId)?.startingItems ?? []),
      ...(backgrounds.find((b) => b._id === backgroundId)?.startingItems ?? []),
    ]) {
      const entry = kept.find((e) => e.item === item);
      if (entry) entry.quantity += quantity;
      else kept.push({ item, quantity });
    }
    return { inventory: kept };
  }

  // Equips the class's armor, its first weapon, and a shield or other
  // off-hand-only weapon. The rest stays in the inventory.
  function startingEquipment(classId?: Id) {
    if (isEditing) return {};
    const gear = (
      professions.find((p) => p._id === classId)?.startingItems ?? []
    ).map(({ item }) => items.find((i) => i._id === item));
    const main = gear.find(
      (i) => i?.category === "weapon" && i.handedness !== "off_hand_only",
    );
    const off =
      main?.handedness === "two_handed"
        ? main
        : gear.find((i) => i?.handedness === "off_hand_only");
    return {
      equipment: {
        weapons: { mainHand: main?._id ?? null, offHand: off?._id ?? null },
        armor: gear.find((i) => i?.category === "armor")?._id ?? null,
        accessories: [],
      },
    };
  }

  const selectClasses =
    "bg-transparent border-none text-stone-900 dark:text-white text-xs font-semibold outline-none cursor-pointer w-full mt-0.5 leading-tight";

  const fieldClasses =
    "bg-stone-50 dark:bg-stone-950/60 border border-stone-200 dark:border-stone-800 rounded-lg px-3 py-2 flex flex-col justify-center min-w-0 focus-within:border-emerald-600 dark:focus-within:border-emerald-500 transition-colors";

  return (
    <div className="flex items-stretch gap-2 flex-wrap">
      <div className="bg-stone-100 dark:bg-stone-950 border border-stone-200 dark:border-stone-800 rounded-lg p-0.5 flex gap-0.5 flex-shrink-0 self-stretch items-center">
        {(["classed", "classless"] as const).map((m) => (
          <button
            type="button"
            key={m}
            onClick={() => {
              if (m === mode || !confirmReset()) return;
              // Switching tracks restarts progression, since claimed rewards came from the old track
              patchForm({
                mode: m,
                archetype: { ...archetype, profession: undefined },
                progression: defaultProgression,
                stats: defaultStats,
                powers: { spells: [], traits: [] },
                skillRanks: [],
                ...startingInventory(undefined, origin.background),
                ...startingEquipment(),
              });
              setGearClass(undefined);
            }}
            className={`px-3 py-1.5 rounded-md text-[10px] font-bold uppercase tracking-wide transition-all duration-150 ${
              mode === m
                ? "bg-white dark:bg-stone-800 text-stone-900 dark:text-white shadow-sm"
                : "text-stone-400 dark:text-stone-500 hover:text-stone-700 dark:hover:text-stone-300"
            }`}
          >
            {m === "classed" ? "Classed" : "Classless"}
          </button>
        ))}
      </div>

      <div className={`${fieldClasses} flex-1 min-w-[90px]`}>
        <p className="text-[10px] font-semibold uppercase tracking-widest text-stone-500 dark:text-stone-400 mb-2">
          Species
        </p>
        <select
          required
          className={selectClasses}
          value={origin.species ?? ""}
          onChange={(e) =>
            patchForm({
              origin: { ...origin, species: e.target.value || undefined },
            })
          }
        >
          <option value="">Select species</option>
          {species.map((s) => (
            <option key={s._id} value={s._id}>
              {s.name}
            </option>
          ))}
        </select>
      </div>

      <div className={`${fieldClasses} flex-1 min-w-[90px]`}>
        <p className="text-[10px] font-semibold uppercase tracking-widest text-stone-500 dark:text-stone-400 mb-2">
          Background
        </p>
        <select
          required
          className={selectClasses}
          value={origin.background ?? ""}
          onChange={(e) => {
            const { inventory = formData.inventory } = startingInventory(
              mode === "classless" ? gearClass : archetype.profession,
              e.target.value,
            );
            const { weapons, armor, accessories } = formData.equipment;
            const carries = (id: Id | null) =>
              inventory.some((entry) => entry.item === id);
            patchForm({
              origin: { ...origin, background: e.target.value || undefined },
              inventory,
              // The old background's item may have been equipped
              equipment: {
                weapons: {
                  mainHand: carries(weapons.mainHand) ? weapons.mainHand : null,
                  offHand: carries(weapons.offHand) ? weapons.offHand : null,
                },
                armor: carries(armor) ? armor : null,
                accessories: accessories.filter(carries),
              },
            });
          }}
        >
          <option value="">Select background</option>
          {backgrounds.map((b) => (
            <option key={b._id} value={b._id}>
              {b.name}
            </option>
          ))}
        </select>
      </div>

      {mode === "classed" && (
        <div className={`${fieldClasses} flex-1 min-w-[100px]`}>
          <p className="text-[10px] font-semibold uppercase tracking-widest text-stone-500 dark:text-stone-400 mb-2">
            Class
          </p>
          <select
            required
            className={selectClasses}
            value={archetype.profession ?? ""}
            onChange={(e) => {
              if (!confirmReset()) return;
              patchForm({
                archetype: {
                  ...archetype,
                  profession: e.target.value || undefined,
                },
                progression: defaultProgression,
                stats: defaultStats,
                powers: { spells: [], traits: [] },
                skillRanks: [],
                ...startingInventory(e.target.value, origin.background),
                ...startingEquipment(e.target.value),
              });
            }}
          >
            <option value="">Select class</option>
            {professions.map((p) => (
              <option key={p._id} value={p._id}>
                {p.name}
              </option>
            ))}
          </select>
        </div>
      )}

      {mode === "classless" && !isEditing && (
        <div className={`${fieldClasses} flex-1 min-w-[100px]`}>
          <p className="text-[10px] font-semibold uppercase tracking-widest text-stone-500 dark:text-stone-400 mb-2">
            Starting Gear
          </p>
          <select
            aria-label="Starting gear"
            className={selectClasses}
            value={gearClass ?? ""}
            onChange={(e) => {
              const classId = e.target.value || undefined;
              setGearClass(classId);
              patchForm({
                ...startingInventory(classId, origin.background),
                ...startingEquipment(classId),
              });
            }}
          >
            <option value="">Select a class's gear</option>
            {professions.map((p) => (
              <option key={p._id} value={p._id}>
                {p.name}
              </option>
            ))}
          </select>
        </div>
      )}
    </div>
  );
};
