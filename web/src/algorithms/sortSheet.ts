import { mergeTrace, parseArray, pseudocode } from "./merge"
import { sorting } from "../content/sorting"
import { companions } from "../content/variants"
import type { SortId } from "../content/sheets"
import type { Emit, Snapshot, Unit } from "../content/unit"

export function sheetInput(raw: string) {
  const values = parseArray(raw)
  if (!values?.length || values.some((x) => x < 0)) throw Error("Enter 1–8 integers from 0 to 99.")
  return values
}

type Method = Pick<Unit, "pseudo" | "trace">

function bubble(a: number[], add: Emit) {
  for (let end = a.length - 1; end > 0; end--) {
    let swapped = false
    for (let i = 0; i < end; i++) {
      const swap = a[i] > a[i + 1]
      add(
        1,
        "Compare neighbors",
        swap ? "The larger key belongs farther right." : "Keep this pair in order, including ties.",
        { i, end },
        a,
        [i, i + 1],
      )
      if (swap) {
        ;[a[i], a[i + 1]] = [a[i + 1], a[i]]
        swapped = true
        add(
          2,
          "Swap neighbors",
          "The larger key can continue toward the end of this pass.",
          { i, end },
          a,
          [i, i + 1],
        )
      }
    }
    add(
      3,
      swapped ? "Fix the maximum" : "Stop early",
      swapped
        ? "The largest active key reached the end. Exclude it from future passes."
        : "Every adjacent pair was ordered, so the array is sorted.",
      { end, swaps: swapped ? "yes" : "none" },
      a,
      [end],
    )
    if (!swapped) break
  }
  return a.join(", ")
}

function selection(a: number[], add: Emit) {
  for (let start = 0; start < a.length - 1; start++) {
    let min = start
    add(
      1,
      "Start the search",
      "Treat the first remaining key as the smallest so far.",
      { start, min },
      a,
      [min],
    )
    for (let i = start + 1; i < a.length; i++) {
      const smaller = a[i] < a[min]
      add(
        2,
        "Compare candidates",
        smaller ? "The new candidate is smaller. Remember its index." : "Keep the earlier minimum.",
        { start, min, i },
        a,
        [min, i],
      )
      if (smaller) min = i
    }
    ;[a[start], a[min]] = [a[min], a[start]]
    add(
      3,
      min === start ? "Keep the minimum" : "Swap in the minimum",
      "Every remaining key is at least this large. Grow the finished prefix by one.",
      { start, min },
      a,
      [start, min],
    )
  }
  return a.join(", ")
}

// Sort a contiguous range, including a single bucket after distribution.
function insert(a: number[], add: Emit, start = 0, end = a.length, offset = 0) {
  for (let i = start + 1; i < end; i++) {
    const key = a[i]
    let hole = i
    const state = () => ({ start, endExclusive: end, key, hole })
    const cells = () => a.map((v, j) => (j === hole ? "·" : v))
    add(
      1 + offset,
      "Save " + key,
      "The keys to its left in this range are sorted. Find a gap for this key.",
      state(),
      cells(),
      [hole],
    )
    while (hole > start) {
      const shift = a[hole - 1] > key
      add(
        2 + offset,
        "Compare with " + a[hole - 1],
        shift
          ? "This neighbor is larger. Move it right."
          : "The saved key belongs after this neighbor. Keep ties in order.",
        state(),
        cells(),
        [hole - 1, hole],
      )
      if (!shift) break
      a[hole] = a[hole - 1]
      hole--
      add(
        3 + offset,
        "Shift right",
        "The gap moved left by one. Check the new neighbor if one remains.",
        state(),
        cells(),
        [hole, hole + 1],
      )
    }
    a[hole] = key
    add(
      4 + offset,
      "Insert " + key,
      "The sorted range now extends through index " + i + ".",
      state(),
      a,
      [hole],
    )
  }
  return a.join(", ")
}

function bucket(a: number[], add: Emit) {
  const n = a.length
  const bins = Array.from({ length: n }, () => [] as number[])
  a.forEach((key, i) => {
    const bin = Math.floor((key * n) / 100)
    bins[bin].push(key)
    add(
      1,
      "Append " + key + " to bucket " + bin,
      "Use the key’s position in [0, 100) to pick one of " +
        n +
        " equal ranges. Append to keep ties in arrival order.",
      { i, bin, buckets: bins.map((b, j) => j + " [" + b.join(" ") + "]").join("  ") },
      a,
      [i],
    )
  })
  a.splice(0, n, ...bins.flat())
  let start = 0
  bins.forEach((bin, index) => {
    const end = start + bin.length
    if (bin.length) {
      add(
        2,
        "Open bucket " + index,
        bin.length === 1
          ? "One item is already ordered."
          : "The buckets are in range order. Insert only within this bucket so no key crosses a range boundary.",
        { start, endExclusive: end },
        a,
        bin.map((_, i) => start + i),
      )
      insert(a, add, start, end, 2)
    }
    start = end
  })
  return a.join(", ")
}

