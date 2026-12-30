import { test, expect } from "@playwright/test"
test("growth comparison, stack counts, replay and stored counter selection", async ({ page }) => {
  await page.goto("/learn/complexity-lab/notes")
  await page.getByLabel("Base input size").press("End")
  await expect(page.locator(".growth table")).toContainText("2n = 20")
  await page.getByLabel("Log scale").uncheck()
  await page.locator(".growth table input").last().uncheck()
  await expect(page.locator(".growth polyline")).toHaveCount(6)
  await page.getByText("Open operation counter", { exact: false }).click()
  await page.getByText("Recursion tree", { exact: true }).click()
  await page.getByLabel("Input size n").fill("5")
  await page.getByText("Apply", { exact: true }).click()
  await page.getByText("Predict the final tick count").click()
  await page.getByLabel("Your prediction").fill("11")
  await page.getByText("Check prediction").click()
  await expect(page.locator(".counter .tip")).toContainText("Too low")
  const slider = page.getByLabel("Trace step")
  await slider.press("End")
  await expect(page.locator(".facts")).toContainText("Ticks 12")
  await expect(page.locator(".facts")).toContainText("Peak frames 4")
  await expect(page.locator(".counter svg[role=img]").first()).toHaveAttribute(
    "aria-label",
    "9 calls entered, 0 active",
  )
  await expect(page.locator(".status")).toHaveText("Saved locally")
  await page.reload()
  await expect(page.locator(".facts")).toContainText("Ticks 12")
  await page.getByLabel("Reset trace").click()
  await page.getByLabel("Playback speed").selectOption("3")
  await page.getByRole("button", { name: "Play", exact: true }).click()
  await expect(page.locator(".timeline")).not.toContainText("Step 1 ")
  await page.getByRole("button", { name: "Pause", exact: true }).click()
  await page.getByLabel("Random example").click()
  await expect(page.locator(".timeline")).toContainText("Step 1 ")
  await expect(page.locator(".active-code [aria-current]")).toHaveCount(1)
  await page.screenshot({ path: "test-results/counter.png", fullPage: true })
})
test("tree cases can rewind, compare, reject invalid input and finish a custom sequence", async ({
  page,
}) => {
  await page.goto("/learn/red-black/visualizer")
  await page.getByText("Check colors", { exact: true }).click()
  await page.getByLabel("Trace step").press("End")
  await expect(page.locator(".stage .facts")).toContainText("Valid")
  await page.getByText("Updates", { exact: true }).click()
  await page.getByLabel("Jump to repair").selectOption("D3-right")
  await expect(page.locator(".caption")).toContainText("D3-right")
  await expect(page.locator(".facts")).toContainText("Sibling")
  await page.screenshot({ path: "test-results/deletion.png", fullPage: true })
  await page.getByText("Compare with the previous step").click()
  await expect(page.locator(".rb-picture svg")).toHaveCount(2)
  await page.getByLabel("Previous step").click()
  await page.getByLabel("Next step").click()
  await expect(page.locator(".caption")).toContainText("D3-right")
  const input = page.getByLabel("Input", { exact: true })
  await input.fill("1 2 -0")
  await page.getByText("Apply", { exact: true }).click()
  await expect(page.getByRole("alert")).toBeVisible()
  await input.fill("1 2 3 -1")
  await page.getByText("Apply", { exact: true }).click()
  await page.getByLabel("Trace step").press("End")
  await expect(page.locator(".tree-ok")).toBeVisible()
  await expect(page.locator(".rb-picture").first()).toContainText("2 → 3")
  await expect(page.locator(".caption")).toContainText("Verify all properties")
})
test("guided hints and independent mode persist without exposing solutions", async ({ page }) => {
  await page.goto("/learn/complexity-lab/practice")
  await page.getByText("Show hint").click()
  await expect(page.locator(".practice .tip")).toContainText("ratio")
  await page.getByText("Next hint").click()
  await expect(page.locator(".practice .tip")).toContainText("replace 8")
  await page.getByText("Independent", { exact: true }).click()
  await expect(page.locator(".status")).toHaveText("Saved locally")
  await page.reload()
  await expect(page.getByText("Show hint")).toHaveCount(0)
  await expect(page.locator(".practice .tip")).toHaveCount(0)
  await page.locator(".coding summary").first().click()
  await expect(page.getByText("Show reference solution")).toHaveCount(0)
  await page.locator(".choices button").first().click()
  await page.getByText("Check answer").click()
  await expect(page.locator(".practice .tip")).toContainText("no matching quadratic lower bound")
  await expect(page.locator(".practice .tip")).toContainText("4n ≤")
})
test("new tools fit narrow screens", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 780 })
  for (const name of [
    "complexity-lab/notes",
    "complexity-lab/visualizer",
    "complexity-lab/practice",
    "red-black/visualizer",
  ]) {
    await page.goto("/learn/" + name)
    await page.locator(".lesson").waitFor()
    expect(await page.evaluate(() => document.documentElement.scrollWidth), name).toBeLessThanOrEqual(
      360,
    )
  }
})
