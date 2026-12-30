import { type Unit, requireInput as need } from "./unit"
export const design: Unit[] = [
  {
    id: "divide-conquer",
    week: "2–3",
    idea: "When the input splits into independent parts, solve a smaller version on each part and combine their summaries. The design challenge is deciding exactly what information must cross the split. A single number may be enough.",
    theory: `Specify a contract for one recursive call. For example, return the greatest value in the nonempty range [lo, hi). A one-item range answers immediately. Otherwise the midpoint creates two strictly smaller nonempty ranges. Their maxima determine the overall maximum in one comparison.
Combine cost changes the recurrence. Two halves with a constant combine cost give T(n)=2T(n/2)+Θ(1). Merge sort instead has a linear combine. For square matrix multiplication on powers of two, the ordinary block method makes eight half-size multiplications with quadratic addition cost, giving Θ(n³). Strassen reorganizes the additions to use seven such products, giving Θ(n^log₂7). More arithmetic and temporary storage can outweigh the asymptotic gain on small inputs.`,
    proof:
      "By induction, each child returns its largest value. Every element belongs to exactly one child. Taking the larger of the two returned values is at least every element and is itself present. With n leaves in a full binary call tree there are n−1 internal comparisons, including for uneven splits.",
    trap: "Splitting by copying slices costs linear work per level in Python. Passing indices preserves the intended constant split cost. For a plain maximum an iterative scan is simpler and uses less stack space.",
    task: "Implement solve(a) for the largest value in a nonempty list by splitting index ranges without copying. Do not initialize the result to zero, since the list may be entirely negative.",
    pseudo:
      "visit(lo,hi)|  if one item return it|  split at midpoint|  visit left and right|  return the larger answer",
    python: `def solve(a):
    def visit(lo, hi):
        if hi-lo == 1:
            return a[lo]
        mid = (lo+hi)//2
        return max(visit(lo, mid), visit(mid, hi))
    if not a:
        raise ValueError("empty input")
    return visit(0, len(a))`,
    tests: `assert solve([-9, -3, -7]) == -3
assert solve([8]) == 8`,
    cost: [
      "Θ(n)",
      "Θ(log n)",
      "There are n singleton calls and n−1 combines. Left and right are evaluated sequentially, so only one root-to-leaf path and its pending partial answers coexist.",
    ],
    format: "Enter values for a maximum query. Highlighted indices show the active range.",
    input: "-4 2 7 1",
    example:
      "The first two leaves combine to 2. Keep that partial answer while computing the right maximum. Only the two winners need to be compared at the root. Try five items to see unequal range lengths.",
    trace: (a, add) => {
      let comparisons = 0
      function visit(l: number, r: number): number {
        const cells = Array.from({ length: r - l }, (_, i) => l + i)
        if (r - l === 1) {
          add(
            2,
            "Return leaf",
            "A singleton is its own largest element.",
            { index: l, value: a[l] },
            a,
            cells,
          )
          return a[l]
        }
        const mid = Math.floor((l + r) / 2)
        add(
          3,
          "Split",
          "Both child ranges are shorter and cover the current range exactly.",
          { lo: l, mid, hi: r },
          a,
          cells,
        )
        const x = visit(l, mid),
          y = visit(mid, r)
        add(
          5,
          "Compare winners",
          "No other element can exceed its side’s maximum.",
          { left: x, right: y, comparisons: ++comparisons, maximum: Math.max(x, y) },
          a,
          cells,
        )
        return Math.max(x, y)
      }
      return visit(0, a.length)
    },
    claim: [
      "Halving a problem guarantees logarithmic total work.",
      false,
      "Halving bounds depth, not width. Finding a maximum must still inspect every item across all branches.",
    ],
    predict: [
      "How many comparisons combine the answers for 11 singleton leaves?",
      "10",
      "Each comparison eliminates one contender.",
      "Ten eliminations leave a single winner. The binary call tree has one fewer internal node than leaves.",
    ],
    choose: [
      "An unsorted array may have its maximum anywhere. What information should cross a midpoint?",
      "A maximum from each half",
      "Only the midpoint value",
      "Two winners summarize all candidates and combine in constant time.",
      "Without ordering, the midpoint tells you nothing about omitted values.",
    ],
  },
  {
    id: "dynamic-programming",
    week: "7–8",
    level: "Intermediate",
    idea: "A cutting shop sells pieces by length. If you choose the first piece, what remains is another instance of the same pricing problem. Dynamic programming avoids repeatedly solving the same remaining length.",
    theory: `Define best[t] as the maximum revenue from selling exactly length t. Length zero earns zero. For each first cut j from 1 through t, earn price[j−1] and combine it with best[t−j]. Take the maximum and remember the winning j. Choosing j=t represents selling the entire piece without a cut.
Optimal substructure means an optimal plan can use optimal solutions for the subproblems it creates. Overlap means different decisions lead to the same subproblem. Memoization fills states on demand with recursive calls. Tabulation fills dependencies first and avoids recursive overhead. To reconstruct a plan, repeatedly subtract the stored first choice from the remaining length.
For matrix-chain multiplication a length alone is insufficient. Store the minimum cost for each interval of matrices. Try each final split, add both child costs and the scalar cost of multiplying their resulting shapes. There are quadratic intervals and up to linear split choices, yielding cubic time.`,
    proof:
      "Fix the first cut of an optimal plan. If the remainder were sold for less than its best possible price, replacing only that suffix would improve the plan. Every possible first cut is tried and every candidate represents a feasible sale, so the recurrence neither misses nor invents a better answer.",
    trap: "The most valuable single piece per unit length can leave an awkward remainder. A greedy ratio is not a proof. Also distinguish selling exactly t units from allowing unused material, especially for negative prices.",
    task: "Implement solve(prices) for a rod whose length equals the number of prices. Return the best revenue and a list of cuts. Break ties in favor of the smallest first cut.",
    pseudo:
      "best[0] ← 0|for each length t in increasing order|  try all first cuts j from 1 to t|  store greatest price[j−1]+best[t−j] and its j|follow choices back to zero",
    python: `def solve(prices):
    best, first = [0], [0]
    n = len(prices)
    for t in range(1, n+1):
        values = [prices[j-1]+best[t-j] for j in range(1, t+1)]
        best.append(max(values))
        first.append(values.index(best[-1])+1)
    cuts, remaining = [], n
    while remaining:
        cuts.append(first[remaining])
        remaining -= cuts[-1]
    return best[n], cuts`,
    tests: `assert solve([2, 7, 8, 11]) == (14, [2, 2])
assert solve([]) == (0, [])`,
    cost: [
      "Θ(n²)",
      "Θ(n)",
      "The number of cut trials is 1+2+…+n. Scanning each temporary list again for a maximum and its position changes only constants. Two persistent tables and the largest temporary list each use linear space.",
    ],
    input: "2 7 8 11",
    format: "Enter up to 12 prices for lengths 1 through n. Cells show optimal revenue by length.",
    example:
      "Length two earns 7 uncut. At length three the best split earns 9. At length four compare 2+9, 7+7, 8+2 and 11+0. The winning first cut leaves another length-two piece.",
    trace: (a, add) => {
      need(a.length <= 12, "Use at most 12 prices.")
      const best = [0],
        first = [0]
      for (let t = 1; t <= a.length; t++) {
        let high = -Infinity
        for (let j = 1; j <= t; j++) {
          const offer = a[j - 1] + best[t - j]
          if (offer > high) {
            high = offer
            first[t] = j
          }
          add(
            3,
            "Try first cut " + j,
            "Combine this price with an already solved remainder. Keep the best feasible offer.",
            { length: t, remainder: t - j, offer, high, first: first[t] },
            best,
            [t - j],
          )
        }
        best.push(high)
      }
      const cuts: number[] = []
      for (let r = a.length; r; r -= first[r]) {
        cuts.push(first[r])
        add(
          5,
          "Recover a cut",
          "Use the stored decision, then follow the remaining length.",
          { remaining: r - first[r], cuts: cuts.join(", ") },
          best,
          [r],
        )
      }
      return best[a.length]
    },
    claim: [
      "Memoization can save work even when different paths to a state were taken.",
      true,
      "The stored state must contain all information that affects future decisions. If remaining length suffices, every path reaching that length shares one answer.",
    ],
    predict: [
      "Prices for lengths 1, 2, 3 are 3, 8, 9. What is best[3]?",
      "11",
      "Compare all three first cuts.",
      "Length two earns 8. The options at length three are 3+8, 8+3 and 9. The maximum is 11.",
    ],
    choose: [
      "How can a pricing tool report the actual cuts without enumerating every plan after computing best values?",
      "Save one winning first cut per state",
      "Save only the final revenue",
      "Following the chosen remainder pointers gives a complete plan in at most n steps.",
      "The final number does not encode where it came from. Additional reconstruction work is needed.",
    ],
  },
  {
    id: "greedy",
    week: "8–9",
    level: "Intermediate",
    idea: "For one meeting room, suppose every accepted meeting is worth one point. Finishing early leaves the room free for the widest range of later meetings. Here a local choice can be proved safe.",
    theory: `Model meetings as half-open intervals [s,f) with s < f. Sort by finish time and accept the next meeting whose start is at least the last accepted finish. Skipping a conflict does not change that boundary. Maximize count, not total duration or profit.
A greedy algorithm commits without revisiting the decision. Its proof usually needs a safe first choice plus an optimal solution to what remains. Fractional knapsack similarly permits exchanging a lower-value fraction for equal weight of higher value. Indivisible items break that exchange. For capacity four, weight three worth five loses to two weight-two items worth three each, despite a higher ratio.`,
    proof:
      "Take any maximum schedule with first meeting A. The earliest-finishing meeting E finishes no later than A. Replace A by E. Every later start still fits and the count is unchanged. An optimal schedule therefore exists beginning with E. Repeat the argument on the remaining compatible meetings.",
    trap: "The earliest starting meeting could span the whole day. The shortest meeting could overlap two mutually compatible alternatives. When meetings carry different rewards, the exchange may lower profit. Consider weighted interval DP.",
    task: "Implement solve(meetings) returning a maximum-cardinality compatible subset. Allow one meeting to start at the instant another finishes.",
    pseudo:
      "sort by finish ascending|start with no occupied time|accept each start ≥ last accepted end|advance last end only on acceptance",
    python: `def solve(meetings):
    chosen = []
    for s, f in sorted(meetings, key=lambda pair: pair[1]):
        if not chosen or s >= chosen[-1][1]:
            chosen.append((s, f))
    return chosen`,
    tests: `assert solve([(0, 9), (1, 3), (3, 5)]) == [(1, 3), (3, 5)]
assert solve([]) == []`,
    cost: [
      "Worst Θ(n log n)",
      "O(n)",
      "Sorting by finish dominates a single pass of n constant-time compatibility tests. The sorted copy uses linear space. Presorted input allows constant extra working memory if accepted meetings are streamed.",
    ],
    format: "Enter start and finish pairs with start < finish. The row is sorted by finish.",
    input: "0 7 1 3 2 4 3 5 5 8",
    example:
      "The long meeting starts earliest but choosing it would block three shorter options. The first accepted meeting ends at 3. Test the next start against 3 even after a conflict. Equality at the boundary is allowed.",
    trace: (a, add) => {
      need(
        a.length % 2 === 0 && a.every((x, i) => i % 2 === 1 || x < a[i + 1]),
        "Enter start/finish pairs with a strictly later finish.",
      )
      const pairs = a.flatMap((v, i) => (i % 2 ? [] : [[v, a[i + 1]]])).sort((x, y) => x[1] - y[1])
      const row = pairs.map(([s, f]) => "[" + s + ", " + f + ")")
      let end = -Infinity
      const chosen: string[] = []
      pairs.forEach(([s, f], i) => {
        const ok = s >= end
        if (ok) {
          chosen.push(row[i])
          end = f
        }
        add(
          3,
          ok ? "Accept" : "Skip",
          ok
            ? "This is the earliest compatible finish still available."
            : "This meeting starts before the room is free.",
          { start: s, free: end, count: chosen.length, chosen: chosen.join(" ") },
          row,
          [i],
        )
      })
      return chosen.length
    },
    claim: [
      "Earliest finish still maximizes total profit if each meeting has a different reward.",
      false,
      "A short meeting worth one could block a longer meeting worth a hundred. The exchange preserves count only.",
    ],
    predict: [
      "How many meetings can you accept from [0,4), [0,2), [2,3), [3,4)?",
      "3",
      "Process by finish and allow equal endpoints.",
      "Accept [0,2), [2,3) and [3,4). The long interval conflicts with all three.",
    ],
    choose: [
      "One room, equal rewards and a goal of accepting the most meetings. Which choice has an exchange proof?",
      "Earliest compatible finish",
      "Shortest duration",
      "An earlier finish leaves every later meeting feasible.",
      "A short meeting across the shared boundary of two longer meetings can block both.",
    ],
  },
  {
    id: "stable-matching",
    week: "1–2",
    level: "Intermediate",
    idea: "Pair applicants and mentors who each rank the other side. A matching can fill every place and still invite two people to abandon it. Stability rules out a pair who would both prefer to switch to each other.",
    theory: `Assume equal sides, strict complete preference lists and one position per participant. A free applicant proposes to the best mentor not yet tried. A mentor keeps the preferred applicant so far, possibly releasing an earlier tentative match. Rejected applicants continue down their lists. A proposal is never repeated.
Precompute each mentor’s inverse ranking, mapping an applicant to an integer where smaller means better. Store each applicant’s next list index and a queue of free applicants. Tentative acceptance is essential. The result favors proposers among stable matchings under these assumptions. It need not maximize a numerical happiness score.`,
    proof:
      "There are at most n² distinct proposals. A mentor who receives any proposal never becomes empty again. A free applicant cannot exhaust all mentors while another slot is empty. If applicant A prefers mentor M to their final match, A proposed to M earlier and was rejected immediately or later. M only trades upward, so M cannot prefer A to the final partner.",
    trap: "A pair is blocking only if both prefer the switch. Comparing numerical participant IDs instead of positions in the receiver’s preference list silently changes the problem.",
    task: "Write solve(pref, ranks). pref[a] lists mentor IDs from best to worst. ranks[m][a] gives applicant a’s position for mentor m, with zero best. Return the applicant held by each mentor.",
    pseudo:
      "queue all free applicants|propose to next untried mentor|mentor retains preferred option|requeue the rejected applicant|stop when queue is empty",
    python: `from collections import deque

def solve(pref, ranks):
    n = len(pref)
    free, nxt, held = deque(range(n)), [0]*n, [None]*n
    while free:
        a = free.popleft()
        m = pref[a][nxt[a]]
        nxt[a] += 1
        old = held[m]
        if old is None or ranks[m][a] < ranks[m][old]:
            held[m] = a
            if old is not None:
                free.append(old)
        else:
            free.append(a)
    return held`,
    tests: `assert solve([[0,1],[0,1]], [[1,0],[0,1]]) == [1,0]
assert solve([[0]], [[0]]) == [0]`,
    cost: [
      "O(n²)",
      "O(n) beyond supplied tables",
      "Every proposal advances a cursor. A queue and precomputed ranks make each proposal constant time. The queue, cursors and held partners use linear memory. Constructing inverse ranks from raw preferences would add quadratic space and time.",
    ],
    text: true,
    input: "01 01 / 10 01",
    format:
      "Applicant lists / mentor lists in preference order. Use space-separated permutations of 01, 012 or 0123 on each side. Cells show the applicant held per mentor.",
    example:
      "Both applicants want mentor 0. Mentor 0 prefers applicant 1. Watch applicant 0 first receive tentative acceptance, then return to the queue. The mentor lists here are converted to ranks by looking up positions.",
    trace: (_, add, s) => {
      const sides = s.split("/").map((p) => p.trim().split(/\s+/))
      const [p, m] = sides,
        n = p.length
      need(
        sides.length === 2 &&
          n >= 2 &&
          n <= 4 &&
          sides.every(
            (a) => a.length === n && a.every((w) => w.split("").sort().join("") === "0123".slice(0, n)),
          ),
        "Each side needs n lists, each containing every ID exactly once.",
      )
      const q = p.map((_, i) => i),
        next = Array(n).fill(0),
        held: (number | string)[] = Array(n).fill("·")
      while (q.length) {
        const a = q.shift()!,
          j = Number(p[a][next[a]++]),
          old = held[j]
        const accept = old === "·" || m[j].indexOf(String(a)) < m[j].indexOf(String(old))
        if (accept) {
          held[j] = a
          if (typeof old === "number") q.push(old)
        } else q.push(a)
        add(
          3,
          "Applicant " + a + " proposes to " + j,
          accept
            ? old === "·"
              ? "The empty mentor tentatively accepts."
              : "The mentor trades up and releases the old applicant."
            : "The current match ranks higher. Try the next mentor later.",
          { free: q.join(", ") || "∅", next: next.join(", ") },
          held,
          [j],
        )
      }
      return held.join(", ")
    },
    claim: [
      "A stable matching must give everyone their first choice.",
      false,
      "Two applicants may want the same mentor. Stability requires the absence of mutually preferred deviations, not universal first choices.",
    ],
    predict: [
      "Three applicants, three mentors and no repeated proposals. What is the simple n² upper bound on proposal count?",
      "9",
      "Count distinct ordered applicant-mentor pairs.",
      "Each of three applicants can approach at most three mentors. The bound need not be tight.",
    ],
    choose: [
      "Which representation lets a mentor compare two applicants in constant time?",
      "An inverse array of ranks",
      "Scanning a preference list on every proposal",
      "Index each applicant directly and compare the two positions.",
      "A fresh scan may take n checks per proposal, adding a factor of n.",
    ],
  },
  {
    id: "backtracking",
    level: "Intermediate",
    idea: "Backtracking explores a tree of choices one path at a time. Make a choice, explore everything below it, then undo that choice before exploring a sibling. A branch can be skipped only with a proof it cannot contain an answer.",
    theory: `For a subset target, decide for each array position whether to take or skip it. A recursive state consists of the next index and the amount still needed. A separate path records the chosen items. Advancing the index on both branches prevents reusing an item.
If all entries are positive and the remaining target is negative, adding more items cannot help. This pruning rule fails for negative entries. If many paths reach the same index and remainder, cache failures or build a dynamic programming table. The path itself is still useful for returning a witness.`,
    proof:
      "Every valid subset either contains the next item or does not. The two branches partition the candidate subsets and explore them exhaustively unless a justified rejection applies. Reaching remainder zero certifies the path. Popping on failure restores exactly the state the caller supplied.",
    trap: "Returning a reference to a working list and then mutating it can destroy the answer. Copy the path when saving a result. Distinguish an empty successful subset from None.",
    task: "Write solve(a, target) for positive integers. Return the first subset found in take-first order, or None if no subset sums to target.",
    pseudo:
      "return path copy if remainder is zero|reject negative remainder or exhausted input|take next item and recurse|undo the choice|if necessary search the skip branch",
    python: `def solve(a, target):
    path = []
    def visit(i, left):
        if left == 0:
            return path.copy()
        if left < 0 or i == len(a):
            return None
        path.append(a[i])
        result = visit(i+1, left-a[i])
        path.pop()
        if result is not None:
            return result
        return visit(i+1, left)
    return visit(0, target)`,
    tests: `assert solve([5, 2, 4], 6) == [2, 4]
assert solve([3], 6) is None
assert solve([], 0) == []`,
    cost: [
      "Worst Θ(2ⁿ)",
      "O(n)",
      "With an impossible target larger than the total, the search visits both children throughout a binary tree of depth n. Only the active recursion path and one working list are stored. A solution is copied at most once.",
    ],
    input: "6 5 2 4",
    format: "Enter a nonnegative target, then 1–6 positive values. Highlighted positions are selected.",
    example:
      "Choosing 5 leaves 1. Neither 2 nor 4 can fill it. Unwind the choice of 5 before trying the branch that skips it. The solution belongs to a different branch of the same tree.",
    trace: ([target, ...a], add) => {
      need(
        target >= 0 && a.length > 0 && a.length <= 6 && a.every((v) => v > 0),
        "Use a nonnegative target and 1–6 positive values.",
      )
      const path: number[] = []
      function visit(i: number, left: number): boolean {
        if (!left || left < 0 || i === a.length) {
          add(
            !left ? 1 : 2,
            !left ? "Found" : "Reject",
            !left
              ? "The chosen values exactly meet the target."
              : "No remaining positive choice can repair this branch.",
            { i, left },
            a,
            path,
          )
          return !left
        }
        path.push(i)
        add(
          3,
          "Take " + a[i],
          "Explore subsets containing this occurrence first.",
          { i, left: left - a[i] },
          a,
          path,
        )
        if (visit(i + 1, left - a[i])) return true
        path.pop()
        add(
          4,
          "Undo and skip",
          "The take branch failed. Restore the remainder before trying the sibling.",
          { i, left },
          a,
          path,
        )
        return visit(i + 1, left)
      }
      return visit(0, target) ? "[" + path.map((i) => a[i]).join(", ") + "]" : "None"
    },
    claim: [
      "Pruning when the current sum exceeds the target is always safe even with negative values.",
      false,
      "For target 4 and values 6, −2, the first choice exceeds 4 but the second restores the exact target.",
    ],
    predict: [
      "With values [4,2,3] and target 5, what is the first value of the successful subset?",
      "2",
      "Explore and reject the whole take-4 branch first.",
      "Taking 4 leaves 1, impossible with 2 and 3. Skip 4, take 2 and then take 3.",
    ],
    choose: [
      "You need one witness and most branches can be rejected early. How can you limit memory?",
      "Depth-first search with an undoable path",
      "Store every partial subset in a queue",
      "Only one path of decisions must coexist, plus a copy of the answer.",
      "A breadth-first frontier can hold exponentially many partial subsets.",
    ],
  },
  {
    id: "grid-dp",
    level: "Intermediate",
    idea: "A grid path and a common subsequence look different until you ask what one table entry represents. Both can be built from neighboring entries, provided you decide what those neighbors mean before writing the loops.",
    theory: `For two strings, dp[i][j] is the longest common subsequence length for prefixes ending before i and j. A subsequence keeps order but may skip characters. Empty prefixes have answer zero. If the last symbols match, extend the diagonal by one. Otherwise take the better of dropping one last symbol from either prefix.
For grid paths moving only down or right, a cell instead counts ways to arrive. Add the counts from above and left because the last move distinguishes disjoint sets of paths. A wall contributes zero. The dependency pattern is similar but the combination rule changes with the question.
Compress the subsequence table into one row. Before updating column j, save the old value above. The previous column already holds the new left value. Carry the previous old value as the diagonal. To reconstruct a sequence directly, keep the full table and walk backward.`,
    proof:
      "On unequal final symbols no common subsequence can pair both last positions with each other or use both out of order. One must be skipped. On equal symbols an optimal alignment can end at the two final occurrences: shift its final match to them if necessary, or append them if neither was used. The remaining prefix is then optimal for the diagonal.",
    trap: "A common substring must be contiguous. Resetting to zero at each mismatch computes a different problem. Overwriting the old diagonal too early can also let a single symbol be counted twice.",
    task: "Implement solve(a, b) returning the longest common subsequence length using one row indexed by the second string.",
    pseudo:
      "initialize row to zero|for each symbol in a reset diagonal to zero|  save old above|  match uses diagonal + 1, else max(left,above)|  carry old above as next diagonal",
    python: `def solve(a, b):
    row = [0] * (len(b)+1)
    for x in a:
        diag = 0
        for j, y in enumerate(b, 1):
            above = row[j]
            row[j] = diag+1 if x == y else max(above, row[j-1])
            diag = above
    return row[-1]`,
    tests: `assert solve("AXBY", "ABY") == 3
assert solve("A", "AA") == 1
assert solve("", "xyz") == 0`,
    cost: [
      "Θ(mn) for nonempty strings",
      "Θ(n)",
      "m and n are the first and second lengths. Each of m rows visits n columns once. Only n+1 cells and the old diagonal survive. Put the shorter string second to minimize space.",
    ],
    input: "AXBY ABY",
    text: true,
    format: "Enter two nonempty words up to 10 letters each. Cell zero represents an empty prefix.",
    example:
      "A matches at column 1. X has no partner, so it cannot improve any column. B extends the previous diagonal at column 2. Y extends the next diagonal, allowing the gap in AXBY.",
    trace: (_, add, s) => {
      const [a, b, ...rest] = s.split(/\s+/)
      need(
        !rest.length && /^[a-zA-Z]{1,10}$/.test(a) && !!b && /^[a-zA-Z]{1,10}$/.test(b),
        "Enter two words with 1–10 English letters each.",
      )
      const row = Array(b.length + 1).fill(0)
      for (const x of a) {
        let diag = 0
        for (let j = 1; j <= b.length; j++) {
          const above = row[j],
            y = b[j - 1]
          row[j] = x === y ? diag + 1 : Math.max(above, row[j - 1])
          add(
            4,
            "Compare " + x + " and " + y,
            x === y ? "Extend the old diagonal." : "Skip one last symbol and keep the better length.",
            { column: j, above, diag, left: row[j - 1], length: row[j] },
            row,
            [j],
          )
          diag = above
        }
      }
      return row.at(-1)
    },
    claim: [
      "A common subsequence must occupy consecutive positions in both strings.",
      false,
      "AC occurs in ABC as a subsequence. It skips B and is therefore not a substring of ABC.",
    ],
    predict: [
      "What is the longest common subsequence length for ABCD and ACED?",
      "3",
      "Look for letters in the same relative order.",
      "A, C and D occur in order. A length of four would require the entire strings to be equal.",
    ],
    choose: [
      "A grid cell can be entered from above or the left. How do you count paths to the cell?",
      "Add the two counts",
      "Take their maximum",
      "Each path has exactly one last move, so the two groups cannot overlap.",
      "The maximum discards valid paths. It suits an optimization objective instead.",
    ],
  },
]
