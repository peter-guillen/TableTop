import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Provider } from "react-redux";

import { store } from "../../../app/store";
import { baseApi } from "../../../shared/api/baseApi";
import type { Constants } from "../../../shared/constants/constantTypes";
import { defaultPowerFormData } from "../../powers/powerDefaults";
import { defaultProfessionFormData } from "../../professions/professionDefaults";
import { defaultCharacterFormData } from "../characterDefaults";
import type { CharacterInput } from "../charactersTypes";
import { PowersTab } from "./PowersTab";

// Only what the tab reads
const constants = {
  POWER_LEVEL_UNLOCKS: { 1: 1, 2: 3, 3: 5, 4: 7, 5: 9 },
  SPELL_SCHOOLS: ["manifestation", "vitalism"],
  TRAIT_DISCIPLINES: ["protection", "fury"],
} as unknown as Constants;

const powers = [
  { ...defaultPowerFormData, _id: "spark", name: "Spark" },
  { ...defaultPowerFormData, _id: "frost", name: "Frost" },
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
  { ...defaultPowerFormData, _id: "oath", name: "Oath", kind: "trait" },
  { ...defaultPowerFormData, _id: "tough", name: "Tough", kind: "trait" },
  { ...defaultPowerFormData, _id: "swift", name: "Swift", kind: "trait" },
  { ...defaultPowerFormData, _id: "calm", name: "Calm", kind: "trait" },
];

// Level 1 grants Tough, and a choice between Swift and Calm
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

