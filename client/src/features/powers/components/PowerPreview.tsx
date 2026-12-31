import { NavLink } from "react-router";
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

import { Power, SpellSchool, PowerKind } from "../powerTypes.ts";

interface PowerPreviewProps {
  powers: Power[];
  // On the All tab each row names its kind; on a kind's own tab it would
  // only repeat the tab
  showKind: boolean;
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
  { icon: typeof GiFireball; tile: string }
> = {
  manifestation: {
    icon: GiFireball,
    tile: "bg-orange-600 text-white dark:bg-orange-500 dark:text-stone-950",
  },
  transmutation: {
    icon: GiTransform,
    tile: "bg-lime-700 text-white dark:bg-lime-500 dark:text-stone-950",
  },
  manipulation: {
    icon: GiHourglass,
    tile: "bg-violet-600 text-white dark:bg-violet-500 dark:text-stone-950",
  },
  noetics: {
    icon: GiThirdEye,
    tile: "bg-sky-600 text-white dark:bg-sky-500 dark:text-stone-950",
  },
  vitalism: {
    icon: GiHeartBeats,
    tile: "bg-rose-600 text-white dark:bg-rose-500 dark:text-stone-950",
  },
};

const DEFAULT_TILE =
  "bg-emerald-700 text-white dark:bg-emerald-500 dark:text-stone-950";

// Desktop columns: icon, name, then the fixed slots. The header row and
// every power row share this template, so the columns line up
const COLUMNS =
  "md:grid-cols-[2.25rem_minmax(0,1fr)_4rem_7.5rem_4.5rem_7rem_4.5rem]";

export const PowerPreview = ({ powers, showKind }: PowerPreviewProps) => {
  return (
    <div className="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900">
      {/* Column titles, once for the whole list (md and up) */}
      <div
        aria-hidden="true"
        className={`hidden md:grid ${COLUMNS} gap-x-3 px-3 py-2 border-b border-stone-200 dark:border-stone-800 text-[10px] uppercase tracking-widest text-stone-400 dark:text-stone-500`}
      >
        <span className="col-span-2">Power</span>
        <span>Tier</span>
        <span>Effect</span>
        <span>Range</span>
        <span>Casting</span>
        <span>Cost</span>
      </div>

      <ul className="divide-y divide-stone-200 dark:divide-stone-800">
        {powers.map((power) => {
          const isSpell = power.kind === "spell" && power.school;

          const schoolStyle = isSpell
            ? schoolStyleMap[power.school as SpellSchool]
            : undefined;
          const IconComponent = schoolStyle?.icon ?? kindIconMap[power.kind];
          const tileClass = schoolStyle?.tile ?? DEFAULT_TILE;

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
                : damageEffect.diceCount != null &&
                    damageEffect.diceSize != null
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

          // Tier slot: at-will is a power level 1 spell or technique with no
          // cost and no recharge (catalog T0); otherwise its power level.
          // Traits are never at-will, so they always show their power level
          const powerLevel = power.requirements?.powerLevel;
          const isAtWill =
            power.kind !== "trait" &&
            powerLevel === 1 &&
            !power.activation?.cost &&
            (!power.recharge || power.recharge === "unlimited");
          const tierDisplay =
            powerLevel == null
              ? null
              : isAtWill
                ? "At-will"
                : `PL ${powerLevel}`;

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

          // The muted line under the name: what kind of power it is (on the
          // All tab), its school or discipline, a technique's weapon tags or what
          // a trait grants, then the description. Duration, recharge and conditions
          // are on the power's own page
          const grantCount = power.grantedPowers?.length ?? 0;
          const meta = [
            showKind ? power.kind : null,
            isSpell ? power.school : null,
            power.kind === "trait" ? power.discipline : null,
            power.kind === "technique" &&
            (power.requirements?.properties?.length ?? 0) > 0
              ? power.requirements?.properties?.join(", ")
              : null,
            power.kind === "trait" && grantCount > 0
              ? `grants ${grantCount} power${grantCount === 1 ? "" : "s"}`
              : null,
          ].filter(Boolean);

          // Below md the columns fold into one line of the values a power has
          const summary = slots
            .map((slot) => slot.value)
            .filter(Boolean)
            .join(" · ");

          return (
            <li key={power._id ?? power.name}>
              <NavLink
                to={`/powers/${power._id}`}
                className={`group grid grid-cols-[2.25rem_minmax(0,1fr)] ${COLUMNS} gap-x-3 items-center px-3 py-2.5 transition-colors hover:bg-stone-50 dark:hover:bg-stone-800/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-emerald-600 dark:focus-visible:ring-emerald-400`}
              >
                <div
                  className={`flex items-center justify-center w-9 h-9 rounded-lg ${tileClass}`}
                >
                  <IconComponent className="w-5 h-5" aria-hidden="true" />
                </div>

                <div className="min-w-0">
                  <p className="font-semibold truncate text-stone-900 dark:text-white group-hover:text-emerald-700 dark:group-hover:text-emerald-400 transition-colors">
                    {power.name}
                  </p>
                  <p className="text-xs truncate text-stone-500 dark:text-stone-400">
                    {meta.length > 0 && (
                      <span className="capitalize font-medium text-stone-600 dark:text-stone-300">
                        {meta.join(" · ")}
                      </span>
                    )}
                    {meta.length > 0 && power.description && " · "}
                    {power.description}
                  </p>
                  {summary && (
                    <p className="md:hidden mt-0.5 text-xs font-semibold text-stone-700 dark:text-stone-300">
                      {summary}
                    </p>
                  )}
                </div>

                {slots.map((slot) => (
                  <p
                    key={slot.label}
                    className={`hidden md:block text-sm font-semibold truncate ${
                      !slot.value
                        ? "text-stone-300 dark:text-stone-600"
                        : slot.accent
                          ? "text-amber-700 dark:text-amber-400"
                          : "text-stone-800 dark:text-stone-200"
                    }`}
                  >
                    <span className="sr-only">{slot.label}: </span>
                    {slot.value ?? "—"}
                  </p>
                ))}
              </NavLink>
            </li>
          );
        })}
      </ul>
    </div>
  );
};
