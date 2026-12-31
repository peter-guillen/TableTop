import { Link, useNavigate, useParams } from "react-router";
import { useGetCurrentUserQuery } from "../../auth/api/authApi.tsx";
import { ghostButton } from "../../../shared/styles/theme.ts";
import {
  LuArrowLeft,
  LuPen,
  LuSparkles,
  LuBookOpen,
  LuClock,
  LuTarget,
  LuFlame,
  LuZap,
  LuShield,
  LuUsers,
  LuCoins,
} from "react-icons/lu";
import { useGetAllConditionsQuery } from "../../conditions/api/conditionApi.ts";
import { useGetPowerByIdQuery } from "../api/powerApi";
import { NotFound } from "../../../app/pages/NotFound.tsx";
import { ErrorMessage } from "../../../shared/components/ErrorMessage.tsx";
import { LoadingSpinner } from "../../../shared/components/LoadingSpinner.tsx";

export function PowerDetails() {
  const { id } = useParams<{ id: string }>();
  const {
    data: power,
    isLoading,
    isError,
    error,
  } = useGetPowerByIdQuery(id!);
  const { data: conditions = [] } = useGetAllConditionsQuery();
  const conditionsById = Object.fromEntries(conditions.map((c) => [c._id, c]));

  const navigate = useNavigate();
  const { data: currentUser } = useGetCurrentUserQuery();
  const canEdit = currentUser?.permissions.includes("content:edit") ?? false;
  const handleReturn = () => navigate(-1);

  if (isLoading) return <LoadingSpinner />;
  // The server answers 404 for a power that doesn't exist or a malformed
  // id. Anything else (server down, network) is a real failure.
  const isNotFound = error && "status" in error && error.status === 404;
  if (isNotFound || (!isError && !power)) return <NotFound />;
  if (isError || !power) return <ErrorMessage />;

  const isSpell = power.kind === "spell" && power.school;

  const damageEffect = power.healthEffects.find(
    (e) => e.direction === "damage",
  );
  const healingEffect = power.healthEffects.find(
    (e) => e.direction === "healing",
  );

  // Damage display: flat value takes priority, then dice notation
  let damageDisplay: string | null = null;
  if (damageEffect?.flat != null) {
    damageDisplay = `${damageEffect.flat}`;
  } else if (
    damageEffect?.diceCount != null &&
    damageEffect?.diceSize != null
  ) {
    damageDisplay = `${damageEffect.diceCount}d${damageEffect.diceSize}`;
  }

  // Healing display: same priority as damage
  let healingDisplay: string | null = null;
  if (healingEffect?.flat != null) {
    healingDisplay = `${healingEffect.flat}`;
  } else if (
    healingEffect?.diceCount != null &&
    healingEffect?.diceSize != null
  ) {
    healingDisplay = `${healingEffect.diceCount}d${healingEffect.diceSize}`;
  }

  // Damage types are per-healthEffect entry now, not a flat array on the power
  const damageTypesUsed = Array.from(
    new Set(power.healthEffects.map((e) => e.damageType).filter(Boolean)),
  );

  return (
    <div className="min-h-screen bg-stone-50 dark:bg-stone-950 p-4 sm:p-6 transition-colors duration-300">
      <div className="max-w-5xl mx-auto">
        {/* Back Button */}
        <div className="flex items-center justify-between gap-3 mb-6">
          <button
            onClick={handleReturn}
            className="flex items-center gap-2 text-stone-500 hover:text-stone-900 dark:text-stone-400 dark:hover:text-white transition-all group"
          >
            <LuArrowLeft
              size={20}
              className="group-hover:-translate-x-1 transition-transform"
            />
            <span>Back to Power List</span>
          </button>

          {/* Edit is only offered to users the server lets edit */}
          {canEdit && (
            <Link
              to={`/powers/${id}/edit`}
              className={`px-4 py-2 ${ghostButton}`}
            >
              <LuPen size={16} aria-hidden="true" />
              Edit
            </Link>
          )}
        </div>

        {/* Header Card */}
        <div className="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 shadow-sm p-5 sm:p-8 mb-6">
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 mb-6">
            <div className="flex-1">
              <div className="flex items-center gap-3 sm:gap-4 mb-3">
                <LuSparkles
                  className="shrink-0 text-emerald-700 dark:text-emerald-400"
                  size={36}
                />
                <h1 className="text-3xl sm:text-5xl font-bold break-words min-w-0 text-amber-700 dark:text-amber-400">
                  {power.name}
                </h1>
              </div>
              <p className="text-xs font-semibold uppercase tracking-widest text-stone-500 dark:text-stone-400">
                {power.kind}
                {isSpell && <> &middot; {power.school}</>}
                {power.kind === "trait" && power.discipline && (
                  <> &middot; {power.discipline}</>
                )}
              </p>
            </div>
          </div>

          {/* Quick Stats Bar */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
            {power.activation?.action && (
              <div className="rounded-lg border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-950/60 p-4">
                <div className="flex items-center gap-3 mb-2">
                  <LuClock
                    className="text-emerald-700 dark:text-emerald-400"
                    size={20}
                  />
                  <p className="text-[10px] font-semibold uppercase tracking-widest text-stone-400 dark:text-stone-500">
                    Casting Time
                  </p>
                </div>
                <p className="text-xl text-stone-900 dark:text-white font-semibold">
                  {power.activation.action
                    .split("_")
                    .map((word) => word[0].toUpperCase() + word.slice(1))
                    .join(" ")}
                </p>
                {!!power.activation.castTime && (
                  <p className="text-sm text-stone-500 dark:text-stone-400 mt-1">
                    +{power.activation.castTime} cast time
                  </p>
                )}
              </div>
            )}

            {power.targeting?.range != null && (
              <div className="rounded-lg border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-950/60 p-4">
                <div className="flex items-center gap-3 mb-2">
                  <LuTarget
                    className="text-emerald-700 dark:text-emerald-400"
                    size={20}
                  />
                  <p className="text-[10px] font-semibold uppercase tracking-widest text-stone-400 dark:text-stone-500">
                    Range
                  </p>
                </div>
                <p className="text-xl text-stone-900 dark:text-white font-semibold">
                  {power.targeting.range === 0
                    ? "Self"
                    : `${power.targeting.range} ft`}
                </p>
              </div>
            )}

            {!!power.activation?.duration && (
              <div className="rounded-lg border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-950/60 p-4">
                <div className="flex items-center gap-3 mb-2">
                  <LuZap
                    className="text-emerald-700 dark:text-emerald-400"
                    size={20}
                  />
                  <p className="text-[10px] font-semibold uppercase tracking-widest text-stone-400 dark:text-stone-500">
                    Duration
                  </p>
                </div>
                <p className="text-xl text-stone-900 dark:text-white font-semibold">
                  {power.activation.duration} turn
                  {power.activation.duration === 1 ? "" : "s"}
                </p>
              </div>
            )}

            {power.activation?.cost != null && (
              <div className="rounded-lg border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-950/60 p-4">
                <div className="flex items-center gap-3 mb-2">
                  <LuCoins
                    className="text-emerald-700 dark:text-emerald-400"
                    size={20}
                  />
                  <p className="text-[10px] font-semibold uppercase tracking-widest text-stone-400 dark:text-stone-500">
                    Cost
                  </p>
                </div>
                <p className="text-xl text-stone-900 dark:text-white font-semibold">
                  {power.activation.cost}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Combat Properties Section */}
        <div className="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 shadow-sm p-5 sm:p-8 mb-6">
          <h2 className="text-xl font-bold text-emerald-700 dark:text-emerald-400 mb-6 flex items-center gap-2">
            <LuFlame size={24} />
            Combat Properties
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {damageDisplay && (
              <div className="rounded-lg border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-950/60 p-6">
                <p className="text-[10px] font-semibold uppercase tracking-widest text-stone-400 dark:text-stone-500 mb-2">
                  Damage
                </p>
                <p className="text-2xl sm:text-3xl font-bold text-amber-700 dark:text-amber-400">
                  {damageDisplay}
                </p>
                {damageEffect?.persistent && (
                  <p className="text-sm text-stone-500 dark:text-stone-400 mt-1">
                    Persistent for{" "}
                    {(damageEffect.durationType ?? "turns") === "permanent"
                      ? "Permanent"
                      : (damageEffect.durationType ?? "turns") ===
                          "until_broken"
                        ? "Until Broken"
                        : `${damageEffect.duration ?? 0} turn${damageEffect.duration === 1 ? "" : "s"}`}
                  </p>
                )}
              </div>
            )}

            {healingDisplay && (
              <div className="rounded-lg border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-950/60 p-6">
                <p className="text-[10px] font-semibold uppercase tracking-widest text-stone-400 dark:text-stone-500 mb-2">
                  Healing
                </p>
                <p className="text-2xl sm:text-3xl font-bold text-amber-700 dark:text-amber-400">
                  {healingDisplay}
                </p>
              </div>
            )}

            {power.offensiveStat && (
              <div className="rounded-lg border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-950/60 p-6">
                <p className="text-[10px] font-semibold uppercase tracking-widest text-stone-400 dark:text-stone-500 mb-2">
                  Offensive Stat
                </p>
                <p className="text-xl font-semibold text-stone-900 dark:text-white">
                  {power.offensiveStat}
                </p>
              </div>
            )}

            {power.targeting && (
              <div className="rounded-lg border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-950/60 p-6">
                <div className="flex items-center gap-2 mb-2">
                  <LuUsers
                    size={16}
                    className="text-stone-500 dark:text-stone-400"
                  />
                  <p className="text-sm text-stone-500 dark:text-stone-400">
                    Area of Effect
                  </p>
                </div>
                <p className="text-xl font-semibold text-stone-900 dark:text-white">
                  {power.targeting.shape
                    ? `${power.targeting.size ? `${power.targeting.size} ft ` : ""}${power.targeting.shape
                        .split("_")
                        .map((word) => word[0].toUpperCase() + word.slice(1))
                        .join(" ")}`
                    : power.targeting.targetCount > 1
                      ? `${power.targeting.targetCount} Targets`
                      : "Single Target"}
                </p>
              </div>
            )}
          </div>

          {/* Damage Type Tags — derived from healthEffects, not a flat field on Power */}
          {damageTypesUsed.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-6">
              {damageTypesUsed.map((tag) => (
                <span
                  key={tag}
                  className="text-xs px-3 py-1 rounded-full border border-stone-200 dark:border-stone-700 text-stone-600 dark:text-stone-300 capitalize"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}

          {/* Technique weapon requirements */}
          {power.kind === "technique" &&
            power.requirements?.properties &&
            power.requirements.properties.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-4">
                {power.requirements.properties.map((tag) => (
                  <span
                    key={tag}
                    className="text-xs px-3 py-1 rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300 capitalize"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            )}

          {/* Activation Flags */}
          <div className="flex flex-wrap gap-2 mt-4 text-sm text-stone-500 dark:text-stone-400">
            {power.recharge && (
              <span>
                Recharge:{" "}
                {power.recharge
                  .split("_")
                  .map((word) => word[0].toUpperCase() + word.slice(1))
                  .join(" ")}
              </span>
            )}
            {power.activation?.ritual && <span>&bull; Ritual</span>}
            {power.activation?.concentration && (
              <span>&bull; Concentration</span>
            )}
            {power.activation?.channel && <span>&bull; Channel</span>}
          </div>
        </div>

        {/* Stat Modifiers Section */}
        {power.statModifiers.length > 0 && (
          <div className="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 shadow-sm p-5 sm:p-8 mb-6">
            <h2 className="text-xl font-bold text-emerald-700 dark:text-emerald-400 mb-6 flex items-center gap-2">
              <LuShield size={24} />
              Stat Modifiers
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {power.statModifiers.map((modifier, index) => (
                <div
                  key={index}
                  className="rounded-lg border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-950/60 p-4"
                >
                  <p className="text-stone-900 dark:text-white font-semibold">
                    {modifier.stat} {modifier.value > 0 ? "+" : ""}
                    {modifier.value}
                  </p>
                  {modifier.durationType && (
                    <p className="text-sm text-stone-500 dark:text-stone-400">
                      {modifier.durationType === "permanent"
                        ? "Permanent"
                        : modifier.durationType === "until_broken"
                          ? "Until Broken"
                          : `${modifier.duration ?? 0} turn${modifier.duration === 1 ? "" : "s"}`}
                    </p>
                  )}
                  {modifier.description && (
                    <p className="text-sm text-stone-500 dark:text-stone-400 mt-1">
                      {modifier.description}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Conditions Inflicted Section */}
        {power.conditions.length > 0 && (
          <div className="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 shadow-sm p-5 sm:p-8 mb-6">
            <h2 className="text-xl font-bold text-emerald-700 dark:text-emerald-400 mb-6 flex items-center gap-2">
              <LuUsers size={24} />
              Conditions Inflicted
            </h2>
            <div className="flex flex-wrap gap-3">
              {power.conditions.map((powerCondition, idx) => {
                const condition = conditionsById[powerCondition.condition];
                if (!condition) return null;

                return (
                  <div
                    key={`${powerCondition.condition}-${idx}`}
                    className="rounded-lg border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-950/60 px-4 py-2"
                  >
                    <p className="text-stone-900 dark:text-white font-semibold capitalize">
                      {condition.name}
                    </p>
                    <p className="text-sm text-stone-500 dark:text-stone-400">
                      {powerCondition.durationType === "permanent"
                        ? "Permanent"
                        : powerCondition.durationType === "until_broken"
                          ? "Until Broken"
                          : `${powerCondition.duration ?? 0} turn${powerCondition.duration === 1 ? "" : "s"}`}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Granted Powers (Traits) */}
        {power.kind === "trait" &&
          power.grantedPowers &&
          power.grantedPowers.length > 0 && (
            <div className="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 shadow-sm p-5 sm:p-8 mb-6">
              <h2 className="text-xl font-bold text-emerald-700 dark:text-emerald-400 mb-6 flex items-center gap-2">
                <LuSparkles size={24} />
                Grants
              </h2>
              <p className="text-stone-600 dark:text-stone-300">
                {power.grantedPowers.length} power
                {power.grantedPowers.length === 1 ? "" : "s"} granted
              </p>
            </div>
          )}

        {/* Description Section */}
        <div className="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 shadow-sm p-5 sm:p-8 mb-6">
          <h2 className="text-xl font-bold text-emerald-700 dark:text-emerald-400 mb-4 flex items-center gap-2">
            <LuBookOpen size={24} />
            Description
          </h2>
          <div className="prose max-w-none">
            <p className="text-stone-600 dark:text-stone-300 leading-relaxed text-lg">
              {power.description}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
