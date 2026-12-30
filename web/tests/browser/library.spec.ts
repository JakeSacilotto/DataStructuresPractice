import { test, expect } from "@playwright/test"
import { topics } from "../../src/content/catalog"

test("audit all topic links, lesson sections, traces, and practice links", async ({ page }) => {
  test.setTimeout(240000)
  const errors: string[] = []
  page.on("pageerror", (e) => errors.push(e.message))
  await page.goto("/")
  await expect(page.locator(".topic-list a")).toHaveCount(topics.length)
  for (const topic of topics) {
    await page.locator('aside a[href="/topics/' + topic.id + '"]').click()
    await expect(page.locator("h1")).toHaveText(topic.name)
    await expect(page.locator(".lesson-row")).toHaveCount(topic.concepts.length)
    for (const concept of topic.concepts) {
      const root = "/learn/" + concept.lesson
      const link = page.locator('.lesson-row a[href="' + root + '/notes"]')
      await expect(page.locator('.lesson-row a[href="' + root + '/practice"]')).toHaveCount(1)
      await link.click()
      await expect(page.locator("h1")).toHaveText(concept.name)
      await expect(page.locator(".listing").nth(1)).toContainText("def solve")
      await page.locator(".tabs a").nth(1).click()
      await expect(page.locator(".prose details").first()).toBeVisible()
      await page.locator(".tabs a").nth(2).click()
      await page.getByLabel("Next step").click()
      await expect(page.locator(".timeline")).toContainText("Step 2 ")
      if (["traversals", "binary-search", "red-black", "grid-bfs"].includes(concept.lesson))
        await page.screenshot({ path: "test-results/" + concept.lesson + ".png", fullPage: true })
      await page.getByLabel("Previous step").click()
      await expect(page.locator(".timeline")).toContainText("Step 1 ")
      await page.locator(".tabs a").nth(3).click()
      await expect(page.locator(".practice h3")).toBeVisible()
      await expect(page.locator(".coding summary").first()).toBeVisible()
      await page.locator(".back").click()
    }
  }
  expect(errors).toEqual([])
})

test("all new question formats, coding drafts, custom input and progress across lessons", async ({
  page,
}) => {
  await page.goto("/learn/growth/notes")
  await page.getByText(/Next · Worked example/).click()
  await page.getByText(/Next · Visualizer/).click()
  const input = page.getByLabel("Input", { exact: true })
  await input.fill("0")
  await page.getByText("Apply").click()
  await expect(page.getByRole("alert")).toBeVisible()
  await input.fill("5")
  await page.getByText("Apply").click()
  await page.getByLabel("Trace step").press("End")
  await expect(page.locator(".stage .facts")).toContainText("Result 10")
  await page.getByText("Next · Practice").click()
  await page.locator(".coding summary").first().click()
  await page.locator("textarea").fill("def solve(n): return n*(n-1)//2")
  await page.locator(".coding details summary").last().click()
  await expect(page.locator(".coding details").last()).toContainText("count += 1")
  await page.screenshot({ path: "test-results/practice.png", fullPage: true })
  for (const [i, response] of [0, "6", 0, "4, 3, 2, 1, 0", 0].entries()) {
    if (i === 3) {
      await page.locator(".practice input").fill("4 2 2 1 0")
      await page.getByText("Check answer").click()
      await expect(page.locator(".practice .tip")).toContainText("step 2")
      await page.getByText("Try again").click()
    }
    if (typeof response === "string") await page.locator(".practice input").fill(response)
    else await page.locator(".choices button").nth(response).click()
    await page.getByText("Check answer").click()
    await expect(page.locator(".practice .tip")).toContainText("Correct")
    await page.getByText(i === 4 ? "See results" : "Next question").click()
  }
  await expect(page.locator(".status")).toHaveText("Saved locally")
  await page.reload()
  await expect(page.locator("textarea")).toHaveValue("def solve(n): return n*(n-1)//2")
  await page.getByRole("link", { name: "Dashboard", exact: true }).first().click()
  await expect(page.locator(".metric-row").first()).toContainText("1 / 42")
  await expect(page.locator(".metric-row").last()).toContainText("5 / 220")
  await page.goto("/learn/sliding-windows/practice")
  await page.locator(".choices button").first().click()
  await page.getByText("Check answer").click()
  await page.getByRole("link", { name: "Dashboard" }).first().click()
  await expect(page.locator(".metric-row").last()).toContainText("6 / 220")
  await page.screenshot({ path: "test-results/resume.png" })
})

test("narrow lessons, grid and graph diagrams", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 780 })
  for (const url of [
    "shortest-paths/notes",
    "grid-bfs/visualizer",
    "sliding-windows/practice",
    "red-black/visualizer",
    "recurrences/example",
  ]) {
    await page.goto("/learn/" + url)
    await page.locator(".lesson").waitFor()
    expect(await page.evaluate(() => document.documentElement.scrollWidth), url).toBeLessThanOrEqual(360)
  }
})
