import { type Unit, requireInput as need } from "./unit"
export const sorting: Unit[] = [
  {
    id: "quicksort",
    week: "5",
    level: "Intermediate",
    idea: "Choose one item as a pivot. Move smaller values to its left and larger values to its right. Getting that one item into a valid final position is useful even before either side is sorted.",
    theory: `In a last-pivot partition, scan the range except the pivot itself. Keep a boundary b for the next small item. When the scan finds a value below the pivot, swap it into b and advance b. At the end swap the pivot into b. The two subarrays are separated, not necessarily ordered internally.
Quicksort repeats on both sides. Quickselect compares the pivot index with the requested zero-based rank and discards the side that cannot contain the answer. A one-based kth smallest request means index k−1. In an in-place search keep the original absolute rank as the range shrinks.
An independently uniform pivot spreads the risk of poor splits on distinct keys. For many duplicates, partition into less than, equal to and greater than regions so all equal ranks finish together.`,
    proof:
      "Before scan position j, entries before b in the active range are strictly smaller and entries from b through j−1 are at least the pivot. The swap grows the smaller region by one while preserving the second region. Placing the pivot between them fixes its rank, so discarding either irrelevant side cannot remove the requested rank.",
    trap: "Choosing the last item is reproducible for tracing but poor for already ordered inputs. Even random pivots do not rescue a strict two-way split of all equal keys.",
    task: "Implement solve(a, k) for valid zero-based k. Find the kth smallest key in place without sorting both partitions. Use the last value as pivot.",
    pseudo:
      "partition around the last value|swap the pivot into the boundary|return if boundary equals k|repeat on the side containing k",
    python: `def solve(a, k):
    lo, hi = 0, len(a)-1
    while lo <= hi:
        b = lo
        for j in range(lo, hi):
            if a[j] < a[hi]:
                a[b], a[j] = a[j], a[b]
                b += 1
        a[b], a[hi] = a[hi], a[b]
        if k == b:
            return a[b]
        if k < b:
            hi = b-1
        else:
            lo = b+1
    raise IndexError(k)`,
    tests: `assert solve([7, 1, 4, 2], 2) == 4
assert solve([3, 3, 3], 1) == 3`,
    cost: [
      "Worst Θ(n²)",
      "Θ(1)",
      "The iterative selection uses only indices. Repeatedly eliminating one value costs (n−1) + … + 1 comparisons. With uniform random pivots on distinct keys, a constant fraction of choices shrink the remaining range by a constant fraction, giving expected Θ(n) selection. Quicksort instead explores both sides and takes expected Θ(n log n) time.",
    ],
    input: "2 7 1 4 2",
    format:
      "Zero-based rank first, then values. The highlighted range endpoints in the state are inclusive.",
    example:
      "Rank 2 asks for the third smallest item. The pivot 2 gets one smaller neighbor, so it settles at index 1. Only the suffix starting at index 2 remains relevant. Keep the target index fixed.",
    trace: ([k, ...a], add) => {
      need(k >= 0 && k < a.length, "Rank must be between zero and array length minus one.")
      let lo = 0,
        hi = a.length - 1
      for (;;) {
        let b = lo
        const pivot = a[hi]
        for (let j = lo; j < hi; j++) {
          const small = a[j] < pivot
          add(
            1,
            "Compare " + a[j] + " with " + pivot,
            small
              ? "This item belongs before the pivot. Move it to the boundary."
              : "Only strictly smaller items enter the prefix. Keep the boundary fixed.",
            { lo, hi, pivot, b, j, k },
            a,
            [j, hi],
          )
          if (small) {
            ;[a[j], a[b]] = [a[b], a[j]]
            b++
          }
          add(
            1,
            small ? "Grow smaller side" : "Leave on larger side",
            "The boundary marks the first slot not yet assigned to a smaller key.",
            { lo, hi, pivot, b, j, k },
            a,
            [j, hi],
          )
        }
        ;[a[b], a[hi]] = [a[hi], a[b]]
        add(
          2,
          "Place pivot",
          b === k
            ? "This position is the requested rank."
            : b < k
              ? "Discard this pivot and everything to its left."
              : "Discard this pivot and everything to its right.",
          { lo, hi, b, k, pivot },
          a,
          [b],
        )
        if (b === k) {
          add(
            3,
            "Rank found",
            "The pivot is now in the requested sorted position. No other ranks matter.",
            { k, pivot },
            a,
            [b],
          )
          return pivot
        }
        if (b < k) lo = b + 1
        else hi = b - 1
        add(
          4,
          "Continue on [" + lo + ", " + hi + "]",
          "The requested absolute index remains inside this range. Pick a new last pivot.",
          { lo, hi, k },
          a,
          [lo, hi],
        )
      }
    },
    claim: [
      "After one partition, both sides must already be sorted.",
      false,
      "Only the comparison with the pivot is guaranteed. For example, [3, 1, 4] can stay unchanged around pivot 4.",
    ],
    predict: [
      "Partition [6, 2, 7, 1, 4] once around 4. What zero-based index receives the pivot?",
      "2",
      "Count keys strictly below 4.",
      "Only 2 and 1 move into the smaller region. The next position, index 2, receives 4.",
    ],
    choose: [
      "An unsorted array of distinct keys needs one median, not a sorted copy. Which approach normally does less work?",
      "Randomized quickselect",
      "Full quicksort",
      "One side becomes irrelevant at every partition, so selection needs expected linear work.",
      "Sorting orders all ranks, requiring expected n log n work even when only one rank is needed.",
    ],
  },
  {
    id: "heapsort",
    week: "6",
    level: "Intermediate",
    idea: "A max-heap keeps the largest item within reach. Swap that item to the last open position, close off that slot, and restore the heap. The closed suffix grows into a sorted answer without a second array.",
    theory: `A complete binary tree fills each level left to right. Its array representation puts the children of index i at 2i+1 and 2i+2. A parent must be at least as large as either child. Nothing orders the two children relative to each other.
Sift down compares a node with its larger child and swaps when necessary. This is safe when both child subtrees are already heaps. Starting at index n//2−1 and moving toward zero supplies precisely that condition. During extraction only the replacement root can initially violate heap order.`,
    proof:
      "Before each extraction the active prefix is a max-heap. Its root is therefore at least every active element. The sorted suffix already contains only larger or equal items. Moving the root just before that suffix extends it correctly. Repairing only within the smaller prefix restores the invariant.",
    trap: "Never let sift-down compare against the closed suffix. Choosing the smaller child can leave the larger one above its parent in value. Long swaps also mean heapsort is not stable.",
    task: "Implement solve(a) to sort an array in ascending order in place using a max-heap. Use an exclusive bound to protect the suffix.",
    pseudo:
      "sift parents down from last parent to root|for each shrinking heap|  exchange root and last active item|  repair the new root within the prefix|sift: compare with the larger child|  exchange if necessary and descend",
    python: `def solve(a):
    def sift(i, end):
        while 2*i+1 < end:
            j = 2*i+1
            if j+1 < end and a[j+1] > a[j]:
                j += 1
            if a[i] >= a[j]:
                break
            a[i], a[j] = a[j], a[i]
            i = j
    for i in range(len(a)//2-1, -1, -1):
        sift(i, len(a))
    for end in range(len(a)-1, 0, -1):
        a[0], a[end] = a[end], a[0]
        sift(0, end)
    return a`,
    tests: `assert solve([4, 9, 1, 9]) == [1, 4, 9, 9]
assert solve([]) == []`,
    cost: [
      "Worst Θ(n log n)",
      "Θ(1)",
      "Most nodes are near leaves. Summing at most n/2ʰ nodes of height at least h over h ≥ 1 gives linear build work. Up to n extractions each descend at most logarithmically many levels. The comparison lower bound gives a matching worst case. Iterative sifting uses constant storage.",
    ],
    input: "2 8 3 5 1",
    format: "Enter array values. The active heap ends just before end.",
    example:
      "First check index 1, the last parent. Then repair index 0, where 2 must exchange with 8 and may have to descend again. Each extraction freezes exactly one more position at the right.",
    trace: (a, add) => {
      function sift(i: number, end: number) {
        while (2 * i + 1 < end) {
          let j = 2 * i + 1
          if (j + 1 < end)
            add(
              5,
              "Compare children",
              "Choose the larger child. A swap with the smaller one could leave the larger above its parent in priority.",
              { i, left: j, right: j + 1, end },
              a,
              [j, j + 1],
            )
          if (j + 1 < end && a[j + 1] > a[j]) j++
          const ok = a[i] >= a[j]
          add(
            5,
            "Compare with larger child",
            ok
              ? "Both children fit beneath this parent."
              : "Promote the larger child to satisfy both parent comparisons.",
            { i, j, end },
            a,
            [i, j],
          )
          if (ok) break
          ;[a[i], a[j]] = [a[j], a[i]]
          i = j
          add(6, "Sift down", "Only the displaced parent can still violate heap order.", { i, end }, a, [
            i,
          ])
        }
      }
      for (let i = Math.floor(a.length / 2) - 1; i >= 0; i--) sift(i, a.length)
      for (let end = a.length - 1; end > 0; end--) {
        ;[a[0], a[end]] = [a[end], a[0]]
        add(
          3,
          "Freeze maximum",
          "Exclude the final position from all later repairs.",
          { end, maximum: a[end] },
          a,
          [0, end],
        )
        sift(0, end)
      }
      return a.join(", ")
    },
    claim: [
      "Building a heap bottom-up requires Θ(n log n) work in the worst case.",
      false,
      "The logarithmic height bound applies to the root. Only a small fraction of nodes can descend many levels. The aggregate is Θ(n).",
    ],
    predict: [
      "For max-heap [9, 7, 6, 1, 3], which key is at the root after one extraction and repair?",
      "7",
      "The replacement 3 has two larger children.",
      "Move 9 out. Compare children 7 and 6. Promoting 7 restores the maximum at the root.",
    ],
    choose: [
      "Sort a large array with constant extra memory and a guaranteed n log n upper bound. Equal-item order does not matter.",
      "Iterative heapsort",
      "Last-pivot quicksort",
      "Heap height bounds each extraction and the repair loop uses no recursive stack.",
      "A sorted input can repeatedly force the last pivot to an extreme, producing quadratic work.",
    ],
  },
  {
    id: "sorting-bounds",
    week: "6",
    level: "Intermediate",
    idea: "A comparison asks a yes-or-no question about order. Sorting must learn enough to distinguish every possible arrangement. A small integer key offers another option. Use the key directly as an address and count how often it appears.",
    theory: `For n distinct items there are n! possible orders. A comparison decision tree of height h has at most 2ʰ leaves, so 2ʰ ≥ n!. At least half the factors in n! are at least n/2, hence log₂(n!) grows as Ω(n log n). This is a worst-case bound in the comparison model.
Counting sort assumes integer keys in a manageable range. Count frequencies, then emit keys in order. To sort records stably, convert counts to cumulative end positions and place records from right to left, decrementing the end for each key. LSD radix sort exploits that stability to preserve earlier digit order. Bucket sort instead distributes values among ranges and sorts each bucket. Its expected speed depends on the distribution.`,
    proof:
      "After scanning i items, the count at key x equals the number of x values in the first i positions. Emitting each key that many times reconstructs the multiset. Increasing key order prevents inversions. Addressing by key bypasses the binary comparison decision tree.",
    trap: "Linear time depends on the key range. Three IDs spread across billions of possible values would require a huge count array. Re-emitting bare keys also loses attached records.",
    task: "Implement solve(a) for nonnegative integer keys. Return sorted keys by frequency. Explain what extra step would retain the order of tagged duplicates.",
    pseudo:
      "allocate one counter per possible key|increase counts for each key|visit keys in order and repeat by count",
    python: `def solve(a):
    counts = [0] * (max(a, default=-1) + 1)
    for x in a:
        counts[x] += 1
    out = []
    for key, count in enumerate(counts):
        for _ in range(count):
            out.append(key)
    return out`,
    tests: `assert solve([3, 0, 3, 1]) == [0, 1, 3, 3]
assert solve([]) == []`,
    cost: [
      "Θ(n + k)",
      "Θ(k) excluding output",
      "With k = maximum key + 1, initialization and reading the bins cost Θ(k). All inner repetitions sum to n, giving Θ(n+k), not a product. The result itself stores n items.",
    ],
    input: "3 1 0 3 1",
    format: "Keys from 0 to 12. Cells show the count at each key index.",
    example:
      "The first 3 increments bin three, leaving bins zero through two untouched. Two copies of 1 occupy one counter. During emission skip the missing key 2 and write 3 twice.",
    trace: (a, add) => {
      need(
        a.every((x) => x >= 0 && x <= 12),
        "Use integers from 0 to 12.",
      )
      const counts = Array(Math.max(...a) + 1).fill(0),
        out: number[] = []
      for (const x of a) {
        counts[x]++
        add(
          2,
          "Count " + x,
          "Use the key directly as the bin index.",
          { key: x, count: counts[x] },
          counts,
          [x],
        )
      }
      counts.forEach((n, i) => {
        out.push(...Array(n).fill(i))
        add(
          3,
          "Read bin " + i,
          "Append this many copies before moving to the next larger key.",
          { copies: n, output: out.join(", ") || "∅" },
          counts,
          [i],
        )
      })
      return out.join(", ")
    },
    claim: [
      "A linear-time counting sort disproves the comparison lower bound.",
      false,
      "The lower bound assumes order is learned from comparisons. Direct indexing reveals more information per operation.",
    ],
    predict: [
      "Four distinct keys have 24 orders. What minimum decision-tree height follows from the leaf count?",
      "5",
      "Find the smallest h with 2ʰ ≥ 24.",
      "Four comparisons distinguish at most 16 leaves. Five allow 32, so at least five comparisons are necessary in the worst case.",
    ],
    choose: [
      "Sort records by multiple digits, least significant first. What property must each pass retain?",
      "Stability",
      "Constant auxiliary space alone",
      "Equal current digits must stay in the order established by less significant digits.",
      "Space usage says nothing about tie order. An unstable pass can undo all earlier passes.",
    ],
  },
  {
    id: "binary-search",
    idea: "Imagine locating the first day a service meets a target. If meeting it today guarantees meeting it thereafter, one check rules out half the candidate days. Binary search finds a boundary between false and true.",
    theory: `On a sorted array, “a[i] is at least target” is monotone. Its first true index is the lower bound. This also gives the insertion position before duplicates. If no entry qualifies, return n. To test exact membership, check that the result is below n and holds the target.
Maintain a half-open range [lo, hi) of unclassified elements. Positions before lo are too small. Positions from hi onward qualify. If a[mid] is too small, set lo = mid+1. Otherwise set hi = mid, retaining mid as a possible answer at the boundary. Using > instead of ≥ for qualification gives the upper bound after all duplicates.`,
    proof:
      "The initial classified regions are empty. Sorted order lets each comparison certify a whole block without inspecting its other positions. Every update removes mid from the unknown interval, so the width decreases. When lo equals hi, all positions have been classified and lo is the first valid insertion point.",
    trap: "Returning on equality finds some occurrence, possibly not the first. Updating lo to mid instead of mid+1 can stall on a one-item range. Avoid slicing, which copies the very data you meant to skip.",
    task: "Implement solve(a, x) to return the first index where a sorted sequence is at least x, or its length if all keys are smaller.",
    pseudo:
      "lo ← 0, hi ← length|while lo < hi|  mid ← floor((lo+hi)/2)|  if a[mid] < x advance lo past mid|  otherwise set hi to mid|return lo",
    python: `def solve(a, x):
    lo, hi = 0, len(a)
    while lo < hi:
        mid = (lo + hi) // 2
        if a[mid] < x:
            lo = mid + 1
        else:
            hi = mid
    return lo`,
    tests: `assert solve([1, 5, 5, 7], 5) == 1
assert solve([1, 5], 6) == 2
assert solve([], 8) == 0`,
    cost: [
      "Θ(log(n+1)) for n ≥ 1",
      "Θ(1)",
      "Each iteration inspects one array entry and reduces the unknown length to at most half its old size. Repeated halving takes logarithmically many steps. Indices replace both slicing and recursive frames.",
    ],
    input: "5 1 3 5 5 5 8",
    format: "Target first, then sorted keys. Enter just the target to try an empty array.",
    example:
      "The first midpoint holds 5, but an earlier 5 might exist. Move hi to index 3. The next midpoint holds 3, establishing that both positions 0 and 1 are too small. Only one unknown position remains.",
    trace: ([x, ...a], add) => {
      need(
        a.every((v, i) => !i || v >= a[i - 1]),
        "The array following the target must be sorted.",
      )
      let lo = 0,
        hi = a.length,
        checks = 0
      add(
        1,
        "Start with the full range",
        "The answer may be any insertion index, including one past the last key.",
        { lo, hi, x },
        a,
      )
      while (lo < hi) {
        const mid = Math.floor((lo + hi) / 2),
          low = a[mid] < x
        add(
          3,
          "Probe index " + mid,
          "The midpoint divides the unknown interval into two almost equal parts. Compare " +
            a[mid] +
            " with " +
            x +
            ".",
          { lo, mid, hi, x, checks: ++checks },
          a,
          [mid],
        )
        if (low) lo = mid + 1
        else hi = mid
        add(
          low ? 4 : 5,
          low ? "Set lo to " + (mid + 1) : "Set hi to " + mid,
          low
            ? "This value and all earlier values are too small."
            : "This value qualifies. Keep searching for an earlier boundary.",
          { lo, mid, hi, x, checks },
          a,
          [mid],
        )
      }
      add(
        6,
        "Boundaries meet",
        "All positions before lo are too small. The insertion index can equal the length.",
        { lo, hi, checks },
        a,
        [lo],
      )
      return lo
    },
    claim: [
      "For a sorted array, the lower bound of x always contains x.",
      false,
      "For [2, 6] and x=4 it points to 6. For x=7 it points just past the array. Check both index and equality.",
    ],
    predict: [
      "Find the lower bound of 6 in [1, 3, 5, 7, 9]. What is lo after the first comparison?",
      "3",
      "Use hi = 5 and compute the midpoint.",
      "The midpoint is 2 and its value 5 is too small. Discard indices 0 through 2, making lo 3.",
    ],
    choose: [
      "Find the smallest delivery capacity that lets a fixed order ship within d days. Feasibility only improves as capacity increases.",
      "Binary search the capacity",
      "Binary search package positions",
      "The feasible capacities form a suffix. A simulation serves as the predicate at each midpoint.",
      "A package position does not describe the decision variable. A split there gives no monotone test of capacity.",
    ],
  },
  {
    id: "intervals",
    idea: "When appointments overlap, combine them into one busy period. Sorting by start time means an earlier gap can never be filled by an appointment you have yet to inspect.",
    theory: `Represent a closed interval by [start, end] including both endpoints. Sort intervals by their left endpoints. Maintain a result list whose last interval is the only one still open to extension. A new interval starting at or before that last end overlaps it. Extend to the maximum of the two ends.
If the new start is larger, freeze the old interval and append the newcomer. Agree on endpoint semantics first. For half-open meetings [s,e), a meeting ending at 4 does not overlap one starting at 4. If the task asks only for connected coverage, merging touching ranges may still be desired.`,
    proof:
      "After each step the output is sorted, disjoint and covers exactly the processed input. An overlapping interval adds only coverage beyond the current right boundary. A gap cannot be closed by any future start because starts never decrease. Induction proves the claim for the whole input.",
    trap: "Blindly replacing the right endpoint with the new end shrinks containing intervals. For [1,10] followed by [2,3], the result must still extend to 10.",
    task: "Write solve(intervals) to return sorted disjoint closed intervals with the same union. Merge touching endpoints and leave the input unchanged.",
    pseudo:
      "sort by start|append a new range at a gap|otherwise extend last end by maximum|return merged ranges",
    python: `def solve(intervals):
    out = []
    for a, b in sorted(intervals):
        if not out or a > out[-1][1]:
            out.append([a, b])
        else:
            out[-1][1] = max(out[-1][1], b)
    return out`,
    tests: `assert solve([(3, 8), (1, 3), (4, 5)]) == [[1, 8]]
assert solve([]) == []`,
    cost: [
      "Worst Θ(n log n)",
      "O(n)",
      "Sorting dominates the single forward scan. Python sorted makes a copy and can use linear temporary space. With already sorted input the scan can stream ranges using constant working space beyond output.",
    ],
    input: "5 7 1 4 3 6 9 10",
    format: "Enter start and end pairs, for example 1 3 2 6. Cells show the merged ranges.",
    example:
      "Sorting brings [1,4] to the front. [3,6] extends it enough to overlap [5,7] even though that third range missed the original first interval. A gap remains before 9.",
    trace: (a, add) => {
      need(
        a.length % 2 === 0 && a.every((x, i) => i % 2 === 1 || x <= a[i + 1]),
        "Use complete start/end pairs with start ≤ end.",
      )
      const pairs = a.flatMap((v, i) => (i % 2 ? [] : [[v, a[i + 1]]])).sort((x, y) => x[0] - y[0]),
        out: number[][] = []
      const fmt = ([l, r]: number[]) => "[" + l + ", " + r + "]"
      add(
        1,
        "Sort by start",
        "Future intervals can only begin farther right or at the same point.",
        { ranges: pairs.length },
        pairs.map(fmt),
      )
      for (const [l, r] of pairs) {
        const prev = out.at(-1),
          gap = !prev || l > prev[1]
        if (gap) out.push([l, r])
        else prev[1] = Math.max(prev[1], r)
        add(
          gap ? 2 : 3,
          gap ? "Open a range" : "Merge overlap",
          gap
            ? "No active interval covers this start."
            : "Keep the farther endpoint, even for a nested interval.",
          { start: l, end: r },
          out.map(fmt),
          [out.length - 1],
        )
      }
      return out.map(fmt).join(" ")
    },
    claim: [
      "Sorting by start lets us compare each new range only to the last merged range.",
      true,
      "Every earlier closed range has a gap before the current one, and future starts cannot go backward into that gap.",
    ],
    predict: [
      "Merge [1,8], [2,4], [8,10] as closed intervals. What is the final right endpoint?",
      "10",
      "Do not shrink the active range at the second interval.",
      "The first two merge to [1,8]. The third shares 8, extending coverage to 10.",
    ],
    choose: [
      "Given unsorted maintenance windows, report their union. Which ordering supports a single forward merge?",
      "Increasing start time",
      "Increasing duration",
      "A later start cannot fill an already closed gap.",
      "Length gives no guarantee about position. A later interval might bridge two earlier results.",
    ],
  },
]
