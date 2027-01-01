import { useEffect, useRef, useState } from "react";
import { LuX } from "react-icons/lu";

import { useGetAllProfessionsQuery } from "../../professions/api/professionApi";
import { useGetAllPowersQuery } from "../../powers/api/powerApi";
import { useGetAllSpeciesQuery } from "../../species/api/speciesApi";
import { useGetAllBackgroundsQuery } from "../../backgrounds/api/backgroundApi";
import type { CharacterSectionProps } from "../charactersTypes";
import type { PowerGroup } from "../../../shared/constants/constantTypes";
import { SearchInput } from "../../../shared/components/SearchInput";
import { ghostButton, primaryButton } from "../../../shared/styles/theme";

// Techniques are left out on purpose: they come from weapon properties
const KIND_TO_GROUP: Record<string, PowerGroup> = {
  spell: "spells",
  trait: "traits",
};

const GROUP_LABELS: Record<PowerGroup, string> = {
  spells: "Spells",
  traits: "Traits",
};

const STAT_LABELS: Record<string, string> = {
  hpMax: "HP Max",
  mpMax: "MP Max",
  momMax: "Momentum Max",
};

const PILL =
  "text-sm font-semibold px-3 py-1 rounded-full border bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-300 border-stone-200 dark:border-stone-700";

const LABEL =
  "text-xs font-semibold uppercase tracking-widest text-stone-500 dark:text-stone-400";

