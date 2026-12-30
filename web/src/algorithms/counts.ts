export const curves = [
  [
    "Constant",
    "1",
    () => 1,
    "Read a known array slot. The number of slots does not affect this access.",
  ],
  [
    "Logarithmic",
    "log₂ n",
    (n: number) => Math.log2(n),
    "Halve an unknown interval. Each doubling adds one level.",
  ],
  ["Linear", "n", (n: number) => n, "Read every element once. Doubling the list doubles the work."],
  [
    "Linearithmic",
    "n log₂ n",
    (n: number) => n * Math.log2(n),
    "Merge sort moves n items at each of about log₂ n levels.",
  ],
  [
    "Quadratic",
    "n²",
    (n: number) => n * n,
    "Visit all ordered pairs. Doubling both loop ranges produces four times the work.",
  ],
  [
    "Exponential",
    "2ⁿ",
    (n: number) => 2 ** n,
    "One include-or-skip decision per item gives two choices at each of n levels.",
  ],
  [
    "Factorial",
    "n!",
    (n: number) => {
      let v = 1
      for (let i = 2; i <= n; i++) v *= i
      return v
    },
    "Arrange distinct items. There are n possible first items, then n−1 choices and so on down to one.",
  ],
] as const
export const counters = {
  sequential: {
    name: "Sequential loops",
    code: ["for i in range(n):", "    tick()", "for j in range(n):", "    tick()"],
    formula: "2n",
    cost: "Θ(n) time · Θ(1) auxiliary space",
    why: "Each loop visits all n positions once. The second begins only when the first finishes. Add n + n. The two counters take constant space.",
  },
  nested: {
    name: "Nested loops",
    code: ["for i in range(n):", "    for j in range(n):", "        tick()"],
    formula: "n²",
    cost: "Θ(n²) time · Θ(1) auxiliary space",
    why: "Every choice of i restarts a full loop of length n. There are n groups of n ticks. Only the current pair of indices must be stored.",
  },
  dependent: {
    name: "Dependent bounds",
    code: ["for i in range(n):", "    for j in range(i):", "        tick()"],
    formula: "n(n−1)/2",
    cost: "Θ(n²) time · Θ(1) auxiliary space",
    why: "The inner length depends on the row. Add 0 + 1 + … + (n−1). Pair this list with its reverse to get n terms each equal to n−1, then divide by two. The counters occupy two words.",
  },
  double: {
    name: "Doubling",
    code: ["i = 1", "while i < n:", "    tick()", "    i *= 2"],
    formula: "⌈log₂ n⌉",
    cost: "Θ(log n) time as n grows · Θ(1) space",
    why: "After k updates i equals 2ᵏ. The smallest k with 2ᵏ ≥ n is the ceiling of log₂ n. With n=1 there are no ticks. Only one index is needed.",
  },
  halve: {
    name: "Halving",
    code: ["i = n", "while i > 0:", "    tick()", "    i //= 2"],
    formula: "⌊log₂ n⌋ + 1",
    cost: "Θ(log n) time as n grows · Θ(1) space",
    why: "Each division drops one binary digit. The final value 1 still enters the loop, so we count it before reaching zero. Compare this stopping condition with doubling.",
  },
  calls: {
    name: "Recursion tree",
    code: [
      "def visit(n):",
      "    if n == 1:",
      "        return",
      "    visit(n // 2)",
      "    visit(n - n // 2)",
      "    for i in range(n):",
      "        tick()",
      "    return",
    ],
    formula: "n⌈log₂ n⌉ − (2^⌈log₂ n⌉ − n)",
    cost: "Θ(n log n) time · Θ(log n) stack",
    why: "A call of size s splits into two smaller calls whose sizes total s. Combining costs s ticks. For n a power of two every merge level costs n and there are log₂ n such levels. Otherwise only the bottom level is incomplete. At depth h = ⌈log₂ n⌉ there are 2ʰ−n missing ticks compared with h full levels because that many singleton leaves finish one level early. Only one branch is live at a time. Include the root and base case when counting stack frames.",
  },
  capacity: {
    name: "Amortized appends",
    code: [
      "capacity = 1",
      "for i in range(n):",
      "    if i == capacity:",
      "        allocate(2 * capacity)",
      "        for j in range(i):",
      "            copy(j)",
      "        capacity *= 2",
      "    write(i)",
    ],
    formula: "n + 2^⌈log₂ n⌉ − 1",
    cost: "Θ(n) total · Θ(1) amortized per append · Θ(n) storage",
    why: "Count one tick for copying or writing one item. The old capacities 1, 2, 4, … add to final capacity minus one. Add n writes. The final capacity is below 2n, so the average charge across any n appends is under three. One growth can still copy n−1 items. Both buffers briefly coexist, giving linear peak memory.",
  },
}
export type Experiment = keyof typeof counters
export function experiment(raw?: string): Experiment {
  return raw && Object.hasOwn(counters, raw) ? (raw as Experiment) : "dependent"
}
export function countTrace(mode: Experiment, n: number) {
  if (!Number.isInteger(n) || n < 1 || n > 16) throw Error("Choose n between 1 and 16.")
  const stack: number[] = [],
    frames: {
      line: number
      action: string
      why: string
      ticks: number
      vars: string
      stack: number[]
      peak: number
    }[] = []
  let ticks = 0,
    peak = 0
  const emit = (line: number, action: string, why: string, vars: string, tick = false) => {
    if (tick) ticks++
    peak = Math.max(peak, stack.length)
    frames.push({ line, action, why, ticks, vars, stack: stack.slice(), peak })
  }
  if (mode === "sequential" || mode === "nested" || mode === "dependent") {
    for (let i = 0; i < n; i++) {
      emit(
        0,
        "Start iteration " + i,
        "Choose the next outer index. Each index is used exactly once.",
        "i = " + i,
      )
      if (mode === "sequential")
        emit(
          1,
          "Count first pass",
          "One operation for this index, then continue to the next.",
          "i = " + i,
          true,
        )
      else {
        const end = mode === "nested" ? n : i
        emit(
          1,
          "Set the inner bound",
          end
            ? "The inner loop starts at zero and stops before " + end + "."
            : "This range is empty, so this row contributes no ticks.",
          "i = " + i + " · length = " + end,
        )
        for (let j = 0; j < end; j++)
          emit(
            2,
            "Count pair (" + i + ", " + j + ")",
            "One tick per allowed pair. The next column stays in this row until its bound is reached.",
            "i = " + i + " · j = " + j,
            true,
          )
      }
    }
    if (mode === "sequential")
      for (let j = 0; j < n; j++) {
        emit(2, "Second loop", "The first pass has finished. This loop runs independently.", "j = " + j)
        emit(3, "Count second pass", "Add one more tick, not another full pass.", "j = " + j, true)
      }
  } else if (mode === "double" || mode === "halve") {
    const up = mode === "double"
    let i = up ? 1 : n
    emit(0, "Initialize", "Start at " + i + " and change by a factor of two.", "i = " + i)
    for (;;) {
      const ok = up ? i < n : i > 0
      emit(
        1,
        ok ? "Continue" : "Stop",
        ok
          ? "The loop condition still holds."
          : "The condition is false, so there is no additional tick.",
        "i = " + i,
      )
      if (!ok) break
      emit(2, "Count a visit", "One iteration contributes one tick.", "i = " + i, true)
      i = up ? i * 2 : Math.floor(i / 2)
      emit(
        3,
        up ? "Double" : "Halve",
        up
          ? "Multiplication moves to the next power of two."
          : "Discard the fractional part after division.",
        "i = " + i,
      )
    }
  } else if (mode === "calls") {
    function visit(size: number) {
      const vars = "size = " + size
      stack.push(size)
      emit(
        0,
        "Enter visit(" + size + ")",
        "Keep the caller on the stack until this invocation returns.",
        vars,
      )
      emit(
        1,
        "Check base case",
        size === 1 ? "A singleton needs no combining." : "Both subproblems will be smaller.",
        vars,
      )
      if (size > 1) {
        const left = Math.floor(size / 2)
        emit(3, "Call left", "Suspend this frame while the first half runs.", vars)
        visit(left)
        emit(4, "Call right", "The left frame has returned. Only its parent and ancestors remain.", vars)
        visit(size - left)
        emit(5, "Combine", "Both children have returned. Count one operation per element.", vars)
        for (let i = 0; i < size; i++)
          emit(
            6,
            "Combine item " + i,
            "This tick belongs to this call only. Other calls have their own loops.",
            vars + " · i = " + i,
            true,
          )
      }
      stack.pop()
      emit(
        size === 1 ? 2 : 7,
        "Return from " + size,
        "Release this frame. Peak depth does not decrease.",
        vars,
      )
    }
    visit(n)
  } else {
    let capacity = 1
    emit(0, "Allocate one slot", "Empty array with one free slot.", "capacity = 1")
    for (let i = 0; i < n; i++) {
      const label = "i = " + i + " · capacity = "
      emit(1, "Append request", "The current length equals the next write index.", label + capacity)
      emit(
        2,
        "Test capacity",
        i === capacity ? "A full buffer needs a replacement." : "There is a free slot.",
        label + capacity,
      )
      if (capacity === i) {
        emit(
          3,
          "Allocate replacement",
          "Reserve twice as many slots while keeping the old data.",
          label + capacity + " → " + capacity * 2,
        )
        emit(4, "Start copying", "All existing items must retain their order.", label + capacity)
        for (let j = 0; j < i; j++)
          emit(
            5,
            "Copy index " + j,
            "Move one occupied slot to the same index of the new buffer.",
            label + capacity + " · j = " + j,
            true,
          )
        capacity *= 2
        emit(6, "Switch buffers", "The old buffer can be released after copying.", label + capacity)
      }
      emit(
        7,
        "Write new item",
        "The destination is now available. This write costs one tick.",
        label + capacity,
        true,
      )
    }
  }
  emit(
    counters[mode].code.length,
    "Finish",
    "No work remains. Compare the measured operation count with the formula.",
    "n = " + n,
  )
  return frames
}
