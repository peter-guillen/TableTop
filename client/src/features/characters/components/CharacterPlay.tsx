import { useState } from "react";
import { LuMinus, LuPlus, LuX } from "react-icons/lu";

import { useGetAllConditionsQuery } from "../../conditions/api/conditionApi";
import type { Constants, Stats } from "../../../shared/constants/constantTypes";
import type { Id, ResourceKey } from "../charactersTypes";

// Same resource colors as CharacterStats, so the sheet reads like the editor
const RESOURCE_BARS = [
  {
    label: "HP",
    currentKey: "hp",
    maxKey: "hpMax",
    color: "text-red-600 dark:text-red-400",
    labelColor: "text-red-700 dark:text-red-400",
    barClasses: "bg-red-500",
  },
  {
    label: "MP",
    currentKey: "mp",
    maxKey: "mpMax",
    color: "text-blue-600 dark:text-blue-400",
    labelColor: "text-blue-700 dark:text-blue-400",
    barClasses: "bg-blue-500",
  },
  {
    label: "Momentum",
    currentKey: "mom",
    maxKey: "momMax",
    color: "text-amber-700 dark:text-amber-400",
    labelColor: "text-amber-700 dark:text-amber-400",
    barClasses: "bg-amber-500",
  },
] as const;

interface CharacterPlayProps {
  totals: Record<Stats, number>;
  // The same stats with nothing equipped, to color what gear changes
  ungeared: Record<Stats, number>;
  conditions: Id[];
  constants: Constants;
  onResources: (changes: Partial<Record<ResourceKey, number>>) => void;
  onConditions: (conditions: Id[]) => void;
}

