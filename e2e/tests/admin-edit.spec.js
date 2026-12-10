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

test("an admin sends a reset link, then deletes the account", async ({
  page,
  playwright,
  browser,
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

  // The admin makes a link for someone who forgot their password
  await row.getByRole("button", { name: /password reset link/ }).click();
  const link = await page
    .getByLabel("Password reset link", { exact: true })
    .inputValue();
  await expect(
    page.getByLabel("Password reset link", { exact: true }),
  ).toBeFocused();
  expect(link).toMatch(/^http:\/\/localhost:5190\/reset-password#.{43}$/);

  // The user opens it in their own browser, where they are still logged in
  const visitor = await browser.newContext({
    baseURL: "http://localhost:5190",
    storageState: await leaver.storageState(),
  });
  const visitorPage = await visitor.newPage();
  const requests = [];
  visitorPage.on("request", (sent) => requests.push(sent.url()));
  await visitorPage.goto(link);
  await visitorPage.getByLabel("New password", { exact: true }).fill("a-fresh-password");
  await visitorPage.getByLabel("Confirm new password").fill("a-fresh-password");
  await visitorPage.getByRole("button", { name: "Save New Password" }).click();
  await expect(visitorPage).toHaveURL("/login");
  await expect(
    visitorPage.getByText("Password changed. Log in with your new password."),
  ).toBeVisible();
  // The token never left the browser in an address
  const token = link.split("#")[1];
  expect(requests.filter((url) => url.includes(token))).toEqual([]);

  await visitorPage.getByLabel("Email").fill(`${username}@e2e.test`);
  await visitorPage.getByLabel("Password").fill("a-fresh-password");
  await visitorPage.getByRole("button", { name: "Log In" }).click();
  await expect(visitorPage).toHaveURL("/");
  await visitorPage.goto("/characters");
  await expect(visitorPage.getByText("Ash")).toBeVisible();

  // A used link says so
  await visitorPage.goto(link);
  await visitorPage.getByLabel("New password", { exact: true }).fill("a-third-password");
  await visitorPage.getByLabel("Confirm new password").fill("a-third-password");
  await visitorPage.getByRole("button", { name: "Save New Password" }).click();
  await expect(visitorPage.getByRole("alert")).toHaveText(
    "This reset link has expired or was already used. Ask an admin for a new one.",
  );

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
  expect((await visitor.request.get("/api/characters")).status()).toBe(200);
  await expect(row).toBeVisible();

  page.once("dialog", (dialog) => dialog.accept());
  await row.getByRole("button", { name: "Delete" }).click();
  await expect(row).toHaveCount(0);
  expect((await visitor.request.get("/api/characters")).status()).toBe(401);
  await visitor.close();
  await leaver.dispose();
});
