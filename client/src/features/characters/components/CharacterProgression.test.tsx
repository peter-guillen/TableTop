import { useState } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen, within } from "@testing-library/react";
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
import type { CharacterInput } from "../charactersTypes";
import { CharacterProgression } from "./CharacterProgression";

// Only what the component reads
const constants = {
  MAX_LEVEL: 10,
  TECHNIQUE_PICKS: [2, 2, 3, 3, 4, 4, 5, 5, 6, 6],
  POWER_LEVEL_UNLOCKS: { 1: 1, 2: 3, 3: 5, 4: 7, 5: 9 },
  SPELL_SCHOOLS: ["manifestation", "vitalism"],
  TRAIT_DISCIPLINES: ["protection", "fury"],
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
    await userEvent.click(
      await screen.findByRole("button", { name: "Choose level 1 rewards" }),
    );
    expect(screen.queryByRole("button", { name: "Level Up" })).toBeNull();
    const swift = await screen.findByRole("button", { name: /^Swift/ });
    expect(
      screen.getByRole<HTMLButtonElement>("button", {
        name: "Make your choices to claim",
      }).disabled,
    ).toBe(true);

    await userEvent.click(swift);
    await userEvent.click(screen.getByRole("button", { name: "Claim level 1" }));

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
    // The rewards open by themselves
    expect(screen.getByRole("dialog")).toBeTruthy();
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

    await userEvent.click(
      screen.getByRole("button", { name: "Choose level 1 rewards" }),
    );
    // Left out: Meteor (power level 3: level 5), Smite (needs Oath) and Slash
    // (a technique)
    const list = await screen.findByRole("list", {
      name: "Spells to pick from",
    });
    expect(
      within(list)
        .getAllByRole("button")
        .map((button) => button.textContent),
    ).toEqual([expect.stringMatching(/^Spark/)]);

    // Calm already fills the only trait slot
    await userEvent.click(screen.getByRole("button", { name: "Traits (0)" }));
    expect(screen.getByText(/^Your trait slots are full/)).toBeTruthy();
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

    await userEvent.click(
      await screen.findByRole("button", { name: "Choose level 1 rewards" }),
    );
    expect(await screen.findByRole("button", { name: /^Meteor/ })).toBeTruthy();
    expect(screen.queryByRole("button", { name: /^Smite/ })).toBeNull();
  });

  it("picks a trait instead of a spell, with search, and keeps it when closed", async () => {
    const patchForm = vi.fn();
    render(
      <Provider store={store}>
        <CharacterProgression
          formData={{
            ...defaultCharacterFormData,
            mode: "classless",
            progression: {
              level: 1,
              claimedLevel: 0,
              powerSlots: { spells: 3, traits: 3 },
            },
          }}
          patchForm={patchForm}
          constants={constants}
        />
      </Provider>,
    );

    await userEvent.click(
      screen.getByRole("button", { name: "Choose level 1 rewards" }),
    );
    await userEvent.click(
      await screen.findByRole("button", { name: "Traits (4)" }),
    );
    await userEvent.type(screen.getByLabelText("Search traits..."), "sw");
    expect(screen.queryByRole("button", { name: /^Calm/ })).toBeNull();
    await userEvent.click(screen.getByRole("button", { name: /^Swift/ }));

    await userEvent.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(patchForm).not.toHaveBeenCalled();

    await userEvent.click(
      screen.getByRole("button", { name: "Choose level 1 rewards" }),
    );
    await userEvent.click(screen.getByRole("button", { name: "Claim level 1" }));
    expect(patchForm).toHaveBeenCalledWith(
      expect.objectContaining({ powers: { spells: [], traits: ["swift"] } }),
    );
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("jumps levels, claiming the ones with nothing to choose and stopping at a choice", async () => {
    vi.stubGlobal("fetch", async (request: Request) =>
      Response.json(
        request.url.endsWith("/api/powers")
          ? powers
          : professions.map((profession) => ({
              ...profession,
              levelRewards: [
                { level: 1, grants: [{ type: "auto", trait: "tough" }] },
                {
                  level: 2,
                  grants: [],
                  statIncreases: [{ stat: "hpMax", value: 5 }],
                  slotIncreases: [{ group: "spells", value: 1 }],
                },
                {
                  level: 3,
                  grants: [
                    { type: "professionChoice", options: ["swift", "calm"] },
                  ],
                },
                {
                  level: 4,
                  grants: [],
                  statIncreases: [{ stat: "hpMax", value: 5 }],
                },
              ],
            })),
      ),
    );
    // Keeps what the component saves, as the form does
    const Builder = () => {
      const [formData, setFormData] = useState<CharacterInput>({
        ...defaultCharacterFormData,
        archetype: { profession: "warden" },
        progression: {
          level: 1,
          claimedLevel: 0,
          powerSlots: { spells: 3, traits: 3 },
        },
        stats: { resources: { ...defaultStats.resources, hp: 7 } },
      });
      return (
        <>
          <CharacterProgression
            formData={formData}
            patchForm={(updated) =>
              setFormData((prev) => ({ ...prev, ...updated }))
            }
            constants={constants}
          />
          <output>
            {JSON.stringify([
              formData.progression,
              formData.powers.traits,
              formData.stats.resources.hp,
            ])}
          </output>
        </>
      );
    };
    const { container } = render(
      <Provider store={store}>
        <Builder />
      </Provider>,
    );
    const saved = () =>
      JSON.parse(container.querySelector("output")?.textContent ?? "");

    await userEvent.selectOptions(
      await screen.findByLabelText("Jump to level"),
      "4",
    );
    await userEvent.click(screen.getByRole("button", { name: "Go" }));

    // Stopped at level 3's choice
    expect(screen.getByText("Levels 1 to 2 claimed for you")).toBeTruthy();
    expect(saved()).toEqual([
      { level: 4, claimedLevel: 2, powerSlots: { spells: 4, traits: 3 } },
      ["tough"],
      12,
    ]);

    await userEvent.click(screen.getByRole("button", { name: /^Swift/ }));
    await userEvent.click(
      screen.getByRole("button", { name: "Claim level 3 and continue" }),
    );
    expect(screen.getByText("Level 4 claimed for you")).toBeTruthy();
    expect(saved()).toEqual([
      { level: 4, claimedLevel: 4, powerSlots: { spells: 4, traits: 3 } },
      ["tough", "swift"],
      17,
    ]);
  });

  it("takes back a level that isn't claimed yet", async () => {
    const patchForm = vi.fn();
    render(
      <Provider store={store}>
        <CharacterProgression
          formData={{
            ...defaultCharacterFormData,
            mode: "classless",
            progression: {
              level: 8,
              claimedLevel: 2,
              powerSlots: { spells: 3, traits: 3 },
            },
          }}
          patchForm={patchForm}
          constants={constants}
        />
      </Provider>,
    );

    // Claimed levels can't be undone
    expect(screen.queryByRole("option", { name: "Level 1" })).toBeNull();
    await userEvent.selectOptions(screen.getByLabelText("Jump to level"), "2");
    await userEvent.click(screen.getByRole("button", { name: "Go" }));
    expect(patchForm).toHaveBeenCalledWith(
      expect.objectContaining({
        progression: {
          level: 2,
          claimedLevel: 2,
          powerSlots: { spells: 3, traits: 3 },
        },
      }),
    );
    expect(screen.queryByRole("dialog")).toBeNull();
  });
});
