import { requireInput as need, type Unit } from "./unit"
import { edges, pairFormat, weightedFormat, vertices } from "./network"

// A companion uses the same lesson and progress but a different trace and implementation.
export type Companion = Pick<
  Unit,
  "input" | "format" | "trace" | "pseudo" | "python" | "tests" | "task"
> & {
  name: string
  main: string
  analysis: string
  warning: string
  diagram?: string
}
export const companions: Record<string, Companion[]> = {
  "stacks-queues": [
    {
      main: "Queue via stacks",
      name: "LIFO stack",
      input: "4 8 0 6 0 0",
      format: "Nonzero values are pushed. Zero pops the latest value. The top is on the right.",
      task: "Use the same command stream as the queue, but implement undo order. Return None for a pop on an empty stack.",
      analysis:
        "Each item enters at the end and leaves from the same end. Over m commands that is Θ(m) total time with amortized list appends and O(m) space. Unlike FIFO, a later arrival can leave before an older one.",
      warning: "Try 1 2 0. Removing 2 first is correct for a stack but wrong for a queue.",
      pseudo: "push nonzero items|on zero remove the top if any|append popped items to the answer",
      python: `def solve(ops):
    stack, out = [], []
    for x in ops:
        if x:
            stack.append(x)
        else:
            out.append(stack.pop() if stack else None)
    return out`,
      tests: `assert solve([1,2,0,0,0]) == [2,1,None]`,
      trace: (a, add) => {
        const s: number[] = [],
          out: (number | string)[] = []
        for (const x of a) {
          if (x) s.push(x)
          else out.push(s.pop() ?? "None")
          add(
            x ? 1 : 2,
            x ? "Push" : "Pop",
            x
              ? "The newest arrival becomes the next item to leave."
              : "Remove the most recent item still waiting.",
            { command: x, removed: out.join(", ") || "∅" },
            s,
            [s.length - 1],
          )
        }
        return out.join(", ") || "No removals"
      },
    },
  ],
  monotonic: [
    {
      main: "Window maximum",
      name: "Next greater",
      input: "4 2 2 6 3",
      format:
        "Enter values. Highlights show unresolved positions. Results are values, with ∅ for no greater neighbor.",
      task: "Return the first strictly greater value to the right of each position, or None if there is no such value.",
      analysis:
        "The stack stores unresolved indices in nonincreasing value order. When a larger item arrives, every index it pops has waited without seeing anything larger, so this is its first valid answer. Each index enters and leaves at most once, giving Θ(n) time and O(n) space.",
      warning: "Using ≤ when popping would incorrectly allow an equal value to count as greater.",
      pseudo:
        "for each x at index i|  resolve all smaller pending tops with x|  push i as unresolved|leave remaining answers empty",
      python: `def solve(a):
    out, stack = [None]*len(a), []
    for i, x in enumerate(a):
        while stack and a[stack[-1]] < x:
            out[stack.pop()] = x
        stack.append(i)
    return out`,
      tests: `assert solve([4,2,2,6,3]) == [6,6,6,None,None]`,
      trace: (a, add) => {
        const stack: number[] = [],
          out = Array(a.length).fill("∅")
        a.forEach((x, i) => {
          while (stack.length && a[stack.at(-1)!] < x) {
            const j = stack.pop()!
            out[j] = x
            add(
              2,
              "Resolve index " + j,
              "No intervening value was greater. This is the first one.",
              { i, x, answers: out.join(", ") },
              a,
              [j, i],
            )
          }
          stack.push(i)
          add(
            3,
            "Wait for a larger value",
            "Equal values remain unresolved.",
            { stack: stack.join(", "), answers: out.join(", ") },
            a,
            stack,
          )
        })
        return out.join(", ")
      },
    },
  ],
  quicksort: [
    {
      main: "Quickselect",
      name: "Quicksort",
      input: "7 1 4 2",
      format: "Array values only. Each pivot is the final value in its current range.",
      task: "Sort in place using the same partition rule as selection. Recurse on both sides, excluding the settled pivot.",
      analysis:
        "Each partition scans its range once. Balanced partitions give logarithmic height and Θ(n log n) work. Last-pivot partitions on ordered inputs can form a chain, with Θ(n²) work and Θ(n) recursive storage. A random pivot on distinct keys gives expected Θ(n log n) time. These swaps need not preserve tie order.",
      warning:
        "Excluding the pivot after partitioning guarantees both recursive ranges are strictly smaller.",
      pseudo:
        "partition around last item unless length ≤ 1|place pivot at boundary b|sort left through b−1|sort b+1 through right|return to caller",
      python: `def solve(a):
    def sort(lo, hi):
        if lo >= hi:
            return
        b = lo
        for i in range(lo, hi):
            if a[i] < a[hi]:
                a[i], a[b] = a[b], a[i]
                b += 1
        a[b], a[hi] = a[hi], a[b]
        sort(lo, b-1)
        sort(b+1, hi)
    sort(0, len(a)-1)
    return a`,
      tests: `assert solve([7,1,4,2]) == [1,2,4,7]
assert solve([2,2,1]) == [1,2,2]`,
      trace: (a, add) => {
        function sort(lo: number, hi: number, depth = 1) {
          if (lo >= hi) {
            add(
              1,
              "Base case",
              lo === hi
                ? "One key is already sorted. Return to the caller."
                : "There are no keys in this range. Return without choosing a pivot.",
              { lo, hi, depth },
              a,
              lo === hi ? [lo] : [],
            )
            return
          }
          const pivot = a[hi]
          let b = lo
          for (let i = lo; i < hi; i++) {
            const less = a[i] < pivot
            add(
              1,
              "Compare " + a[i] + " with " + pivot,
              "Only keys strictly below the pivot join the prefix.",
              { lo, hi, i, pivot, b, depth },
              a,
              [i, hi],
            )
            if (less) {
              ;[a[i], a[b]] = [a[b], a[i]]
              b++
            }
            add(
              1,
              "Partition",
              less
                ? "Move this key into the smaller region."
                : "Leave this key on the larger or equal side.",
              { lo, hi, i, pivot, b },
              a,
              [i, hi],
            )
          }
          ;[a[b], a[hi]] = [a[hi], a[b]]
          add(
            2,
            "Settle pivot",
            "Recurse on both sides. This key will never move again.",
            { lo, hi, b, pivot },
            a,
            [b],
          )
          add(
            3,
            "Call left",
            "Exclude the settled pivot and sort only its smaller neighbors.",
            { lo, hi: b - 1, depth },
            a,
            [b],
          )
          sort(lo, b - 1, depth + 1)
          add(
            4,
            "Call right",
            "The left call has returned. Sort the remaining keys independently.",
            { lo: b + 1, hi, depth },
            a,
            [b],
          )
          sort(b + 1, hi, depth + 1)
          add(
            5,
            "Return sorted range",
            "Both sides are sorted and separated by their pivot. No merge is necessary.",
            { lo, hi, depth },
            a,
            [lo, hi],
          )
        }
        sort(0, a.length - 1)
        return a.join(", ")
      },
    },
  ],
  "top-k": [
    {
      main: "Top k",
      name: "Running median",
      input: "5 9 3 8 1",
      format:
        "Stream values only. Cells show the sorted lower and upper halves for clarity. The implementations maintain heaps or equivalent ordered halves.",
      task: "Return the median after every arrival. Use negated keys to emulate a max-heap for the smaller half.",
      analysis:
        "Insert by comparing to the lower maximum. Rebalance by moving a boundary item, preserving the separation of halves. The lower side holds exactly one extra item for odd lengths. The two roots give either the middle value or the two middle values. Each update takes O(log n) heap time and total storage is Θ(n).",
      warning:
        "Negate a lower-heap entry again when reading its actual value. Rebalance after inserting, before reporting the median.",
      pseudo:
        "insert into lower or upper heap|move a root until sizes differ by at most one, favoring lower|read the middle root or average the roots",
      python: `from heapq import heappush, heappop

def solve(a):
    lower, upper, out = [], [], []
    for x in a:
        if not lower or x <= -lower[0]:
            heappush(lower, -x)
        else:
            heappush(upper, x)
        if len(lower) > len(upper)+1:
            heappush(upper, -heappop(lower))
        if len(upper) > len(lower):
            heappush(lower, -heappop(upper))
        out.append(-lower[0] if len(lower) > len(upper)
                   else (upper[0]-lower[0])/2)
    return out`,
      tests: `assert solve([5,9,3,8,1]) == [5,7,5,6.5,5]`,
      diagram: "median",
      trace: (a, add) => {
        const lo: number[] = [],
          hi: number[] = [],
          out: number[] = []
        for (const x of a) {
          const side = !lo.length || x <= lo.at(-1)! ? lo : hi
          side.push(x)
          side.sort((a, b) => a - b)
          add(
            1,
            "Insert " + x,
            "The lower maximum separates the two groups.",
            { lower: lo.length, upper: hi.length },
            [...lo, "|", ...hi],
          )
          if (lo.length > hi.length + 1) hi.unshift(lo.pop()!)
          if (hi.length > lo.length) lo.push(hi.shift()!)
          const med = lo.length === hi.length ? (lo.at(-1)! + hi[0]) / 2 : lo.at(-1)!
          out.push(med)
          add(
            3,
            "Balance and read",
            "The boundary entries now straddle the middle rank.",
            { lower: lo.length, upper: hi.length, median: med },
            [...lo, "|", ...hi],
            lo.length === hi.length ? [lo.length - 1, lo.length + 1] : [lo.length - 1],
          )
        }
        return out.join(", ")
      },
    },
  ],
  "dynamic-programming": [
    {
      main: "Rod cutting",
      name: "Matrix chain",
      input: "4 2 6 3",
      format:
        "Enter 3–8 positive dimensions. Adjacent dimensions give one matrix shape. Each cell shows an interval and its best cost.",
      task: "Find the fewest scalar multiplications needed for the ordered product of matrices with shapes d[i] × d[i+1]. The order of matrices cannot change.",
      analysis:
        "Multiplying a × b by b × c uses abc scalar multiplications. The final split at k requires both subproducts plus d[i]d[k+1]d[j+1] work. Shorter intervals must be solved first. For shapes 4×2, 2×6, 6×3, left-first costs 48+72=120 and right-first costs 36+24=60. There are Θ(n²) intervals and Θ(n³) total splits for n matrices. The table uses Θ(n²) space.",
      warning:
        "An interval of one matrix costs zero. The two indices of a matrix interval refer to three or more entries in the dimension array.",
      pseudo:
        "set diagonal to zero|for lengths from 2 to n|  for each interval try all final splits|  save the least combined cost",
      python: `def solve(d):
    n = len(d)-1
    cost = [[0]*n for _ in range(n)]
    for length in range(2, n+1):
        for i in range(n-length+1):
            j = i+length-1
            cost[i][j] = min(cost[i][k]+cost[k+1][j]+d[i]*d[k+1]*d[j+1]
                             for k in range(i, j))
    return cost[0][-1]`,
      tests: `assert solve([4,2,6,3]) == 60
assert solve([3,2]) == 0`,
      trace: (d, add) => {
        need(d.length >= 3 && d.length <= 8 && d.every((x) => x > 0), "Use 3 to 8 positive dimensions.")
        const n = d.length - 1,
          c = vertices(n).map(() => Array(n).fill(0)),
          row: string[] = []
        for (let len = 2; len <= n; len++)
          for (let i = 0; i <= n - len; i++) {
            const j = i + len - 1
            c[i][j] = Infinity
            for (let k = i; k < j; k++) {
              const combine = d[i] * d[k + 1] * d[j + 1],
                trial = c[i][k] + c[k + 1][j] + combine
              c[i][j] = Math.min(c[i][j], trial)
              add(
                3,
                "Split after matrix " + k,
                "Add both settled child costs and the cost of multiplying their results.",
                { i, j, k, combine, trial, best: c[i][j] },
                [...row, i + "–" + j + " = " + c[i][j]],
                [row.length],
              )
            }
            row.push(i + "–" + j + " = " + c[i][j])
          }
        return c[0][n - 1]
      },
    },
  ],
  greedy: [
    {
      main: "Activity selection",
      name: "0/1 knapsack",
      input: "4 3 5 2 3 2 3",
      format:
        "Capacity 1–16, then weight and value pairs. Weights are positive. Each cell shows best value at that capacity.",
      task: "Maximize value within capacity when each item may be taken at most once. Compare with the fractional version, where taking only part of an item is allowed.",
      analysis:
        "For capacity 4, the highest ratio item (3,5) prevents taking the two (2,3) items worth 6 together. A fractional solver could take the first and half the next for 6.5, which is illegal here. Each table entry compares skipping with taking the new item. The Python algorithm costs O(nC) time and O(C) memory for capacity C, pseudo-polynomial because C is encoded in binary.",
      warning:
        "Process capacities in descending order. Ascending order lets the same item contribute more than once.",
      pseudo:
        "start with zero values at every capacity|for each item (w,v)|  for c from C down to w|    best[c] ← max(best[c], best[c−w]+v)",
      python: `def solve(capacity, items):
    best = [0]*(capacity+1)
    for w, v in items:
        for c in range(capacity, w-1, -1):
            best[c] = max(best[c], best[c-w]+v)
    return best[-1]`,
      tests: `assert solve(4, [(3,5),(2,3),(2,3)]) == 6
assert solve(4, [(2,3)]) == 3`,
      trace: ([cap, ...a], add) => {
        need(
          cap >= 1 &&
            cap <= 16 &&
            a.length >= 2 &&
            a.length % 2 === 0 &&
            a.every((v, i) => i % 2 === 1 || v > 0),
          "Enter capacity 1–16 and valid weight/value pairs.",
        )
        const row = Array(cap + 1).fill(0)
        for (let i = 0; i < a.length; i += 2) {
          const w = a[i],
            v = a[i + 1]
          add(
            2,
            "Consider item " + i / 2,
            "Scan downward so smaller capacities still exclude this item.",
            { w, v },
            row,
          )
          for (let c = cap; c >= w; c--) {
            const skip = row[c],
              take = row[c - w] + v
            row[c] = Math.max(take, skip)
            add(
              4,
              take > skip ? "Improve" : "Keep",
              "Compare skipping this item with taking it once.",
              { c, w, v, take, skip },
              row,
              [c, c - w],
            )
          }
        }
        return row[cap]
      },
    },
  ],
  traversals: [
    {
      main: "Breadth-first search",
      name: "Depth-first search",
      input: "5 0 1 0 2 1 3 2 3",
      format:
        pairFormat +
        " Undirected. DFS starts at 0. Cells show discovery / finish time. An unvisited vertex has no timestamps.",
      task: "Return discovery and finish times for the component reachable from vertex zero, using adjacency-list order. Use zero as the unseen marker.",
      analysis:
        "Follow one edge to an unseen child and finish its whole subtree before considering the next sibling. The recursive calls are the active path. Discovery and finish times enclose a child’s entire traversal, so nested intervals identify ancestors. Time is O(V+E), and the timestamps and recursive path need O(V) space. Deep graphs can exceed Python’s recursion limit.",
      warning:
        "A parent edge back to a visited vertex is normal in an undirected graph. Do not report it as a new cycle.",
      pseudo:
        "mark entry time|for each unvisited neighbor|  visit its entire subtree|mark finish time when returning",
      python: `def solve(adj):
    start, finish = [0]*len(adj), [0]*len(adj)
    clock = 0
    def visit(u):
        nonlocal clock
        clock += 1
        start[u] = clock
        for v in adj[u]:
            if not start[v]:
                visit(v)
        clock += 1
        finish[u] = clock
    visit(0)
    return start, finish`,
      tests: `assert solve([[1,2],[0],[0],[]]) == ([1,2,4,0],[6,3,5,0])`,
      trace: ([n, ...a], add) => {
        const adj = vertices(n).map(() => [] as number[])
        for (const [x, y] of edges(n, a)) {
          adj[x].push(y)
          adj[y].push(x)
        }
        const stack: number[] = [],
          start = Array(n).fill(0),
          finish = Array(n).fill(0)
        let time = 0
        const row = () => start.map((v, i) => (v || "·") + "/" + (finish[i] || "·"))
        function visit(u: number) {
          stack.push(u)
          start[u] = ++time
          add(
            1,
            "Enter " + u,
            "Mark the vertex before exploring to prevent a recursive cycle.",
            { time, stack: stack.join(" → ") },
            row(),
            [u],
          )
          for (const v of adj[u]) if (!start[v]) visit(v)
          finish[u] = ++time
          stack.pop()
          add(
            4,
            "Finish " + u,
            "Every adjacent vertex has been considered. Return to the caller.",
            { time, stack: stack.join(" → ") || "∅" },
            row(),
            [u],
          )
        }
        visit(0)
        return row().join(", ")
      },
    },
  ],
  "shortest-paths": [
    {
      main: "Bellman–Ford",
      name: "Dijkstra",
      input: "4 0 1 5 0 2 2 2 1 1 1 3 4",
      format: weightedFormat + " Use only nonnegative weights. Source 0. Cells show current distances.",
      task: "Return distances from source 0 using an array-based Dijkstra implementation. Mark a vertex final only when its tentative distance is the smallest among remaining vertices.",
      analysis:
        "If a shorter path to the selected vertex existed, the first unfinalized vertex on that path would already have an estimate no larger than the path cost. Nonnegative edges make this a contradiction. The linear minimum scan repeats V times, giving O(V²+E) time. The constructed adjacency list and labels use O(V+E) space. A heap can improve time on sparse graphs.",
      warning:
        "Finalizing on first discovery is a BFS rule, not a Dijkstra rule. A cheaper route can appear before extraction.",
      pseudo:
        "initialize source to zero|choose unfinished vertex with smallest distance|stop if infinite|finalize it and relax all outgoing edges|repeat",
      python: `def solve(n, edges):
    adj = [[] for _ in range(n)]
    for x, y, w in edges:
        if w < 0:
            raise ValueError("negative edge")
        adj[x].append((y, w))
    d, done = [float("inf")]*n, [False]*n
    d[0] = 0
    for _ in range(n):
        u = min((i for i in range(n) if not done[i]), key=d.__getitem__)
        if d[u] == float("inf"):
            break
        done[u] = True
        for v, w in adj[u]:
            d[v] = min(d[v], d[u]+w)
    return d`,
      tests: `assert solve(3, [(0,1,7),(0,2,2),(2,1,1)]) == [0,3,2]`,
      trace: ([n, ...a], add) => {
        const e = edges(n, a, true)
        need(
          e.every((t) => t[2] >= 0),
          "Dijkstra requires nonnegative weights.",
        )
        const d = Array(n).fill(Infinity),
          done = new Set<number>()
        d[0] = 0
        const row = () => d.map((x) => (isFinite(x) ? x : "∞"))
        for (let i = 0; i < n; i++) {
          const u = vertices(n)
            .filter((x) => !done.has(x))
            .sort((x, y) => d[x] - d[y])[0]
          if (!isFinite(d[u])) break
          done.add(u)
          add(
            2,
            "Finalize " + u,
            "No unfinished vertex offers a cheaper detour with nonnegative weights.",
            { done: [...done].join(", ") },
            row(),
            [u],
          )
          for (const [x, y, w] of e)
            if (x === u) {
              const alt = d[u] + w,
                improve = alt < d[y]
              d[y] = Math.min(alt, d[y])
              add(
                4,
                "Test " + u + " → " + y,
                improve ? "A cheaper route was found." : "The current estimate is no more expensive.",
                { candidate: alt, weight: w },
                row(),
                [u, y],
              )
            }
        }
        return row().join(", ")
      },
    },
    {
      main: "Bellman–Ford",
      name: "Floyd–Warshall",
      input: "3 0 1 4 1 2 2 0 2 9",
      format:
        weightedFormat +
        " Directed. Rows and columns are source and destination. Use a graph without negative cycles for finite shortest paths.",
      task: "Compute all-pairs distances, reporting None if a negative cycle exists anywhere. Keep the intermediate vertex loop outermost.",
      analysis:
        "Before processing k, allowed intermediate vertices come from 0 through k−1. A best simple path either avoids k or splits there into two previously allowed paths. Trying that split for every pair costs Θ(V³) time after input initialization. The distance matrix uses Θ(V²) space. A negative diagonal means a negative closed walk exists.",
      warning:
        "A missing edge has infinite cost, not zero. Use zero only for the empty route from a vertex to itself, unless a cheaper loop exists.",
      pseudo:
        "initialize diagonal to zero and missing edges to infinity|for each allowed intermediate k|  try every pair i,j via k|check for negative diagonal",
      python: `def solve(n, edges):
    d = [[float("inf")]*n for _ in range(n)]
    for i in range(n):
        d[i][i] = 0
    for x, y, w in edges:
        d[x][y] = min(d[x][y], w)
    for k in range(n):
        for i in range(n):
            for j in range(n):
                d[i][j] = min(d[i][j], d[i][k]+d[k][j])
    return None if any(d[i][i] < 0 for i in range(n)) else d`,
      tests: `assert solve(3, [(0,1,4),(1,2,2),(0,2,9)])[0][2] == 6
assert solve(2, [(0,1,1),(1,0,-3)]) is None`,
      diagram: "matrix",
      trace: ([n, ...a], add) => {
        const e = edges(n, a, true),
          d = vertices(n).map((i) => vertices(n).map((j) => (i === j ? 0 : Infinity)))
        need(n <= 5, "For the matrix display, use at most 5 vertices.")
        for (const [x, y, w] of e) d[x][y] = Math.min(w, d[x][y])
        const row = () => d.flat().map((x) => (isFinite(x) ? x : "∞"))
        for (const k of vertices(n)) {
          add(
            2,
            "Allow intermediate " + k,
            "Compare direct estimates with routes through this vertex.",
            { via: k },
            row(),
          )
          for (const i of vertices(n))
            for (const j of vertices(n)) {
              const alt = d[i][k] + d[k][j]
              if (alt < d[i][j]) {
                d[i][j] = alt
                add(
                  3,
                  "Improve " + i + " → " + j,
                  "The two shorter subpaths give a better route through " + k + ".",
                  { i, j, k, alt },
                  row(),
                  [i * n + j],
                )
              }
            }
          if (d.some((r, i) => r[i] < 0)) return "Negative cycle"
        }
        return "All pairs processed"
      },
    },
  ],
}
