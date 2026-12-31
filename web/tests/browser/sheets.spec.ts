import { test, expect } from "@playwright/test"

test("one sorting sheet, shared input and independent playback", async ({ page }) => {
  await page.goto("/")
  await page.getByRole("link", { name: "Cheat sheets", exact: true }).click()
  const table = page.getByRole("table", { name: "Sorting algorithms" })
  await expect(table.locator("tbody tr")).toHaveCount(9)
  await page.screenshot({ path: "test-results/sheets.png", fullPage: true })
  await table.getByText("Radix sort").click()
  const stage = page.locator(".sort-stage")
  await expect(stage).toBeInViewport()
  const input = page.getByLabel("Input", { exact: true })
  await input.fill("-3 4")
  await page.getByRole("button", { name: "Apply" }).click()
  await expect(page.getByRole("alert")).toContainText("0 to 99")
  await input.fill("31 21 2 11")
  await input.press("Enter")
  await page.getByRole("button", { name: "Next step" }).click()
  await expect(stage.locator("[aria-current]")).toContainText("count digits")
  await expect(stage).toContainText("Count 31")
  await page.getByRole("button", { name: "Previous step" }).click()
  await expect(stage).toContainText("Start with the input")
  await page.getByLabel("Compare another sort").selectOption("insertion")
  await expect(page.locator(".walk h2")).toHaveText("Insertion sort")
  await expect(stage).toContainText("31 21 2 11")
  await page.getByLabel("Playback speed").selectOption("3")
  await page.getByRole("button", { name: "Play", exact: true }).click()
  await expect(page.getByRole("slider")).not.toHaveValue("0")
  await page.getByRole("button", { name: "Pause" }).click()
  const slider = page.getByRole("slider")
  await slider.press("End")
  await expect(stage.locator(".sequence span")).toHaveText(["02", "111", "221", "331"])
  await page.getByRole("button", { name: "Random example" }).click()
  const generated = await input.inputValue()
  await slider.press("End")
  await page.getByRole("button", { name: "Replay" }).click()
  await page.getByRole("button", { name: "Reset trace" }).click()
  await expect(stage).toContainText(generated)
  await expect(slider).toHaveValue("0")
  await page.getByText("Back to comparison").click()
  await expect(stage).toHaveCount(0)
  await table.getByText("Quicksort").click()
  await expect(stage).toContainText(generated)
  await page.getByRole("link", { name: "Dashboard" }).click()
  await expect(page.getByText("Start lesson")).toBeVisible()
})

test("search, phone layout, reference navigation and print", async ({ page }) => {
  await page.goto("/")
  await expect(page.locator("h1")).toHaveText("Dashboard")
  await page.keyboard.press("Control+k")
  await page.getByRole("textbox").fill("bubble sort")
  await page.keyboard.press("Enter")
  await expect(page.locator(".walk h2")).toHaveText("Bubble sort")
  for (const width of [320, 375, 740, 920, 1130, 1280]) {
    await page.setViewportSize({ width, height: 800 })
    await expect(page.locator(".sheet-table")).toBeVisible()
    expect(
      await page.evaluate(() =>
        [document.documentElement, ...document.querySelectorAll(".sheet-table,.walk")].every(
          (el) => el.scrollWidth <= el.clientWidth + 1,
        ),
      ),
      String(width),
    ).toBe(true)
    if (width === 375) await page.screenshot({ path: "test-results/sheets-mobile.png", fullPage: true })
  }
  await page.emulateMedia({ media: "print" })
  await expect(page.locator(".walk")).toBeHidden()
  const pdf = await page.pdf({
    format: "Letter",
    margin: { top: "0.5in", left: "0.5in", right: "0.5in", bottom: "0.5in" },
  })
  expect(pdf.toString("latin1").match(/\/Type\s*\/Page\b/g)).toHaveLength(1)
  await page.emulateMedia({ media: "screen" })
  const nav = page.getByRole("navigation", { name: "Cheat sheets" })
  for (const name of ["Data structures", "Graphs", "Big O"]) {
    await nav.getByText(name).click()
    await expect(page.locator("tbody tr").first()).toBeVisible()
  }
  await nav.getByText("All topics").click()
  await expect(page.locator(".topic-sheet article")).toHaveCount(42)
  await page.getByRole("searchbox").fill("red-black")
  await page.locator(".topic-sheet a").first().click()
  await expect(page).toHaveURL(/learn\/red-black\/notes/)
  await page.goto("/topics/sorting")
  await page.getByText("Compare sorting algorithms on one sheet").click()
  await expect(page.locator("h1")).toHaveText("Cheat sheets")
})
