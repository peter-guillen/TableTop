import { expect, test } from "@playwright/test";

test("a player builds a character and levels it up", async ({ page }) => {
  // signup.spec.js covers the login page. This request shares its cookie with
  // the page
  const login = await page.request.post("/api/auth/login", {
    data: { email: "player@e2e.test", password: "player-password" },
  });
  expect(login.ok()).toBe(true);

  await page.goto("/characters/create");
  await page.getByPlaceholder("Character Name").fill("Maren");
  await page
    .locator("select", { hasText: "Select species" })
    .selectOption("Riverfolk");
  await page
    .locator("select", { hasText: "Select background" })
    .selectOption("Sailor");
  await page
    .locator("select", { hasText: "Select class" })
    .selectOption("Warden");

  // Level 1: the class grants Tough, and the player picks Swift over Calm
  await page.getByRole("button", { name: "Choose level 1 rewards" }).click();
  await page.getByRole("button", { name: /^Swift/ }).click();
  await page.getByRole("button", { name: "Claim level 1" }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);

  await page.getByRole("button", { name: "Traits", exact: true }).click();
  await expect(
    page.getByText("Traits (0/3, +2 from class, +1 from origin)"),
  ).toBeVisible();
  await page.getByRole("button", { name: "Spells", exact: true }).click();
  // Meteor is above the character's level, so it's hidden at first. Enter in
  // the search box must not save the character
  await expect(page.getByText("Spark", { exact: true })).toBeVisible();
  await expect(page.getByText("Meteor", { exact: true })).toHaveCount(0);
  await page.getByLabel("Show", { exact: true }).selectOption("all");
  await page.getByLabel("Search spells...").fill("meteor");
  await page.getByLabel("Search spells...").press("Enter");
  await page.getByText("Meteor", { exact: true }).click();
  await expect(
    page.getByRole("button", { name: "Requires level 5" }),
  ).toBeDisabled();
  await page.getByLabel("Search spells...").fill("");
  await page.getByText("Spark", { exact: true }).click();
  await page.getByRole("button", { name: "Select", exact: true }).click();
  await expect(page.getByText("Spells (1/3)")).toBeVisible();

  // Level 1 gives one skill rank, on top of the class's and background's
  await page.getByRole("button", { name: "Skills", exact: true }).click();
  await expect(page.getByText("1 of 1 rank left to spend")).toBeVisible();
  await page.getByRole("button", { name: "Add a rank to survival" }).click();
  await expect(page.getByText("0 of 1 rank left to spend")).toBeVisible();

  // An item from the library has to be carried before it can be worn. Enter in
  // the search box must not save the character
  await page.getByRole("button", { name: "Item Catalog", exact: true }).click();
  await page.getByLabel("Search items...").fill("tide");
  await page.getByLabel("Search items...").press("Enter");
  await page.getByRole("button", { name: "Add Tide Ring" }).click();
  await page.getByRole("button", { name: "Equipment", exact: true }).click();
  await expect(page.getByText("Accessories (0/2)")).toBeVisible();
  await page.getByText("Tide Ring", { exact: true }).click();
  await page.getByRole("button", { name: "Equip", exact: true }).click();
  await expect(page.getByText("Accessories (1/2)")).toBeVisible();

  // A technique with a cost is picked for the weapon. Prod is free
  await page.getByText("Boat Spear", { exact: true }).last().click();
  await expect(page.getByText("Always available: Prod")).toBeVisible();
  await page.getByRole("button", { name: /^Harpoon/ }).click();
  await expect(page.getByText("Pick techniques (1/2)")).toBeVisible();

  await page.getByRole("button", { name: "Create Character" }).click();

  // The sheet shows what the server saved
  await expect(page).toHaveURL(/\/characters\/[0-9a-f]{24}$/);
  await expect(page.getByRole("heading", { name: "Maren" })).toBeVisible();
  await expect(
    page.getByText(/^Level 1 Riverfolk Warden · Sailor/),
  ).toBeVisible();
  await expect(page.getByText("Spells (1/3)")).toBeVisible();
  await expect(page.getByText("Traits (0/3, +2 from class)")).toBeVisible();
  for (const name of [
    /^Spark/,
    /^Tough/,
    /^Swift/,
    /^Gills/,
    /^Brass Compass/,
    /^Prod/,
    /^Harpoon/,
  ]) {
    await expect(page.getByRole("link", { name })).toBeVisible();
  }
  // Once in the inventory and once in the main hand
  await expect(page.getByRole("link", { name: /Boat Spear/ })).toHaveCount(2);
  await expect(page.getByRole("link", { name: /Tide Ring/ })).toHaveCount(2);
  await expect(page.getByText("survival +4")).toBeVisible();
  await expect(page.getByText("nature +2")).toBeVisible();

  // Level 2 opens one more spell slot
  await page.getByRole("link", { name: "Edit" }).click();
  await page.getByRole("button", { name: "Level Up" }).click();
  await page.getByRole("button", { name: "Claim level 2" }).click();
  await page.getByRole("button", { name: "Save Changes" }).click();
  // Wait for the sheet: the editor shows the same "Level 2" line before saving
  await expect(page).toHaveURL(/\/characters\/[0-9a-f]{24}$/);
  await expect(
    page.getByText(/^Level 2 Riverfolk Warden · Sailor/),
  ).toBeVisible();

  await page.reload();
  await expect(page.getByText("Spells (1/4)")).toBeVisible();

  // Play mode: changes save on their own. 30 HP is the class's 25 plus 5 claimed
  await expect(page.getByText("30 HP · 10 MP left")).toBeVisible();
  await page.getByLabel("Damage or healing").fill("12");
  await page.getByRole("button", { name: "Damage", exact: true }).click();
  await page.getByRole("button", { name: "Use Spark for 2 MP" }).click();
  await page.getByRole("button", { name: "Raise Momentum" }).click();
  // The last of these saves carries every change
  const lastSave = page.waitForResponse(
    (response) =>
      response.request().method() === "PATCH" &&
      response.request().postDataJSON().conditions.length === 1,
  );
  await page.getByLabel("Add a condition").selectOption({ label: "prone" });
  expect((await lastSave).status()).toBe(200);

  await page.reload();
  await expect(page.getByText("18 HP · 8 MP left")).toBeVisible();
  await expect(
    page.getByText("Standing up costs half your speed."),
  ).toBeVisible();
  await page.getByRole("button", { name: "Short rest" }).click();
  await expect(page.getByText("25 HP · 10 MP left")).toBeVisible();

  await page.getByRole("link", { name: "Back to Characters" }).click();
  await expect(page.getByText("Maren")).toBeVisible();
});
