import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
// Not from "react-router/dom" as in the app: under Node that loads a second
// copy of the router, and the page cannot see its context
import {
  createMemoryRouter,
  Link,
  Outlet,
  RouterProvider,
} from "react-router";

import { CrashPage } from "./CrashPage";

const reload = vi.fn();

// Stops jsdom printing the errors these tests cause on purpose
window.addEventListener("error", (event) => event.preventDefault());

beforeEach(() => {
  vi.stubGlobal("location", { reload });
  // React and the router print every caught error
  vi.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(() => {
  cleanup();
  sessionStorage.clear();
  reload.mockClear();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("CrashPage", () => {
  it("keeps the menu when a page breaks, and clears on the next page", async () => {
    const BrokenPage = () => {
      throw new Error("A bug in the page");
    };
    const router = createMemoryRouter([
      {
        element: (
          <>
            <Link to="/fine">Menu link</Link>
            <Outlet />
          </>
        ),
        children: [
          {
            errorElement: <CrashPage />,
            children: [
              { path: "/", element: <BrokenPage /> },
              { path: "/fine", element: <p>A page that works</p> },
            ],
          },
        ],
      },
    ]);
    render(<RouterProvider router={router} />);

    expect(
      await screen.findByRole("heading", { name: "Critical Fail" }),
    ).toBeTruthy();
    // A bug never reloads the page on its own, only when asked
    expect(reload).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole("button", { name: "Reload Page" }));
    expect(reload).toHaveBeenCalledTimes(1);

    await userEvent.click(screen.getByRole("link", { name: "Menu link" }));
    expect(await screen.findByText("A page that works")).toBeTruthy();
    expect(screen.queryByText("Critical Fail")).toBeNull();
  });

  it("reloads once when a page's file is gone, then shows the crash page", async () => {
    // What Vite does when a page file can't be fetched: send the event, then
    // throw the same error
    const openMissingPage = () => {
      const error = new TypeError("Failed to fetch the page");
      window.dispatchEvent(
        Object.assign(new Event("vite:preloadError"), { payload: error }),
      );
      throw error;
    };

    render(
      <RouterProvider
        router={createMemoryRouter([
          { path: "/", lazy: async () => openMissingPage(), errorElement: <CrashPage /> },
        ])}
      />,
    );
    await vi.waitFor(() => expect(reload).toHaveBeenCalledTimes(1));
    expect(screen.queryByText("Critical Fail")).toBeNull();

    // The same build after the reload: the file is still missing
    cleanup();
    render(
      <RouterProvider
        router={createMemoryRouter([
          { path: "/", lazy: async () => openMissingPage(), errorElement: <CrashPage /> },
        ])}
      />,
    );
    expect(await screen.findByText("Critical Fail")).toBeTruthy();
    expect(reload).toHaveBeenCalledTimes(1);
  });

  it("doesn't reload while the visitor is offline", async () => {
    vi.spyOn(navigator, "onLine", "get").mockReturnValue(false);
    const error = new TypeError("Failed to fetch the page");
    const router = createMemoryRouter([
      {
        path: "/",
        lazy: async () => {
          window.dispatchEvent(
            Object.assign(new Event("vite:preloadError"), { payload: error }),
          );
          throw error;
        },
        errorElement: <CrashPage />,
      },
    ]);
    render(<RouterProvider router={router} />);

    expect(await screen.findByText("Critical Fail")).toBeTruthy();
    expect(reload).not.toHaveBeenCalled();
  });
});
