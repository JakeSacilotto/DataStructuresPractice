import { describe, expect, it } from "vitest"
import { sheetTrace, sheetInput } from "../../src/algorithms/sortSheet"
import { references, sorts } from "../../src/content/sheets"
import { lessons } from "../../src/content/lessons"

describe("sorting sheet", () => {
  it.each(sorts)("$name matches a numeric sort and produces valid replay states", ({ id }) => {
    let seed = 307
    const samples = ["0", "0 0", "99 99 99 99", "1 2 3 4", "9 8 7 6 5 4 3 2", "19 2 12 2 0 99 90 3"]
    for (let i = 0; i < 40; i++) {
      samples.push(
        Array.from({ length: 1 + (i % 8) }, () => {
          seed = (seed * 16807) % 2147483647
          return seed % 100
        }).join(" "),
      )
    }
    for (const raw of samples) {
      const { frames, lines } = sheetTrace(id, raw)
      const a = sheetInput(raw)
      expect(frames[0].cells).toEqual(a)
      expect(frames.at(-1)?.cells).toEqual(a.toSorted((x, y) => x - y))
      expect(
        frames.every(
          (f) =>
            lines[f.line - 1] &&
            f.cells.length === a.length &&
            f.focus.every((i) => i >= 0 && i < a.length),
        ),
      ).toBe(true)
    }
    expect(sheetTrace(id, samples[5])).toEqual(sheetTrace(id, samples[5]))
  })
  it("rejects invalid inputs before allocating bins", () => {
    for (const raw of ["", "1.1", "-1", "100", "2 4 6 8 0 1 5 2 3"])
      expect(() => sheetInput(raw)).toThrow()
  })
  it("makes the defining decisions visible", () => {
    const { frames } = sheetTrace("radix", "21 12 11 22")
    expect(frames.filter((f) => f.title === "Copy back").map((f) => f.cells)).toEqual([
      [21, 11, 12, 22],
      [11, 12, 21, 22],
    ])
    expect(
      sheetTrace("counting", "2 1 2")
        .frames.filter((f) => f.state.slot !== undefined)
        .map((f) => f.state.slot),
    ).toEqual([2, 0, 1])
    expect(
      sheetTrace("insertion", "5 5 2").frames.filter((f) => f.title === "Shift right"),
    ).toHaveLength(2)
    expect(
      sheetTrace("bucket", "99 9 3 0").frames.filter((f) => f.title === "Shift right"),
    ).toHaveLength(3)
    expect(
      sheetTrace("bubble", "1 2 3 4").frames.filter((f) => f.title === "Compare neighbors"),
    ).toHaveLength(3)
    expect(
      sheetTrace("selection", "1 2 3 4").frames.filter((f) => f.title === "Compare candidates"),
    ).toHaveLength(6)
  })
  it("routes every related link to a published lesson", () => {
    const ids = new Set(lessons.map((l) => l.id))
    for (const s of sorts) if ("lesson" in s) expect(ids.has(s.lesson)).toBe(true)
    for (const ref of Object.values(references))
      for (const row of ref.rows) expect(ids.has(row[4])).toBe(true)
  })
})
