import { useState } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Provider } from "react-redux";

import { store } from "../../../app/store";
import { baseApi } from "../../../shared/api/baseApi";
import type { Constants } from "../../../shared/constants/constantTypes";
import type { Background } from "../../backgrounds/backgroundTypes";
import type { Item } from "../../items/itemTypes";
import type { Profession } from "../../professions/professionTypes";
import { defaultItemFormData } from "../../items/itemDefaults";
import { defaultPowerFormData } from "../../powers/powerDefaults";
import { defaultCharacterFormData } from "../characterDefaults";
import type { CharacterInput } from "../charactersTypes";
import { CharacterArchetype } from "./CharacterArchetype";
import { CharacterPanel } from "./CharacterPanel";

const constants = {
  MAX_ACCESSORIES: 2,
  POWER_LEVEL_UNLOCKS: { 1: 1, 2: 3 },
  TECHNIQUE_PICKS: [2, 2, 3],
  RARITY: ["common", "rare"],
} as unknown as Constants;

const items = [
  ["sword", "weapon"],
  ["axe", "weapon"],
  ["mail", "armor"],
  ["ring", "accessory"],
  ["cloak", "accessory"],
  ["amulet", "accessory"],
  ["medal", "trinket"],
].map(([id, category]) => ({
  ...defaultItemFormData,
  _id: id,
  name: `Test ${id}`,
  category,
  ...(category === "weapon" && {
    handedness: "one_handed",
    properties: ["bladed"],
  }),
  ...(id === "sword" && {
    rarity: "rare",
    healthEffects: [
      {
        direction: "damage",
        damageType: "slashing",
        diceCount: 1,
        diceSize: 8,
      },
    ],
    statModifiers: [{ stat: "might", value: 1 }],
  }),
})) as Item[];

const professions = [
  {
    _id: "warden",
    name: "Warden",
    startingItems: [
      { item: "sword", quantity: 1 },
      { item: "mail", quantity: 1 },
    ],
  },
  {
    _id: "ranger",
    name: "Ranger",
    startingItems: [{ item: "axe", quantity: 1 }],
  },
] as unknown as Profession[];

const backgrounds = [
  {
    _id: "soldier",
    name: "Soldier",
    startingItems: [{ item: "medal", quantity: 1 }],
  },
  { _id: "heir", name: "Heir", startingItems: [{ item: "ring", quantity: 1 }] },
] as unknown as Background[];

const technique = (name: string, changes: object = {}) => ({
  ...defaultPowerFormData,
  _id: name,
  name,
  kind: "technique",
  activation: { ...defaultPowerFormData.activation, resource: "mp", cost: 2 },
  requirements: { powerLevel: 1, properties: ["bladed"] },
  ...changes,
});
const powers = [
  technique("Slash", { activation: { resource: "mp", cost: 0 } }),
  technique("Cut"),
  technique("Split"),
  technique("Rend"),
  technique("Whirl", {
    requirements: { powerLevel: 2, properties: ["bladed"] },
  }),
  technique("Smash", { requirements: { properties: ["blunt"] } }),
];

// What the form would save
let saved: CharacterInput;

const Builder = ({ start }: { start: Partial<CharacterInput> }) => {
  const [formData, setFormData] = useState<CharacterInput>({
    ...defaultCharacterFormData,
    ...start,
  });
  saved = formData;
  const patchForm = (updated: Partial<CharacterInput>) =>
    setFormData((prev) => ({ ...prev, ...updated }));
  return (
    <Provider store={store}>
      <CharacterArchetype
        formData={formData}
        patchForm={patchForm}
        species={[]}
        backgrounds={backgrounds}
        professions={professions}
        items={items}
        isEditing={false}
      />
      <CharacterPanel
        formData={formData}
        patchForm={patchForm}
        constants={constants}
      />
    </Provider>
  );
};

