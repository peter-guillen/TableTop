import { LuMinus, LuPlus } from "react-icons/lu";

import type { CharacterSectionProps } from "../charactersTypes";
import type { Skills } from "../../../shared/constants/constantTypes";
import { useGetAllBackgroundsQuery } from "../../backgrounds/api/backgroundApi";
import { useGetAllItemsQuery } from "../../items/api/itemApi";
import { useGetAllPowersQuery } from "../../powers/api/powerApi";
import { useGetAllProfessionsQuery } from "../../professions/api/professionApi";
import { useGetAllSpeciesQuery } from "../../species/api/speciesApi";
import { defaultCharacterFormData } from "../characterDefaults";
import { getCharacterSkills } from "../characterStats";

const STEP_BUTTON =
  "flex h-6 w-6 items-center justify-center rounded-md border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-800 text-stone-600 dark:text-stone-300 hover:border-emerald-600 dark:hover:border-emerald-500 transition-colors cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed disabled:hover:border-stone-200 dark:disabled:hover:border-stone-700";

export const SkillsTab = ({
  formData,
  patchForm,
  constants,
}: CharacterSectionProps) => {
  const { data: species = [] } = useGetAllSpeciesQuery();
  const { data: backgrounds = [] } = useGetAllBackgroundsQuery();
  const { data: professions = [] } = useGetAllProfessionsQuery();
  const { data: items = [] } = useGetAllItemsQuery();
  const { data: powers = [], isLoading, isError } = useGetAllPowersQuery();

  // A trait can add ranks, so the count is wrong without the powers
  if (isLoading)
    return <p className="text-sm text-stone-400">Loading skills...</p>;
  if (isError)
    return <p className="text-sm text-red-500">Failed to load skills.</p>;

  const library = {
    species,
    backgrounds,
    professions,
    items,
    powers,
    constants,
  };
  const { skills, cap, available, spent } = getCharacterSkills(
    formData,
    library,
  );
  // The same skills with nothing equipped, to color what gear changes
  const ungeared = getCharacterSkills(
    { ...formData, equipment: defaultCharacterFormData.equipment },
    library,
  ).skills;
  const left = available - spent;

  function setRanks(skill: Skills, ranks: number) {
    const others = formData.skillRanks.filter((s) => s.skill !== skill);
    patchForm({
      skillRanks: ranks > 0 ? [...others, { skill, ranks }] : others,
    });
  }

  return (
    <div>
      <p
        className={`text-sm font-semibold ${left < 0 ? "text-red-600 dark:text-red-400" : "text-stone-900 dark:text-white"}`}
      >
        {left < 0
          ? `${-left} too many ranks spent`
          : `${left} of ${available} rank${available === 1 ? "" : "s"} left to spend`}
      </p>
      <p className="text-xs text-stone-500 dark:text-stone-400 mb-4">
        Each rank adds +{constants.SKILL_RANK_BONUS} to checks. The highest rank
        at level {formData.progression.level} is {cap}.
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        {skills.map(({ skill, sources, spent: ranks, rank, bonus }) => {
          const overCap = sources.length + ranks > cap;
          const fromGear =
            bonus - (ungeared.find((s) => s.skill === skill)?.bonus ?? 0);
          const gearNote =
            fromGear !== 0
              ? `${fromGear > 0 ? "+" : ""}${fromGear} from gear`
              : undefined;
          return (
            <div
              key={skill}
              className={`flex items-center justify-between gap-2 rounded-lg border px-3 py-2 ${
                rank > 0
                  ? "bg-emerald-50 dark:bg-emerald-500/10 border-emerald-300 dark:border-emerald-500/40"
                  : "bg-white dark:bg-stone-950/40 border-stone-200 dark:border-stone-800"
              }`}
            >
              <div className="min-w-0">
                <p className="text-sm font-semibold capitalize text-stone-900 dark:text-white">
                  {skill}
                </p>
                <p
                  className={`text-[11px] ${overCap ? "text-red-600 dark:text-red-400" : "text-stone-500 dark:text-stone-400"}`}
                >
                  {overCap
                    ? `Over the rank ${cap} limit`
                    : [`Rank ${rank}`, ...sources].join(" · ")}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span
                  title={gearNote}
                  className={`w-8 text-right text-sm font-extrabold ${
                    fromGear > 0
                      ? "text-emerald-700 dark:text-emerald-400"
                      : fromGear < 0
                        ? "text-red-600 dark:text-red-400"
                        : "text-stone-900 dark:text-stone-100"
                  }`}
                >
                  {bonus < 0 ? bonus : `+${bonus}`}
                  {gearNote && <span className="sr-only"> ({gearNote})</span>}
                </span>
                <button
                  type="button"
                  aria-label={`Remove a rank from ${skill}`}
                  disabled={ranks === 0}
                  onClick={() => setRanks(skill, ranks - 1)}
                  className={STEP_BUTTON}
                >
                  <LuMinus size={12} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  aria-label={`Add a rank to ${skill}`}
                  disabled={left <= 0 || sources.length + ranks >= cap}
                  onClick={() => setRanks(skill, ranks + 1)}
                  className={STEP_BUTTON}
                >
                  <LuPlus size={12} aria-hidden="true" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
