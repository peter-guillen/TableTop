import { useState } from "react";
import { LuPlus } from "react-icons/lu";

import { useGetAllItemsQuery } from "../../items/api/itemApi";
import { SearchInput } from "../../../shared/components/SearchInput";
import type { CharacterSectionProps, Id } from "../charactersTypes";

// The whole item library. InventoryTab lists only what the character carries
export const ItemCatalogTab = ({
  formData,
  patchForm,
  constants,
}: CharacterSectionProps) => {
  const { data: items = [], isLoading, isError } = useGetAllItemsQuery();
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [rarity, setRarity] = useState("");

  if (isLoading)
    return <p className="text-sm text-stone-400">Loading items...</p>;
  if (isError)
    return <p className="text-sm text-red-500">Failed to load items.</p>;

  const { inventory } = formData;
  const categories = [...new Set(items.map((item) => item.category))].sort();
  const results = items
    .filter(
      (item) =>
        (category === "" || item.category === category) &&
        (rarity === "" || item.rarity === rarity) &&
        item.name.toLowerCase().includes(search.trim().toLowerCase()),
    )
    .sort((a, b) => a.name.localeCompare(b.name));

  function addItem(id: Id) {
    patchForm({
      inventory: inventory.some((entry) => entry.item === id)
        ? inventory.map((entry) =>
            entry.item === id
              ? { ...entry, quantity: entry.quantity + 1 }
              : entry,
          )
        : [...inventory, { item: id, quantity: 1 }],
    });
  }

  const select =
    "min-w-0 rounded-lg border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-950 px-3 py-2 text-sm capitalize text-stone-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-600 dark:focus:ring-emerald-400";

  return (
    <div className="flex flex-col gap-3">
      {/* Enter in the search box must not save the character */}
      <div
        className="flex flex-col gap-2"
        onKeyDown={(event) => {
          if (event.key === "Enter" && event.target instanceof HTMLInputElement)
            event.preventDefault();
        }}
      >
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Search items..."
        />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <select
            aria-label="Item type"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className={select}
          >
            <option value="">All types</option>
            {categories.map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>
          <select
            aria-label="Rarity"
            value={rarity}
            onChange={(e) => setRarity(e.target.value)}
            className={select}
          >
            <option value="">All rarities</option>
            {constants.RARITY.map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>
        </div>
      </div>

      <p
        aria-live="polite"
        className="text-xs text-stone-500 dark:text-stone-400"
      >
        Showing {results.length} of {items.length} items
      </p>
      {results.length === 0 && (
        <p className="text-sm italic text-stone-500 dark:text-stone-400">
          No items match. Try a different search or filter.
        </p>
      )}
      <div className="flex flex-col gap-2">
        {results.map((item) => {
          if (!item._id) return null;
          const id = item._id;
          const carried =
            inventory.find((entry) => entry.item === id)?.quantity ?? 0;
          const stats = [
            ...item.healthEffects.map((e) =>
              [
                [e.diceCount && `${e.diceCount}d${e.diceSize}`, e.flat]
                  .filter(Boolean)
                  .join(" + "),
                e.direction === "healing" ? "healing" : e.damageType,
              ]
                .filter(Boolean)
                .join(" "),
            ),
            ...item.statModifiers.map(
              (m) => `${m.stat} ${m.value > 0 ? "+" : ""}${m.value}`,
            ),
            ...item.resistances.map((r) => `${r.damageType} ${r.rule}`),
          ];
          return (
            <div
              key={id}
              className="flex items-center justify-between gap-3 px-4 py-2.5 rounded-xl border bg-white dark:bg-stone-900 border-stone-200 dark:border-stone-800"
            >
              <div className="min-w-0">
                <p className="text-sm font-semibold text-stone-900 dark:text-white">
                  {item.name}
                </p>
                <p className="text-[11px] text-stone-500 dark:text-stone-400">
                  {[item.category, item.rarity].filter(Boolean).join(" · ")}
                </p>
                {stats.length > 0 && (
                  <p className="text-[11px] text-stone-700 dark:text-stone-300">
                    {stats.join(" · ")}
                  </p>
                )}
              </div>
              <div className="flex items-center gap-3 shrink-0">
                {carried > 0 && (
                  <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                    {carried} carried
                  </span>
                )}
                <button
                  type="button"
                  aria-label={`Add ${item.name}`}
                  onClick={() => addItem(id)}
                  className="p-2 rounded-lg border border-stone-200 dark:border-stone-700 text-stone-600 dark:text-stone-300 hover:border-emerald-300 dark:hover:border-emerald-500/40 cursor-pointer"
                >
                  <LuPlus size={16} aria-hidden="true" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
