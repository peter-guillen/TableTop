import { NavLink } from "react-router-dom";
import {
  GiFireball,
  GiTransform,
  GiHourglass,
  GiThirdEye,
  GiHeartBeats,
  GiSparkSpirit,
  GiBroadsword,
  GiFamilyTree,
} from "react-icons/gi";

import { Condition } from "../../conditions/conditionTypes.ts";
import { Power, SpellSchool, PowerKind } from "../powerTypes.ts";

interface PowerPreviewProps {
  powers: Power[];
  conditionsById?: Record<string, Condition>;
}

// Icon by kind — used when there's no school (technique/trait), on the
// default emerald tile
const kindIconMap: Record<PowerKind, typeof GiFireball> = {
  spell: GiSparkSpirit,
  technique: GiBroadsword,
  trait: GiFamilyTree,
};

// Each school has its own color and icon, so a long list can be scanned by
// school. Emerald and amber are left out: they're the app's link and heading
// colors. The icon differs too, so color is never the only cue
const schoolStyleMap: Record<
  SpellSchool,
  { icon: typeof GiFireball; tile: string; badge: string }
> = {
  manifestation: {
    icon: GiFireball,
    tile: "bg-orange-600 text-white dark:bg-orange-500 dark:text-stone-950",
    badge:
      "border-orange-300 bg-orange-50 text-orange-800 dark:border-orange-800 dark:bg-orange-950/40 dark:text-orange-300",
  },
  transmutation: {
    icon: GiTransform,
    tile: "bg-lime-700 text-white dark:bg-lime-500 dark:text-stone-950",
    badge:
      "border-lime-300 bg-lime-50 text-lime-800 dark:border-lime-800 dark:bg-lime-950/40 dark:text-lime-300",
  },
  manipulation: {
    icon: GiHourglass,
    tile: "bg-violet-600 text-white dark:bg-violet-500 dark:text-stone-950",
    badge:
      "border-violet-300 bg-violet-50 text-violet-800 dark:border-violet-800 dark:bg-violet-950/40 dark:text-violet-300",
  },
  noetics: {
    icon: GiThirdEye,
    tile: "bg-sky-600 text-white dark:bg-sky-500 dark:text-stone-950",
    badge:
      "border-sky-300 bg-sky-50 text-sky-800 dark:border-sky-800 dark:bg-sky-950/40 dark:text-sky-300",
  },
  vitalism: {
    icon: GiHeartBeats,
    tile: "bg-rose-600 text-white dark:bg-rose-500 dark:text-stone-950",
    badge:
      "border-rose-300 bg-rose-50 text-rose-800 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-300",
  },
};

const DEFAULT_TILE =
  "bg-emerald-700 text-white dark:bg-emerald-500 dark:text-stone-950";
const DEFAULT_SCHOOL_BADGE =
  "border-stone-200 text-stone-500 dark:border-stone-700 dark:text-stone-400";

