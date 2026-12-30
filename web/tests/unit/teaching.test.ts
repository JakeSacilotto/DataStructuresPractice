import { cases } from "../../src/content/cases"
import { expect, it } from "vitest"
import { units } from "../../src/content/lessons"
import { companions } from "../../src/content/variants"
import { simulate } from "../../src/content/unit"
import { example } from "../../src/algorithms/examples"
import { countTrace, counters, type Experiment } from "../../src/algorithms/counts"
import { treeCases } from "../../src/content/treeCases"
import { treeTrace, insertion, deletion } from "../../src/algorithms/redBlack"

function seeded() {
  let seed = 1337
  return () => (seed = (seed * 16807) % 2147483647) / 2147483647
}
it("covers every standard lesson with an input-sensitive cost discussion", () => {
  expect(Object.keys(cases).sort()).toEqual(units.map((u) => u.id).sort())
})
for (const u of units) {
  it("generates replayable inputs and valid instructions for " + u.id, () => {
    const random = seeded()
    for (const c of [undefined, ...(companions[u.id] ?? [])]) {
      const unit = { ...u, ...c }
      for (const raw of [
        unit.input,
        ...Array.from({ length: 15 }, () => example(u.id, c?.name, random)),
      ]) {
        const frames = simulate(unit, raw)
        expect(
          frames.every(
            (f) =>
              Number.isInteger(f.line) && f.line >= 1 && f.line <= unit.pseudo.split("|").length + 1,
          ),
          raw,
        ).toBe(true)
        expect(frames.at(-1)?.state.Result, raw).toBeDefined()
      }
    }
  })
}
it("derives tick counts from independent formulas and tracks maximum live stack depth", () => {
  for (let n = 1; n <= 16; n++) {
    const h = Math.ceil(Math.log2(n))
    const expected = {
      sequential: n * 2,
      nested: n * n,
      dependent: (n * (n - 1)) / 2,
      double: h,
      halve: Math.floor(Math.log2(n)) + 1,
      calls: n * h - (2 ** h - n),
      capacity: n + 2 ** h - 1,
    }
    for (const mode of Object.keys(counters) as Experiment[]) {
      const frames = countTrace(mode, n)
      expect(frames.at(-1)?.ticks).toBe(expected[mode])
      expect(
        frames.every(
          (f, i) =>
            f.line >= 0 &&
            f.line <= counters[mode].code.length &&
            [0, 1].includes(f.ticks - (frames[i - 1]?.ticks ?? 0)),
        ),
      ).toBe(true)
      if (mode === "calls") {
        expect(frames.at(-1)?.peak).toBe(h + 1)
        expect(frames.at(-1)?.stack).toEqual([])
        expect(frames.filter((f) => f.line === 0)).toHaveLength(2 * n - 1)
      }
    }
  }
  for (const n of [-1, 0, 3.1, 17]) expect(() => countTrace("double", n)).toThrow()
})
it("exercises every red-black case on both sides and preserves order through every rotation", () => {
  for (const d of ["left", "right"])
    for (const code of ["I1", "I2", "I3", "D1", "D2", "D3", "D4"]) {
      const rule = code + "-" + d
      const frames = treeTrace(treeCases[rule])
      expect(
        frames.some((f) => f.rule === rule),
        rule,
      ).toBe(true)
      for (const [i, f] of frames.entries()) {
        expect((f.op > 0 ? insertion : deletion)[f.line]).toBeTruthy()
        if (f.action.startsWith("Rotate")) {
          const before = frames[i - 1]
          expect(f.order).toEqual(before.order)
          for (const n of f.nodes.filter((n) => n.key))
            expect(n.red).toBe(before.nodes.find((v) => v.key === n.key)?.red)
        }
      }
    }
})
it("independently reconstructs and checks every completed tree across mixed operations", () => {
  const random = seeded()
  for (let run = 0; run < 100; run++) {
    const ops = Array.from({ length: 24 }, () => Math.ceil(random() * 12) * (random() < 0.4 ? -1 : 1))
    const set = new Set<number>()
    const done = treeTrace(ops.join(" ")).filter((f) => f.action.startsWith("Verify"))
    expect(done.length).toBe(ops.length)
    done.forEach((f, i) => {
      const k = ops[i]
      if (k > 0) set.add(k)
      else set.delete(-k)
      expect(f.order).toEqual([...set].sort((a, b) => a - b))
      const nodes = f.nodes.filter((n) => n.key)
      function verify(key: number | null, red: boolean, lo: number, hi: number): number {
        if (key === null) return 1
        const node = nodes.find((n) => n.key === key)!
        if ((node.red && red) || key <= lo || key >= hi) throw Error("Invalid color or key")
        const children = nodes.filter((n) => n.parent === key)
        const a = verify(children.find((n) => n.key < key)?.key ?? null, node.red, lo, key)
        const b = verify(children.find((n) => n.key > key)?.key ?? null, node.red, key, hi)
        if (a !== b) throw Error("Black counts differ")
        return a + Number(!node.red)
      }
      const root = nodes.find((n) => n.parent === null)
      expect(verify(root?.key ?? null, true, 0, 100)).toBe(f.blackHeight)
      expect(f.issues).toEqual([])
    })
  }
  for (const raw of ["0", "1 a", "100", "-0", "", Array.from({ length: 13 }, (_, i) => i + 1).join(" ")])
    expect(() => treeTrace(raw)).toThrow()
})
it("shows individual transfers, copies, probes and link changes before advancing", () => {
  const run = (id: string, input: string) =>
    simulate(
      units.find((u) => u.id === id)!,
      input,
    )
  const queue = run("stacks-queues", "2 4 6 0")
  expect(queue.filter((f) => f.line === 3).map((f) => f.state.top)).toEqual([6, 4, 2])
  expect(queue.at(-1)?.state.Result).toBe("2")
  const list = run("linked-lists", "1 3 3")
  expect(list.filter((f) => f.line === 3).map((f) => f.state.saved)).toEqual([1, 2, "∅"])
  expect(list.filter((f) => f.line === 4).map((f) => f.cells)).toEqual([
    ["1→∅", "3→2", "3→∅"],
    ["1→∅", "3→0", "3→∅"],
    ["1→∅", "3→0", "3→1"],
  ])
  const growth = run("dynamic-arrays", "1 2 3 4 5")
  expect(growth.filter((f) => f.title.startsWith("Copy slot")).map((f) => f.state.copies)).toEqual([
    1, 2, 3, 4, 5, 6, 7,
  ])
  const search = run("binary-search", "5 1 5 5 5")
  expect(search.filter((f) => f.line === 3).map((f) => f.state.mid)).toEqual([2, 1, 0])
  expect(search.at(-1)?.state.Result).toBe(1)
})
