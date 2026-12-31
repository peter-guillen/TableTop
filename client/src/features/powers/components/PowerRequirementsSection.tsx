import { LuShieldCheck, LuX } from "react-icons/lu";
import { PowerKind, Requirements } from "../powerTypes";
import {
  formCheckTile,
  formCheckbox,
  formHeading,
  formInput,
  formLabel,
} from "../../../shared/styles/theme.ts";

interface PowerOption {
  _id: string;
  name: string;
  kind: PowerKind;
}

interface PowerRequirementsSectionProps {
  kind: PowerKind;
  // Undefined for a record saved before power levels existed
  powerLevel: number | undefined;
  powerLevelUnlocks: Record<number, number> | undefined;
  requiredTraits: string[];
  weaponTags: string[];
  weaponTagOptions: string[];
  grantedPowers: string[];
  bonusSkillRanks: number;
  allPowers: PowerOption[];

  onRequirementsChange: <K extends keyof Requirements>(
    field: K,
    value: Requirements[K],
  ) => void;
  onGrantedPowersChange: (value: string[]) => void;
  onBonusSkillRanksChange: (value: number) => void;
}

export const PowerRequirementsSection = ({
  kind,
  powerLevel,
  powerLevelUnlocks,
  requiredTraits,
  weaponTags,
  weaponTagOptions,
  grantedPowers,
  bonusSkillRanks,
  allPowers,
  onRequirementsChange,
  onGrantedPowersChange,
  onBonusSkillRanksChange,
}: PowerRequirementsSectionProps) => {
  // Only Trait-kind powers can be required as prerequisites
  const traitOptions = allPowers.filter((p) => p.kind === "trait");

  return (
    <section>
      <h2 className={formHeading}>
        <LuShieldCheck size={20} />
        Requirements
      </h2>

      <div className="space-y-6">
        <div>
          <label htmlFor="power-level" className={`${formLabel} mb-2`}>
            Power level
          </label>
          <select
            id="power-level"
            value={powerLevel ?? ""}
            onChange={(e) =>
              onRequirementsChange("powerLevel", Number(e.target.value))
            }
            className="w-full md:w-1/3 px-4 py-3 bg-white dark:bg-stone-950 border border-stone-300 dark:border-stone-700 rounded-lg text-stone-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-600 dark:focus:ring-emerald-400 focus:border-transparent transition-all"
          >
            {/* Only a record saved before power levels has none */}
            {powerLevel == null && (
              <option value="" disabled>
                Select power level
              </option>
            )}
            {Object.keys(powerLevelUnlocks ?? {}).map((level) => (
              <option key={level} value={level}>
                {level}
              </option>
            ))}
          </select>
          {powerLevel != null && powerLevelUnlocks?.[powerLevel] != null && (
            <p className="mt-1 text-sm text-stone-500 dark:text-stone-400">
              Unlocks at character level {powerLevelUnlocks[powerLevel]}
            </p>
          )}
        </div>

        {/* Required Traits — any kind can require a trait as a prerequisite */}
        <div>
          <label className={`${formLabel} mb-2`}>
            Required Traits
          </label>
          {traitOptions.length === 0 ? (
            <p className="text-sm text-stone-500 dark:text-stone-400">No traits available yet.</p>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {traitOptions.map((trait) => (
                <label
                  key={trait._id}
                  className={formCheckTile}
                >
                  <input
                    type="checkbox"
                    checked={requiredTraits.includes(trait._id)}
                    onChange={(e) => {
                      if (e.target.checked) {
                        onRequirementsChange("requiredTraits", [
                          ...requiredTraits,
                          trait._id,
                        ]);
                      } else {
                        onRequirementsChange(
                          "requiredTraits",
                          requiredTraits.filter((id) => id !== trait._id),
                        );
                      }
                    }}
                    className={formCheckbox}
                  />
                  {trait.name}
                </label>
              ))}
            </div>
          )}
        </div>

        {/* Weapon Tags — technique-only; hook throws if any other kind declares these */}
        {kind === "technique" && (
          <div>
            <label className={`${formLabel} mb-2`}>
              Weapon Tags *
            </label>
            {weaponTagOptions.length === 0 ? (
              <p className="text-sm text-stone-500 dark:text-stone-400">Loading options…</p>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {weaponTagOptions.map((tag) => (
                  <label
                    key={tag}
                    className={formCheckTile}
                  >
                    <input
                      type="checkbox"
                      value={tag}
                      checked={weaponTags.includes(tag)}
                      onChange={(e) => {
                        if (e.target.checked) {
                          onRequirementsChange("properties", [
                            ...weaponTags,
                            tag,
                          ]);
                        } else {
                          onRequirementsChange(
                            "properties",
                            weaponTags.filter((t) => t !== tag),
                          );
                        }
                      }}
                      className={formCheckbox}
                    />
                    <span className="capitalize">{tag}</span>
                  </label>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Bonus skill ranks — trait-only, like Granted Powers below */}
        {kind === "trait" && (
          <div>
            <label htmlFor="bonusSkillRanks" className={`${formLabel} mb-2`}>
              Extra Skill Ranks
            </label>
            <input
              id="bonusSkillRanks"
              type="number"
              min="0"
              value={bonusSkillRanks}
              onChange={(e) => onBonusSkillRanksChange(Number(e.target.value))}
              className={`${formInput} md:w-1/3`}
            />
          </div>
        )}

        {/* Granted Powers — trait-only; hook throws if any other kind populates this */}
        {kind === "trait" && (
          <div>
            <label className={`${formLabel} mb-2`}>
              Grants
            </label>
            {allPowers.length === 0 ? (
              <p className="text-sm text-stone-500 dark:text-stone-400">No powers available yet.</p>
            ) : (
              <>
                <select
                  value=""
                  onChange={(e) => {
                    if (
                      e.target.value &&
                      !grantedPowers.includes(e.target.value)
                    ) {
                      onGrantedPowersChange([...grantedPowers, e.target.value]);
                    }
                  }}
                  className={formInput}
                >
                  <option value="">Add a power to grant…</option>
                  {allPowers
                    .filter((p) => !grantedPowers.includes(p._id))
                    .map((p) => (
                      <option key={p._id} value={p._id}>
                        {p.name} ({p.kind})
                      </option>
                    ))}
                </select>

                <div className="flex flex-wrap gap-2 mt-3">
                  {grantedPowers.map((id) => {
                    const power = allPowers.find((p) => p._id === id);
                    if (!power) return null;
                    return (
                      <span
                        key={id}
                        className="flex items-center gap-2 text-sm px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-500/10 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-500/40"
                      >
                        {power.name}
                        <button
                          type="button"
                          onClick={() =>
                            onGrantedPowersChange(
                              grantedPowers.filter((gId) => gId !== id),
                            )
                          }
                        >
                          <LuX size={14} />
                        </button>
                      </span>
                    );
                  })}
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </section>
  );
};
