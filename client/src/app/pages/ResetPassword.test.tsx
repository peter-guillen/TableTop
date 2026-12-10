import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Provider } from "react-redux";
// Not from "react-router/dom" as in the app: under Node that loads a second
// copy of the router, and the page cannot see its context
import { createMemoryRouter, RouterProvider } from "react-router";

import { store } from "../store";
import { baseApi } from "../../shared/api/baseApi";
import { Login } from "./Login";
import { ResetPassword } from "./ResetPassword";

const renderAt = (address: string) => {
  const router = createMemoryRouter(
    [
      { path: "/reset-password", element: <ResetPassword /> },
      { path: "/login", element: <Login /> },
      { path: "*", element: <p>Another page</p> },
    ],
    { initialEntries: [address] },
  );
  render(
    <Provider store={store}>
      <RouterProvider router={router} />
    </Provider>,
  );
  return router;
};

afterEach(() => {
  cleanup();
  store.dispatch(baseApi.util.resetApiState());
  vi.unstubAllGlobals();
});

describe("ResetPassword", () => {
  it("shows no form when the link has lost its token", () => {
    renderAt("/reset-password");
    expect(screen.getByText(/This reset link is incomplete/)).toBeDefined();
    expect(screen.queryByLabelText("New password")).toBeNull();
  });

  it("sends nothing when the passwords differ, then saves and goes to login", async () => {
    const sent: unknown[] = [];
    vi.stubGlobal("fetch", async (request: Request) => {
      if (request.url.endsWith("/api/users/password-reset")) {
        sent.push(await request.json());
        return Response.json({ success: true });
      }
      return Response.json({ error: "Not logged in" }, { status: 401 });
    });
    const router = renderAt("/reset-password#the-token");

    await userEvent.type(screen.getByLabelText("New password"), "new-password");
    const confirm = screen.getByLabelText("Confirm new password");
    await userEvent.type(confirm, "new-passwrod");
    const save = screen.getByRole("button", { name: "Save New Password" });
    await userEvent.click(save);
    expect(screen.getByRole("alert").textContent).toBe(
      "The passwords don't match",
    );
    expect(sent).toEqual([]);

    await userEvent.clear(confirm);
    await userEvent.type(confirm, "new-password");
    await userEvent.click(save);
    expect(
      await screen.findByText("Password changed. Log in with your new password."),
    ).toBeDefined();
    expect(sent).toEqual([{ token: "the-token", newPassword: "new-password" }]);
    // The token is gone from the address
    expect(router.state.location.pathname).toBe("/login");
    expect(router.state.location.hash).toBe("");
  });

  it("hides the details of a server failure", async () => {
    vi.stubGlobal("fetch", async () =>
      Response.json({ error: "E11000 secret" }, { status: 500 }),
    );
    renderAt("/reset-password#the-token");
    await userEvent.type(screen.getByLabelText("New password"), "new-password");
    await userEvent.type(
      screen.getByLabelText("Confirm new password"),
      "new-password",
    );
    await userEvent.click(
      screen.getByRole("button", { name: "Save New Password" }),
    );
    expect((await screen.findByRole("alert")).textContent).toBe(
      "Couldn't change your password. Please try again.",
    );
  });
});
