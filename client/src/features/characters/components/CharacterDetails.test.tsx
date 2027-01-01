import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Provider } from "react-redux";
import { MemoryRouter, Route, Routes } from "react-router";

import { store } from "../../../app/store";
import { baseApi } from "../../../shared/api/baseApi";
import { defaultPowerFormData } from "../../powers/powerDefaults";
import { defaultProfessionFormData } from "../../professions/professionDefaults";
import { defaultCharacterFormData } from "../characterDefaults";
import type { PlayState } from "../charactersTypes";
import { CharacterDetails } from "./CharacterDetails";

const library: Record<string, unknown> = {
  "/api/constants": {
    STAT_CATEGORIES: {
      OFFENSIVE: { label: "Offense", stats: ["might"] },
      DEFENSIVE: { label: "Defense", stats: ["evasion"] },
      MOBILITY: { label: "Mobility", stats: ["movement"] },
    },
    SKILLS: { STEALTH: "stealth" },
    POWER_LEVEL_UNLOCKS: { 1: 1, 2: 3, 3: 5, 4: 7, 5: 9 },
    SKILL_RANK_BONUS: 2,
    TECHNIQUE_PICKS: [2],
    SKILL_RANK_CAPS: [2],
    LEVEL_ONE_STAT_CAP: 5,
    BASE_MOM_MAX: 5,
    SHORT_REST_RECOVERY: 0.25,
  },
  "/api/professions": [
    {
      ...defaultProfessionFormData,
      _id: "warden",
      name: "Warden",
      // A quarter is 7.5 HP and 2.5 MP
      statModifiers: [
        { stat: "hpMax", value: 30 },
        { stat: "mpMax", value: 10 },
      ],
    },
  ],
  "/api/powers": [
    {
      ...defaultPowerFormData,
      _id: "spark",
      name: "Spark",
      activation: {
        ...defaultPowerFormData.activation,
        resource: "mp",
        cost: 4,
      },
    },
    {
      ...defaultPowerFormData,
      _id: "glow",
      name: "Glow",
      activation: { ...defaultPowerFormData.activation, cost: 0 },
    },
    {
      ...defaultPowerFormData,
      _id: "training",
      name: "Training",
      kind: "trait",
    },
    {
      ...defaultPowerFormData,
      _id: "bash",
      name: "Bash",
      kind: "technique",
      requirements: { properties: ["shield"] },
    },
    {
      ...defaultPowerFormData,
      _id: "slam",
      name: "Slam",
      kind: "technique",
      requirements: { properties: ["shield"], requiredTraits: ["training"] },
    },
    {
      ...defaultPowerFormData,
      _id: "crush",
      name: "Crush",
      kind: "technique",
      activation: { ...defaultPowerFormData.activation, cost: 2 },
      requirements: { properties: ["shield"] },
    },
  ],
  "/api/items": [
    {
      _id: "shield",
      name: "Shield",
      properties: ["shield"],
      healthEffects: [],
      statModifiers: [],
      resistances: [],
      grantedPowers: [],
    },
    {
      _id: "boots",
      name: "Boots",
      properties: [],
      healthEffects: [],
      statModifiers: [
        { stat: "evasion", value: 2 },
        { stat: "movement", value: -1 },
        { stat: "hpMax", value: 5 },
        { stat: "stealth", value: 2 },
      ],
      resistances: [],
      grantedPowers: [],
    },
  ],
  "/api/conditions": [
    {
      _id: "c1",
      name: "prone",
      description: "Standing costs half your speed.",
    },
    { _id: "c2", name: "stunned", description: "You lose your Major Action." },
  ],
};

// What the server has, and every save it was sent
let saved: PlayState & Record<string, unknown>;
let saves: PlayState[];
// Set in a test to hold a save back or make it fail
let beforeSave: () => Promise<Response | void>;

beforeEach(() => {
  saved = {
    ...defaultCharacterFormData,
    _id: "maren",
    identity: { name: "Maren" },
    archetype: { profession: "warden" },
    powers: { spells: ["spark", "glow"], traits: [] },
  };
  saves = [];
  beforeSave = async () => {};
  vi.stubGlobal("fetch", async (request: Request) => {
    const path = new URL(request.url).pathname;
    if (request.method === "PATCH") {
      const body = await request.json();
      saves.push(body);
      const failure = await beforeSave();
      if (failure) return failure;
      saved = { ...saved, ...body };
    }
    if (path.startsWith("/api/characters/")) return Response.json(saved);
    return Response.json(library[path] ?? []);
  });
});

afterEach(() => {
  cleanup();
  store.dispatch(baseApi.util.resetApiState());
  vi.unstubAllGlobals();
});

const openSheet = async () => {
  render(
    <Provider store={store}>
      <MemoryRouter initialEntries={["/characters/maren"]}>
        <Routes>
          <Route path="/characters/:id" element={<CharacterDetails />} />
        </Routes>
      </MemoryRouter>
    </Provider>,
  );
  await screen.findByRole("heading", { name: "Maren" });
};
const button = (name: string) =>
  screen.getByRole<HTMLButtonElement>("button", { name });

