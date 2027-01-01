import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { Provider } from "react-redux";

import { store } from "../../../app/store";
import { baseApi } from "../../../shared/api/baseApi";
import type { Constants } from "../../../shared/constants/constantTypes";
import { defaultItemFormData } from "../../items/itemDefaults";
import { defaultPowerFormData } from "../../powers/powerDefaults";
import { defaultCharacterFormData } from "../characterDefaults";
import type { CharacterInput } from "../charactersTypes";
import { CharacterLoadout } from "./CharacterLoadout";

const constants = {
  POWER_LEVEL_UNLOCKS: { 1: 1, 2: 3 },
} as unknown as Constants;

const technique = (name: string, requirements: object) => ({
  ...defaultPowerFormData,
  _id: name,
  name,
  kind: "technique",
  requirements: { properties: ["slashing"], ...requirements },
});
const library: Record<string, unknown> = {
  "/api/items": [
    {
      ...defaultItemFormData,
      _id: "sword",
      name: "Sword",
      category: "weapon",
      properties: ["slashing"],
    },
  ],
  "/api/species": [{ _id: "elf", name: "Elf", traits: ["keen"] }],
  "/api/powers": [
    { ...defaultPowerFormData, _id: "spark", name: "Spark" },
    { ...defaultPowerFormData, _id: "frost", name: "Frost" },
    { ...defaultPowerFormData, _id: "tough", name: "Tough", kind: "trait" },
    { ...defaultPowerFormData, _id: "keen", name: "Keen", kind: "trait" },
    technique("Cleave", {}),
    technique("Whirl", { powerLevel: 2 }),
    technique("Feint", { requiredTraits: ["sly"] }),
    technique("Riposte", { requiredTraits: ["keen"] }),
    // Not free to use, so they have to be picked for the weapon
    { ...technique("Rend", {}), activation: { resource: "mp", cost: 2 } },
    { ...technique("Split", {}), recharge: "short_rest" },
  ],
};

const show = (changes: Partial<CharacterInput>) =>
  render(
    <Provider store={store}>
      <CharacterLoadout
        formData={{
          ...defaultCharacterFormData,
          origin: { species: "elf" },
          powers: { spells: ["spark"], traits: ["tough"] },
          ...changes,
        }}
        patchForm={() => {}}
        constants={constants}
      />
    </Provider>,
  );

beforeEach(() => {
  vi.stubGlobal("fetch", async (request: Request) =>
    Response.json(library[new URL(request.url).pathname] ?? []),
  );
});

afterEach(() => {
  cleanup();
  store.dispatch(baseApi.util.resetApiState());
  vi.unstubAllGlobals();
});

it("lists spells, traits with the species' own, and usable techniques", async () => {
  show({
    inventory: [{ item: "sword", quantity: 1, techniques: ["Rend"] }],
    equipment: {
      ...defaultCharacterFormData.equipment,
      weapons: { mainHand: "sword", offHand: null },
    },
  });
  expect(await screen.findByText("Spark")).toBeTruthy();
  expect(await screen.findByText("Tough, Keen")).toBeTruthy();
  // Whirl unlocks at level 3, and Feint needs a trait
  expect(await screen.findByText("Cleave, Riposte, Rend")).toBeTruthy();
});

it("has no techniques without the weapon", async () => {
  show({});
  expect(await screen.findByText("Tough, Keen")).toBeTruthy();
  expect(screen.queryByText(/Cleave/)).toBeNull();
});
