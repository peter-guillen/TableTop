import { useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { LuArrowLeft, LuPen, LuTrash2, LuSparkles } from "react-icons/lu";

import { NotFound } from "../../../app/pages/NotFound.tsx";
import { ErrorMessage } from "../../../shared/components/ErrorMessage.tsx";
import { LoadingSpinner } from "../../../shared/components/LoadingSpinner";
import {
  useDeleteCharacterMutation,
  useGetCharacterByIdQuery,
  useUpdateCharacterMutation,
} from "../api/characterApi.tsx";
import { useGetConstantsQuery } from "../../../shared/constants/api/constantsApi";
import { useGetAllSpeciesQuery } from "../../species/api/speciesApi";
import { useGetAllBackgroundsQuery } from "../../backgrounds/api/backgroundApi";
import { useGetAllProfessionsQuery } from "../../professions/api/professionApi";
import { useGetAllItemsQuery } from "../../items/api/itemApi";
import { useGetAllPowersQuery } from "../../powers/api/powerApi";
import { getCharacterSkills, getCharacterStats } from "../characterStats";
import {
  defaultCharacterFormData,
  defaultProgression,
} from "../characterDefaults";
import { CharacterPlay } from "./CharacterPlay";
import type { PlayState, ResourceKey } from "../charactersTypes";
import type { Power } from "../../powers/powerTypes";

const STAT_GROUPS = ["OFFENSIVE", "DEFENSIVE", "MOBILITY"] as const;

const SIGNED_STATS: string[] = ["might"];

const POWER_GROUPS = [
  { label: "Spells", key: "spells" },
  { label: "Traits", key: "traits" },
] as const;

export const CharacterDetails = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const {
    data: character,
    isLoading,
    isError,
    error,
  } = useGetCharacterByIdQuery(id ?? "", { skip: !id });
  const {
    data: constants,
    isLoading: constantsLoading,
    isError: constantsError,
  } = useGetConstantsQuery();
  const {
    data: species = [],
    isLoading: speciesLoading,
    isError: speciesError,
  } = useGetAllSpeciesQuery();
  const {
    data: backgrounds = [],
    isLoading: backgroundsLoading,
    isError: backgroundsError,
  } = useGetAllBackgroundsQuery();
  const {
    data: professions = [],
    isLoading: professionsLoading,
    isError: professionsError,
  } = useGetAllProfessionsQuery();
  const {
    data: items = [],
    isLoading: itemsLoading,
    isError: itemsError,
  } = useGetAllItemsQuery();
  const {
    data: powers = [],
    isLoading: powersLoading,
    isError: powersError,
  } = useGetAllPowersQuery();
  const [deleteCharacter, { isLoading: isDeleting }] =
    useDeleteCharacterMutation();

  // Play changes show at once and save in the background, one request at a
  // time. Clicks made during a save go out together in the next one, so an
  // older value can't overwrite a newer one. The loop keeps running if the
  // player leaves the page.
  const [updateCharacter] = useUpdateCharacterMutation();
  const [play, setPlay] = useState<PlayState | null>(null);
  const [saveFailed, setSaveFailed] = useState(false);
  const unsaved = useRef<PlayState | null>(null);
  const saving = useRef(false);

  const savePlay = async () => {
    if (saving.current) return;
    saving.current = true;
    while (unsaved.current) {
      const data = unsaved.current;
      unsaved.current = null;
      const result = await updateCharacter({ id: id ?? "", data });
      setSaveFailed("error" in result);
      if ("error" in result) {
        // Kept for "Try again" or the next change, whichever comes first
        unsaved.current ??= data;
        break;
      }
    }
    saving.current = false;
  };

  // The stats are added up from these, so a sheet without one would show wrong
  // numbers
  if (
    isLoading ||
    speciesLoading ||
    backgroundsLoading ||
    professionsLoading ||
    itemsLoading ||
    powersLoading ||
    constantsLoading
  )
    return <LoadingSpinner />;
  // The server answers 404 for a character that doesn't exist, someone else's,
  // or a malformed id. Anything else (server down, network) is a real failure.
  const isNotFound = error && "status" in error && error.status === 404;
  if (isNotFound || (!isError && !character)) return <NotFound />;
  if (isError || !character) return <ErrorMessage />;

  if (
    speciesError ||
    backgroundsError ||
    professionsError ||
    itemsError ||
    powersError ||
    constantsError ||
    !constants
  )
    return <ErrorMessage message="Error loading character options" />;

  const handleDelete = async () => {
    if (
      !window.confirm(
        `Delete ${character.identity.name}? This can't be undone.`,
      )
    )
      return;
    const result = await deleteCharacter(character._id);
    if (!("error" in result)) navigate("/characters");
  };

  const { identity, origin, mode, equipment } = character;
  // Characters saved before leveling existed have no claimedLevel/powerSlots
  const progression = { ...defaultProgression, ...character.progression };
  // Classless characters saved before 2026-12-09 have no archetype
  const archetype = character.archetype ?? {};
  const library = {
    species,
    backgrounds,
    professions,
    items,
    powers,
    constants,
  };
  const sheet = {
    ...character,
    ...play,
    progression,
    archetype,
    // Characters saved before skill ranks have none
    skillRanks: character.skillRanks ?? [],
  };
  const totals = getCharacterStats(sheet, library);
  // The same character with nothing equipped, to color what gear changes
  const bare = { ...sheet, equipment: defaultCharacterFormData.equipment };
  const ungeared = getCharacterStats(bare, library);
  const ungearedSkills = getCharacterSkills(bare, library).skills;
  const skills = getCharacterSkills(sheet, library).skills.filter(
    ({ bonus }) => bonus !== 0,
  );

  // Characters saved before play mode have no conditions
  const current: PlayState = play ?? {
    stats: character.stats,
    conditions: character.conditions ?? [],
  };
  const changePlay = (changes: Partial<PlayState>) => {
    const next = { ...current, ...changes };
    unsaved.current = next;
    setPlay(next);
    savePlay();
  };
  const changeResources = (changes: Partial<Record<ResourceKey, number>>) => {
    const hp = Math.max(0, changes.hp ?? totals.hp);
    const mp = Math.max(0, changes.mp ?? totals.mp);
    const mom = Math.max(0, changes.mom ?? totals.mom);
    changePlay({
      stats: {
        resources: {
          // Full HP and MP are saved as nothing, so they stay full when the
          // maximum goes up
          hp: hp >= totals.hpMax ? undefined : hp,
          mp: mp >= totals.mpMax ? undefined : mp,
          mom: Math.min(mom, totals.momMax),
        },
      },
    });
  };
  // Powers without a cost get no button
  const renderUse = (power: Power) => {
    const { resource, cost } = power.activation ?? {};
    if (!resource || !cost) return null;
    return (
      <button
        type="button"
        aria-label={`Use ${power.name} for ${cost} ${resource.toUpperCase()}`}
        disabled={totals[resource] < cost}
        onClick={() => changeResources({ [resource]: totals[resource] - cost })}
        className="shrink-0 rounded-lg border border-amber-500 bg-amber-500 px-2.5 py-1 text-xs font-bold text-stone-950 hover:bg-amber-400 transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
      >
        Use · {cost} {resource.toUpperCase()}
      </button>
    );
  };

  const speciesEntry = species.find((s) => s._id === origin.species);
  const backgroundEntry = backgrounds.find((b) => b._id === origin.background);
  const professionEntry = professions.find(
    (p) => p._id === archetype.profession,
  );
  const professionName =
    mode === "classless" ? "Classless" : professionEntry?.name;

  // e.g. "Level 3 Human Warrior · Soldier · they/them · 27 years old"
  const summary = [
    [`Level ${progression.level}`, speciesEntry?.name, professionName]
      .filter(Boolean)
      .join(" "),
    backgroundEntry?.name,
    [identity.subjectPronoun, identity.objectPronoun].filter(Boolean).join("/"),
    identity.age ? `${identity.age} years old` : "",
  ]
    .filter(Boolean)
    .join(" · ");

  const rewardsPending =
    (mode === "classless" || Boolean(archetype.profession)) &&
    progression.claimedLevel < progression.level;

  // What the class granted at claimed levels uses no slot: automatic grants,
  // plus one option per class choice. Same rule as character.model.js.
  const owned = [...character.powers.spells, ...character.powers.traits];
  const claimedGrants =
    mode === "classed"
      ? (professionEntry?.levelRewards ?? [])
          .filter(
            (r) =>
              r.level <= Math.min(progression.claimedLevel, progression.level),
          )
          .flatMap((r) => r.grants ?? [])
      : [];
  // Traits from the species and background: free, and not saved in powers
  const originTraits = [
    ...(speciesEntry?.traits ?? []).map((id) => ({
      id,
      source: speciesEntry?.name,
    })),
    ...(backgroundEntry?.traits ?? []).map((id) => ({
      id,
      source: backgroundEntry?.name,
    })),
  ];
  const freeIds = new Set(originTraits.map(({ id }) => id));
  claimedGrants.forEach((g) => {
    if (g.type === "auto" && g.trait) freeIds.add(g.trait);
  });
  claimedGrants.forEach((g) => {
    if (g.type !== "professionChoice") return;
    const [chosen] = (g.options ?? [])
      .filter((powerId) => owned.includes(powerId) && !freeIds.has(powerId))
      .sort(
        (a, b) =>
          (powers.find((p) => p._id === b)?.requirements?.powerLevel ?? 1) -
          (powers.find((p) => p._id === a)?.requirements?.powerLevel ?? 1),
      );
    if (chosen) freeIds.add(chosen);
  });

  const { mainHand, offHand } = equipment.weapons;
  const weaponSlots =
    mainHand !== null && mainHand === offHand
      ? [{ label: "Both Hands", id: mainHand }]
      : [
          { label: "Main Hand", id: mainHand },
          { label: "Off Hand", id: offHand },
        ];
  const armor = items.find((i) => i._id === equipment.armor);
  const accessories = equipment.accessories
    .map((accessoryId) => items.find((i) => i._id === accessoryId))
    .filter((i) => i !== undefined);

  // A weapon in hand offers a technique if it has at least one of its
  // properties. The technique is then free, taught by a trait, or picked for
  // that weapon. Same rule as character.model.js.
  const weaponsInHand = weaponSlots.map(({ id: weaponId }) => ({
    properties: (items.find((i) => i._id === weaponId)?.properties ??
      []) as string[],
    picks:
      character.inventory.find((entry) => entry.item === weaponId)
        ?.techniques ?? [],
  }));
  // Some techniques also have to be taught by a trait
  const traitIds = [
    ...character.powers.traits,
    ...originTraits.map(({ id }) => id),
  ];
  const techniques = powers.filter(
    (p) =>
      p.kind === "technique" &&
      constants.POWER_LEVEL_UNLOCKS[p.requirements?.powerLevel ?? 1] <=
        progression.level &&
      weaponsInHand.some(
        ({ properties, picks }) =>
          (p.requirements?.properties ?? []).some((prop) =>
            properties.includes(prop),
          ) &&
          ((!p.activation?.cost && p.recharge === "unlimited") ||
            (p.requirements?.requiredTraits ?? []).length > 0 ||
            picks.includes(p._id ?? "")),
      ) &&
      (p.requirements?.requiredTraits ?? []).every((trait) =>
        traitIds.includes(trait),
      ),
  );

  const techniquesPicked = techniques.filter(
    (p) =>
      (p.activation?.cost > 0 || p.recharge !== "unlimited") &&
      (p.requirements?.requiredTraits ?? []).length === 0,
  ).length;

  return (
    <div className="min-h-screen bg-stone-50 dark:bg-stone-950 p-4 sm:p-6 transition-colors duration-300">
      <div className="max-w-6xl mx-auto">
        {/* Back + Actions */}
        <div className="flex items-center justify-between gap-3 mb-6">
          <Link
            to="/characters"
            className="flex items-center gap-2 text-stone-500 hover:text-stone-900 dark:text-stone-400 dark:hover:text-white transition-all group"
          >
            <LuArrowLeft
              size={20}
              className="group-hover:-translate-x-1 transition-transform"
            />
            <span>Back to Characters</span>
          </Link>

          <div className="flex items-center gap-2">
            <Link
              to={`/characters/${character._id}/edit`}
              className="inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2 font-semibold border border-stone-300 dark:border-stone-700 text-stone-700 dark:text-stone-300 hover:bg-stone-100 hover:text-stone-900 dark:hover:bg-stone-800 dark:hover:text-stone-100 transition-colors"
            >
              <LuPen size={16} aria-hidden="true" />
              Edit
            </Link>
            <button
              type="button"
              onClick={handleDelete}
              disabled={isDeleting}
              className="inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2 font-semibold border border-red-300 dark:border-red-500/40 bg-red-50 dark:bg-red-500/10 text-red-700 dark:text-red-300 hover:bg-red-100 dark:hover:bg-red-500/20 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <LuTrash2 size={16} aria-hidden="true" />
              {isDeleting ? "Deleting..." : "Delete"}
            </button>
          </div>
        </div>

        {/* Header Card */}
        <div className="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 shadow-sm p-5 sm:p-8 mb-4">
          <div className="flex items-start gap-4 mb-6">
            <div className="shrink-0 flex items-center justify-center w-14 h-14 sm:w-16 sm:h-16 rounded-xl bg-emerald-700 text-white dark:bg-emerald-500 dark:text-stone-950 text-2xl sm:text-3xl font-extrabold uppercase">
              {identity.name.charAt(0) || "?"}
            </div>
            <div className="flex-1 min-w-0">
              <h1 className="text-3xl sm:text-5xl font-bold break-words text-amber-700 dark:text-amber-400 mb-2">
                {identity.name}
              </h1>
              <p className="text-sm text-stone-500 dark:text-stone-400">
                {summary}
              </p>
            </div>
            <div
              title={
                rewardsPending
                  ? `Level ${progression.claimedLevel + 1} rewards waiting`
                  : `Level ${progression.level}`
              }
              className="relative shrink-0 flex flex-col items-center justify-center w-14 h-14 sm:w-16 sm:h-16 rounded-xl border-2 border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-950/60"
            >
              <span className="text-[9px] font-bold uppercase tracking-widest text-stone-400 dark:text-stone-500 leading-none">
                Lv
              </span>
              <span className="text-2xl sm:text-3xl font-extrabold leading-none text-amber-700 dark:text-amber-400">
                {progression.level}
              </span>
              {rewardsPending && (
                <span className="absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full bg-emerald-500 border-2 border-white dark:border-stone-900" />
              )}
            </div>
          </div>

          {/* Origin + Archetype: each links to its compendium entry */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {[
              {
                label: "Species",
                name: speciesEntry?.name,
                to: speciesEntry && `/species/${speciesEntry._id}`,
              },
              {
                label: "Background",
                name: backgroundEntry?.name,
                to: backgroundEntry && `/backgrounds/${backgroundEntry._id}`,
              },
              {
                label: "Class",
                name: professionName,
                to:
                  mode === "classed" && professionEntry
                    ? `/professions/${professionEntry._id}`
                    : undefined,
              },
            ].map(({ label, name, to }) =>
              to ? (
                <Link
                  key={label}
                  to={to}
                  className="group rounded-lg border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-950/60 px-4 py-3 transition-colors hover:border-emerald-600 dark:hover:border-emerald-500"
                >
                  <p className="text-[10px] font-semibold uppercase tracking-widest text-stone-400 dark:text-stone-500 mb-0.5">
                    {label}
                  </p>
                  <p className="font-semibold text-stone-900 dark:text-white group-hover:text-emerald-700 dark:group-hover:text-emerald-400 transition-colors">
                    {name}
                  </p>
                </Link>
              ) : (
                <div
                  key={label}
                  className="rounded-lg border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-950/60 px-4 py-3"
                >
                  <p className="text-[10px] font-semibold uppercase tracking-widest text-stone-400 dark:text-stone-500 mb-0.5">
                    {label}
                  </p>
                  <p className="font-semibold text-stone-900 dark:text-white">
                    {name ?? "—"}
                  </p>
                </div>
              ),
            )}
          </div>

          {rewardsPending && (
            <Link
              to={`/characters/${character._id}/edit`}
              className="mt-4 flex items-center gap-3 rounded-lg border border-emerald-300 dark:border-emerald-500/40 bg-emerald-50 dark:bg-emerald-500/10 px-4 py-3 text-sm text-emerald-800 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-500/20 transition-colors"
            >
              <LuSparkles size={18} className="shrink-0" aria-hidden="true" />
              <span>
                Level {progression.claimedLevel + 1} rewards are waiting.{" "}
                <span className="font-semibold underline">
                  Claim them in the editor
                </span>
              </span>
            </Link>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[1fr_300px] gap-4 items-start">
          {/* Main column */}
          <div className="flex flex-col gap-4">
            {/* Powers */}
            <div className="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 shadow-sm p-5 sm:p-6">
              <div className="flex items-baseline justify-between gap-3 mb-4">
                <h2 className="text-xl font-bold text-emerald-700 dark:text-emerald-400">
                  Powers
                </h2>
                <p className="text-xs font-semibold text-stone-500 dark:text-stone-400">
                  {totals.hp} HP · {totals.mp} MP left
                </p>
              </div>
              <div className="flex flex-col gap-5">
                {POWER_GROUPS.map(({ label, key }) => {
                  const selected = character.powers[key];
                  // Powers deleted from the library don't count, as on the server
                  const used = selected.filter(
                    (powerId) =>
                      !freeIds.has(powerId) &&
                      powers.some((p) => p._id === powerId),
                  ).length;
                  const granted = selected.filter(
                    (powerId) =>
                      freeIds.has(powerId) &&
                      !originTraits.some(({ id }) => id === powerId),
                  ).length;
                  return (
                    <div key={key}>
                      <p className="text-[10px] font-semibold uppercase tracking-widest text-stone-400 dark:text-stone-500 mb-2">
                        {label} ({used}/{progression.powerSlots[key]}
                        {granted > 0 && `, +${granted} from class`})
                      </p>
                      {selected.length === 0 ? (
                        <p className="text-sm italic text-stone-400 dark:text-stone-500">
                          None chosen.
                        </p>
                      ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {selected.map((powerId) => {
                            const power = powers.find((p) => p._id === powerId);
                            if (!power) return null;
                            return (
                              <div
                                key={powerId}
                                className="flex items-center gap-3 rounded-lg border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-950/60 px-4 py-3 transition-colors hover:border-emerald-600 dark:hover:border-emerald-500"
                              >
                                <Link
                                  to={`/powers/${powerId}`}
                                  className="group flex-1 min-w-0"
                                >
                                  <p className="font-semibold text-stone-900 dark:text-white group-hover:text-emerald-700 dark:group-hover:text-emerald-400 transition-colors">
                                    {power.name}
                                  </p>
                                  {power.description && (
                                    <p className="text-xs text-stone-500 dark:text-stone-400 line-clamp-2 mt-0.5">
                                      {power.description}
                                    </p>
                                  )}
                                </Link>
                                {renderUse(power)}
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })}

                {originTraits.length > 0 && (
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-widest text-stone-400 dark:text-stone-500 mb-2">
                      From your origin
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {originTraits.map(({ id: traitId, source }) => {
                        const trait = powers.find((p) => p._id === traitId);
                        if (!trait) return null;
                        return (
                          <div
                            key={traitId}
                            className="flex items-center gap-3 rounded-lg border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-950/60 px-4 py-3 transition-colors hover:border-emerald-600 dark:hover:border-emerald-500"
                          >
                            <Link
                              to={`/powers/${traitId}`}
                              className="group flex-1 min-w-0"
                            >
                              <p className="font-semibold text-stone-900 dark:text-white group-hover:text-emerald-700 dark:group-hover:text-emerald-400 transition-colors">
                                {trait.name}{" "}
                                <span className="text-xs font-normal text-stone-500 dark:text-stone-400">
                                  · {source}
                                </span>
                              </p>
                              <p className="text-xs text-stone-500 dark:text-stone-400 line-clamp-2 mt-0.5">
                                {trait.description}
                              </p>
                            </Link>
                            {renderUse(trait)}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {techniques.length > 0 && (
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-widest text-stone-400 dark:text-stone-500 mb-2">
                      Techniques ({techniquesPicked}/
                      {constants.TECHNIQUE_PICKS[progression.level - 1]} picked)
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {techniques.map((technique) => (
                        <span
                          key={technique._id}
                          className="inline-flex items-center gap-2 rounded-lg border border-stone-200 dark:border-stone-700 px-2.5 py-1 text-xs text-stone-600 dark:text-stone-300"
                        >
                          <Link
                            to={`/powers/${technique._id}`}
                            className="hover:text-emerald-700 dark:hover:text-emerald-400 transition-colors"
                          >
                            {technique.name}
                          </Link>
                          {renderUse(technique)}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Skills */}
            <div className="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 shadow-sm p-5 sm:p-6">
              <h2 className="text-xl font-bold text-emerald-700 dark:text-emerald-400 mb-4">
                Skills
              </h2>
              {skills.length === 0 ? (
                <p className="text-sm italic text-stone-400 dark:text-stone-500">
                  No trained skills.
                </p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {skills.map(({ skill, bonus }) => {
                    const fromGear =
                      bonus -
                      (ungearedSkills.find((s) => s.skill === skill)?.bonus ??
                        0);
                    const gearNote =
                      fromGear !== 0
                        ? `${fromGear > 0 ? "+" : ""}${fromGear} from gear`
                        : undefined;
                    return (
                      <span
                        key={skill}
                        className="rounded-full border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-950/60 px-3 py-1 text-sm text-stone-700 dark:text-stone-300"
                      >
                        <span className="capitalize">{skill}</span>{" "}
                        <span
                          title={gearNote}
                          className={`font-bold ${
                            fromGear > 0
                              ? "text-emerald-700 dark:text-emerald-400"
                              : fromGear < 0
                                ? "text-red-600 dark:text-red-400"
                                : "text-stone-900 dark:text-stone-100"
                          }`}
                        >
                          {bonus > 0 ? `+${bonus}` : bonus}
                          {gearNote && <span className="sr-only"> ({gearNote})</span>}
                        </span>
                      </span>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Inventory */}
            <div className="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 shadow-sm p-5 sm:p-6">
              <h2 className="text-xl font-bold text-emerald-700 dark:text-emerald-400 mb-4">
                Inventory
              </h2>
              {character.inventory.length === 0 ? (
                <p className="text-sm italic text-stone-400 dark:text-stone-500">
                  Nothing carried.
                </p>
              ) : (
                <div className="divide-y divide-stone-100 dark:divide-stone-800">
                  {character.inventory.map((entry, index) => {
                    const item = items.find((i) => i._id === entry.item);
                    if (!item) return null;
                    return (
                      <Link
                        key={`${entry.item}-${index}`}
                        to={`/items/${entry.item}`}
                        className="group flex items-center justify-between gap-3 py-2.5"
                      >
                        <div className="min-w-0">
                          <p className="font-semibold text-stone-900 dark:text-white group-hover:text-emerald-700 dark:group-hover:text-emerald-400 transition-colors truncate">
                            {item.name}
                          </p>
                          <p className="text-[10px] uppercase tracking-widest text-stone-400 dark:text-stone-500">
                            {item.category}
                          </p>
                        </div>
                        <span className="shrink-0 text-sm font-semibold text-amber-700 dark:text-amber-400">
                          ×{entry.quantity}
                        </span>
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Side column. First on a phone, where HP matters most during play */}
          <div className="flex flex-col gap-4 order-first lg:order-none">
            {/* Vitals */}
            <div className="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 shadow-sm p-5 flex flex-col gap-4">
              <CharacterPlay
                totals={totals}
                ungeared={ungeared}
                conditions={current.conditions}
                constants={constants}
                onResources={changeResources}
                onConditions={(conditions) => changePlay({ conditions })}
              />
              {saveFailed && (
                <p
                  role="alert"
                  className="text-xs text-red-600 dark:text-red-400"
                >
                  Couldn&apos;t save your last change.{" "}
                  <button
                    type="button"
                    onClick={savePlay}
                    className="font-bold underline cursor-pointer"
                  >
                    Try again
                  </button>
                </p>
              )}

              {STAT_GROUPS.map((category) => {
                const { label, stats: statKeys } =
                  constants.STAT_CATEGORIES[category];
                return (
                  <div key={category}>
                    <p className="text-[10px] font-semibold uppercase tracking-widest mb-1 text-stone-500 dark:text-stone-400">
                      {label}
                    </p>
                    <div className="rounded-lg border px-3 py-1 bg-stone-50 dark:bg-stone-950/60 border-stone-200 dark:border-stone-800 divide-y divide-stone-100 dark:divide-stone-800">
                      {statKeys.map((key) => {
                        const value = totals[key];
                        const fromGear = value - ungeared[key];
                        const gearNote =
                          fromGear !== 0
                            ? `${fromGear > 0 ? "+" : ""}${fromGear} from gear`
                            : undefined;
                        const signed = SIGNED_STATS.includes(key);
                        return (
                          <div
                            key={key}
                            className="flex items-center justify-between py-1"
                          >
                            <span className="text-xs font-semibold text-stone-600 dark:text-stone-400">
                              {key.charAt(0).toUpperCase() + key.slice(1)}
                            </span>
                            <span
                              title={gearNote}
                              className={`text-sm font-extrabold ${
                                fromGear > 0
                                  ? "text-emerald-700 dark:text-emerald-400"
                                  : fromGear < 0
                                    ? "text-red-600 dark:text-red-400"
                                    : "text-stone-900 dark:text-stone-100"
                              }`}
                            >
                              {signed && value >= 0 ? "+" : ""}
                              {value}
                              {gearNote && <span className="sr-only"> ({gearNote})</span>}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Loadout */}
            <div className="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 shadow-sm p-5">
              <h2 className="text-xl font-bold text-emerald-700 dark:text-emerald-400 mb-3">
                Loadout
              </h2>
              {weaponSlots.map(({ label, id: weaponId }) => {
                const weapon = items.find((i) => i._id === weaponId);
                const damage = weapon
                  ? weapon.healthEffects
                      .filter((e) => e.direction === "damage")
                      .map(
                        (e) =>
                          `${e.diceCount}d${e.diceSize}${e.flat ? ` + ${e.flat}` : ""} ${e.damageType}`,
                      )
                  : [];
                return (
                  <div
                    key={label}
                    className="py-2 border-b border-stone-100 dark:border-stone-800"
                  >
                    <div className="flex justify-between items-center gap-2">
                      <span className="text-[10px] uppercase tracking-widest text-stone-400 dark:text-stone-500">
                        {label}
                      </span>
                      {weapon ? (
                        <Link
                          to={`/items/${weapon._id}`}
                          className="text-sm font-semibold text-stone-900 dark:text-white hover:text-emerald-700 dark:hover:text-emerald-400 transition-colors text-right"
                        >
                          {weapon.name}
                        </Link>
                      ) : (
                        <span className="text-sm text-stone-400 dark:text-stone-500">
                          —
                        </span>
                      )}
                    </div>
                    {weapon && (
                      <p className="text-xs text-right text-stone-500 dark:text-stone-400 mt-0.5">
                        {[...damage, weapon.handedness?.replace(/_/g, " ")]
                          .filter(Boolean)
                          .join(" · ")}
                      </p>
                    )}
                  </div>
                );
              })}
              <div className="py-2 border-b border-stone-100 dark:border-stone-800">
                <div className="flex justify-between items-center gap-2">
                  <span className="text-[10px] uppercase tracking-widest text-stone-400 dark:text-stone-500">
                    Armor
                  </span>
                  {armor ? (
                    <Link
                      to={`/items/${armor._id}`}
                      className="text-sm font-semibold text-stone-900 dark:text-white hover:text-emerald-700 dark:hover:text-emerald-400 transition-colors text-right"
                    >
                      {armor.name}
                    </Link>
                  ) : (
                    <span className="text-sm text-stone-400 dark:text-stone-500">
                      —
                    </span>
                  )}
                </div>
                {armor &&
                  (armor.statModifiers.length > 0 ||
                    armor.resistances.length > 0) && (
                    <p className="text-xs text-right text-stone-500 dark:text-stone-400 mt-0.5">
                      {[
                        ...armor.statModifiers.map(
                          (m) =>
                            `${m.stat} ${m.value > 0 ? "+" : ""}${m.value}`,
                        ),
                        ...armor.resistances.map(
                          (r) => `${r.damageType} ${r.rule}`,
                        ),
                      ].join(" · ")}
                    </p>
                  )}
              </div>
              <div className="py-2">
                <p className="text-[10px] uppercase tracking-widest text-stone-400 dark:text-stone-500 mb-1.5">
                  Accessories
                </p>
                {accessories.length === 0 ? (
                  <span className="text-sm text-stone-400 dark:text-stone-500">
                    —
                  </span>
                ) : (
                  <div className="flex flex-wrap gap-1.5">
                    {accessories.map((accessory) => (
                      <Link
                        key={accessory._id}
                        to={`/items/${accessory._id}`}
                        className="rounded-full border border-stone-200 dark:border-stone-700 px-2 py-0.5 text-xs text-stone-600 dark:text-stone-300 hover:border-emerald-600 hover:text-emerald-700 dark:hover:border-emerald-500 dark:hover:text-emerald-400 transition-colors"
                      >
                        {accessory.name}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
