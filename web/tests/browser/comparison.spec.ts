import { expect, test } from "@playwright/test"
import { companions } from "../../src/content/variants"
test("switching algorithms loads matching traces, resets the cursor and survives reload", async ({
  page,
}) => {
  test.setTimeout(90000)
  for (const [id, variants] of Object.entries(companions)) {
    await page.goto("/learn/" + id + "/visualizer")
    for (const variant of variants) {
      await page.getByRole("button", { name: variant.name, exact: true }).click()
      await expect(page.locator(".timeline")).toContainText("Step 1 ")
      await expect(page.locator("#custom")).toHaveValue(variant.input)
      await page.getByLabel("Trace step").press("End")
      await expect(page.locator(".caption strong")).toHaveText("Result")
    }
  }
  await expect(page.locator(".status")).toHaveText("Saved locally")
  await page.reload()
  await expect(page.locator(".caption strong")).toHaveText("Result")
  await page.getByRole("link", { name: "Dashboard" }).click()
  await page.locator('.feature a[href$="/notes"]').click()
  await expect(page.locator(".prose")).toContainText("Floyd–Warshall")
})
test("menus, keyboard help, filters and topic links respond", async ({ page }) => {
  await page.goto("/")
  await page.getByRole("button", { name: "Toggle sidebar" }).click()
  await expect(page.locator("aside")).toBeHidden()
  await page.getByRole("button", { name: "Toggle sidebar" }).click()
  await page.getByText("Keyboard shortcuts").click()
  await expect(page.locator("dialog")).toBeVisible()
  await page.keyboard.press("Escape")
  await expect(page.locator("dialog")).toBeHidden()
  await page.getByRole("button", { name: "CMPT 307" }).click()
  await page.locator('.topic-list a[href="/topics/linear?track=CMPT%20307"]').click()
  await page.locator('.lesson-row a[href="/learn/dynamic-arrays/practice"]').click()
  await expect(page.locator("h1")).toHaveText("Dynamic arrays")
  await page.locator(".brand").click()
  await expect(page.locator("h1")).toHaveText("Dashboard")
})