describe("play mode", () => {
  it("takes damage, heals, and saves full HP as nothing", async () => {
    const user = userEvent.setup();
    await openSheet();
    await user.type(screen.getByLabelText("Damage or healing"), "12");
    await user.click(button("Damage"));
    expect(screen.getByText("18 HP · 10 MP left")).toBeTruthy();
    await waitFor(() => expect(saved.stats.resources.hp).toBe(18));

    await user.type(screen.getByLabelText("Damage or healing"), "99");
    await user.click(button("Heal"));
    expect(screen.getByText("30 HP · 10 MP left")).toBeTruthy();
    await waitFor(() => expect(saved.stats.resources).toEqual({ mom: 0 }));
  });

  it("says when the character is downed", async () => {
    const user = userEvent.setup();
    await openSheet();
    await user.type(screen.getByLabelText("Damage or healing"), "50");
    await user.click(button("Damage"));
    expect(screen.getByRole("status").textContent).toContain("Downed.");
    await waitFor(() => expect(saved.stats.resources.hp).toBe(0));
  });

  it("pays for powers until the character can't afford them", async () => {
    const user = userEvent.setup();
    await openSheet();
    const use = button("Use Spark for 4 MP");
    await user.click(use);
    await user.click(use);
    expect(screen.getByText("30 HP · 2 MP left")).toBeTruthy();
    expect(use.disabled).toBe(true);
    expect(screen.queryByRole("button", { name: /Use Glow/ })).toBeNull();
    await waitFor(() => expect(saved.stats.resources.mp).toBe(2));
  });

  it("gives back a quarter on a short rest, all on a long one, and clears Momentum", async () => {
    saved.stats = { resources: { hp: 5, mp: 0, mom: 3 } };
    const user = userEvent.setup();
    await openSheet();
    await user.click(button("Short rest"));
    expect(screen.getByText("12 HP · 2 MP left")).toBeTruthy();
    await waitFor(() =>
      expect(saved.stats.resources).toEqual({ hp: 12, mp: 2, mom: 0 }),
    );
    await user.click(button("Long rest"));
    expect(screen.getByText("30 HP · 10 MP left")).toBeTruthy();
  });

  it("adds and removes conditions, with their rules", async () => {
    const user = userEvent.setup();
    await openSheet();
    await user.selectOptions(screen.getByLabelText("Add a condition"), [
      await screen.findByRole("option", { name: "prone" }),
    ]);
    expect(screen.getByText("Standing costs half your speed.")).toBeTruthy();
    await waitFor(() => expect(saved.conditions).toEqual(["c1"]));
    await user.click(button("Remove prone"));
    await waitFor(() => expect(saved.conditions).toEqual([]));
  });

  it("saves one at a time, so fast clicks end on the last value", async () => {
    let release = () => {};
    beforeSave = () => new Promise((resolve) => (release = resolve));
    const user = userEvent.setup();
    await openSheet();
    for (let i = 0; i < 4; i++) await user.click(button("Lower HP"));
    expect(saves.map((s) => s.stats.resources.hp)).toEqual([29]);

    beforeSave = async () => {};
    release();
    await waitFor(() => expect(saved.stats.resources.hp).toBe(26));
    expect(saves.map((s) => s.stats.resources.hp)).toEqual([29, 26]);
  });

  it("keeps a change that couldn't be saved, and tries again when asked", async () => {
    beforeSave = async () => new Response("{}", { status: 500 });
    const user = userEvent.setup();
    await openSheet();
    await user.click(button("Lower HP"));
    const retry = await screen.findByRole("button", { name: "Try again" });
    expect(screen.getByText("29 HP · 10 MP left")).toBeTruthy();

    beforeSave = async () => {};
    await user.click(retry);
    await waitFor(() => expect(saved.stats.resources.hp).toBe(29));
    expect(screen.queryByRole("alert")).toBeNull();
  });
});

describe("what gear changes", () => {
  it("colors bonuses green and penalties red, and leaves the rest", async () => {
    saved = {
      ...saved,
      equipment: {
        ...defaultCharacterFormData.equipment,
        accessories: ["boots"],
      },
    };
    await openSheet();
    // Evasion and stealth
    const raised = screen.getAllByTitle("+2 from gear");
    expect(raised).toHaveLength(2);
    raised.forEach((el) => expect(el.className).toContain("text-emerald"));
    expect(screen.getByTitle("+5 from gear").textContent).toContain("35");
    expect(screen.getByTitle("-1 from gear").className).toContain("text-red");
    // Might, MP and Momentum
    expect(screen.getAllByTitle(/from gear/)).toHaveLength(4);
  });

  it("colors nothing without gear", async () => {
    await openSheet();
    expect(screen.queryByTitle(/from gear/)).toBeNull();
  });
});

describe("techniques", () => {
  const equipment = {
    ...defaultCharacterFormData.equipment,
    weapons: { mainHand: null, offHand: "shield" },
  };

  it("leaves out one whose trait the character doesn't have", async () => {
    saved = { ...saved, equipment };
    await openSheet();
    expect(screen.getByRole("link", { name: "Bash" })).toBeTruthy();
    expect(screen.queryByRole("link", { name: "Slam" })).toBeNull();
  });

  it("shows one with a cost only when it's picked for the weapon", async () => {
    saved = { ...saved, equipment };
    await openSheet();
    expect(screen.getByText("Techniques (0/2 picked)")).toBeTruthy();
    expect(screen.queryByRole("link", { name: "Crush" })).toBeNull();
    cleanup();
    store.dispatch(baseApi.util.resetApiState());

    saved = {
      ...saved,
      inventory: [{ item: "shield", quantity: 1, techniques: ["crush"] }],
    };
    await openSheet();
    expect(screen.getByText("Techniques (1/2 picked)")).toBeTruthy();
    expect(screen.getByRole("link", { name: "Crush" })).toBeTruthy();
  });

  it("shows it once the trait is there", async () => {
    saved = {
      ...saved,
      equipment,
      powers: { spells: [], traits: ["training"] },
    };
    await openSheet();
    expect(screen.getByRole("link", { name: "Slam" })).toBeTruthy();
  });
});
