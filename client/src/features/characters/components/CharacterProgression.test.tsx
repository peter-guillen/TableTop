import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Provider } from "react-redux";

import { store } from "../../../app/store";
import { baseApi } from "../../../shared/api/baseApi";
import type { Constants } from "../../../shared/constants/constantTypes";
import { defaultPowerFormData } from "../../powers/powerDefaults";
import { defaultProfessionFormData } from "../../professions/professionDefaults";
import {
  defaultCharacterFormData,
  defaultStats,
} from "../characterDefaults";
import { CharacterProgression } from "./CharacterProgression";

// Only what the component reads
const constants = {
  MAX_LEVEL: 10,
  POWER_LEVEL_UNLOCKS: { 1: 1, 2: 3, 3: 5, 4: 7, 5: 9 },
  CLASSLESS_LEVEL_REWARDS: [
    {
      level: 1,
      grants: [{ type: "playerChoice" }],
      slotIncreases: [{ group: "spells", value: 1 }],
    },
  ],
} as unknown as Constants;

const powers = [
  { ...defaultPowerFormData, _id: "spark", name: "Spark" },
  {
    ...defaultPowerFormData,
    _id: "meteor",
    name: "Meteor",
    requirements: { powerLevel: 3 },
  },
  {
    ...defaultPowerFormData,
    _id: "smite",
    name: "Smite",
    requirements: { requiredTraits: ["oath"] },
  },
  { ...defaultPowerFormData, _id: "slash", name: "Slash", kind: "technique" },
  { ...defaultPowerFormData, _id: "oath", name: "Oath", kind: "trait" },
  { ...defaultPowerFormData, _id: "tough", name: "Tough", kind: "trait" },
  { ...defaultPowerFormData, _id: "swift", name: "Swift", kind: "trait" },
  { ...defaultPowerFormData, _id: "calm", name: "Calm", kind: "trait" },
];

const professions = [
  {
    ...defaultProfessionFormData,
    _id: "warden",
    name: "Warden",
    levelRewards: [
      {
        level: 1,
        grants: [
          { type: "auto", trait: "tough" },
          { type: "professionChoice", options: ["swift", "calm"] },
        ],
        statIncreases: [
          { stat: "hpMax", value: 5 },
          { stat: "might", value: 1 },
        ],
        slotIncreases: [{ group: "spells", value: 1 }],
      },
    ],
  },
];

beforeEach(() => {
  vi.stubGlobal("fetch", async (request: Request) =>
    Response.json(request.url.endsWith("/api/powers") ? powers : professions),
  );
});

afterEach(() => {
  cleanup();
  store.dispatch(baseApi.util.resetApiState());
  vi.unstubAllGlobals();
});

describe("CharacterProgression", () => {
  it("needs a class before leveling", () => {
    render(
      <Provider store={store}>
        <CharacterProgression
          formData={defaultCharacterFormData}
          patchForm={vi.fn()}
          constants={constants}
        />
      </Provider>,
    );

    expect(screen.getByText("Choose a class to start leveling.")).toBeTruthy();
    expect(
      screen.getByRole<HTMLButtonElement>("button", { name: "Level Up" })
        .disabled,
    ).toBe(true);
  });

  it("claims a level's grants, choice, stats and slots even with full slots", async () => {
    const patchForm = vi.fn();
    render(
      <Provider store={store}>
        <CharacterProgression
          formData={{
            ...defaultCharacterFormData,
            archetype: { profession: "warden" },
            progression: {
              level: 1,
              claimedLevel: 0,
              powerSlots: { spells: 1, traits: 1 },
            },
            powers: { spells: [], traits: ["oath"] },
            stats: { resources: { ...defaultStats.resources, hp: 7 } },
          }}
          patchForm={patchForm}
          constants={constants}
        />
      </Provider>,
    );

    // Leveling again has to wait, and so does claiming until a choice is made
    expect(await screen.findByText("Claim level 1 rewards first.")).toBeTruthy();
    const swift = await screen.findByRole("button", { name: /^Swift/ });
    expect(
      screen.getByRole<HTMLButtonElement>("button", {
        name: "Make your choices to claim",
      }).disabled,
    ).toBe(true);

    await userEvent.click(swift);
    await userEvent.click(screen.getByRole("button", { name: "Claim Rewards" }));

    expect(patchForm).toHaveBeenCalledWith({
      powers: { spells: [], traits: ["oath", "tough", "swift"] },
      stats: {
        // Current HP rises by the same 5 as the max. MP is full, so none is
        // saved
        resources: { ...defaultStats.resources, hp: 12 },
      },
      progression: {
        level: 1,
        claimedLevel: 1,
        powerSlots: { spells: 2, traits: 1 },
      },
    });
  });

  it("levels up once the rewards are claimed", async () => {
    const patchForm = vi.fn();
    const progression = {
      level: 1,
      claimedLevel: 1,
      powerSlots: { spells: 3, traits: 3 },
    };
    render(
      <Provider store={store}>
        <CharacterProgression
          formData={{
            ...defaultCharacterFormData,
            mode: "classless",
            progression,
          }}
          patchForm={patchForm}
          constants={constants}
        />
      </Provider>,
    );

    await userEvent.click(screen.getByRole("button", { name: "Level Up" }));
    expect(patchForm).toHaveBeenCalledWith({
      progression: { ...progression, level: 2 },
    });
  });

  it("offers only eligible powers for a classless free choice", async () => {
    render(
      <Provider store={store}>
        <CharacterProgression
          formData={{
            ...defaultCharacterFormData,
            mode: "classless",
            progression: {
              level: 1,
              claimedLevel: 0,
              // No spell slot yet: this level's own increase opens one
              powerSlots: { spells: 0, traits: 1 },
            },
            powers: { spells: [], traits: ["calm"] },
          }}
          patchForm={vi.fn()}
          constants={constants}
        />
      </Provider>,
    );

    await screen.findByRole("option", { name: "Spark" });
    // Left out: Meteor (power level 3: level 5), Smite (needs Oath), Slash (a technique),
    // and every trait (Calm already fills the only trait slot)
    expect(screen.getAllByRole("option").map((o) => o.textContent)).toEqual([
      "Choose a power",
      "Spark",
    ]);
  });

  it("offers a class choice before its unlock level, but not without its traits", async () => {
    vi.stubGlobal("fetch", async (request: Request) =>
      Response.json(
        request.url.endsWith("/api/powers")
          ? powers
          : professions.map((profession) => ({
            ...profession,
            levelRewards: [
              {
                level: 1,
                grants: [
                  { type: "professionChoice", options: ["meteor", "smite"] },
                ],
              },
            ],
          })),
      ),
    );
    render(
      <Provider store={store}>
        <CharacterProgression
          formData={{
            ...defaultCharacterFormData,
            archetype: { profession: "warden" },
            progression: {
              level: 1,
              claimedLevel: 0,
              powerSlots: { spells: 3, traits: 3 },
            },
          }}
          patchForm={vi.fn()}
          constants={constants}
        />
      </Provider>,
    );

    expect(await screen.findByRole("button", { name: /^Meteor/ })).toBeTruthy();
    expect(screen.queryByRole("button", { name: /^Smite/ })).toBeNull();
  });
});
