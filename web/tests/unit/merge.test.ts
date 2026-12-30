import { describe, it, expect } from "vitest"
import { mergeTrace, parseArray } from "../../src/algorithms/merge"
import { questions } from "../../src/content/questions"
import { filterTopics, topics } from "../../src/content/catalog"
import { summarize, empty } from "../../src/study"
describe("merge sort", () => {
  it("sorts all small inputs stably and snapshots preserve each merged prefix", () => {
    for (let size = 0; size <= 6; size++) {
      for (let n = 0; n < 3 ** size; n++) {
        const input = Array.from({ length: size }, (_, i) => (Math.floor(n / 3 ** i) % 3) - 1)
        const frames = mergeTrace(input)
        const expected = input.map((key, origin) => ({ key, origin })).sort((a, b) => a.key - b.key)
        expect(frames.at(-1)!.array.map(({ key, origin }) => ({ key, origin }))).toEqual(expected)
        expect(frames[0].array.map((a) => a.key)).toEqual(input)
        for (const f of frames.filter((f) => f.output.length)) {
          const sorted = f.array.slice(f.start, f.end).sort((a, b) => a.key - b.key)
          if (f.output.some((v, i) => v.origin !== sorted[i].origin)) throw Error("Invalid prefix")
        }
      }
    }
  })
  it("counts comparisons without charging for copies", () => {
    const trace = mergeTrace([7, 2, 7, 4])
    expect(trace.at(-1)!.comparisons).toBe(5)
    expect(trace.at(-1)!.array.map((v) => v.label)).toEqual(["2", "4", "7a", "7b"])
    expect(trace).toEqual(mergeTrace([7, 2, 7, 4]))
  })
  it("validates editable input", () => {
    expect(parseArray("")).toEqual([])
    expect(parseArray("1, 2 -9")).toEqual([1, 2, -9])
    for (const invalid of ["1,", "a", "-100", "1.3", "1 2 3 4 5 6 7 8 9"])
      expect(parseArray(invalid)).toBeNull()
  })
})
it("resolves all concepts, filters and question keys", () => {
  expect(new Set(topics.map((t) => t.id)).size).toBe(topics.length)
  expect(
    filterTopics("Interview prep").every((t) => t.concepts.every((c) => c.source === "Interview prep")),
  ).toBe(true)
  expect(
    topics
      .flatMap((t) => t.concepts)
      .filter((c) => c.lesson)
      .map((c) => c.lesson),
  ).toHaveLength(topics.flatMap((t) => t.concepts).length)
  expect(new Set(questions.map((q) => q.id)).size).toBe(questions.length)
  for (const q of questions) {
    expect(q.choices[q.answer]).toBeTruthy()
    expect(q.choices.length).toBe(q.why.length)
  }
})
it("separates completion from accuracy and repeated attempts", () => {
  const attempts = questions.map((q) => ({
    time: 0,
    choice: q.answer,
    correct: true,
    id: q.id,
    hint: false,
  }))
  const result = summarize({
    ...empty,
    sections: ["notes", "example", "visualizer"],
    attempts: [...attempts, { ...attempts[0], correct: false }],
  })
  expect(result).toMatchObject({ answered: 6, accuracy: 86, completed: true })
  expect(summarize({ ...empty, attempts })).toMatchObject({ completed: false, practiced: true })
})
