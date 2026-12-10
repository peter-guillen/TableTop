import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Provider } from "react-redux";

import { store } from "../../../app/store";
import { baseApi } from "../../../shared/api/baseApi";
import { ConditionPage } from "./ConditionPage";

beforeEach(() => {
  vi.stubGlobal("fetch", async () =>
    Response.json([
      { _id: "2", name: "stunned", description: "You lose your Major Action." },
      {
        _id: "1",
        name: "prone",
        description: "Standing costs half your speed.",
      },
    ]),
  );
});

afterEach(() => {
  cleanup();
  store.dispatch(baseApi.util.resetApiState());
  vi.unstubAllGlobals();
});

it("lists conditions by name, and searches their names and rules", async () => {
  const user = userEvent.setup();
  render(
    <Provider store={store}>
      <ConditionPage />
    </Provider>,
  );
  await screen.findByRole("heading", { name: "prone" });
  const names = () =>
    screen
      .getAllByRole("heading", { level: 2 })
      .map((heading) => heading.textContent)
      .filter((name) => name !== "How conditions work");
  expect(names()).toEqual(["prone", "stunned"]);

  const search = screen.getByLabelText("Search conditions...");
  await user.type(search, "major action");
  expect(names()).toEqual(["stunned"]);
  await user.clear(search);
  await user.type(search, "zzz");
  expect(screen.getByText("No conditions match your search.")).toBeTruthy();
});
