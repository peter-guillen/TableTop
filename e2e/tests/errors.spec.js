import { expect, test } from "@playwright/test";

test("a crash on one page leaves the menu and the other pages working", async ({
  page,
}) => {
  // A record without its lists, which the power page can't draw
  await page.route("**/api/powers/0123456789abcdef01234567", (route) =>
    route.fulfill({ json: { name: "Broken", kind: "spell" } }),
  );
  await page.goto("/powers/0123456789abcdef01234567");

  await expect(
    page.getByRole("heading", { name: "Critical Fail" }),
  ).toBeVisible();
  await page.getByRole("link", { name: "About" }).click();
  await expect(page).toHaveURL("/about");
  await expect(page.getByText("Critical Fail")).toHaveCount(0);
});

for (const section of [
  "powers",
  "items",
  "articles",
  "characters",
  "species",
  "backgrounds",
  "professions",
]) {
  test(`${section}: a missing record and a server failure look different`, async ({
    page,
  }) => {
    // Characters need an account. The other sections are public
    const login = await page.request.post("/api/auth/login", {
      data: { email: "player@e2e.test", password: "player-password" },
    });
    expect(login.ok()).toBe(true);

    await page.goto(`/${section}/0123456789abcdef01234567`);
    await expect(
      page.getByRole("heading", { name: "Quest Not Found" }),
    ).toBeVisible();

    await page.route(`**/api/${section}/0123456789abcdef01234567`, (route) =>
      route.fulfill({ status: 500, json: { error: "Down" } }),
    );
    await page.reload();
    await expect(page.getByRole("alert")).toHaveText("Something went wrong.");
    await expect(page.getByText("Quest Not Found")).toHaveCount(0);
  });
}