describe("PowersTab", () => {
  it("adds a power when a slot is open", async () => {
    const patchForm = vi.fn();
    const formData: CharacterInput = {
      ...defaultCharacterFormData,
      powers: { spells: ["spark"], traits: [] },
    };
    render(
      <Provider store={store}>
        <PowersTab
          group="spells"
          formData={formData}
          patchForm={patchForm}
          constants={constants}
        />
      </Provider>,
    );

    await userEvent.click(await screen.findByText("Frost"));
    await userEvent.click(screen.getByRole("button", { name: "Select" }));

    expect(patchForm).toHaveBeenCalledWith({
      powers: { spells: ["spark", "frost"], traits: [] },
    });
  });

  it("shows a cost badge only for powers that cost something", async () => {
    // Most seeded at-will spells have no cost at all; a form saves 0
    const free = { ...defaultPowerFormData.activation, cost: undefined };
    const zero = { ...defaultPowerFormData.activation, cost: 0 };
    const paid = {
      ...defaultPowerFormData.activation,
      cost: 3,
      resource: "mp",
    };
    vi.stubGlobal("fetch", async (request: Request) =>
      Response.json(
        request.url.endsWith("/api/powers")
          ? [
              { ...powers[0], activation: free },
              { ...powers[1], activation: zero },
              { ...powers[2], activation: paid },
            ]
          : professions,
      ),
    );
    render(
      <Provider store={store}>
        <PowersTab
          group="spells"
          formData={defaultCharacterFormData}
          patchForm={vi.fn()}
          constants={constants}
        />
      </Provider>,
    );

    await userEvent.selectOptions(await screen.findByLabelText("Show"), "all");
    expect(await screen.findByText("3 mp")).toBeDefined();
    expect(screen.getAllByText(/\bmp$/)).toHaveLength(1);
  });

  it("blocks another power when the slots are full, but allows deselecting", async () => {
    const patchForm = vi.fn();
    const formData: CharacterInput = {
      ...defaultCharacterFormData,
      progression: {
        level: 1,
        claimedLevel: 0,
        powerSlots: { spells: 1, traits: 1 },
      },
      powers: { spells: ["spark"], traits: [] },
    };
    render(
      <Provider store={store}>
        <PowersTab
          group="spells"
          formData={formData}
          patchForm={patchForm}
          constants={constants}
        />
      </Provider>,
    );

    await screen.findByText("Spells (1/1)");
    await userEvent.click(screen.getByText("Frost"));
    expect(
      screen.getByRole<HTMLButtonElement>("button", { name: "No open slots" })
        .disabled,
    ).toBe(true);

    await userEvent.click(screen.getByText("Spark"));
    await userEvent.click(screen.getByRole("button", { name: "Deselect" }));
    expect(patchForm).toHaveBeenCalledWith({
      powers: { spells: [], traits: [] },
    });
  });

  it("locks a power above the character's level", async () => {
    render(
      <Provider store={store}>
        <PowersTab
          group="spells"
          formData={defaultCharacterFormData}
          patchForm={vi.fn()}
          constants={constants}
        />
      </Provider>,
    );

    // Hidden until "All spells" is chosen
    await userEvent.selectOptions(await screen.findByLabelText("Show"), "all");
    await userEvent.click(await screen.findByText("Meteor"));
    expect(
      screen.getByRole<HTMLButtonElement>("button", {
        name: "Requires level 5",
      }).disabled,
    ).toBe(true);
  });

  it("locks a power until its required trait is taken", async () => {
    const { rerender } = render(
      <Provider store={store}>
        <PowersTab
          group="spells"
          formData={defaultCharacterFormData}
          patchForm={vi.fn()}
          constants={constants}
        />
      </Provider>,
    );

    // Hidden until "All spells" is chosen
    await userEvent.selectOptions(await screen.findByLabelText("Show"), "all");
    await userEvent.click(await screen.findByText("Smite"));
    expect(
      screen.getByRole<HTMLButtonElement>("button", { name: "Requires Oath" })
        .disabled,
    ).toBe(true);

    rerender(
      <Provider store={store}>
        <PowersTab
          group="spells"
          formData={{
            ...defaultCharacterFormData,
            powers: { spells: [], traits: ["oath"] },
          }}
          patchForm={vi.fn()}
          constants={constants}
        />
      </Provider>,
    );
    expect(
      screen.getByRole<HTMLButtonElement>("button", { name: "Select" })
        .disabled,
    ).toBe(false);
  });

  it("keeps a trait that a selected power needs", async () => {
    render(
      <Provider store={store}>
        <PowersTab
          group="traits"
          formData={{
            ...defaultCharacterFormData,
            powers: { spells: ["smite"], traits: ["oath"] },
          }}
          patchForm={vi.fn()}
          constants={constants}
        />
      </Provider>,
    );

    await userEvent.click(await screen.findByText("Oath"));
    expect(
      screen.getByRole<HTMLButtonElement>("button", { name: "Needed by Smite" })
        .disabled,
    ).toBe(true);
  });

  it("doesn't count claimed class grants against the slots", async () => {
    render(
      <Provider store={store}>
        <PowersTab
          group="traits"
          formData={{
            ...defaultCharacterFormData,
            archetype: { profession: "warden" },
            progression: {
              level: 1,
              claimedLevel: 1,
              powerSlots: { spells: 1, traits: 1 },
            },
            powers: { spells: [], traits: ["tough", "swift", "oath"] },
          }}
          patchForm={vi.fn()}
          constants={constants}
        />
      </Provider>,
    );

    // Tough and Swift came from the class; only Oath uses a slot
    expect(await screen.findByText("Traits (1/1, +2 from class)")).toBeTruthy();

    // The other option of the same choice isn't free as well
    await userEvent.click(screen.getByText("Calm"));
    expect(
      screen.getByRole("button", { name: "No open slots" }),
    ).toBeTruthy();
  });

  it("lets a deselected class choice be taken back with no slot open", async () => {
    const patchForm = vi.fn();
    render(
      <Provider store={store}>
        <PowersTab
          group="traits"
          formData={{
            ...defaultCharacterFormData,
            archetype: { profession: "warden" },
            progression: {
              level: 1,
              claimedLevel: 1,
              powerSlots: { spells: 1, traits: 1 },
            },
            powers: { spells: [], traits: ["tough", "oath"] },
          }}
          patchForm={patchForm}
          constants={constants}
        />
      </Provider>,
    );

    await screen.findByText("Traits (1/1, +1 from class)");
    await userEvent.click(screen.getByText("Calm"));
    await userEvent.click(screen.getByRole("button", { name: "Select" }));
    expect(patchForm).toHaveBeenCalledWith({
      powers: { spells: [], traits: ["tough", "oath", "calm"] },
    });
  });

  it("lets a deselected class choice be taken back below its unlock level", async () => {
    const patchForm = vi.fn();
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
        <PowersTab
          group="spells"
          formData={{
            ...defaultCharacterFormData,
            archetype: { profession: "warden" },
            progression: {
              level: 1,
              claimedLevel: 1,
              powerSlots: { spells: 0, traits: 0 },
            },
          }}
          patchForm={patchForm}
          constants={constants}
        />
      </Provider>,
    );

    await userEvent.click(await screen.findByText("Meteor"));
    await userEvent.click(await screen.findByRole("button", { name: "Select" }));

    expect(patchForm).toHaveBeenCalledWith({
      powers: { spells: ["meteor"], traits: [] },
    });
  });

  it("keeps spells and traits apart", async () => {
    render(
      <Provider store={store}>
        <PowersTab
          group="traits"
          formData={defaultCharacterFormData}
          patchForm={vi.fn()}
          constants={constants}
        />
      </Provider>,
    );

    expect(await screen.findByText("Oath")).toBeTruthy();
    expect(screen.queryByText("Spark")).toBeNull();
  });

  it("hides what the character can't have yet, and searches and filters the rest", async () => {
    vi.stubGlobal("fetch", async (request: Request) =>
      Response.json(
        request.url.endsWith("/api/powers")
          ? powers.map((p) =>
              p._id === "frost" ? { ...p, school: "vitalism" } : p,
            )
          : professions,
      ),
    );
    render(
      <Provider store={store}>
        <PowersTab
          group="spells"
          formData={defaultCharacterFormData}
          patchForm={vi.fn()}
          constants={constants}
        />
      </Provider>,
    );

    // Meteor needs level 5 and Smite needs Oath
    expect(await screen.findByText("Showing 2 of 4 spells")).toBeTruthy();
    expect(screen.queryByText("Meteor")).toBeNull();
    expect(screen.queryByText("Smite")).toBeNull();

    await userEvent.selectOptions(screen.getByLabelText("School"), "vitalism");
    expect(screen.getByText("Frost")).toBeTruthy();
    expect(screen.queryByText("Spark")).toBeNull();

    await userEvent.type(screen.getByLabelText("Search spells..."), "spark");
    expect(screen.getByText(/^No spells match/)).toBeTruthy();
  });
});
