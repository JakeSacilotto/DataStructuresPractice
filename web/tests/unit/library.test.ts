import { companions } from "../../src/content/variants"
import { it, expect } from "vitest"
import { spawnSync } from "node:child_process"
import { lessons, units } from "../../src/content/lessons"
import { topics } from "../../src/content/catalog"
import { simulate } from "../../src/content/unit"
it("has a unique lesson, source label, and valid practice bank for each published concept", () => {
  const ids = lessons.map((m) => m.id)
  expect(ids.slice().sort()).toEqual(topics.flatMap((t) => t.concepts.map((c) => c.lesson)).sort())
  expect(new Set(ids).size).toBe(ids.length)
  for (const m of lessons) {
    const c = topics.find((t) => t.id === m.topic)?.concepts.find((c) => c.lesson === m.id)
    expect(c?.name).toBe(m.title)
    expect(m.source.startsWith(c!.source)).toBeTruthy()
    expect(new Set(m.questions.map((q) => q.id)).size).toBe(m.questions.length)
    for (const q of m.questions) {
      if (q.expected) expect(q.expected).toMatch(/^-?\d+( -?\d+)*$/)
      else expect(q.choices[q.answer]).toBeTruthy()
      expect(q.why[q.answer]).toBeTruthy()
    }
  }
})
it("replays every authored sample deterministically within the frame budget", () => {
  for (const u of units.flatMap((u) => [u, ...(companions[u.id] ?? []).map((c) => ({ ...u, ...c }))])) {
    const frames = simulate(u, u.input)
    expect(frames.length, u.id).toBeGreaterThan(2)
    expect(frames.at(-1)?.state.Result, u.id).toBeDefined()
    expect(frames).toEqual(simulate(u, u.input))
    expect(() => simulate(u, "")).toThrow()
  }
})
it("checks the authored Python examples in isolation", () => {
  const examples = lessons.flatMap((m) => [
    m,
    ...(companions[m.id] ?? []).map((code) => ({ id: code.name, code })),
  ])
  const program = examples
    .map(
      (m) =>
        "print(" +
        JSON.stringify(m.id) +
        ", flush=True)\nexec(" +
        JSON.stringify(m.code.python + "\n" + m.code.tests) +
        ", {})",
    )
    .join("\n")
  const result = spawnSync(process.platform === "win32" ? "python" : "python3", ["-I", "-"], {
    input: program,
    encoding: "utf8",
    timeout: 10000,
  })
  expect(result.status, result.stdout + " " + result.stderr + " " + result.error).toBe(0)
})
