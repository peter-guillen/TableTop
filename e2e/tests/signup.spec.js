import { expect, test } from "@playwright/test";

test("a visitor signs up, logs out and logs back in", async ({ page }) => {
  // A page that needs an account sends the visitor to log in
  await page.goto("/profile");
  await expect(page).toHaveURL("/login");
  await page.getByRole("link", { name: "Sign up", exact: true }).click();

  await page.getByLabel("Username").fill("newcomer");
  await page.getByLabel("Email").fill("newcomer@e2e.test");
  await page.getByLabel("Password").fill("newcomer-password");
  await page.getByRole("button", { name: "Sign Up" }).click();

  // Signing up logs them in and returns to the page they wanted
  await expect(page).toHaveURL("/profile");
  await expect(page.getByText("Signed in as newcomer")).toBeVisible();

  // The session survives a reload
  await page.reload();
  await expect(page.getByText("Signed in as newcomer")).toBeVisible();

  await page.getByRole("button", { name: "Account menu" }).click();
  await page.getByRole("button", { name: "Logout" }).click();
  await expect(page).toHaveURL("/login");
  await page.goto("/profile");
  await expect(page).toHaveURL("/login");

  await page.getByLabel("Email").fill("newcomer@e2e.test");
  await page.getByLabel("Password").fill("wrong-password");
  await page.getByRole("button", { name: "Log In" }).click();
  await expect(page.getByRole("alert")).toHaveText("Invalid email or password");

  await page.getByLabel("Password").fill("newcomer-password");
  await page.getByRole("button", { name: "Log In" }).click();
  await expect(page.getByText("Signed in as newcomer")).toBeVisible();
});

test("signing up with a taken email explains why", async ({ page }) => {
  await page.goto("/register");
  await page.getByLabel("Username").fill("someone-else");
  await page.getByLabel("Email").fill("player@e2e.test");
  await page.getByLabel("Password").fill("another-password");
  await page.getByRole("button", { name: "Sign Up" }).click();

  await expect(page.getByRole("alert")).toContainText(/email/i);
  await expect(page).toHaveURL("/register");
});
