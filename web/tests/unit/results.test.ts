import { expect, it } from "vitest"
import { units } from "../../src/content/lessons"
import { companions } from "../../src/content/variants"
import { simulate } from "../../src/content/unit"

function result(id: string, raw?: string, companion?: number) {
  const u = units.find((u) => u.id === id)!
  const lesson = companion === undefined ? u : { ...u, ...companions[id][companion] }
  return simulate(lesson, raw ?? lesson.input).at(-1)!.state.Result
}
it("matches independently computed example results in all seven groups", () => {
  const expected: Record<string, number | string> = {
    growth: 6,
    recurrences: 32,
    randomized: 3,
    amortized: 8,
    "cost-drills": "True",
    "dynamic-arrays": "8, 7",
    "stacks-queues": "4, 8, 6",
    "hash-maps": "0, 3",
    "two-pointers": "1, 2",
    "sliding-windows": 3,
    "prefix-sums": 8,
    "linked-lists": "Head at index 3",
    monotonic: "5, 4, 6",
    quicksort: 4,
    heapsort: "1, 2, 3, 5, 8",
    "sorting-bounds": "0, 1, 1, 3, 3",
    "binary-search": 2,
    intervals: "[1, 7] [9, 10]",
    bst: 9,
    "red-black": "Valid",
    heaps: 1,
    "disjoint-sets": 2,
    tries: "False",
    "top-k": 7,
    "union-find": 1,
    "divide-conquer": 7,
    "dynamic-programming": 14,
    greedy: 3,
    "stable-matching": "1, 0",
    backtracking: "[2, 4]",
    "grid-dp": 3,
    traversals: "0, 1, 1, 2, -1",
    mst: 7,
    "shortest-paths": "0, 2, 5, 4",
    flow: 5,
    topological: "0, 1, 2, 3",
    "grid-bfs": "0, 1, 2, 1, -1, 1, 2, 1, 0",
    "p-np": "Accepted",
    reductions: "Budget 1 for 3 edges",
    approximation: "[0, 1, 2, 3]",
  }
  for (const u of units) expect(result(u.id), u.id).toEqual(expected[u.id])
})
it("handles boundary conditions, unreachable nodes, ties and cycles", () => {
  expect(result("hash-maps", "6 3")).toBe("None")
  expect(result("binary-search", "4")).toBe(0)
  expect(result("binary-search", "4 1 2 3")).toBe(3)
  expect(result("sliding-windows", "abba")).toBe(2)
  expect(result("red-black", "BBR")).toBe("Invalid")
  expect(result("shortest-paths", "3 0 1 1 1 0 -2")).toBe("Reachable negative cycle")
  expect(result("shortest-paths", "3 1 2 1 2 1 -2")).toBe("0, ∞, ∞")
  expect(result("topological", "3 0 1 1 0")).toBe("None")
  expect(result("p-np", "3 2 0 0 0 1")).toBe("Rejected")
  expect(result("flow", "3 0 1 2")).toBe(0)
  expect(result("grid-bfs", "S#.")).toBe("0, -1, -1")
  expect(result("greedy", undefined, 0)).toBe(6)
  expect(result("dynamic-programming", undefined, 0)).toBe(60)
  expect(result("shortest-paths", undefined, 0)).toBe("0, 3, 2, 7")
  expect(result("shortest-paths", "2 0 1 1 1 0 -2", 1)).toBe("Negative cycle")
  expect(() => result("shortest-paths", "2 0 1 -3", 0)).toThrow()
})
it("checks rank, sort, window maxima and running medians against simple oracles", () => {
  for (let i = 0; i < 75; i++) {
    const a = Array.from({ length: 3 + (i % 7) }, (_, j) => ((i * j * 13 + j * j) % 11) - 5)
    const sorted = a.slice().sort((x, y) => x - y)
    const raw = a.join(" ")
    expect(result("heapsort", raw)).toBe(sorted.join(", "))
    expect(result("quicksort", raw, 0)).toBe(sorted.join(", "))
    expect(result("quicksort", (i % a.length) + " " + raw)).toBe(sorted[i % a.length])
    expect(result("monotonic", "3 " + raw)).toBe(
      a
        .slice(2)
        .map((_, j) => Math.max(...a.slice(j, j + 3)))
        .join(", "),
    )
    expect(result("top-k", raw, 0)).toBe(
      a
        .map((_, j) => {
          const prefix = a.slice(0, j + 1).sort((x, y) => x - y)
          return (prefix[Math.floor(j / 2)] + prefix[Math.ceil(j / 2)]) / 2
        })
        .join(", "),
    )
  }
})
