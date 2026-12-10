import { useState } from "react";
import { LuMinus, LuPlus } from "react-icons/lu";

import { useGetAllItemsQuery } from "../../items/api/itemApi";
import { SearchInput } from "../../../shared/components/SearchInput";
import type { CharacterBaseProps, Id } from "../charactersTypes";

export const InventoryTab = ({ formData, patchForm }: CharacterBaseProps) => {
  const { data: items = [], isLoading, isError } = useGetAllItemsQuery();
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");

  if (isLoading)
    return <p className="text-sm text-stone-400">Loading items...</p>;
  if (isError)
    return <p className="text-sm text-red-500">Failed to load items.</p>;

  const { inventory, equipment } = formData;
  const { weapons, armor, accessories } = equipment;
  const equippedIds = [
    weapons.mainHand,
    weapons.offHand,
    armor,
    ...accessories,
  ];
  const categories = [...new Set(items.map((item) => item.category))].sort();
  const results = items
    .filter(
      (item) =>
        (category === "" || item.category === category) &&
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

  // An item that's no longer carried can't stay equipped
  function removeItem(id: Id) {
    patchForm({
      inventory: inventory.filter((entry) => entry.item !== id),
      equipment: {
        weapons: {
          mainHand: weapons.mainHand === id ? null : weapons.mainHand,
          offHand: weapons.offHand === id ? null : weapons.offHand,
        },
        armor: armor === id ? null : armor,
        accessories: accessories.filter((accessory) => accessory !== id),
      },
    });
  }

  const headingClass =
    "text-[10px] font-semibold uppercase tracking-widest text-stone-500 dark:text-stone-400 mb-2";
  const rowClass =
    "flex items-center justify-between gap-3 px-4 py-2.5 rounded-xl border bg-white dark:bg-stone-900 border-stone-200 dark:border-stone-800";
  const buttonClass =
    "p-1.5 rounded-lg border border-stone-200 dark:border-stone-700 text-stone-600 dark:text-stone-300 hover:border-emerald-300 dark:hover:border-emerald-500/40 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer";

  return (
    <div className="flex flex-col gap-5">
      <div>
        <p className={headingClass}>Carrying</p>
        <div className="flex flex-col gap-2">
          {inventory.length === 0 && (
            <p className="text-sm italic text-stone-400 dark:text-stone-500">
              Nothing carried.
            </p>
          )}
          {inventory.map(({ item: id, quantity }) => {
            const item = items.find((i) => i._id === id);
            // Deleted from the library. Still listed, so it can be removed
            const name = item?.name ?? "Deleted item";
            return (
              <div key={id} className={rowClass}>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-stone-900 dark:text-white truncate">
                    {name}
                  </p>
                  <p className="text-[11px] text-stone-500 dark:text-stone-400">
                    {[item?.category, equippedIds.includes(id) && "equipped"]
                      .filter(Boolean)
                      .join(" · ")}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    aria-label={`One fewer ${name}`}
                    disabled={quantity <= 1}
                    onClick={() =>
                      patchForm({
                        inventory: inventory.map((entry) =>
                          entry.item === id
                            ? { ...entry, quantity: quantity - 1 }
                            : entry,
                        ),
                      })
                    }
                    className={buttonClass}
                  >
                    <LuMinus size={14} aria-hidden="true" />
                  </button>
                  <span className="text-sm font-semibold w-6 text-center text-stone-900 dark:text-white">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    aria-label={`One more ${name}`}
                    onClick={() => addItem(id)}
                    className={buttonClass}
                  >
                    <LuPlus size={14} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    aria-label={`Remove ${name}`}
                    onClick={() => removeItem(id)}
                    className="text-xs font-bold px-2 py-1.5 text-red-600 dark:text-red-400 hover:underline cursor-pointer"
                  >
                    Remove
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div>
        <p className={headingClass}>Add items</p>
        <div
          className="flex flex-wrap gap-2 mb-2"
          // Enter in the search box would submit the whole character form
          onKeyDown={(e) => {
            if (e.key === "Enter") e.preventDefault();
          }}
        >
          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder="Search items"
          />
          <select
            aria-label="Item category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="px-3 py-2 rounded-lg border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-900 text-sm text-stone-900 dark:text-white capitalize"
          >
            <option value="">All categories</option>
            {categories.map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>
        </div>
        <div className="flex flex-col gap-2 max-h-96 overflow-y-auto">
          {results.length === 0 && (
            <p className="text-sm italic text-stone-400 dark:text-stone-500">
              No items found.
            </p>
          )}
          {results.map((item) => {
            if (!item._id) return null;
            const id = item._id;
            return (
              <div key={id} className={rowClass}>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-stone-900 dark:text-white truncate">
                    {item.name}
                  </p>
                  <p className="text-[11px] text-stone-500 dark:text-stone-400">
                    {[item.category, item.rarity].filter(Boolean).join(" · ")}
                  </p>
                </div>
                <button
                  type="button"
                  aria-label={`Add ${item.name}`}
                  onClick={() => addItem(id)}
                  className="text-xs font-bold px-3 py-1.5 rounded-lg border bg-white dark:bg-stone-800 border-stone-200 dark:border-stone-700 text-stone-600 dark:text-stone-300 hover:border-emerald-300 dark:hover:border-emerald-500/40 cursor-pointer"
                >
                  Add
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
