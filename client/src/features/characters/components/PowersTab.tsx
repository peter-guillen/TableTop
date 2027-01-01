import { useState } from "react";

import { useGetAllPowersQuery } from "../../powers/api/powerApi";
import { useGetAllProfessionsQuery } from "../../professions/api/professionApi";
import { useGetAllSpeciesQuery } from "../../species/api/speciesApi";
import { useGetAllBackgroundsQuery } from "../../backgrounds/api/backgroundApi";
import type { CharacterSectionProps, Powers } from "../charactersTypes";
import { SearchInput } from "../../../shared/components/SearchInput";

interface PowersTabProps extends CharacterSectionProps {
  group: keyof Powers;
}

// The builder's Spells tab and Traits tab
export const PowersTab = ({
  group: key,
  formData,
  patchForm,
  constants,
}: PowersTabProps) => {
  const { data: powers = [], isLoading, isError } = useGetAllPowersQuery();
  const { data: professions = [] } = useGetAllProfessionsQuery();
  const { data: species = [] } = useGetAllSpeciesQuery();
  const { data: backgrounds = [] } = useGetAllBackgroundsQuery();
  const { level, claimedLevel, powerSlots } = formData.progression;
  const [expanded, setExpanded] = useState<string | null>(null);
  const [searchText, setSearchText] = useState("");
  // A spell's school or a trait's discipline
  const [type, setType] = useState("");
  const [powerLevel, setPowerLevel] = useState("");
  // There are hundreds, so powers the character can't have yet start hidden
  const [show, setShow] = useState("available");

  if (isLoading)
    return <p className="text-sm text-stone-400">Loading powers...</p>;
  if (isError)
    return <p className="text-sm text-red-500">Failed to load powers.</p>;

  const label = key === "spells" ? "Spells" : "Traits";

  const owned = [...formData.powers.spells, ...formData.powers.traits];

  // Traits from the species and background: free, and not saved in powers
  const speciesTraits =
    species.find((s) => s._id === formData.origin.species)?.traits ?? [];
  const backgroundTraits =
    backgrounds.find((b) => b._id === formData.origin.background)?.traits ?? [];
  const originIds = [...speciesTraits, ...backgroundTraits];

  // What the class granted at claimed levels uses no slot: automatic grants,
  // plus one option per class choice (the highest power level, if several are
  // owned). Same rule as character.model.js.
  const profession =
    formData.mode === "classed"
      ? professions.find((p) => p._id === formData.archetype.profession)
      : undefined;
  const claimedGrants = (profession?.levelRewards ?? [])
    .filter((r) => r.level <= Math.min(claimedLevel, level))
    .flatMap((r) => r.grants ?? []);
  const autoIds = claimedGrants.flatMap((g) =>
    g.type === "auto" && g.trait ? [g.trait] : [],
  );
  const freeIds = new Set([...autoIds, ...originIds]);
  // Options of a class choice whose free pick was deselected: taking one back
  // is free, and skips the level check
  const openChoiceIds: string[] = [];
  claimedGrants.forEach((g) => {
    if (g.type !== "professionChoice") return;
    const [chosen] = (g.options ?? [])
      .filter((id) => owned.includes(id) && !freeIds.has(id))
      .sort(
        (a, b) =>
          (powers.find((p) => p._id === b)?.requirements?.powerLevel ?? 1) -
          (powers.find((p) => p._id === a)?.requirements?.powerLevel ?? 1),
      );
    if (chosen) freeIds.add(chosen);
    else openChoiceIds.push(...(g.options ?? []));
  });

  function togglePower(id: string) {
    const selected = formData.powers[key];
    if (selected.includes(id)) {
      patchForm({
        powers: { ...formData.powers, [key]: selected.filter((p) => p !== id) },
      });
      return;
    }
    patchForm({ powers: { ...formData.powers, [key]: [...selected, id] } });
  }

  const options = powers.filter(
    (p) => p.kind === (key === "spells" ? "spell" : "trait"),
  );
  const selected = formData.powers[key];
  // Powers deleted from the library don't count, as on the server
  const used = options.filter(
    (p) => p._id && selected.includes(p._id) && !freeIds.has(p._id),
  ).length;
  const granted = selected.filter(
    (id) => freeIds.has(id) && !originIds.includes(id),
  ).length;
  const fromOrigin = options.filter(
    (p) => p._id && originIds.includes(p._id),
  ).length;

  const cards = options
    .map((power) => {
      if (!power._id) return null;
      const id = power._id;
      // Has it without picking it. One picked before the origin
      // granted it can still be deselected.
      const originLabel = speciesTraits.includes(id)
        ? "From your species"
        : backgroundTraits.includes(id)
          ? "From your background"
          : null;
      const picked = selected.includes(id);
      const sel = picked || originLabel !== null;
      // The character level that unlocks the power's level
      const unlockLevel =
        constants.POWER_LEVEL_UNLOCKS[
          power.requirements?.powerLevel ?? 1
        ];
      // Automatic grants skip the level and trait checks, as on the server
      const isAuto = autoIds.includes(id);
      const tooLow =
        unlockLevel > level &&
        !sel &&
        !isAuto &&
        !openChoiceIds.includes(id);
      const missingTraits = powers.filter(
        (p) =>
          p._id &&
          !sel &&
          !isAuto &&
          power.requirements?.requiredTraits?.includes(p._id) &&
          !formData.powers.traits.includes(p._id) &&
          !originIds.includes(p._id),
      );
      const locked = tooLow || missingTraits.length > 0;
      const matches =
        power.name.toLowerCase().includes(searchText.trim().toLowerCase()) &&
        (!type ||
          ((key === "spells" ? power.school : power.discipline) ?? "none") ===
            type) &&
        (!powerLevel ||
          String(power.requirements?.powerLevel ?? 1) === powerLevel) &&
        (show === "all" || (show === "selected" ? sel : !locked));
      if (!matches) return null;
      const maxed =
        used >= powerSlots[key] &&
        !sel &&
        !isAuto &&
        !openChoiceIds.includes(id);
      // Selected powers that need this trait: they go first
      const neededBy = powers.filter(
        (p) =>
          p._id &&
          picked &&
          !originLabel &&
          owned.includes(p._id) &&
          !autoIds.includes(p._id) &&
          p.requirements?.requiredTraits?.includes(id),
      );
      const open = expanded === id;

      return (
        <div
          key={id}
          className={`rounded-xl border overflow-hidden transition-all duration-200 ${
            sel
              ? "bg-emerald-50 dark:bg-emerald-500/10 border-emerald-300 dark:border-emerald-500/40"
              : "bg-white dark:bg-stone-900 border-stone-200 dark:border-stone-800"
          }`}
        >
          <div
            className="flex items-center justify-between px-4 py-3 cursor-pointer hover:bg-stone-50 dark:hover:bg-stone-800/60 transition-colors"
            onClick={() => setExpanded(open ? null : id)}
          >
            <div className="flex items-center gap-2 flex-wrap">
              <span
                className={`text-sm font-semibold ${
                  sel
                    ? "text-emerald-700 dark:text-emerald-400"
                    : "text-stone-900 dark:text-white"
                }`}
              >
                {power.name}
              </span>
              {power.school && (
                <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full border uppercase tracking-wide bg-stone-100 dark:bg-stone-800 text-stone-500 dark:text-stone-400 border-stone-200 dark:border-stone-700">
                  {power.school}
                </span>
              )}
              {power.discipline && (
                <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full border uppercase tracking-wide bg-stone-100 dark:bg-stone-800 text-stone-500 dark:text-stone-400 border-stone-200 dark:border-stone-700">
                  {power.discipline}
                </span>
              )}
              {originLabel && (
                <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full border uppercase tracking-wide bg-emerald-100 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-300 dark:border-emerald-500/40">
                  {originLabel}
                </span>
              )}
              {locked && (
                <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full border uppercase tracking-wide bg-stone-100 dark:bg-stone-800 text-stone-500 dark:text-stone-400 border-stone-200 dark:border-stone-700">
                  {tooLow ? `Lv ${unlockLevel}` : "Needs trait"}
                </span>
              )}
              {power.kind !== "trait" && power.activation?.cost > 0 && (
                <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full border uppercase tracking-wide bg-amber-50 dark:bg-amber-500/10 text-amber-800 dark:text-amber-300 border-amber-300 dark:border-amber-500/40">
                  {power.activation.cost} {power.activation.resource}
                </span>
              )}
            </div>
            <span className="text-[10px] text-stone-400 dark:text-stone-500 ml-2">
              {open ? "▲" : "▼"}
            </span>
          </div>

          {open && (
            <div className="px-4 pb-4 border-t border-stone-100 dark:border-stone-800">
              <p className="text-xs text-stone-500 dark:text-stone-400 leading-relaxed mt-3">
                {power.description}
              </p>
              {power.kind !== "trait" && power.activation && (
                <p className="text-xs text-stone-400 dark:text-stone-500 mt-2">
                  {power.activation.action.replace("_", " ")} ·{" "}
                  {power.recharge.replace("_", " ")}
                </p>
              )}
              <button
                type="button"
                onClick={() => togglePower(id)}
                disabled={
                  maxed ||
                  locked ||
                  neededBy.length > 0 ||
                  (originLabel !== null && !picked)
                }
                className={`mt-3 text-xs font-bold px-3 py-1.5 rounded-lg border transition-all duration-150 ${
                  sel
                    ? "bg-emerald-50 dark:bg-emerald-500/10 border-emerald-300 dark:border-emerald-500/40 text-emerald-700 dark:text-emerald-300"
                    : "bg-white dark:bg-stone-800 border-stone-200 dark:border-stone-700 text-stone-600 dark:text-stone-300 hover:border-emerald-300 dark:hover:border-emerald-500/40"
                } ${maxed || locked || neededBy.length > 0 || (originLabel && !picked) ? "opacity-40 cursor-not-allowed" : "cursor-pointer"}`}
              >
                {neededBy.length > 0
                  ? `Needed by ${neededBy.map((p) => p.name).join(", ")}`
                  : originLabel && !picked
                    ? originLabel
                    : sel
                      ? "Deselect"
                      : tooLow
                        ? `Requires level ${unlockLevel}`
                        : missingTraits.length > 0
                          ? `Requires ${missingTraits.map((p) => p.name).join(" and ")}`
                          : maxed
                            ? "No open slots"
                            : "Select"}
              </button>
            </div>
          )}
        </div>
      );
    })
    .filter(Boolean);
  const select =
    "min-w-0 rounded-lg border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-950 px-3 py-2 text-sm capitalize text-stone-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-600 dark:focus:ring-emerald-400";

  return (
    <div className="flex flex-col gap-3">
      <p className="text-xs font-semibold uppercase tracking-widest text-stone-500 dark:text-stone-400">
        {label} ({used}/{powerSlots[key]}
        {granted > 0 && `, +${granted} from class`}
        {fromOrigin > 0 && `, +${fromOrigin} from origin`})
      </p>

      {/* Enter in the search box must not save the character */}
      <div
        className="flex flex-col gap-2"
        onKeyDown={(event) => {
          if (event.key === "Enter" && event.target instanceof HTMLInputElement)
            event.preventDefault();
        }}
      >
        <SearchInput
          value={searchText}
          onChange={setSearchText}
          placeholder={`Search ${key}...`}
        />
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          <select
            aria-label="Show"
            value={show}
            onChange={(e) => setShow(e.target.value)}
            className={select}
          >
            <option value="available">Available to you</option>
            <option value="selected">Your {key}</option>
            <option value="all">All {key}</option>
          </select>
          <select
            aria-label={key === "spells" ? "School" : "Discipline"}
            value={type}
            onChange={(e) => setType(e.target.value)}
            className={select}
          >
            <option value="">
              {key === "spells" ? "All schools" : "All disciplines"}
            </option>
            {/* A trait with no discipline is found under "none" */}
            {(key === "spells"
              ? (constants.SPELL_SCHOOLS ?? [])
              : [...(constants.TRAIT_DISCIPLINES ?? []), "none"]
            ).map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
          <select
            aria-label="Power level"
            value={powerLevel}
            onChange={(e) => setPowerLevel(e.target.value)}
            className={select}
          >
            <option value="">All power levels</option>
            {Object.keys(constants.POWER_LEVEL_UNLOCKS).map((option) => (
              <option key={option} value={option}>
                Power level {option}
              </option>
            ))}
          </select>
        </div>
      </div>

      <p aria-live="polite" className="text-xs text-stone-500 dark:text-stone-400">
        Showing {cards.length} of {options.length} {key}
      </p>
      {cards.length === 0 && (
        <p className="text-sm italic text-stone-500 dark:text-stone-400">
          No {key} match. Try "All {key}" or a different filter.
        </p>
      )}
      <div className="flex flex-col gap-2">{cards}</div>
    </div>
  );
};