export const PowerPreview = ({
  powers,
  conditionsById = {},
}: PowerPreviewProps) => {
  return (
    <div className="space-y-3">
      {powers.map((power) => {
        const isSpell = power.kind === "spell" && power.school;

        const schoolStyle = isSpell
          ? schoolStyleMap[power.school as SpellSchool]
          : undefined;
        const IconComponent = schoolStyle?.icon ?? kindIconMap[power.kind];
        const tileClass = schoolStyle?.tile ?? DEFAULT_TILE;
        const schoolBadgeClass = schoolStyle?.badge ?? DEFAULT_SCHOOL_BADGE;

        const damageEffect = power.healthEffects.find(
          (e) => e.direction === "damage",
        );
        const healingEffect = power.healthEffects.find(
          (e) => e.direction === "healing",
        );

        // Effect slot: damage first (amount + type), then healing, else "—".
        // A flat value takes priority over dice. Damage with no type rolls
        // its type at cast time (Gambler's Bolt, Wild Surge)
        let effectDisplay: string | null = null;
        if (damageEffect) {
          const amount =
            damageEffect.flat != null
              ? `${damageEffect.flat}`
              : damageEffect.diceCount != null && damageEffect.diceSize != null
                ? `${damageEffect.diceCount}d${damageEffect.diceSize}`
                : "";
          const type = damageEffect.damageType
            ? damageEffect.damageType[0].toUpperCase() +
              damageEffect.damageType.slice(1)
            : "Random";
          effectDisplay = `${amount} ${type}`.trim();
        } else if (healingEffect) {
          const amount =
            healingEffect.flat != null
              ? `${healingEffect.flat}`
              : healingEffect.diceCount != null &&
                  healingEffect.diceSize != null
                ? `${healingEffect.diceCount}d${healingEffect.diceSize}`
                : "";
          effectDisplay = `${amount} Heal`.trim();
        }

        // Tier slot: at-will is a level-1 spell or technique with no cost
        // and no recharge (catalog T0); otherwise the level it unlocks at.
        // Traits have no tiers, so they always show their level
        const minLevel = power.requirements?.minLevel;
        const isAtWill =
          power.kind !== "trait" &&
          minLevel != null &&
          minLevel <= 1 &&
          !power.activation?.cost &&
          (!power.recharge || power.recharge === "unlimited");
        const tierDisplay =
          minLevel == null ? null : isAtWill ? "At-will" : `L${minLevel}`;

        const rangeDisplay =
          power.targeting?.range == null
            ? null
            : power.targeting.range === 0
              ? "Self"
              : `${power.targeting.range} ft`;

        const castingDisplay = power.activation?.action
          ? power.activation.action
              .split("_")
              .map((word) => word[0].toUpperCase() + word.slice(1))
              .join(" ")
          : null;

        const costDisplay =
          power.activation?.cost && power.activation?.resource
            ? `${power.activation.cost} ${power.activation.resource.toUpperCase()}`
            : null;

        // Fixed slots in a fixed order, so every row lines up
        const slots = [
          { label: "Tier", value: tierDisplay, accent: false },
          { label: "Effect", value: effectDisplay, accent: true },
          { label: "Range", value: rangeDisplay, accent: false },
          { label: "Casting", value: castingDisplay, accent: false },
          { label: "Cost", value: costDisplay, accent: false },
        ];

        return (
          <NavLink
            key={power._id ?? power.name}
            to={`/powers/${power._id}`}
            className="block rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 dark:focus-visible:ring-emerald-400"
          >
            <div className="group rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 transition-colors hover:border-emerald-600 dark:hover:border-emerald-500">
              <div className="flex items-start justify-between">
                {/* Left Section - Icon and Main Info */}
                <div className="flex flex-1 min-w-0 items-start space-x-3">
                  <div className={`shrink-0 rounded-lg p-2 ${tileClass}`}>
                    <IconComponent className="w-5 h-5" />
                  </div>

                  <div className="flex-1 min-w-0">
                    {/* Name */}
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <h3 className="text-lg font-semibold break-words text-stone-900 dark:text-white group-hover:text-emerald-700 dark:group-hover:text-emerald-400 transition-colors duration-200">
                        {power.name}
                      </h3>
                      {/* Mobile badges sit under the name instead of squeezing the text column */}
                      <div className="flex flex-wrap gap-1.5 sm:hidden">
                        <span className="px-2 py-0.5 rounded-full border border-stone-200 dark:border-stone-700 bg-stone-100 dark:bg-stone-800 text-xs font-medium capitalize whitespace-nowrap text-stone-700 dark:text-stone-300">
                          {power.kind}
                        </span>
                        {isSpell && (
                          <span
                            className={`px-2 py-0.5 rounded-full border text-xs font-medium capitalize whitespace-nowrap ${schoolBadgeClass}`}
                          >
                            {power.school}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Description */}
                    <p className="text-sm text-stone-500 dark:text-stone-400 line-clamp-2 mb-3">
                      {power.description}
                    </p>

                    {/* Fixed slots: same order and place on every row */}
                    <div className="grid grid-cols-3 sm:grid-cols-5 gap-x-4 gap-y-2">
                      {slots.map((slot) => (
                        <div key={slot.label}>
                          <p className="text-[10px] uppercase tracking-widest text-stone-400 dark:text-stone-500">
                            {slot.label}
                          </p>
                          {slot.value ? (
                            <p
                              className={`text-sm font-semibold ${
                                slot.accent
                                  ? "text-amber-700 dark:text-amber-400"
                                  : "text-stone-800 dark:text-stone-200"
                              }`}
                            >
                              {slot.value}
                            </p>
                          ) : (
                            <p className="text-sm font-semibold text-stone-400 dark:text-stone-600">
                              —
                            </p>
                          )}
                        </div>
                      ))}
                    </div>

                    {/* Extras: only when a power has them */}
                    <div className="flex flex-wrap gap-x-5 gap-y-2 empty:hidden mt-3">
                      {!!power.activation?.duration && (
                        <div>
                          <p className="text-[10px] uppercase tracking-widest text-stone-400 dark:text-stone-500">
                            Duration
                          </p>
                          <p className="text-sm font-semibold text-stone-800 dark:text-stone-200">
                            {power.activation.duration} turn
                            {power.activation.duration === 1 ? "" : "s"}
                          </p>
                        </div>
                      )}
                      {power.recharge && power.recharge !== "unlimited" && (
                        <div>
                          <p className="text-[10px] uppercase tracking-widest text-stone-400 dark:text-stone-500">
                            Recharge
                          </p>
                          <p className="text-sm font-semibold text-stone-800 dark:text-stone-200">
                            {power.recharge
                              .split("_")
                              .map(
                                (word) => word[0].toUpperCase() + word.slice(1),
                              )
                              .join(" ")}
                          </p>
                        </div>
                      )}
                      {/* Trait grants */}
                      {power.kind === "trait" &&
                        power.grantedPowers &&
                        power.grantedPowers.length > 0 && (
                          <div>
                            <p className="text-[10px] uppercase tracking-widest text-stone-400 dark:text-stone-500">
                              Grants
                            </p>
                            <p className="text-sm font-semibold text-stone-800 dark:text-stone-200">
                              {power.grantedPowers.length} power
                              {power.grantedPowers.length === 1 ? "" : "s"}
                            </p>
                          </div>
                        )}
                    </div>

                    {/* Technique weapon requirements */}
                    {power.kind === "technique" &&
                      power.requirements?.properties &&
                      power.requirements.properties.length > 0 && (
                        <div className="flex items-center flex-wrap gap-1.5 mt-3">
                          <span className="text-[10px] uppercase tracking-widest text-stone-400 dark:text-stone-500 mr-1">
                            Weapon Tags
                          </span>
                          {power.requirements.properties.map((tag) => (
                            <span
                              key={tag}
                              className="rounded-full border border-stone-200 dark:border-stone-700 px-2 py-0.5 text-xs text-stone-600 dark:text-stone-300 capitalize"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      )}

                    {/* Condition Tags */}
                    {power.conditions.length > 0 && (
                      <div className="flex items-center flex-wrap gap-1.5 mt-3">
                        <span className="text-[10px] uppercase tracking-widest text-stone-400 dark:text-stone-500 mr-1">
                          Conditions
                        </span>
                        {power.conditions.map((powerCondition, idx) => {
                          const condition =
                            conditionsById[powerCondition.condition];
                          if (!condition) return null;

                          return (
                            <span
                              key={`${powerCondition.condition}-${idx}`}
                              className="rounded-full border border-stone-200 dark:border-stone-700 px-2 py-0.5 text-xs text-stone-600 dark:text-stone-300 capitalize"
                            >
                              {condition.name} (
                              {powerCondition.durationType === "permanent"
                                ? "Permanent"
                                : powerCondition.durationType === "until_broken"
                                  ? "Until Broken"
                                  : `${powerCondition.duration ?? 0} turn${powerCondition.duration === 1 ? "" : "s"}`}
                              )
                            </span>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>

                {/* Right Section - Kind / School Badges */}
                <div className="hidden sm:flex shrink-0 w-32 ml-3 flex-col items-end space-y-2">
                  <div className="px-3 py-1 rounded-full border border-stone-200 dark:border-stone-700 bg-stone-100 dark:bg-stone-800 text-xs font-medium capitalize whitespace-nowrap text-stone-700 dark:text-stone-300">
                    {power.kind}
                  </div>
                  {isSpell && (
                    <div
                      className={`px-3 py-1 rounded-full border text-xs font-medium capitalize whitespace-nowrap ${schoolBadgeClass}`}
                    >
                      {power.school}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </NavLink>
        );
      })}
    </div>
  );
};