beforeEach(() => {
  vi.stubGlobal("fetch", async (request: Request) =>
    Response.json(
      request.url.endsWith("/api/items")
        ? items
        : request.url.endsWith("/api/powers")
          ? powers
          : [],
    ),
  );
});

afterEach(() => {
  cleanup();
  store.dispatch(baseApi.util.resetApiState());
  vi.unstubAllGlobals();
});

describe("inventory and equipment", () => {
  it("only offers items the character carries", async () => {
    const user = userEvent.setup();
    render(<Builder start={{}} />);
    expect(
      await screen.findByText(
        "No armor carried. Add some in the Item Catalog tab.",
      ),
    ).toBeTruthy();

    await user.click(screen.getByRole("button", { name: "Item Catalog" }));
    await user.click(
      await screen.findByRole("button", { name: "Add Test mail" }),
    );
    await user.click(screen.getByRole("button", { name: "Equipment" }));
    await user.click(await screen.findByText("Test mail"));
    await user.click(screen.getByRole("button", { name: "Equip" }));

    expect(saved.equipment.armor).toBe("mail");
    expect(screen.queryByText("Test sword")).toBeNull();
  });

  it("counts copies, and unequips an item that's removed", async () => {
    const user = userEvent.setup();
    render(
      <Builder
        start={{
          inventory: [{ item: "ring", quantity: 1 }],
          equipment: {
            ...defaultCharacterFormData.equipment,
            accessories: ["ring"],
          },
        }}
      />,
    );
    await user.click(screen.getByRole("button", { name: "Item Catalog" }));
    await user.click(
      await screen.findByRole("button", { name: "Add Test ring" }),
    );
    expect(saved.inventory).toEqual([{ item: "ring", quantity: 2 }]);

    await user.click(screen.getByRole("button", { name: "Inventory" }));
    await user.click(
      screen.getByRole("button", { name: "One more Test ring" }),
    );
    expect(saved.inventory).toEqual([{ item: "ring", quantity: 3 }]);
    await user.click(screen.getByRole("button", { name: "Remove Test ring" }));
    expect(saved.inventory).toEqual([]);
    expect(saved.equipment.accessories).toEqual([]);
  });

  it("keeps the catalog out of the inventory, and filters it", async () => {
    const user = userEvent.setup();
    render(<Builder start={{ inventory: [{ item: "ring", quantity: 2 }] }} />);
    await user.click(screen.getByRole("button", { name: "Inventory" }));
    expect(await screen.findByText("Test ring")).toBeTruthy();
    expect(screen.queryByText("Test cloak")).toBeNull();

    await user.click(screen.getByRole("button", { name: "Item Catalog" }));
    expect(screen.getByText("Showing 7 of 7 items")).toBeTruthy();
    expect(screen.getByText("2 carried")).toBeTruthy();
    expect(screen.getByText("1d8 slashing · might +1")).toBeTruthy();

    await user.selectOptions(screen.getByLabelText("Item type"), "weapon");
    expect(screen.getByText("Showing 2 of 7 items")).toBeTruthy();
    await user.selectOptions(screen.getByLabelText("Rarity"), "rare");
    expect(screen.getByText("Showing 1 of 7 items")).toBeTruthy();
    expect(screen.getByText("Test sword")).toBeTruthy();
    await user.type(screen.getByLabelText("Search items..."), "axe");
    expect(screen.getByText(/No items match/)).toBeTruthy();
  });

  it("blocks a third accessory", async () => {
    const user = userEvent.setup();
    render(
      <Builder
        start={{
          inventory: ["ring", "cloak", "amulet"].map((item) => ({
            item,
            quantity: 1,
          })),
          equipment: {
            ...defaultCharacterFormData.equipment,
            accessories: ["ring", "cloak"],
          },
        }}
      />,
    );
    await user.click(await screen.findByText("Test amulet"));
    const button = screen.getByRole("button", { name: "Only 2 at a time" });
    expect((button as HTMLButtonElement).disabled).toBe(true);
  });
});