// What changes during play: HP, MP, Momentum, rests and conditions. The sheet
// saves every change on its own
export const CharacterPlay = ({
  totals,
  ungeared,
  conditions,
  constants,
  onResources,
  onConditions,
}: CharacterPlayProps) => {
  const { data: library = [], isError } = useGetAllConditionsQuery();
  const [amount, setAmount] = useState("");

  const points = Math.max(0, Math.floor(Number(amount)) || 0);

  const roundButton =
    "shrink-0 flex items-center justify-center w-8 h-8 rounded-lg border border-stone-200 dark:border-stone-700 text-stone-600 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer";
  const textButton =
    "flex-1 whitespace-nowrap rounded-lg border border-stone-200 dark:border-stone-700 px-2 py-1.5 text-xs font-bold text-stone-700 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer";

  return (
    <div className="flex flex-col gap-3">
      {RESOURCE_BARS.map(
        ({ label, currentKey, maxKey, color, labelColor, barClasses }) => {
          const max = totals[maxKey];
          const current = totals[currentKey];
          const fromGear = max - ungeared[maxKey];
          const gearNote =
            fromGear !== 0
              ? `${fromGear > 0 ? "+" : ""}${fromGear} from gear`
              : undefined;
          const percent = max > 0 ? (current / max) * 100 : 0;
          return (
            <div key={label}>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  aria-label={`Lower ${label}`}
                  disabled={current <= 0}
                  onClick={() => onResources({ [currentKey]: current - 1 })}
                  className={roundButton}
                >
                  <LuMinus size={14} aria-hidden="true" />
                </button>
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-baseline mb-1">
                    <p
                      className={`text-[10px] font-bold uppercase tracking-widest ${labelColor}`}
                    >
                      {label}
                    </p>
                    <p className="text-xs text-stone-400 dark:text-stone-500">
                      <span className={`text-base font-extrabold ${color}`}>
                        {current}
                      </span>
                      {" / "}
                      <span
                        title={gearNote}
                        className={`${
                          fromGear > 0
                            ? "text-emerald-700 dark:text-emerald-400"
                            : fromGear < 0
                              ? "text-red-600 dark:text-red-400"
                              : "text-stone-400 dark:text-stone-500"
                        }`}
                      >
                        {max}
                        {gearNote && (
                          <span className="sr-only"> ({gearNote})</span>
                        )}
                      </span>
                    </p>
                  </div>
                  <div className="h-1.5 w-full bg-stone-200 dark:bg-stone-800 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${barClasses}`}
                      style={{ width: `${percent}%` }}
                    />
                  </div>
                </div>
                <button
                  type="button"
                  aria-label={`Raise ${label}`}
                  disabled={current >= max}
                  onClick={() => onResources({ [currentKey]: current + 1 })}
                  className={roundButton}
                >
                  <LuPlus size={14} aria-hidden="true" />
                </button>
              </div>
              {currentKey === "hp" && (
                <div className="flex gap-2 mt-2">
                  <input
                    type="number"
                    min="0"
                    inputMode="numeric"
                    aria-label="Damage or healing"
                    placeholder="0"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="w-16 rounded-lg border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-950 px-2 py-1.5 text-sm text-center text-stone-900 dark:text-white"
                  />
                  <button
                    type="button"
                    disabled={points === 0 || current <= 0}
                    onClick={() => {
                      onResources({ hp: current - points });
                      setAmount("");
                    }}
                    className={textButton}
                  >
                    Damage
                  </button>
                  <button
                    type="button"
                    disabled={points === 0 || current >= max}
                    onClick={() => {
                      onResources({ hp: current + points });
                      setAmount("");
                    }}
                    className={textButton}
                  >
                    Heal
                  </button>
                </div>
              )}
            </div>
          );
        },
      )}

      {totals.hp === 0 && totals.hpMax > 0 && (
        <p
          role="status"
          className="rounded-lg border border-red-300 dark:border-red-500/40 bg-red-50 dark:bg-red-500/10 px-3 py-2 text-xs text-red-800 dark:text-red-300"
        >
          <strong>Downed.</strong> You can&apos;t act. When your next turn
          starts, fall unconscious or roll to rally.
        </p>
      )}

      {/* Momentum resets after combat, so ending a fight or resting clears it */}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          title={`Regain ${constants.SHORT_REST_RECOVERY * 100}% of your maximum HP and MP`}
          onClick={() =>
            onResources({
              hp:
                totals.hp +
                Math.floor(totals.hpMax * constants.SHORT_REST_RECOVERY),
              mp:
                totals.mp +
                Math.floor(totals.mpMax * constants.SHORT_REST_RECOVERY),
              mom: 0,
            })
          }
          className={textButton}
        >
          Short rest
        </button>
        <button
          type="button"
          title="Regain all HP and MP"
          onClick={() =>
            onResources({ hp: totals.hpMax, mp: totals.mpMax, mom: 0 })
          }
          className={textButton}
        >
          Long rest
        </button>
        <button
          type="button"
          title="Momentum goes back to 0"
          disabled={totals.mom === 0}
          onClick={() => onResources({ mom: 0 })}
          className={textButton}
        >
          End fight
        </button>
      </div>

      <div>
        <p className="text-[10px] font-semibold uppercase tracking-widest mb-1 text-stone-500 dark:text-stone-400">
          Conditions
        </p>
        {isError ? (
          <p className="text-xs text-red-600 dark:text-red-400">
            Failed to load conditions.
          </p>
        ) : (
          <div className="flex flex-col gap-2">
            {library
              .filter((condition) => conditions.includes(condition._id))
              .map((condition) => (
                <div
                  key={condition._id}
                  className="rounded-lg border border-amber-300 dark:border-amber-500/40 bg-amber-50 dark:bg-amber-500/10 px-3 py-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-bold capitalize text-amber-800 dark:text-amber-300">
                      {condition.name}
                    </p>
                    <button
                      type="button"
                      aria-label={`Remove ${condition.name}`}
                      onClick={() =>
                        onConditions(
                          conditions.filter((id) => id !== condition._id),
                        )
                      }
                      className="p-1 text-amber-800 dark:text-amber-300 hover:opacity-70 cursor-pointer"
                    >
                      <LuX size={14} aria-hidden="true" />
                    </button>
                  </div>
                  <p className="text-xs text-stone-600 dark:text-stone-300">
                    {condition.description}
                  </p>
                </div>
              ))}
            <select
              aria-label="Add a condition"
              value=""
              onChange={(e) => onConditions([...conditions, e.target.value])}
              className="w-full rounded-lg border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-900 px-2 py-1.5 text-xs text-stone-700 dark:text-stone-200 capitalize cursor-pointer"
            >
              <option value="">Add a condition</option>
              {library
                .filter((condition) => !conditions.includes(condition._id))
                .map((condition) => (
                  <option key={condition._id} value={condition._id}>
                    {condition.name}
                  </option>
                ))}
            </select>
          </div>
        )}
      </div>
    </div>
  );
};
