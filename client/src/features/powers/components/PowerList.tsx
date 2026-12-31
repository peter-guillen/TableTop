import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router";
import { LuArrowUp, LuFilter, LuX } from "react-icons/lu";

import { useGetAllPowersQuery } from "../api/powerApi";
import { useGetConstantsQuery } from "../../../shared/constants/api/constantsApi.ts";

import { PowerPreview } from "./PowerPreview";
import { EmptyState } from "../../../shared/components/EmptyState.tsx";
import { ErrorMessage } from "../../../shared/components/ErrorMessage.tsx";
import { FilterCheckboxGroup } from "../../../shared/components/FilterCheckboxGroup.tsx";
import { LoadingSpinner } from "../../../shared/components/LoadingSpinner.tsx";
import { SearchInput } from "../../../shared/components/SearchInput.tsx";

const KIND_OPTIONS = ["spell", "technique", "trait"] as const;
const KIND_TABS = ["all", ...KIND_OPTIONS] as const;

// Spell-tab filters. The power level options come from the constants
const ACTION_OPTIONS = ["major_action", "minor_action", "reaction"] as const;
const FLAG_OPTIONS = ["ritual", "concentration", "area"] as const;

// Trait-tab filters. A trait with no activation action is passive
const TRAIT_ACTIVATION_OPTIONS = [
  "passive",
  "major_action",
  "minor_action",
  "reaction",
] as const;
const TRAIT_FLAG_OPTIONS = ["grants_powers", "no_prerequisite"] as const;

// Damage with no damageType rolls its type at cast time (the list shows it
// as "Random"). This option finds it, next to the real types from
// /api/constants
const UNTYPED_DAMAGE = "untyped";

// Finds the traits that fit no discipline, next to the real ones from
// /api/constants
const NO_DISCIPLINE = "none";

// The URL keys each tab's filters live under. A tab's filters stay set while
// another tab is open, and come back with it; Clear drops only the filters on
// screen (the open tab's and the shared ones). Tab ("kind") and search ("q")
// are not filters
const SPELL_FILTER_KEYS = ["school", "tier", "action", "flag"];
const TECHNIQUE_FILTER_KEYS = ["weapon"];
const TRAIT_FILTER_KEYS = ["discipline", "activation", "level", "traitFlag"];
const SHARED_FILTER_KEYS = ["effect", "damage"];

