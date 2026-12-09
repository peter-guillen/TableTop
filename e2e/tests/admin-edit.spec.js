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
