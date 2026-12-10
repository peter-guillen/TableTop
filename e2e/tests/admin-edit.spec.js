import { expect, test } from "@playwright/test";

test("an admin renames a power from the admin page", async ({ page }) => {
  await page.goto("/admin");
  await page.getByLabel("Email").fill("admin@e2e.test");
  await page.getByLabel("Password").fill("admin-password");
  await page.getByRole("button", { name: "Log In" }).click();
  await expect(page).toHaveURL("/admin");

  await page.getByRole("button", { name: "Powers", exact: true }).click();
  await page
    .getByRole("row", { name: /Dim Lantern/ })
    .getByRole("link", { name: "Edit" })
    .click();

  // The form fills in once the power has loaded
  const name = page.getByPlaceholder("Enter power name");
  await expect(name).toHaveValue("Dim Lantern");
  await name.fill("Bright Lantern");
  await page.getByRole("button", { name: "Update Power" }).click();

  // The list shows the new name, also after loading it from the server again
  await expect(page).toHaveURL("/powers");
  await expect(page.getByText("Bright Lantern")).toBeVisible();
  await page.reload();
  await expect(page.getByText("Bright Lantern")).toBeVisible();
  await expect(page.getByText("Dim Lantern")).toHaveCount(0);

  // The change is in the activity log, with who made it
  await page.goto("/admin");
  await page.getByRole("button", { name: "Activity", exact: true }).click();
  await expect(
    page
      .getByRole("listitem")
      .filter({ hasText: "Updated Power: Bright Lantern" })
      .filter({ hasText: "by warden-admin" }),
  ).toBeVisible();
});

test("a regular user can't open the editor or save an edit", async ({
  page,
}) => {
  const login = await page.request.post("/api/auth/login", {
    data: { email: "player@e2e.test", password: "player-password" },
  });
  expect(login.ok()).toBe(true);
  const powers = await (await page.request.get("/api/powers")).json();
  const spark = powers.find((power) => power.name === "Spark");

  await page.goto("/admin");
  await expect(page).toHaveURL("/forbidden");

  await page.goto(`/powers/${spark._id}/edit`);
  await expect(page).toHaveURL("/forbidden");

  // The server refuses too, whatever the page shows
  const response = await page.request.patch(`/api/powers/${spark._id}`, {
    data: { name: "Hijacked" },
  });
  expect(response.status()).toBe(403);
});

test("deleting a user asks first, and deletes their characters", async ({
  page,
  playwright,
}) => {
  // A second browser session for the user being deleted. The name is new each
  // time, so a retry can sign up again
  const username = `leaver-${Date.now()}`;
  const leaver = await playwright.request.newContext({
    baseURL: "http://localhost:5190",
  });
  const signup = await leaver.post("/api/users/register", {
    data: {
      username,
      email: `${username}@e2e.test`,
      password: "leaver-password",
    },
  });
  expect(signup.ok()).toBe(true);
  const created = await leaver.post("/api/characters", {
    data: { identity: { name: "Ash" }, mode: "classless" },
  });
  expect(created.ok()).toBe(true);

  await page.goto("/admin");
  await page.getByLabel("Email").fill("admin@e2e.test");
  await page.getByLabel("Password").fill("admin-password");
  await page.getByRole("button", { name: "Log In" }).click();
  await page.getByRole("button", { name: "Users", exact: true }).click();
  const row = page.getByRole("row", { name: new RegExp(username) });

  // Cancel keeps the user
  let message;
  page.once("dialog", (dialog) => {
    message = dialog.message();
    dialog.dismiss();
  });
  await row.getByRole("button", { name: "Delete" }).click();
  expect(message).toBe(
    `Delete ${username} and all their characters? This can't be undone.`,
  );
  expect((await leaver.get("/api/characters")).status()).toBe(200);
  await expect(row).toBeVisible();

  page.once("dialog", (dialog) => dialog.accept());
  await row.getByRole("button", { name: "Delete" }).click();
  await expect(row).toHaveCount(0);
  expect((await leaver.get("/api/characters")).status()).toBe(401);
  await leaver.dispose();
});