export const CharacterProgression = ({
  formData,
  patchForm,
  constants,
}: CharacterSectionProps) => {
  const { data: professions = [] } = useGetAllProfessionsQuery();
  const { data: allPowers = [] } = useGetAllPowersQuery();
  const { data: species = [] } = useGetAllSpeciesQuery();
  const { data: backgrounds = [] } = useGetAllBackgroundsQuery();
  const [picks, setPicks] = useState<Record<number, string>>({});
  const [preview, setPreview] = useState<number | null>(null);
  // Search and filters of each free pick, by the grant's index
  const [filters, setFilters] = useState<
    Record<
      number,
      { group?: PowerGroup; search?: string; type?: string; powerLevel?: string }
    >
  >({});

  // The level chosen in "Jump to level", before Go is pressed
  const [jumpTo, setJumpTo] = useState("");
  // Levels just claimed without asking, because they had nothing to choose
  const [autoClaimed, setAutoClaimed] = useState<{
    from: number;
    to: number;
  } | null>(null);

  // The level-up modal. While it's open the page behind it doesn't scroll,
  // Escape closes it, and Tab stays inside. Closing it keeps the picks
  const [isOpen, setIsOpen] = useState(false);
  const dialogRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!isOpen) return;
    const opener = document.activeElement as HTMLElement | null;
    dialogRef.current?.focus();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsOpen(false);
      if (event.key !== "Tab" || !dialogRef.current) return;
      const stops = dialogRef.current.querySelectorAll<HTMLElement>(
        "button:not([disabled]), input, select",
      );
      const first = stops[0];
      const last = stops[stops.length - 1];
      const active = document.activeElement;
      if (event.shiftKey && (active === first || active === dialogRef.current)) {
        event.preventDefault();
        last?.focus();
      } else if (!event.shiftKey && active === last) {
        event.preventDefault();
        first?.focus();
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
      opener?.focus();
    };
  }, [isOpen]);

  const { mode, origin, archetype, progression, powers, stats } = formData;
  const { level, claimedLevel, powerSlots } = progression;
  const maxLevel = constants.MAX_LEVEL;

  const profession = professions.find((p) => p._id === archetype.profession);
  const track =
    mode === "classless"
      ? constants.CLASSLESS_LEVEL_REWARDS
      : (profession?.levelRewards ?? []);
  const hasTrack = mode === "classless" || Boolean(profession);

  const nextLevel = claimedLevel + 1;
  const pending = hasTrack && claimedLevel < level;
  const reward = track.find((r) => r.level === nextLevel);
  const grants = reward?.grants ?? [];

  // Slot increases land before picks, so this level's picks can use the new slots
  const slotsAfter = { ...powerSlots };
  (reward?.slotIncreases ?? []).forEach(({ group, value }) => {
    slotsAfter[group] += value;
  });

  const owned = [...powers.spells, ...powers.traits];
  // Traits from the species and background: free, and not saved in powers
  const originIds = [
    ...(species.find((s) => s._id === origin.species)?.traits ?? []),
    ...(backgrounds.find((b) => b._id === origin.background)?.traits ?? []),
  ];

  // What the class granted at claimed levels uses no slot: automatic grants,
  // plus one option per class choice (the highest power level, if several are
  // owned). Same rule as character.model.js.
  const claimedGrants = track
    .filter((r) => r.level <= Math.min(claimedLevel, level))
    .flatMap((r) => r.grants ?? []);
  const freeIds = new Set<string>(originIds);
  claimedGrants.forEach((g) => {
    if (g.type === "auto" && g.trait) freeIds.add(g.trait);
  });
  claimedGrants.forEach((g) => {
    if (g.type !== "professionChoice") return;
    const [chosen] = (g.options ?? [])
      .filter((id) => owned.includes(id) && !freeIds.has(id))
      .sort(
        (a, b) =>
          (allPowers.find((p) => p._id === b)?.requirements?.powerLevel ?? 1) -
          (allPowers.find((p) => p._id === a)?.requirements?.powerLevel ?? 1),
      );
    if (chosen) freeIds.add(chosen);
  });
  // Powers deleted from the library don't count, as on the server
  const slotted = {
    spells: powers.spells.filter(
      (id) => !freeIds.has(id) && allPowers.some((p) => p._id === id),
    ),
    traits: powers.traits.filter(
      (id) => !freeIds.has(id) && allPowers.some((p) => p._id === id),
    ),
  };

  const autoIds = grants
    .filter((g) => g.type === "auto" && g.trait)
    .map((g) => g.trait as string);

  const choices = grants
    .map((grant, index) => ({ grant, index }))
    .filter(({ grant }) => grant.type !== "auto")
    .map(({ grant, index }) => {
      const otherIds = [
        ...autoIds,
        ...Object.entries(picks)
          .filter(([i]) => Number(i) !== index)
          .map(([, id]) => id),
      ];
      const candidates =
        grant.type === "professionChoice"
          ? allPowers.filter((p) => grant.options?.includes(p._id ?? ""))
          : allPowers.filter((p) => KIND_TO_GROUP[p.kind]);
      // Class choices are free; only free picks need an open slot
      const isFull = (group: PowerGroup) =>
        grant.type !== "professionChoice" &&
        slotted[group].length +
          Object.entries(picks).filter(
            ([i, id]) =>
              Number(i) !== index &&
              grants[Number(i)]?.type === "playerChoice" &&
              KIND_TO_GROUP[allPowers.find((o) => o._id === id)?.kind ?? ""] ===
                group,
          ).length >=
          slotsAfter[group];
      const full = { spells: isFull("spells"), traits: isFull("traits") };
      const options = candidates.filter((p) => {
        const group = KIND_TO_GROUP[p.kind];
        if (!p._id || !group) return false;
        if (
          owned.includes(p._id) ||
          originIds.includes(p._id) ||
          otherIds.includes(p._id)
        )
          return false;
        // A class choice can come before the level that unlocks it
        if (
          grant.type !== "professionChoice" &&
          constants.POWER_LEVEL_UNLOCKS[p.requirements?.powerLevel ?? 1] >
          nextLevel
        )
          return false;
        // Every required trait must be owned or granted at this level. One
        // deleted from the library is ignored, as on the server.
        const missingTrait = (p.requirements?.requiredTraits ?? []).some(
          (id) =>
            !powers.traits.includes(id) &&
            !originIds.includes(id) &&
            !autoIds.includes(id) &&
            allPowers.some((o) => o._id === id),
        );
        return !missingTrait && !full[group];
      });
      const picked = options.some((o) => o._id === picks[index])
        ? picks[index]
        : "";
      return { grant, index, options, picked, full };
    });

  const canClaim = choices.every((c) => c.picked || c.options.length === 0);

  // Sets the level and claims what it can on the way there. With withPicks, the
  // level waiting is claimed with the picks made for it. After that, levels with
  // nothing to choose are claimed until one needs a choice
  function claimUpTo(target: number, withPicks: boolean) {
    const nextPowers = { ...powers };
    const nextSlots = { ...powerSlots };
    // The maximums go up by themselves once a level is claimed. A wounded
    // character's current HP and MP rise by the same amount; a full one has
    // nothing saved and stays full.
    const resources = { ...stats.resources };
    let claimed = claimedLevel;
    while (claimed < target) {
      const next = track.find((r) => r.level === claimed + 1);
      const isPicked = withPicks && claimed === claimedLevel;
      if (!isPicked && (next?.grants ?? []).some((g) => g.type !== "auto"))
        break;

      const gained = [
        ...(next?.grants ?? [])
          .filter((g) => g.type === "auto")
          .map((g) => g.trait),
        ...(isPicked ? choices.map((c) => c.picked) : []),
      ];
      gained.forEach((id) => {
        const group =
          KIND_TO_GROUP[allPowers.find((p) => p._id === id)?.kind ?? ""];
        if (id && group && !nextPowers[group].includes(id))
          nextPowers[group] = [...nextPowers[group], id];
      });
      (next?.statIncreases ?? []).forEach(({ stat, value }) => {
        if (stat === "hpMax" && resources.hp !== undefined)
          resources.hp += value;
        if (stat === "mpMax" && resources.mp !== undefined)
          resources.mp += value;
      });
      (next?.slotIncreases ?? []).forEach(({ group, value }) => {
        nextSlots[group] += value;
      });
      claimed += 1;
    }

    patchForm({
      powers: nextPowers,
      stats: { resources },
      progression: {
        ...progression,
        level: target,
        claimedLevel: claimed,
        powerSlots: nextSlots,
      },
    });
    setPicks({});
    setFilters({});
    setPreview(null);
    setJumpTo("");
    const firstAuto = claimedLevel + (withPicks ? 2 : 1);
    setAutoClaimed(
      claimed >= firstAuto ? { from: firstAuto, to: claimed } : null,
    );
    // Stays open for the next choice, or to show what was claimed
    setIsOpen(claimed < target || claimed >= firstAuto);
    // The button just pressed may be disabled now, which would drop the focus
    dialogRef.current?.focus();
  }

  // Levels after this one that still need a choice
  const choicesAhead = track.filter(
    (r) =>
      r.level > nextLevel &&
      r.level <= level &&
      (r.grants ?? []).some((g) => g.type !== "auto"),
  ).length;
  const autoRewards = autoClaimed
    ? track.filter(
        (r) => r.level >= autoClaimed.from && r.level <= autoClaimed.to,
      )
    : [];
  const autoStats: Record<string, number> = {};
  autoRewards
    .flatMap((r) => r.statIncreases ?? [])
    .forEach(({ stat, value }) => {
      autoStats[stat] = (autoStats[stat] ?? 0) + value;
    });
  const autoSlots: Partial<Record<PowerGroup, number>> = {};
  autoRewards
    .flatMap((r) => r.slotIncreases ?? [])
    .forEach(({ group, value }) => {
      autoSlots[group] = (autoSlots[group] ?? 0) + value;
    });

  const { TECHNIQUE_PICKS } = constants;
  const autoTechniques = autoClaimed
    ? TECHNIQUE_PICKS[autoClaimed.to - 1] -
      TECHNIQUE_PICKS[Math.max(autoClaimed.from - 2, 0)]
    : 0;

  // The modal shows the level clicked on the track, or else the one waiting to
  // be claimed
  const shownLevel = preview ?? (pending ? nextLevel : level);
  const claiming = pending && shownLevel === nextLevel;
  const shown = track.find((r) => r.level === shownLevel);
  const shownGrants = shown?.grants ?? [];
  const shownAutoIds = shownGrants
    .filter((g) => g.type === "auto" && g.trait)
    .map((g) => g.trait as string);
  const shownTechniques =
    shownLevel > 1
      ? TECHNIQUE_PICKS[shownLevel - 1] - TECHNIQUE_PICKS[shownLevel - 2]
      : 0;
  const shownEmpty =
    shownTechniques === 0 &&
    shownGrants.length === 0 &&
    (shown?.statIncreases ?? []).length === 0 &&
    (shown?.slotIncreases ?? []).length === 0;

  return (
    <div className="bg-white dark:bg-stone-900 rounded-xl border border-stone-200 dark:border-stone-800 p-4">
      <div className="flex items-baseline justify-between gap-2">
        <p className={LABEL}>Progression</p>
        <p className="text-sm font-semibold text-stone-700 dark:text-stone-200">
          Level {level} of {maxLevel}
        </p>
      </div>

      {/* Slot meters */}
      <div className="flex flex-col gap-1.5 mt-3">
        {(Object.keys(GROUP_LABELS) as PowerGroup[]).map((group) => {
          const used = slotted[group].length;
          const granted = powers[group].filter((id) => freeIds.has(id)).length;
          const cap = powerSlots[group];
          return (
            <div key={group} className="flex items-center gap-2">
              <span className="text-xs font-semibold text-stone-500 dark:text-stone-400 w-12">
                {GROUP_LABELS[group]}
              </span>
              <div className="flex gap-0.5 flex-1">
                {Array.from({ length: Math.max(cap, used) }, (_, i) => (
                  <span
                    key={i}
                    className={`h-2 flex-1 max-w-4 rounded-sm ${
                      i >= cap
                        ? "bg-red-400"
                        : i < used
                          ? "bg-emerald-500"
                          : "bg-stone-200 dark:bg-stone-700"
                    }`}
                  />
                ))}
              </div>
              <span
                className={`text-xs font-bold ${used > cap ? "text-red-500" : "text-stone-500 dark:text-stone-400"}`}
              >
                {used}/{cap}
              </span>
              {granted > 0 && (
                <span
                  title="Granted by your class or origin; uses no slots"
                  className="text-xs font-semibold text-emerald-700 dark:text-emerald-400"
                >
                  +{granted} free
                </span>
              )}
            </div>
          );
        })}
      </div>

      <button
        type="button"
        onClick={() => {
          // A level's rewards are claimed before the next level
          if (!pending)
            patchForm({ progression: { ...progression, level: level + 1 } });
          setPreview(null);
          setAutoClaimed(null);
          setIsOpen(true);
        }}
        disabled={!hasTrack || (!pending && level >= maxLevel)}
        className={`${primaryButton} w-full mt-4 px-4 py-2.5 text-sm disabled:opacity-40 disabled:cursor-not-allowed`}
      >
        {pending
          ? `Choose level ${nextLevel} rewards`
          : level >= maxLevel
            ? "Max Level"
            : "Level Up"}
      </button>
      {/* For a character who joins late, or replaces one who died. Levels not
          claimed yet can also be taken back here */}
      {hasTrack && claimedLevel < maxLevel && (
        <div className="flex gap-2 mt-2">
          <select
            aria-label="Jump to level"
            value={jumpTo}
            onChange={(e) => setJumpTo(e.target.value)}
            className="flex-1 min-w-0 rounded-lg border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-950 px-3 py-2 text-sm text-stone-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-600 dark:focus:ring-emerald-400"
          >
            <option value="">Jump to level...</option>
            {Array.from({ length: maxLevel }, (_, i) => i + 1)
              .filter((lvl) => lvl >= claimedLevel && lvl !== level)
              .map((lvl) => (
                <option key={lvl} value={lvl}>
                  Level {lvl}
                </option>
              ))}
          </select>
          <button
            type="button"
            onClick={() => claimUpTo(Number(jumpTo), false)}
            disabled={!jumpTo}
            className={`${ghostButton} px-4 py-2 text-sm disabled:opacity-40 disabled:cursor-not-allowed`}
          >
            Go
          </button>
        </div>
      )}
      {hasTrack ? (
        <button
          type="button"
          onClick={() => {
            setPreview(pending ? null : level);
            setAutoClaimed(null);
            setIsOpen(true);
          }}
          className="block mx-auto mt-2 text-xs text-stone-500 dark:text-stone-400 underline underline-offset-2 hover:text-stone-700 dark:hover:text-stone-200 cursor-pointer"
        >
          See all levels
        </button>
      ) : (
        <p className="text-xs italic text-stone-500 dark:text-stone-400 mt-2">
          Choose a class to start leveling.
        </p>
      )}

      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center sm:p-6">
          <div
            aria-hidden="true"
            onClick={() => setIsOpen(false)}
            className="absolute inset-0 bg-stone-950/60"
          />
          <div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="level-up-title"
            tabIndex={-1}
            className="relative flex flex-col w-full h-full sm:h-auto sm:max-h-full max-w-4xl bg-white dark:bg-stone-900 sm:rounded-2xl sm:border border-stone-200 dark:border-stone-800 shadow-xl focus:outline-none"
          >
            {/* Title and level track */}
            <div className="px-5 py-4 border-b border-stone-200 dark:border-stone-800">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2
                    id="level-up-title"
                    className="text-2xl font-bold text-amber-700 dark:text-amber-400"
                  >
                    Level {shownLevel}
                  </h2>
                  <p className="text-sm text-stone-500 dark:text-stone-400">
                    {mode === "classless" ? "Classless" : profession?.name} ·{" "}
                    {claiming
                      ? `Rewards to claim${
                          choicesAhead > 0
                            ? `, then ${choicesAhead} more level${choicesAhead === 1 ? "" : "s"} with choices`
                            : ""
                        }`
                      : shownLevel <= claimedLevel
                        ? "Claimed"
                        : "Preview"}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  aria-label="Close"
                  className="flex items-center justify-center w-9 h-9 shrink-0 rounded-lg text-stone-500 hover:bg-stone-100 dark:text-stone-400 dark:hover:bg-stone-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 dark:focus-visible:ring-emerald-400 cursor-pointer"
                >
                  <LuX size={20} aria-hidden="true" />
                </button>
              </div>

              {/* Filled = claimed, highlighted = waiting to claim, hollow = upcoming */}
              <div className="flex flex-wrap gap-0.5 sm:gap-1.5 mt-3">
                {Array.from({ length: maxLevel }, (_, i) => i + 1).map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => setPreview(lvl)}
                    aria-label={`Show level ${lvl}`}
                    aria-pressed={shownLevel === lvl}
                    className={`w-8 h-8 rounded-full border-2 text-sm font-bold flex items-center justify-center transition-colors cursor-pointer ${
                      lvl <= claimedLevel
                        ? "bg-emerald-700 border-emerald-700 text-white dark:bg-emerald-500 dark:border-emerald-500 dark:text-stone-950"
                        : pending && lvl === nextLevel
                          ? "bg-emerald-50 dark:bg-emerald-500/10 border-emerald-500 text-emerald-700 dark:text-emerald-300"
                          : "bg-white dark:bg-stone-950 border-stone-300 dark:border-stone-700 text-stone-500 dark:text-stone-400 hover:border-emerald-600 dark:hover:border-emerald-500"
                    } ${shownLevel === lvl ? "ring-2 ring-offset-2 ring-amber-500 dark:ring-offset-stone-900" : ""}`}
                  >
                    {lvl}
                  </button>
                ))}
              </div>
            </div>

            {/* The key scrolls back to the top when the level changes */}
            <div
              key={shownLevel}
              className="flex-1 min-h-0 overflow-y-auto px-5 py-4 flex flex-col gap-6"
            >
              {autoClaimed && preview === null && (
                <p
                  role="status"
                  className="rounded-lg border border-emerald-300 dark:border-emerald-500/40 bg-emerald-50 dark:bg-emerald-500/10 px-4 py-3 text-sm text-emerald-800 dark:text-emerald-300"
                >
                  <span className="font-semibold">
                    {autoClaimed.from === autoClaimed.to
                      ? `Level ${autoClaimed.from} claimed for you`
                      : `Levels ${autoClaimed.from} to ${autoClaimed.to} claimed for you`}
                  </span>
                  {" (nothing to choose): "}
                  <span className="capitalize">
                    {[
                      ...Object.entries(autoStats).map(
                        ([stat, value]) =>
                          `${value > 0 ? "+" : ""}${value} ${STAT_LABELS[stat] ?? stat}`,
                      ),
                      ...Object.entries(autoSlots).map(
                        ([group, value]) =>
                          `+${value} ${group.slice(0, -1)} slot${value === 1 ? "" : "s"}`,
                      ),
                      ...(autoTechniques > 0
                        ? [
                            `+${autoTechniques} technique pick${autoTechniques === 1 ? "" : "s"}`,
                          ]
                        : []),
                      ...autoRewards
                        .flatMap((r) => r.grants ?? [])
                        .map(
                          (g) =>
                            allPowers.find((p) => p._id === g.trait)?.name ??
                            "a power",
                        ),
                    ].join(", ") || "no rewards"}
                  </span>
                </p>
              )}
              <section>
                <h3 className={`${LABEL} mb-2`}>You gain</h3>
                {shownEmpty ? (
                  <p className="text-sm italic text-stone-500 dark:text-stone-400">
                    No rewards at this level.
                  </p>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {(shown?.statIncreases ?? []).map(({ stat, value }) => (
                      <span key={stat} className={`${PILL} capitalize`}>
                        {value > 0 ? "+" : ""}
                        {value} {STAT_LABELS[stat] ?? stat}
                      </span>
                    ))}
                    {(shown?.slotIncreases ?? []).map(({ group, value }) => (
                      <span key={group} className={PILL}>
                        +{value} {GROUP_LABELS[group].toLowerCase().slice(0, -1)}{" "}
                        slot
                        {value === 1 ? "" : "s"}
                      </span>
                    ))}
                    {shownTechniques > 0 && (
                      <span className={PILL}>
                        +{shownTechniques} technique pick, chosen on your weapon
                        in Equipment
                      </span>
                    )}
                    {/* Read-only when looking at another level */}
                    {!claiming &&
                      shownGrants
                        .filter((g) => g.type !== "auto")
                        .map((g, i) => (
                          <span key={i} className={PILL}>
                            {g.type === "professionChoice"
                              ? `Class choice: ${(g.options ?? [])
                                  .map(
                                    (id) =>
                                      allPowers.find((p) => p._id === id)
                                        ?.name ?? id,
                                  )
                                  .join(" or ")}`
                              : "Free pick: a spell or a trait"}
                          </span>
                        ))}
                  </div>
                )}
                {shownAutoIds.map((id) => {
                  const power = allPowers.find((p) => p._id === id);
                  return (
                    <div
                      key={id}
                      className="mt-3 rounded-lg border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-950/60 p-3"
                    >
                      <p className="font-semibold text-stone-900 dark:text-white">
                        {power?.name ?? id}
                        <span className="ml-2 text-xs font-normal capitalize text-stone-500 dark:text-stone-400">
                          {power?.kind} from your class
                        </span>
                      </p>
                      <p className="mt-1 text-sm text-stone-600 dark:text-stone-300">
                        {power?.description}
                      </p>
                    </div>
                  );
                })}
              </section>

              {claiming &&
                choices.map(({ grant, index, options, picked, full }) => {
                  if (grant.type === "professionChoice")
                    return (
                      <section key={index}>
                        <h3 className={`${LABEL} mb-2`}>
                          Class choice: pick one
                        </h3>
                        {options.length === 0 ? (
                          <p className="text-sm italic text-stone-500 dark:text-stone-400">
                            No eligible powers.
                          </p>
                        ) : (
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            {options.map((p) => (
                              <button
                                key={p._id}
                                type="button"
                                aria-pressed={picked === p._id}
                                onClick={() =>
                                  setPicks({ ...picks, [index]: p._id ?? "" })
                                }
                                className={`text-left rounded-xl border-2 p-4 transition-colors cursor-pointer ${
                                  picked === p._id
                                    ? "bg-emerald-50 dark:bg-emerald-500/10 border-emerald-500"
                                    : "border-stone-200 dark:border-stone-800 hover:border-emerald-300 dark:hover:border-emerald-500/40"
                                }`}
                              >
                                <span className="block font-bold text-stone-900 dark:text-white">
                                  {p.name}
                                </span>
                                <span className="block text-xs capitalize text-stone-500 dark:text-stone-400">
                                  {[
                                    p.kind,
                                    p.school ?? p.discipline,
                                    p.activation?.cost &&
                                      `${p.activation.cost} ${p.activation.resource?.toUpperCase()}`,
                                  ]
                                    .filter(Boolean)
                                    .join(" · ")}
                                </span>
                                <span className="block mt-2 text-sm text-stone-600 dark:text-stone-300">
                                  {p.description}
                                </span>
                              </button>
                            ))}
                          </div>
                        )}
                      </section>
                    );

                  const filter = filters[index] ?? {};
                  const group =
                    filter.group ?? (full.spells ? "traits" : "spells");
                  const inGroup = options.filter(
                    (p) => KIND_TO_GROUP[p.kind] === group,
                  );
                  // A trait with no discipline is found under "none"
                  const types =
                    group === "spells"
                      ? constants.SPELL_SCHOOLS
                      : [...(constants.TRAIT_DISCIPLINES ?? []), "none"];
                  const query = (filter.search ?? "").trim().toLowerCase();
                  const listed = inGroup.filter(
                    (p) =>
                      p.name.toLowerCase().includes(query) &&
                      (!filter.type ||
                        ((group === "spells" ? p.school : p.discipline) ??
                          "none") === filter.type) &&
                      (!filter.powerLevel ||
                        String(p.requirements?.powerLevel ?? 1) ===
                          filter.powerLevel),
                  );
                  const pickedPower = options.find((p) => p._id === picked);
                  const select =
                    "min-w-0 rounded-lg border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-950 px-3 py-2 text-sm capitalize text-stone-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-600 dark:focus:ring-emerald-400";

                  return (
                    <section key={index}>
                      <h3 className={`${LABEL} mb-2`}>
                        Free pick: one spell or one trait
                      </h3>
                      <div className="inline-flex rounded-lg border border-stone-300 dark:border-stone-700 p-1 mb-3">
                        {(Object.keys(GROUP_LABELS) as PowerGroup[]).map((g) => (
                          <button
                            key={g}
                            type="button"
                            aria-pressed={group === g}
                            onClick={() =>
                              // Schools and disciplines differ, so the type goes
                              setFilters({
                                ...filters,
                                [index]: { ...filter, group: g, type: "" },
                              })
                            }
                            className={`px-4 py-1.5 rounded-md text-sm font-semibold transition-colors cursor-pointer ${
                              group === g
                                ? "bg-emerald-700 text-white dark:bg-emerald-500 dark:text-stone-950"
                                : "text-stone-600 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800"
                            }`}
                          >
                            {GROUP_LABELS[g]} (
                            {
                              options.filter((p) => KIND_TO_GROUP[p.kind] === g)
                                .length
                            }
                            )
                          </button>
                        ))}
                      </div>

                      {inGroup.length === 0 ? (
                        <p className="text-sm text-stone-500 dark:text-stone-400">
                          {full.spells && full.traits
                            ? "Your spell and trait slots are full, so there's nothing to pick. You can still claim this level."
                            : full[group]
                              ? `Your ${group.slice(0, -1)} slots are full. Pick a ${group === "spells" ? "trait" : "spell"}, or close this and free a slot in the ${GROUP_LABELS[group]} tab.`
                              : `No ${group} you can take yet.`}
                        </p>
                      ) : (
                        <>
                          {/* Enter in the search box must not save the character */}
                          <div
                            className="grid grid-cols-2 sm:grid-cols-[1fr_auto_auto] gap-2 mb-3"
                            onKeyDown={(event) => {
                              if (event.key === "Enter") event.preventDefault();
                            }}
                          >
                            <div className="col-span-2 sm:col-span-1">
                              <SearchInput
                                value={filter.search ?? ""}
                                onChange={(search) =>
                                  setFilters({
                                    ...filters,
                                    [index]: { ...filter, group, search },
                                  })
                                }
                                placeholder={`Search ${group}...`}
                              />
                            </div>
                            <select
                              aria-label={
                                group === "spells" ? "School" : "Discipline"
                              }
                              value={filter.type ?? ""}
                              onChange={(e) =>
                                setFilters({
                                  ...filters,
                                  [index]: {
                                    ...filter,
                                    group,
                                    type: e.target.value,
                                  },
                                })
                              }
                              className={select}
                            >
                              <option value="">
                                {group === "spells"
                                  ? "All schools"
                                  : "All disciplines"}
                              </option>
                              {(types ?? []).map((type) => (
                                <option key={type} value={type}>
                                  {type}
                                </option>
                              ))}
                            </select>
                            <select
                              aria-label="Power level"
                              value={filter.powerLevel ?? ""}
                              onChange={(e) =>
                                setFilters({
                                  ...filters,
                                  [index]: {
                                    ...filter,
                                    group,
                                    powerLevel: e.target.value,
                                  },
                                })
                              }
                              className={select}
                            >
                              <option value="">All power levels</option>
                              {Object.entries(constants.POWER_LEVEL_UNLOCKS)
                                .filter(([, unlock]) => unlock <= nextLevel)
                                .map(([powerLevel]) => (
                                  <option key={powerLevel} value={powerLevel}>
                                    Power level {powerLevel}
                                  </option>
                                ))}
                            </select>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            <ul
                              aria-label={`${GROUP_LABELS[group]} to pick from`}
                              className="h-64 md:h-80 overflow-y-auto rounded-lg border border-stone-200 dark:border-stone-800 divide-y divide-stone-200 dark:divide-stone-800"
                            >
                              {listed.length === 0 && (
                                <li className="p-4 text-sm italic text-stone-500 dark:text-stone-400">
                                  No {group} match your search.
                                </li>
                              )}
                              {listed.map((p) => (
                                <li key={p._id}>
                                  <button
                                    type="button"
                                    aria-pressed={picked === p._id}
                                    onClick={() =>
                                      setPicks({
                                        ...picks,
                                        [index]: p._id ?? "",
                                      })
                                    }
                                    className={`w-full text-left px-4 py-2.5 transition-colors cursor-pointer ${
                                      picked === p._id
                                        ? "bg-emerald-50 dark:bg-emerald-500/10"
                                        : "hover:bg-stone-50 dark:hover:bg-stone-800/60"
                                    }`}
                                  >
                                    <span
                                      className={`block text-sm font-semibold ${picked === p._id ? "text-emerald-700 dark:text-emerald-400" : "text-stone-900 dark:text-white"}`}
                                    >
                                      {p.name}
                                    </span>
                                    <span className="block text-xs capitalize text-stone-500 dark:text-stone-400">
                                      {[
                                        p.school ?? p.discipline,
                                        `PL ${p.requirements?.powerLevel ?? 1}`,
                                        p.activation?.cost &&
                                          `${p.activation.cost} ${p.activation.resource?.toUpperCase()}`,
                                      ]
                                        .filter(Boolean)
                                        .join(" · ")}
                                    </span>
                                  </button>
                                </li>
                              ))}
                            </ul>

                            {/* On a phone the pick shows above the list, where
                                it can be seen */}
                            <div
                              aria-live="polite"
                              className={`rounded-lg border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-950/60 p-4 max-h-48 md:max-h-none md:h-80 overflow-y-auto ${pickedPower ? "order-first md:order-none" : ""}`}
                            >
                              {pickedPower ? (
                                <>
                                  <p className={LABEL}>Your pick</p>
                                  <p className="mt-1 text-lg font-bold text-stone-900 dark:text-white">
                                    {pickedPower.name}
                                  </p>
                                  <p className="text-sm capitalize text-stone-500 dark:text-stone-400">
                                    {[
                                      pickedPower.kind,
                                      pickedPower.school ??
                                        pickedPower.discipline,
                                      `Power level ${pickedPower.requirements?.powerLevel ?? 1}`,
                                    ]
                                      .filter(Boolean)
                                      .join(" · ")}
                                  </p>
                                  <p className="mt-1 text-sm capitalize text-stone-500 dark:text-stone-400">
                                    {[
                                      pickedPower.activation?.action?.replace(
                                        "_",
                                        " ",
                                      ),
                                      pickedPower.activation?.cost &&
                                        `${pickedPower.activation.cost} ${pickedPower.activation.resource?.toUpperCase()}`,
                                      pickedPower.targeting?.range &&
                                        `${pickedPower.targeting.range} ft`,
                                      ...(pickedPower.healthEffects ?? []).map(
                                        (e) =>
                                          `${e.flat ?? (e.diceCount && e.diceSize ? `${e.diceCount}d${e.diceSize}` : "")} ${e.direction === "healing" ? "healing" : (e.damageType ?? "random")}`,
                                      ),
                                      pickedPower.recharge !== "unlimited" &&
                                        pickedPower.recharge?.replace("_", " "),
                                    ]
                                      .filter(Boolean)
                                      .join(" · ")}
                                  </p>
                                  <p className="mt-3 text-sm leading-relaxed text-stone-700 dark:text-stone-300">
                                    {pickedPower.description}
                                  </p>
                                </>
                              ) : (
                                <p className="text-sm italic text-stone-500 dark:text-stone-400">
                                  Pick one to see what it does. You can change it
                                  until you claim the level.
                                </p>
                              )}
                            </div>
                          </div>
                        </>
                      )}
                    </section>
                  );
                })}
            </div>

            <div className="flex items-center justify-between gap-3 px-5 py-4 border-t border-stone-200 dark:border-stone-800">
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className={`${ghostButton} px-4 py-2.5 text-sm`}
              >
                {claiming ? "Decide later" : "Close"}
              </button>
              {claiming ? (
                <button
                  type="button"
                  onClick={() => claimUpTo(level, true)}
                  disabled={!canClaim}
                  className={`${primaryButton} px-5 py-2.5 text-sm disabled:opacity-40 disabled:cursor-not-allowed`}
                >
                  {canClaim
                    ? `Claim level ${nextLevel}${level > nextLevel ? " and continue" : ""}`
                    : "Make your choices to claim"}
                </button>
              ) : (
                pending && (
                  <button
                    type="button"
                    onClick={() => setPreview(null)}
                    className={`${primaryButton} px-5 py-2.5 text-sm`}
                  >
                    Back to level {nextLevel}
                  </button>
                )
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