export const PowerList = () => {
  const { data: powers, isLoading, isError } = useGetAllPowersQuery();
  const { data: constants } = useGetConstantsQuery();

  // Tab, search and filters live in the URL (/powers?kind=spell&damage=fire),
  // so Back from a power, a refresh or a shared link shows the same list.
  // Each change replaces the history entry, so Back leaves the page instead
  // of undoing one checkbox at a time. Lists are comma-separated
  const [searchParams, setSearchParams] = useSearchParams();

  const searchText = searchParams.get("q") ?? "";
  const kindParam = searchParams.get("kind");
  const selectedKind: (typeof KIND_TABS)[number] =
    kindParam === "spell" || kindParam === "technique" || kindParam === "trait"
      ? kindParam
      : "all";

  const selectedSchools = searchParams.get("school")?.split(",") ?? [];
  const selectedTiers = searchParams.get("tier")?.split(",") ?? [];
  const selectedActions = searchParams.get("action")?.split(",") ?? [];
  const selectedFlags = searchParams.get("flag")?.split(",") ?? [];
  const selectedWeaponTags = searchParams.get("weapon")?.split(",") ?? [];
  const selectedEffects = searchParams.get("effect")?.split(",") ?? [];
  const selectedDamageTypes = searchParams.get("damage")?.split(",") ?? [];
  const selectedDisciplines = searchParams.get("discipline")?.split(",") ?? [];
  const selectedTraitActivations =
    searchParams.get("activation")?.split(",") ?? [];
  const selectedTraitLevels = searchParams.get("level")?.split(",") ?? [];
  const selectedTraitFlags = searchParams.get("traitFlag")?.split(",") ?? [];

  // The back-to-top button shows once the list has scrolled a screen or so
  const [showBackToTop, setShowBackToTop] = useState(false);
  useEffect(() => {
    const handleScroll = () => setShowBackToTop(window.scrollY > 600);
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Below the lg breakpoint the filters open in a drawer instead of the
  // sidebar. While it's open the page behind it doesn't scroll, Escape closes
  // it, and it closes on its own if the window grows wide enough for the
  // sidebar
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const drawerCloseRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!isDrawerOpen) return;
    drawerCloseRef.current?.focus();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsDrawerOpen(false);
    };
    const wideScreen = window.matchMedia("(min-width: 1024px)");
    const handleWidthChange = () => {
      if (wideScreen.matches) setIsDrawerOpen(false);
    };
    document.addEventListener("keydown", handleKeyDown);
    wideScreen.addEventListener("change", handleWidthChange);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
      wideScreen.removeEventListener("change", handleWidthChange);
    };
  }, [isDrawerOpen]);

  if (isLoading) return <LoadingSpinner />;
  if (isError) return <ErrorMessage />;

  const damageTypeOptions = [
    ...(constants?.DAMAGE_TYPES ?? []),
    UNTYPED_DAMAGE,
  ];
  const disciplineOptions = [
    ...(constants?.TRAIT_DISCIPLINES ?? []),
    NO_DISCIPLINE,
  ];
  // Power levels 1-5, from the server. The spell tab adds at-will: a power
  // level 1 spell with no cost and no recharge
  const powerLevelOptions = Object.keys(constants?.POWER_LEVEL_UNLOCKS ?? {});
  const spellTierOptions = ["at_will", ...powerLevelOptions];

  // Everything on the open tab, before search and filters: the "of N" in the
  // result count
  const powersOnTab = (powers ?? []).filter(
    (power) => selectedKind === "all" || power.kind === selectedKind,
  );

  const filteredPowers = powersOnTab.filter((power) => {
    if (searchText.trim().length > 0) {
      const query = searchText.trim().toLowerCase();
      if (!power.name.toLowerCase().includes(query)) return false;
    }

    // Effect and damage type apply on every tab
    if (
      selectedEffects.length > 0 &&
      (!power.effectType || !selectedEffects.includes(power.effectType))
    ) {
      return false;
    }

    // A power matches if any of its damage entries has a checked type
    if (selectedDamageTypes.length > 0) {
      const hasMatch = (power.healthEffects ?? []).some(
        (effect) =>
          effect.direction === "damage" &&
          selectedDamageTypes.includes(effect.damageType || UNTYPED_DAMAGE),
      );
      if (!hasMatch) return false;
    }

    if (
      selectedKind === "spell" &&
      selectedSchools.length > 0 &&
      (!power.school || !selectedSchools.includes(power.school))
    ) {
      return false;
    }

    if (selectedKind === "spell" && selectedTiers.length > 0) {
      const powerLevel = power.requirements?.powerLevel;
      const isAtWill =
        powerLevel === 1 &&
        !power.activation?.cost &&
        (!power.recharge || power.recharge === "unlimited");
      const tier =
        powerLevel == null ? null : isAtWill ? "at_will" : String(powerLevel);
      if (!tier || !selectedTiers.includes(tier)) return false;
    }

    if (
      selectedKind === "spell" &&
      selectedActions.length > 0 &&
      (!power.activation?.action ||
        !selectedActions.includes(power.activation.action))
    ) {
      return false;
    }

    // Flags narrow: a spell must have every flag that's checked
    if (selectedKind === "spell") {
      if (selectedFlags.includes("ritual") && !power.activation?.ritual) {
        return false;
      }
      if (
        selectedFlags.includes("concentration") &&
        !power.activation?.concentration
      ) {
        return false;
      }
      if (selectedFlags.includes("area") && !power.targeting?.shape) {
        return false;
      }
    }

    if (selectedKind === "technique" && selectedWeaponTags.length > 0) {
      const weaponTags = power.requirements?.properties ?? [];
      const hasMatch = weaponTags.some((tag) =>
        selectedWeaponTags.includes(tag),
      );
      if (!hasMatch) return false;
    }

    if (
      selectedKind === "trait" &&
      selectedDisciplines.length > 0 &&
      !selectedDisciplines.includes(power.discipline ?? NO_DISCIPLINE)
    ) {
      return false;
    }

    if (
      selectedKind === "trait" &&
      selectedTraitActivations.length > 0 &&
      !selectedTraitActivations.includes(power.activation?.action ?? "passive")
    ) {
      return false;
    }

    if (
      selectedKind === "trait" &&
      selectedTraitLevels.length > 0 &&
      (power.requirements?.powerLevel == null ||
        !selectedTraitLevels.includes(String(power.requirements.powerLevel)))
    ) {
      return false;
    }

    // Flags narrow: a trait must have every flag that's checked
    if (selectedKind === "trait") {
      if (
        selectedTraitFlags.includes("grants_powers") &&
        !(power.grantedPowers?.length ?? 0)
      ) {
        return false;
      }
      if (
        selectedTraitFlags.includes("no_prerequisite") &&
        (power.requirements?.requiredTraits?.length ?? 0) > 0
      ) {
        return false;
      }
    }

    return true;
  });

  // Filters set on each tab, for the count beside the tab's name. Effect and
  // damage apply on every tab, so they aren't counted here
  const tabFilterCounts: Record<(typeof KIND_TABS)[number], number> = {
    all: 0,
    spell:
      selectedSchools.length +
      selectedTiers.length +
      selectedActions.length +
      selectedFlags.length,
    technique: selectedWeaponTags.length,
    trait:
      selectedDisciplines.length +
      selectedTraitActivations.length +
      selectedTraitLevels.length +
      selectedTraitFlags.length,
  };

  // The filters on screen, one chip per checked value. The label matches the
  // group's title in the sidebar
  const activeFilterGroups = [
    ...(selectedKind === "spell"
      ? [
          { key: "school", label: "School", values: selectedSchools },
          { key: "tier", label: "Power level", values: selectedTiers },
          { key: "action", label: "Casting", values: selectedActions },
          { key: "flag", label: "Flags", values: selectedFlags },
        ]
      : []),
    ...(selectedKind === "technique"
      ? [{ key: "weapon", label: "Weapon Tags", values: selectedWeaponTags }]
      : []),
    ...(selectedKind === "trait"
      ? [
          {
            key: "discipline",
            label: "Discipline",
            values: selectedDisciplines,
          },
          {
            key: "activation",
            label: "Activation",
            values: selectedTraitActivations,
          },
          { key: "level", label: "Power level", values: selectedTraitLevels },
          { key: "traitFlag", label: "Flags", values: selectedTraitFlags },
        ]
      : []),
    { key: "effect", label: "Effect", values: selectedEffects },
    { key: "damage", label: "Damage Type", values: selectedDamageTypes },
  ];
  const activeFilterCount = activeFilterGroups.reduce(
    (total, group) => total + group.values.length,
    0,
  );

  const clearFilters = () =>
    setSearchParams(
      (prev) => {
        const tabKeys =
          selectedKind === "spell"
            ? SPELL_FILTER_KEYS
            : selectedKind === "technique"
              ? TECHNIQUE_FILTER_KEYS
              : selectedKind === "trait"
                ? TRAIT_FILTER_KEYS
                : [];
        [...tabKeys, ...SHARED_FILTER_KEYS].forEach((key) => prev.delete(key));
        return prev;
      },
      { replace: true },
    );

  const resultNoun =
    selectedKind === "all"
      ? filteredPowers.length === 1
        ? "power"
        : "powers"
      : `${selectedKind}${filteredPowers.length === 1 ? "" : "s"}`;

  // The same groups show in the desktop sidebar and the mobile drawer
  const filterGroups = (
    <>
      {selectedKind === "spell" && (
        <>
          <FilterCheckboxGroup
            label="School"
            options={constants?.SPELL_SCHOOLS ?? []}
            selected={selectedSchools}
            onChange={(values) =>
              setSearchParams(
                (prev) => {
                  if (values.length > 0) prev.set("school", values.join(","));
                  else prev.delete("school");
                  return prev;
                },
                { replace: true },
              )
            }
          />
          <FilterCheckboxGroup
            label="Power level"
            options={spellTierOptions}
            selected={selectedTiers}
            onChange={(values) =>
              setSearchParams(
                (prev) => {
                  if (values.length > 0) prev.set("tier", values.join(","));
                  else prev.delete("tier");
                  return prev;
                },
                { replace: true },
              )
            }
          />
          <FilterCheckboxGroup
            label="Casting"
            options={ACTION_OPTIONS}
            selected={selectedActions}
            onChange={(values) =>
              setSearchParams(
                (prev) => {
                  if (values.length > 0) prev.set("action", values.join(","));
                  else prev.delete("action");
                  return prev;
                },
                { replace: true },
              )
            }
          />
          <FilterCheckboxGroup
            label="Flags"
            options={FLAG_OPTIONS}
            selected={selectedFlags}
            onChange={(values) =>
              setSearchParams(
                (prev) => {
                  if (values.length > 0) prev.set("flag", values.join(","));
                  else prev.delete("flag");
                  return prev;
                },
                { replace: true },
              )
            }
          />
        </>
      )}

      {selectedKind === "technique" && (
        <FilterCheckboxGroup
          label="Weapon Tags"
          options={constants?.PROPERTIES ?? []}
          selected={selectedWeaponTags}
          onChange={(values) =>
            setSearchParams(
              (prev) => {
                if (values.length > 0) prev.set("weapon", values.join(","));
                else prev.delete("weapon");
                return prev;
              },
              { replace: true },
            )
          }
        />
      )}

      {selectedKind === "trait" && (
        <>
          <FilterCheckboxGroup
            label="Discipline"
            options={disciplineOptions}
            selected={selectedDisciplines}
            onChange={(values) =>
              setSearchParams(
                (prev) => {
                  if (values.length > 0)
                    prev.set("discipline", values.join(","));
                  else prev.delete("discipline");
                  return prev;
                },
                { replace: true },
              )
            }
          />
          <FilterCheckboxGroup
            label="Activation"
            options={TRAIT_ACTIVATION_OPTIONS}
            selected={selectedTraitActivations}
            onChange={(values) =>
              setSearchParams(
                (prev) => {
                  if (values.length > 0)
                    prev.set("activation", values.join(","));
                  else prev.delete("activation");
                  return prev;
                },
                { replace: true },
              )
            }
          />
          <FilterCheckboxGroup
            label="Power level"
            options={powerLevelOptions}
            selected={selectedTraitLevels}
            onChange={(values) =>
              setSearchParams(
                (prev) => {
                  if (values.length > 0) prev.set("level", values.join(","));
                  else prev.delete("level");
                  return prev;
                },
                { replace: true },
              )
            }
          />
          <FilterCheckboxGroup
            label="Flags"
            options={TRAIT_FLAG_OPTIONS}
            selected={selectedTraitFlags}
            onChange={(values) =>
              setSearchParams(
                (prev) => {
                  if (values.length > 0)
                    prev.set("traitFlag", values.join(","));
                  else prev.delete("traitFlag");
                  return prev;
                },
                { replace: true },
              )
            }
          />
        </>
      )}

      <FilterCheckboxGroup
        label="Effect"
        options={constants?.EFFECT_TYPES ?? []}
        selected={selectedEffects}
        onChange={(values) =>
          setSearchParams(
            (prev) => {
              if (values.length > 0) prev.set("effect", values.join(","));
              else prev.delete("effect");
              return prev;
            },
            { replace: true },
          )
        }
      />
      <FilterCheckboxGroup
        label="Damage Type"
        options={damageTypeOptions}
        selected={selectedDamageTypes}
        onChange={(values) =>
          setSearchParams(
            (prev) => {
              if (values.length > 0) prev.set("damage", values.join(","));
              else prev.delete("damage");
              return prev;
            },
            { replace: true },
          )
        }
      />
    </>
  );

  return (
    <>
      <div className="min-h-screen bg-stone-50 dark:bg-stone-950 p-4 md:p-8 transition-colors duration-300">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-8 md:mb-12">
            <h1 className="text-4xl md:text-5xl font-bold mb-4 text-amber-700 dark:text-amber-400">
              Powers
            </h1>
            <p className="text-lg md:text-xl text-stone-600 dark:text-stone-300">
              Weave magic into your life
            </p>
          </div>

          {/* Tabs and search stick under the navigation bar (65px tall at
              every width), so they stay in reach deep in the list. The bar
              is 105px tall; the sidebar sticks just under it */}
          <div className="sticky top-[65px] z-30 -mx-4 px-4 md:-mx-8 md:px-8 pb-3 mb-3 bg-stone-50 dark:bg-stone-950 transition-colors duration-300">
            {/* Kind Tabs. The number is how many filters are set on that
                tab; they stay set while another tab is open */}
            <div className="flex gap-1 sm:gap-2 mb-3 border-b border-stone-200 dark:border-stone-800 overflow-x-auto">
              {KIND_TABS.map((kind) => (
                <button
                  key={kind}
                  type="button"
                  onClick={() =>
                    setSearchParams(
                      (prev) => {
                        if (kind === "all") prev.delete("kind");
                        else prev.set("kind", kind);
                        return prev;
                      },
                      { replace: true },
                    )
                  }
                  aria-pressed={selectedKind === kind}
                  className={`shrink-0 flex items-center gap-1.5 whitespace-nowrap px-3 sm:px-4 py-2 capitalize text-sm font-semibold border-b-2 transition-colors ${
                    selectedKind === kind
                      ? "border-emerald-600 dark:border-emerald-400 text-emerald-700 dark:text-emerald-400"
                      : "border-transparent text-stone-500 dark:text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 hover:border-stone-300 dark:hover:border-stone-600"
                  }`}
                >
                  {kind}
                  {tabFilterCounts[kind] > 0 && (
                    <span className="flex items-center justify-center min-w-[1.25rem] h-5 px-1 text-xs font-semibold rounded-full bg-stone-200 text-stone-700 dark:bg-stone-800 dark:text-stone-300">
                      {tabFilterCounts[kind]}
                      <span className="sr-only">
                        {" "}
                        {tabFilterCounts[kind] === 1 ? "filter" : "filters"} set
                      </span>
                    </span>
                  )}
                </button>
              ))}
            </div>

            {/* Search, plus the drawer's Filter button below lg */}
            <div className="flex items-start gap-3">
              <SearchInput
                value={searchText}
                onChange={(value) =>
                  setSearchParams(
                    (prev) => {
                      if (value) prev.set("q", value);
                      else prev.delete("q");
                      return prev;
                    },
                    { replace: true },
                  )
                }
                placeholder="Search by name..."
              />

              <button
                type="button"
                onClick={() => setIsDrawerOpen(true)}
                aria-haspopup="dialog"
                className="lg:hidden flex items-center gap-2 px-4 py-2 rounded-lg border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-900 text-stone-700 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors"
              >
                <LuFilter size={18} aria-hidden="true" />
                <span>Filter</span>
                {activeFilterCount > 0 && (
                  <span className="flex items-center justify-center w-5 h-5 text-xs font-semibold rounded-full bg-emerald-700 text-white dark:bg-emerald-500 dark:text-stone-950">
                    {activeFilterCount}
                  </span>
                )}
              </button>
            </div>
          </div>

          <div className="flex items-start gap-8">
            {/* Desktop filter sidebar. It scrolls on its own when the groups
                are taller than the screen */}
            <aside
              aria-label="Filters"
              className="hidden lg:block w-60 shrink-0 sticky top-[182px] max-h-[calc(100vh-198px)] overflow-y-auto pr-2 pb-4"
            >
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-sm font-semibold text-stone-900 dark:text-white">
                  Filters
                </h2>
                {activeFilterCount > 0 && (
                  <button
                    type="button"
                    onClick={clearFilters}
                    className="flex items-center gap-1 text-xs text-stone-500 dark:text-stone-400 hover:text-stone-700 dark:hover:text-stone-200"
                  >
                    <LuX size={12} aria-hidden="true" />
                    Clear
                  </button>
                )}
              </div>
              <div className="flex flex-col gap-5">{filterGroups}</div>
            </aside>

            <div className="flex-1 min-w-0">
              {/* Result count and the active filters, each removable */}
              <div className="flex flex-wrap items-center gap-2 mb-3">
                <p
                  aria-live="polite"
                  className="text-sm text-stone-500 dark:text-stone-400 mr-1"
                >
                  Showing{" "}
                  <span className="font-semibold text-stone-800 dark:text-stone-200">
                    {filteredPowers.length}
                  </span>{" "}
                  of {powersOnTab.length} {resultNoun}
                </p>
                {activeFilterGroups.flatMap((group) =>
                  group.values.map((value) => (
                    <button
                      key={`${group.key}-${value}`}
                      type="button"
                      onClick={() =>
                        setSearchParams(
                          (prev) => {
                            const rest = group.values.filter(
                              (other) => other !== value,
                            );
                            if (rest.length > 0)
                              prev.set(group.key, rest.join(","));
                            else prev.delete(group.key);
                            return prev;
                          },
                          { replace: true },
                        )
                      }
                      aria-label={`Remove filter ${group.label}: ${value.replace(/_/g, " ")}`}
                      className="flex items-center gap-1 rounded-full border border-emerald-300 bg-emerald-50 px-2.5 py-0.5 text-xs text-emerald-800 hover:bg-emerald-100 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300 dark:hover:bg-emerald-900/40"
                    >
                      <span className="text-emerald-700/70 dark:text-emerald-400/70">
                        {group.label}:
                      </span>
                      <span className="capitalize">
                        {value.replace(/_/g, " ")}
                      </span>
                      <LuX size={12} aria-hidden="true" />
                    </button>
                  )),
                )}
                {activeFilterCount > 1 && (
                  <button
                    type="button"
                    onClick={clearFilters}
                    className="text-xs text-stone-500 underline underline-offset-2 hover:text-stone-700 dark:text-stone-400 dark:hover:text-stone-200"
                  >
                    Clear all
                  </button>
                )}
              </div>

              {filteredPowers.length > 0 ? (
                <PowerPreview
                  powers={filteredPowers}
                  showKind={selectedKind === "all"}
                />
              ) : (
                <EmptyState message="No powers match your search." />
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Mobile filter drawer */}
      {isDrawerOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="power-filters-title"
          className="fixed inset-0 z-50 lg:hidden"
        >
          <div
            aria-hidden="true"
            onClick={() => setIsDrawerOpen(false)}
            className="absolute inset-0 bg-stone-950/50"
          />
          <div className="absolute inset-y-0 right-0 flex flex-col w-full max-w-sm bg-white dark:bg-stone-900 shadow-xl">
            <div className="flex items-center justify-between gap-3 px-4 py-3 border-b border-stone-200 dark:border-stone-800">
              <h2
                id="power-filters-title"
                className="text-base font-semibold text-stone-900 dark:text-white"
              >
                Filters
              </h2>
              <div className="flex items-center gap-3">
                {activeFilterCount > 0 && (
                  <button
                    type="button"
                    onClick={clearFilters}
                    className="text-sm text-stone-500 dark:text-stone-400 hover:text-stone-700 dark:hover:text-stone-200"
                  >
                    Clear
                  </button>
                )}
                <button
                  ref={drawerCloseRef}
                  type="button"
                  onClick={() => setIsDrawerOpen(false)}
                  aria-label="Close filters"
                  className="flex items-center justify-center w-9 h-9 rounded-lg text-stone-500 hover:bg-stone-100 dark:text-stone-400 dark:hover:bg-stone-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 dark:focus-visible:ring-emerald-400"
                >
                  <LuX size={20} aria-hidden="true" />
                </button>
              </div>
            </div>
            <div className="flex-1 overflow-y-auto px-4 py-4 flex flex-col gap-5">
              {filterGroups}
            </div>
            <div className="px-4 py-3 border-t border-stone-200 dark:border-stone-800">
              <button
                type="button"
                onClick={() => setIsDrawerOpen(false)}
                className="w-full rounded-lg px-4 py-2.5 font-semibold bg-emerald-700 text-white hover:bg-emerald-800 dark:bg-emerald-500 dark:text-stone-950 dark:hover:bg-emerald-400"
              >
                Show {filteredPowers.length} {resultNoun}
              </button>
            </div>
          </div>
        </div>
      )}

      {showBackToTop && (
        <button
          type="button"
          onClick={() =>
            window.scrollTo({
              top: 0,
              behavior: window.matchMedia("(prefers-reduced-motion: reduce)")
                .matches
                ? "auto"
                : "smooth",
            })
          }
          aria-label="Back to top"
          className="fixed bottom-6 right-6 z-30 flex items-center justify-center w-12 h-12 rounded-full bg-emerald-700 text-white shadow-lg hover:bg-emerald-800 dark:bg-emerald-500 dark:text-stone-950 dark:hover:bg-emerald-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-emerald-600 dark:focus-visible:ring-emerald-400 dark:focus-visible:ring-offset-stone-950"
        >
          <LuArrowUp size={22} aria-hidden="true" />
        </button>
      )}
    </>
  );
};
