import {
  createBrowserRouter,
  createRoutesFromElements,
  Route,
} from "react-router";
import { RouterProvider } from "react-router/dom";

import { ThemeContextProvider } from "./contexts/ThemeContext.tsx";

import { Navbar } from "./layouts/Navbar";
import { Register } from "./pages/Register.tsx";
import { Login } from "./pages/Login.tsx";
import { ProtectedRoute } from "../features/auth/ProtectedRoute";
import { Forbidden } from "../app/pages/Forbidden";

import { Home } from "./pages/Home.tsx";
import { NotFound } from "./pages/NotFound.tsx";
import { CrashPage } from "./pages/CrashPage.tsx";
import { LoadingSpinner } from "../shared/components/LoadingSpinner.tsx";
import { useGetConstantsQuery } from "../shared/constants/api/constantsApi.ts";

// The pages a visitor is likely to open first (home, login, signup) and the
// error pages are in the first download. Every other section has a "lazy"
// function, so its code is fetched the first time someone opens it (ROADMAP
// item 25)
const router = createBrowserRouter(
  createRoutesFromElements(
    <Route>
      {/* This CrashPage only shows when the navigation bar itself breaks */}
      <Route path="/" element={<Navbar />} errorElement={<CrashPage />}>
        {/* A crash inside a page shows here, with the navigation bar still
            working. The spinner shows while the first page's code loads */}
        <Route
          errorElement={<CrashPage />}
          hydrateFallbackElement={<LoadingSpinner />}
        >
          <Route index element={<Home />} />
          <Route
            path="/admin/*"
            lazy={async () => {
              const { AdminPage } = await import(
                "../features/admin/pages/AdminPage.tsx"
              );
              return {
                element: (
                  <ProtectedRoute permission="content:delete">
                    <AdminPage />
                  </ProtectedRoute>
                ),
              };
            }}
          />
          <Route
            path="/create"
            lazy={async () => {
              const { QuickActions } = await import("./pages/QuickActions.tsx");
              return {
                element: (
                  <ProtectedRoute permission="content:edit">
                    <QuickActions />
                  </ProtectedRoute>
                ),
              };
            }}
          />
          <Route path="/register" element={<Register />} />
          <Route path="/login" element={<Login />} />
          <Route
            path="/reset-password"
            lazy={async () => {
              const { ResetPassword } = await import(
                "./pages/ResetPassword.tsx"
              );
              return { Component: ResetPassword };
            }}
          />
          <Route
            path="/about"
            lazy={async () => {
              const { About } = await import("./pages/About.tsx");
              return { Component: About };
            }}
          />
          <Route path="/forbidden" element={<Forbidden />} />
          <Route
            path="/rules"
            lazy={async () => {
              const { Rules } = await import(
                "../features/playerTools/components/Rules.tsx"
              );
              return { Component: Rules };
            }}
          />
          <Route
            path="/characters/*"
            lazy={async () => {
              const { CharacterPage } = await import(
                "../features/characters/pages/CharacterPage.tsx"
              );
              return { Component: CharacterPage };
            }}
          />
          <Route
            path="/articles/*"
            lazy={async () => {
              const { ArticlePage } = await import(
                "../features/articles/pages/ArticlePage.tsx"
              );
              return { Component: ArticlePage };
            }}
          />
          <Route
            path="/items/*"
            lazy={async () => {
              const { ItemPage } = await import(
                "../features/items/pages/ItemPage.tsx"
              );
              return { Component: ItemPage };
            }}
          />
          <Route
            path="/powers/*"
            lazy={async () => {
              const { PowerPage } = await import(
                "../features/powers/pages/PowerPage.tsx"
              );
              return { Component: PowerPage };
            }}
          />
          <Route
            path="/conditions"
            lazy={async () => {
              const { ConditionPage } = await import(
                "../features/conditions/pages/ConditionPage.tsx"
              );
              return { Component: ConditionPage };
            }}
          />
          <Route
            path="/professions/*"
            lazy={async () => {
              const { ProfessionPage } = await import(
                "../features/professions/pages/ProfessionPage.tsx"
              );
              return { Component: ProfessionPage };
            }}
          />
          <Route
            path="/species/*"
            lazy={async () => {
              const { SpeciesPage } = await import(
                "../features/species/pages/SpeciesPage.tsx"
              );
              return { Component: SpeciesPage };
            }}
          />
          <Route
            path="/backgrounds/*"
            lazy={async () => {
              const { BackgroundPage } = await import(
                "../features/backgrounds/pages/BackgroundPage.tsx"
              );
              return { Component: BackgroundPage };
            }}
          />
          <Route
            path="/profile"
            lazy={async () => {
              const { UserPage } = await import(
                "../features/users/pages/UserPage.tsx"
              );
              return {
                element: (
                  <ProtectedRoute>
                    <UserPage />
                  </ProtectedRoute>
                ),
              };
            }}
          />
        </Route>
      </Route>
      <Route path="*" element={<NotFound />} />
    </Route>,
  ),
);

function App() {
  useGetConstantsQuery();
  return (
    <>
      <ThemeContextProvider>
        <RouterProvider router={router} />
      </ThemeContextProvider>
    </>
  );
}

export default App;
