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

const user = {
  _id: "u1",
  username: "robin",
  email: "robin@example.com",
  role: "user",
  permissions: [],
};

afterEach(() => {
  cleanup();
  store.dispatch(baseApi.util.resetApiState());
  vi.unstubAllGlobals();
});

describe("Login", () => {
  it.each([
    ["the page the visitor wanted", "/characters?sort=name", "/characters?sort=name"],
    ["home when there is no wanted page", undefined, "/"],
    ["home instead of another site", "//evil.example", "/"],
    ["home instead of the login page", "/login", "/"],
  ])("goes to %s after logging in", async (_label, from, expected) => {
    let loggedIn = false;
    let sentBody: unknown;
    vi.stubGlobal("fetch", async (request: Request) => {
      if (request.url.endsWith("/api/auth/login")) {
        sentBody = await request.json();
        loggedIn = true;
        return Response.json(user);
      }
      return loggedIn
        ? Response.json(user)
        : Response.json({ error: "Not logged in" }, { status: 401 });
    });
    const router = createMemoryRouter(
      [
        { path: "/login", element: <Login /> },
        { path: "*", element: <p>Another page</p> },
      ],
      { initialEntries: [{ pathname: "/login", state: { from } }] },
    );
    render(
      <Provider store={store}>
        <RouterProvider router={router} />
      </Provider>,
    );

    await userEvent.type(screen.getByLabelText("Email"), "robin@example.com");
    await userEvent.type(screen.getByLabelText("Password"), "secret pass ");
    await userEvent.click(screen.getByRole("button", { name: "Log In" }));

    await screen.findByText("Another page");
    const { pathname, search } = router.state.location;
    expect(pathname + search).toBe(expected);
    // The password is sent as typed, spaces included
    expect(sentBody).toEqual({
      email: "robin@example.com",
      password: "secret pass ",
    });
  });

  it.each([
    [401, "Wrong", "Invalid email or password"],
    [429, "Try again in 10 minutes.", "Try again in 10 minutes."],
    [500, "Boom", "Unable to log in right now. Please try again."],
  ])("explains a %i answer and lets the user retry", async (status, error, message) => {
    vi.stubGlobal("fetch", async (request: Request) =>
      request.url.endsWith("/api/auth/login")
        ? Response.json({ error }, { status })
        : Response.json({ error: "Not logged in" }, { status: 401 }),
    );
    const router = createMemoryRouter([{ path: "/", element: <Login /> }]);
    render(
      <Provider store={store}>
        <RouterProvider router={router} />
      </Provider>,
    );

    await userEvent.type(screen.getByLabelText("Email"), "robin@example.com");
    await userEvent.type(screen.getByLabelText("Password"), "wrong");
    await userEvent.click(screen.getByRole("button", { name: "Log In" }));

    expect((await screen.findByRole("alert")).textContent).toBe(message);
    expect(
      screen.getByRole<HTMLButtonElement>("button", { name: "Log In" }).disabled,
    ).toBe(false);
  });

  it("logs in with the demo account, and says so when it is unavailable", async () => {
    let sentBody: unknown;
    vi.stubGlobal("fetch", async (request: Request) => {
      if (request.url.endsWith("/api/auth/login")) sentBody = await request.json();
      return Response.json({ error: "Nope" }, { status: 401 });
    });
    const router = createMemoryRouter([{ path: "/", element: <Login /> }]);
    render(
      <Provider store={store}>
        <RouterProvider router={router} />
      </Provider>,
    );

    await userEvent.click(screen.getByRole("button", { name: "Try the demo" }));

    expect((await screen.findByRole("alert")).textContent).toBe(
      "The demo account is unavailable right now.",
    );
    expect(sentBody).toEqual({ email: "demo@rpghub.example", password: "demo" });
  });

  it("sends a visitor who is already logged in to the home page", async () => {
    vi.stubGlobal("fetch", async () => Response.json(user));
    const router = createMemoryRouter(
      [
        { path: "/login", element: <Login /> },
        { path: "/", element: <p>Home page</p> },
      ],
      { initialEntries: ["/login"] },
    );
    render(
      <Provider store={store}>
        <RouterProvider router={router} />
      </Provider>,
    );

    expect(await screen.findByText("Home page")).toBeTruthy();
  });
});
