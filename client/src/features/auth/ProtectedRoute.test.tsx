import { afterEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Provider } from "react-redux";
// Not from "react-router/dom" as in the app: under Node that loads a second
// copy of the router, and the page cannot see its context
import { createMemoryRouter, RouterProvider } from "react-router";

import { store } from "../../app/store";
import { baseApi } from "../../shared/api/baseApi";
import { authApi } from "./api/authApi";
import { ProtectedRoute } from "./ProtectedRoute";

const editor = {
  _id: "u1",
  username: "robin",
  email: "robin@example.com",
  role: "editor",
  permissions: ["content:edit"],
};

afterEach(() => {
  cleanup();
  store.dispatch(baseApi.util.resetApiState());
  vi.unstubAllGlobals();
});

describe("ProtectedRoute", () => {
  it("shows a spinner while the login check is running", () => {
    vi.stubGlobal("fetch", () => new Promise(() => {}));
    const router = createMemoryRouter([
      { path: "/", element: <ProtectedRoute><p>Secret page</p></ProtectedRoute> },
    ]);
    render(
      <Provider store={store}>
        <RouterProvider router={router} />
      </Provider>,
    );

    expect(screen.getByRole("status").textContent).toContain("Loading");
    expect(screen.queryByText("Secret page")).toBeNull();
  });

  it("sends a logged-out visitor to /login and remembers the page", async () => {
    vi.stubGlobal("fetch", async () =>
      Response.json({ error: "Not logged in" }, { status: 401 }),
    );
    const router = createMemoryRouter(
      [
        {
          path: "/characters",
          element: <ProtectedRoute><p>Secret page</p></ProtectedRoute>,
        },
        { path: "/login", element: <p>Login page</p> },
      ],
      { initialEntries: ["/characters?sort=name"] },
    );
    render(
      <Provider store={store}>
        <RouterProvider router={router} />
      </Provider>,
    );

    await screen.findByText("Login page");
    expect(router.state.location.state).toEqual({
      from: "/characters?sort=name",
    });
  });

  it("shows the page to a logged-in user with the permission", async () => {
    vi.stubGlobal("fetch", async () => Response.json(editor));
    const router = createMemoryRouter([
      {
        path: "/",
        element: (
          <ProtectedRoute permission="content:edit">
            <p>Secret page</p>
          </ProtectedRoute>
        ),
      },
    ]);
    render(
      <Provider store={store}>
        <RouterProvider router={router} />
      </Provider>,
    );

    expect(await screen.findByText("Secret page")).toBeTruthy();
  });

  it("sends a logged-in user without the permission to /forbidden", async () => {
    vi.stubGlobal("fetch", async () => Response.json(editor));
    const router = createMemoryRouter([
      {
        path: "/",
        element: (
          <ProtectedRoute permission="users:manage">
            <p>Secret page</p>
          </ProtectedRoute>
        ),
      },
      { path: "/forbidden", element: <p>Forbidden page</p> },
    ]);
    render(
      <Provider store={store}>
        <RouterProvider router={router} />
      </Provider>,
    );

    expect(await screen.findByText("Forbidden page")).toBeTruthy();
    expect(screen.queryByText("Secret page")).toBeNull();
  });

  it("offers a retry when the server can't be reached", async () => {
    let serverUp = false;
    vi.stubGlobal("fetch", async () =>
      serverUp
        ? Response.json(editor)
        : Response.json({ error: "Server error" }, { status: 500 }),
    );
    const router = createMemoryRouter([
      { path: "/", element: <ProtectedRoute><p>Secret page</p></ProtectedRoute> },
      { path: "/login", element: <p>Login page</p> },
    ]);
    render(
      <Provider store={store}>
        <RouterProvider router={router} />
      </Provider>,
    );

    const retry = await screen.findByRole("button", { name: "Try again" });
    expect(screen.queryByText("Login page")).toBeNull();

    serverUp = true;
    await userEvent.click(retry);
    expect(await screen.findByText("Secret page")).toBeTruthy();
  });

  it("keeps the page when a later login check fails with a 500", async () => {
    let calls = 0;
    vi.stubGlobal("fetch", async () => {
      calls += 1;
      return calls === 1
        ? Response.json(editor)
        : Response.json({ error: "Server error" }, { status: 500 });
    });
    const router = createMemoryRouter([
      { path: "/", element: <ProtectedRoute><p>Secret page</p></ProtectedRoute> },
    ]);
    render(
      <Provider store={store}>
        <RouterProvider router={router} />
      </Provider>,
    );
    await screen.findByText("Secret page");

    await act(async () => {
      await store.dispatch(
        authApi.endpoints.getCurrentUser.initiate(undefined, {
          forceRefetch: true,
          subscribe: false,
        }),
      );
    });

    expect(calls).toBe(2);
    expect(screen.getByText("Secret page")).toBeTruthy();
  });

  // The 401 handler in baseApi.ts: a session that ends clears the cache
  it("goes to /login when the session ends while a page is open", async () => {
    let loggedIn = true;
    vi.stubGlobal("fetch", async () =>
      loggedIn
        ? Response.json(editor)
        : Response.json({ error: "Not logged in" }, { status: 401 }),
    );
    const router = createMemoryRouter([
      { path: "/", element: <ProtectedRoute><p>Secret page</p></ProtectedRoute> },
      { path: "/login", element: <p>Login page</p> },
    ]);
    render(
      <Provider store={store}>
        <RouterProvider router={router} />
      </Provider>,
    );
    await screen.findByText("Secret page");

    loggedIn = false;
    await act(async () => {
      await store.dispatch(
        authApi.endpoints.getCurrentUser.initiate(undefined, {
          forceRefetch: true,
          subscribe: false,
        }),
      );
    });

    await waitFor(() => expect(screen.getByText("Login page")).toBeTruthy());
    expect(screen.queryByText("Secret page")).toBeNull();
  });
});
