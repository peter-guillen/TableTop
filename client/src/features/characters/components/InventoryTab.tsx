import { LuMinus, LuPlus } from "react-icons/lu";

import { useGetAllItemsQuery } from "../../items/api/itemApi";
import type { CharacterBaseProps, Id } from "../charactersTypes";

// What the character carries. Items are added from ItemCatalogTab
export const InventoryTab = ({ formData, patchForm }: CharacterBaseProps) => {
  const { data: items = [], isLoading, isError } = useGetAllItemsQuery();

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

  const rowClass =
    "flex items-center justify-between gap-3 px-4 py-2.5 rounded-xl border bg-white dark:bg-stone-900 border-stone-200 dark:border-stone-800";
  const buttonClass =
    "p-1.5 rounded-lg border border-stone-200 dark:border-stone-700 text-stone-600 dark:text-stone-300 hover:border-emerald-300 dark:hover:border-emerald-500/40 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer";

  return (
    <div className="flex flex-col gap-2">
      {inventory.length === 0 && (
        <p className="text-sm italic text-stone-400 dark:text-stone-500">
          Nothing carried. Add items from the Item Catalog tab.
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
                onClick={() =>
                  patchForm({
                    inventory: inventory.map((entry) =>
                      entry.item === id
                        ? { ...entry, quantity: quantity + 1 }
                        : entry,
                    ),
                  })
                }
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
  );
};
