import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { Provider } from "react-redux";
import { MemoryRouter, Route, Routes } from "react-router";

import { store } from "../../../app/store";
import { baseApi } from "../../../shared/api/baseApi";
import { defaultItemFormData } from "../itemDefaults";
import { ItemForm } from "./ItemForm";

// Most seeded items are stored without selfCharges
const shield = {
  ...defaultItemFormData,
  _id: "shield",
  name: "Kite Shield",
  selfCharges: undefined,
};

beforeEach(() => {
  vi.stubGlobal("fetch", async (request: Request) =>
    Response.json(
      request.url.endsWith("/api/items/shield")
        ? shield
        : request.url.endsWith("/api/constants")
          ? {}
          : [],
    ),
  );
});

afterEach(() => {
  cleanup();
  store.dispatch(baseApi.util.resetApiState());
  vi.unstubAllGlobals();
});

it("opens an item that has no charges", async () => {
  render(
    <Provider store={store}>
      <MemoryRouter initialEntries={["/items/shield/edit"]}>
        <Routes>
          <Route path="/items/:id/edit" element={<ItemForm />} />
        </Routes>
      </MemoryRouter>
    </Provider>,
  );
  expect(await screen.findByDisplayValue("Kite Shield")).toBeTruthy();
});