describe("technique picks", () => {
  const pick = (name: string) =>
    screen.getByRole<HTMLButtonElement>("button", {
      name: new RegExp(`^(✓ )?${name}`),
    });

  it("keeps each weapon's own picks, up to the limit", async () => {
    const user = userEvent.setup();
    render(
      <Builder
        start={{
          inventory: ["sword", "axe"].map((item) => ({ item, quantity: 1 })),
          equipment: {
            ...defaultCharacterFormData.equipment,
            weapons: { mainHand: "sword", offHand: null },
          },
        }}
      />,
    );
    await user.click(await screen.findByText("Test sword"));
    expect(
      (await screen.findByText("Always available:")).parentElement?.textContent,
    ).toBe("Always available: Slash");
    expect(screen.getByText("1 more unlock at higher levels.")).toBeTruthy();
    expect(screen.queryByText("Smash")).toBeNull();

    await user.click(pick("Cut"));
    await user.click(pick("Split"));
    expect(pick("Rend").disabled).toBe(true);
    expect(saved.inventory).toEqual([
      { item: "sword", quantity: 1, techniques: ["Cut", "Split"] },
      { item: "axe", quantity: 1 },
    ]);

    await user.click(pick("Cut"));
    await user.click(pick("Rend"));
    expect(saved.inventory[0].techniques).toEqual(["Split", "Rend"]);
  });

  it("shares the limit between two weapons in hand", async () => {
    const user = userEvent.setup();
    render(
      <Builder
        start={{
          inventory: [
            { item: "sword", quantity: 1, techniques: ["Cut"] },
            { item: "axe", quantity: 1, techniques: ["Split", "Rend"] },
          ],
          equipment: {
            ...defaultCharacterFormData.equipment,
            weapons: { mainHand: "sword", offHand: null },
          },
        }}
      />,
    );
    await user.click(await screen.findByText("Test axe"));
    expect(screen.queryByRole("alert")).toBeNull();
    await user.click(screen.getByRole("button", { name: "Off hand" }));
    expect(screen.getByRole("alert").textContent).toContain("Remove 1");

    await user.click(pick("Rend"));
    expect(screen.queryByRole("alert")).toBeNull();
    expect(pick("Rend").disabled).toBe(true);
    // Already picked on the sword, so it takes no extra pick
    expect(pick("Cut").disabled).toBe(false);
  });
});

describe("starting gear", () => {
  it("swaps with the class and background, and keeps added items", async () => {
    const user = userEvent.setup();
    render(<Builder start={{}} />);
    const [, background, profession] = screen.getAllByRole("combobox");

    await user.selectOptions(profession, "Warden");
    await user.selectOptions(background, "Heir");
    expect(saved.equipment).toMatchObject({
      weapons: { mainHand: "sword", offHand: null },
      armor: "mail",
    });

    await user.click(screen.getByRole("button", { name: "Item Catalog" }));
    await user.click(
      await screen.findByRole("button", { name: "Add Test cloak" }),
    );
    await user.selectOptions(profession, "Ranger");
    expect(saved.inventory).toEqual([
      { item: "cloak", quantity: 1 },
      { item: "axe", quantity: 1 },
      { item: "ring", quantity: 1 },
    ]);
    expect(saved.equipment.weapons.mainHand).toBe("axe");
  });

  it("unequips the old background's item", async () => {
    const user = userEvent.setup();
    render(<Builder start={{}} />);
    const [, background] = screen.getAllByRole("combobox");
    await user.selectOptions(background, "Heir");
    await user.click(await screen.findByText("Test ring"));
    await user.click(screen.getByRole("button", { name: "Equip" }));
    expect(saved.equipment.accessories).toEqual(["ring"]);

    await user.selectOptions(background, "Soldier");
    expect(saved.inventory).toEqual([{ item: "medal", quantity: 1 }]);
    expect(saved.equipment.accessories).toEqual([]);
  });
});
