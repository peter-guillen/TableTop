import type { CharacterSectionProps } from "../charactersTypes";
import { useGetAllBackgroundsQuery } from "../../backgrounds/api/backgroundApi";
import { useGetAllItemsQuery } from "../../items/api/itemApi";
import { useGetAllPowersQuery } from "../../powers/api/powerApi";
import { useGetAllSpeciesQuery } from "../../species/api/speciesApi";

// A quick look at what the character has on and can do. Nothing is changed here
export const CharacterLoadout = ({
  formData,
  constants,
}: CharacterSectionProps) => {
  const { equipment } = formData;
  const { data: items = [] } = useGetAllItemsQuery();
  const { data: powers = [] } = useGetAllPowersQuery();
  const { data: species = [] } = useGetAllSpeciesQuery();
  const { data: backgrounds = [] } = useGetAllBackgroundsQuery();

  const { mainHand, offHand } = equipment.weapons;
  const weaponSlots =
    mainHand !== null && mainHand === offHand
      ? [{ label: "Both Hands", id: mainHand }]
      : [
          { label: "Main Hand", id: mainHand },
          { label: "Off Hand", id: offHand },
        ];

  const armor = items.find((i) => i._id === equipment.armor);
  const armorDetails = armor
    ? [
        ...armor.statModifiers.map(
          (m) => `${m.stat} ${m.value > 0 ? "+" : ""}${m.value}`,
        ),
        ...armor.resistances.map((r) => `${r.damageType} ${r.rule}`),
      ]
    : [];

  // Traits from the species and background aren't saved in powers
  const traitIds = [
    ...formData.powers.traits,
    ...(species.find((s) => s._id === formData.origin.species)?.traits ?? []),
    ...(backgrounds.find((b) => b._id === formData.origin.background)?.traits ??
      []),
  ];
  // Same rule as CharacterDetails: a weapon in hand has one of the technique's
  // properties, and the technique is free, taught by a trait, or picked for it
  const weaponsInHand = weaponSlots.map(({ id }) => ({
    properties: (items.find((i) => i._id === id)?.properties ?? []) as string[],
    picks: formData.inventory.find((e) => e.item === id)?.techniques ?? [],
  }));
  const abilities = [
    {
      label: "Spells",
      list: powers.filter(
        (p) => p._id && formData.powers.spells.includes(p._id),
      ),
    },
    {
      label: "Traits",
      list: powers.filter((p) => p._id && traitIds.includes(p._id)),
    },
    {
      label: "Techniques",
      list: powers.filter(
        (p) =>
          p.kind === "technique" &&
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
          ) &&
          constants.POWER_LEVEL_UNLOCKS[p.requirements?.powerLevel ?? 1] <=
            formData.progression.level,
      ),
    },
  ];

  return (
    <div className="bg-white dark:bg-stone-900 rounded-xl border border-stone-200 dark:border-stone-800 p-4">
      <p className="text-[10px] font-semibold uppercase tracking-widest text-stone-500 dark:text-stone-400 mb-2">
        Loadout
      </p>
      {weaponSlots.map(({ label, id }) => {
        const weapon = items.find((i) => i._id === id);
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
            className="py-1.5 border-b border-stone-100 dark:border-stone-800 last:border-0"
          >
            <div className="flex justify-between items-center">
              <span className="text-xs text-stone-500 dark:text-stone-400">
                {label}
              </span>
              <span className="text-xs font-semibold text-stone-900 dark:text-white">
                {weapon?.name ?? "—"}
              </span>
            </div>
            {weapon && (
              <p className="text-[11px] text-right text-stone-400 dark:text-stone-500 mt-0.5">
                {[...damage, weapon.handedness?.replace(/_/g, " ")]
                  .filter(Boolean)
                  .join(" · ")}
              </p>
            )}
          </div>
        );
      })}
      <div className="py-1.5 border-b border-stone-100 dark:border-stone-800 last:border-0">
        <div className="flex justify-between items-center">
          <span className="text-xs text-stone-500 dark:text-stone-400">
            Armor
          </span>
          <span className="text-xs font-semibold text-stone-900 dark:text-white">
            {armor?.name ?? "—"}
          </span>
        </div>
        {armorDetails.length > 0 && (
          <p className="text-[11px] text-right text-stone-400 dark:text-stone-500 mt-0.5">
            {armorDetails.join(" · ")}
          </p>
        )}
      </div>
      <div className="flex justify-between items-start gap-3 py-1.5 border-b border-stone-100 dark:border-stone-800 last:border-0">
        <span className="text-xs text-stone-500 dark:text-stone-400">
          Accessories
        </span>
        <span className="text-xs font-semibold text-right text-stone-900 dark:text-white">
          {items
            .filter((i) => i._id && equipment.accessories.includes(i._id))
            .map((i) => i.name)
            .join(", ") || "—"}
        </span>
      </div>
      {abilities.map(({ label, list }) => (
        <div
          key={label}
          className="py-1.5 border-b border-stone-100 dark:border-stone-800 last:border-0"
        >
          <p className="text-xs text-stone-500 dark:text-stone-400">
            {label}
            {list.length > 0 && ` (${list.length})`}
          </p>
          <p className="text-xs font-semibold text-stone-900 dark:text-white mt-0.5">
            {list.map((p) => p.name).join(", ") || "—"}
          </p>
        </div>
      ))}
    </div>
  );
};
