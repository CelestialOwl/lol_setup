import { expect, test } from "@playwright/test";

test.describe("summoner search & profile routing", () => {
  test("searches for a summoner from home and navigates to profile route", async ({ page }) => {
    await page.goto("/?mswScenario=default");

    await page.getByLabel("Summoner").fill("Khoji#777");
    await page.getByLabel("Region").selectOption("euw1");
    await page.getByRole("button", { name: /^search$/i }).click();

    await expect(page).toHaveURL(/\/summoner\/euw1\/Khoji-777/);
    await expect(page.getByRole("heading", { name: "Khoji#777" })).toBeVisible();
    await expect(page.getByText("Recent Matches (2)")).toBeVisible();
    await expect(page.getByTestId("match-card-EUW1_100001")).toContainText("Victory");
    await expect(page.getByTestId("match-card-EUW1_100002")).toContainText("Defeat");
    await expect(page.getByTestId("match-card-EUW1_100002")).toContainText("196");
    await expect(page.getByText("Match Summary")).toBeVisible();
  });

  test("loads summoner profile on direct URL hit", async ({ page }) => {
    await page.goto("/summoner/euw1/Khoji-777?mswScenario=default");

    await expect(page.getByRole("heading", { name: "Khoji#777" })).toBeVisible();
    await expect(page.getByText("Recent Matches (2)")).toBeVisible();
  });

  test("shows an error when the summoner lookup fails", async ({ page }) => {
    await page.goto("/summoner/euw1/MissingPlayer-404?mswScenario=summoner-not-found");

    await expect(page.getByText("Something went wrong")).toBeVisible();
    await expect(page.getByText("Summoner not found")).toBeVisible();
  });
});