function countingPasses(radix: boolean): Method["trace"] {
  return (a, add) => {
    const size = radix ? 10 : Math.max(...a) + 1
    for (const place of radix ? [1, 10] : [1]) {
      const digit = (x: number) => Math.floor(x / place) % size
      const counts = Array<number>(size).fill(0)
      const output = Array<number | string>(a.length).fill("·")
      const pass = radix ? (place === 1 ? "ones" : "tens") : "whole key"
      const occupied = new Set(a.map(digit))
      const visible = () => counts.flatMap((x, i) => (occupied.has(i) ? [i + " → " + x] : [])).join(", ")
      a.forEach((key, i) => {
        const bin = digit(key)
        counts[bin]++
        add(
          1,
          "Count " + key + " in bin " + bin,
          "One more record needs a slot in this bin. Only bins used in this pass are shown.",
          { pass, i, counts: visible() },
          a,
          [i],
        )
      })
      for (let i = 0; i < size; i++) {
        if (i) counts[i] += counts[i - 1]
        if (occupied.has(i))
          add(
            2,
            "Reserve through index " + (counts[i] - 1),
            "Adding earlier counts gives the exclusive end of bin " + i + ". Empty bins add zero.",
            { pass, bin: i, end: counts[i] },
            a,
            a.flatMap((x, j) => (digit(x) === i ? [j] : [])),
          )
      }
      for (let i = a.length - 1; i >= 0; i--) {
        const bin = digit(a[i])
        const slot = --counts[bin]
        output[slot] = a[i]
        add(
          3,
          "Place " + a[i] + " at index " + slot,
          "Take the last free slot in this bin. Reading backwards leaves earlier ties to its left.",
          { pass, i, bin, slot, output: output.join(" ") },
          a,
          [i],
        )
      }
      a.splice(0, a.length, ...output.map(Number))
      add(
        4,
        "Copy back",
        radix && place === 1
          ? "The ones are ordered. A stable tens pass will preserve that order within ties."
          : "All required positions have been processed. The keys are now ordered.",
        { pass },
        a,
      )
    }
    return a.join(", ")
  }
}

const insertionSteps =
  "save next key and leave a gap|compare left neighbor with saved key|shift a larger neighbor right and repeat|fill gap with saved key"
const methods: Record<Exclude<SortId, "merge">, Method> = {
  quick: companions.quicksort[0],
  heap: sorting.find((u) => u.id === "heapsort")!,
  bubble: {
    pseudo:
      "scan adjacent pairs through end|if left > right, swap|stop if unchanged, else shrink end and repeat",
    trace: bubble,
  },
  selection: {
    pseudo: "min ← start|scan rest, update min for smaller keys|swap start with min, advance start",
    trace: selection,
  },
  insertion: { pseudo: insertionSteps, trace: (a, add) => insert(a, add) },
  counting: {
    pseudo:
      "count keys in k bins|accumulate exclusive ends|scan backwards, write to --end[key]|copy output back",
    trace: countingPasses(false),
  },
  radix: {
    pseudo:
      "for ones then tens, count digits|accumulate exclusive ends|scan backwards, write to --end[digit]|copy back before next digit",
    trace: countingPasses(true),
  },
  bucket: {
    pseudo:
      "append x to bucket floor(x × n / 100)|join in order, visit each bucket range|" + insertionSteps,
    trace: bucket,
  },
}

export function sheetTrace(id: SortId, raw: string) {
  const a = sheetInput(raw)
  const frames: Snapshot[] = []
  const add: Emit = (line, title, reason, state, cells = a, focus = []) => {
    frames.push({ line, title, reason, state: { ...state }, cells: [...cells], focus: [...focus] })
  }
  const lines = id === "merge" ? [...pseudocode] : methods[id].pseudo.split("|")
  lines.unshift("read input")
  add(
    1,
    "Start with the input",
    "Indices start at zero. Predict which keys the first step will inspect.",
    { n: a.length },
  )
  if (id === "merge") {
    for (const f of mergeTrace(a)) {
      const focus =
        f.line === 7
          ? [f.i, f.j]
          : f.line === 8
            ? [f.i - 1]
            : f.line === 9
              ? [f.j - 1]
              : f.array.flatMap((_, j) => (j >= f.start && j < f.end ? [j] : []))
      add(
        f.line + 2,
        f.stage,
        f.message,
        {
          lo: f.start,
          mid: f.mid,
          hi: f.end,
          i: f.i,
          j: f.j,
          buffer: f.output.map((x) => x.label).join(" ") || "∅",
        },
        f.array.map((x) => x.label),
        focus,
      )
      if (f.line === 10) a.splice(f.start, f.output.length, ...f.output.map((x) => x.key))
    }
  } else {
    methods[id].trace(a, (line, ...rest) => add(line + 1, ...rest), raw)
  }
  lines.push("return sorted array")
  add(
    lines.length,
    "Sorted",
    "Read left to right. Each key is at least as large as the key before it.",
    { n: a.length },
  )
  return { frames, lines }
}
