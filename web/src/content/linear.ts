import { type Unit, requireInput as need } from "./unit"
export const linear: Unit[] = [
  {
    id: "dynamic-arrays",
    week: "9",
    idea: "An array is like a row of numbered lockers. Knowing a locker’s number lets you jump straight to it. Growing the row is harder because the space beside it might already be occupied. A dynamic array sometimes moves everything into a larger row.",
    theory: `Separate length, the number of live values, from capacity, the number of allocated slots. For a fixed slot width, address(i) = base + i × width. A Python list stores references, so looking up a slot does not scan the objects themselves.
Start with capacity one. When the next append cannot fit, allocate twice the space, copy each existing reference and write the new value. An insertion at position zero still shifts all existing entries, even when spare capacity exists. Real list implementations may use a different growth factor. Here doubling makes the accounting visible.`,
    proof:
      "Immediately after growing to capacity 2k, at least k+1 slots are occupied. Before another expansion at least k more appends must occur, including the one that triggers it. Across n appends the total copies form 1 + 2 + 4 + … < 2n. Add n new writes and the total remains below 3n.",
    trap: "Increasing capacity by just one each time repeatedly copies nearly the whole list. Shrinking immediately at half full can also cause alternating growth and shrinkage. Leave a gap between the two thresholds.",
    task: "Simulate appends with solve(values). Start with one slot. Return the final capacity and number of old references copied, excluding writes of new values.",
    pseudo:
      "length ← 0, capacity ← 1|when full, count length copies and double capacity|write at length, then increment length|return capacity and copies",
    python: `def solve(values):
    capacity, length, copies = 1, 0, 0
    for _ in values:
        if length == capacity:
            copies += length
            capacity *= 2
        length += 1
    return capacity, copies`,
    tests: `assert solve([]) == (1, 0)
assert solve([4, 2, 7, 3, 6]) == (8, 7)`,
    cost: [
      "Θ(n) total",
      "Θ(1) for counters",
      "The simulator stores just three counters. A real backing array takes Θ(n) capacity, with Θ(n) temporary slots during a resize. A real append is amortized Θ(1), though the resize itself is linear.",
    ],
    format: "Enter values to append, in order. Dots show unused slots.",
    input: "6 3 8 2 4",
    example:
      "The second, third and fifth appends find a full table. Watch capacity jump before the new item is written. At the end distinguish three unused slots from the seven old references copied over the lifetime of the array.",
    trace: (a, add) => {
      let cap = 1,
        copies = 0
      const row: (number | string)[] = ["·"]
      a.forEach((x, i) => {
        if (i === cap) {
          const old = row.slice()
          row.fill("·")
          cap *= 2
          row.push(...Array(i).fill("·"))
          add(
            2,
            "Grow to " + cap,
            "The current length equals capacity. Reserve twice as many slots before releasing any old data.",
            { length: i, cap, copies, old: old.join(", ") },
            row,
          )
          for (let j = 0; j < i; j++) {
            row[j] = old[j]
            add(
              2,
              "Copy slot " + j,
              "Keep the index unchanged in the new storage. Only release the old buffer once every live item is safe.",
              { length: i, cap, copies: ++copies, old: old.join(", ") },
              row,
              [j],
            )
          }
        }
        row[i] = x
        add(
          3,
          "Append " + x,
          "The first free slot sits just after the live prefix.",
          { length: i + 1, cap, copies },
          row,
          [i],
        )
      })
      return cap + ", " + copies
    },
    claim: [
      "Spare capacity makes insertion at index zero constant time in an ordinary packed array.",
      false,
      "Spare space avoids a resize. The n existing references must still slide one position right.",
    ],
    predict: [
      "After 9 appends, how many existing items have been copied in total?",
      "15",
      "List the old capacities of full tables.",
      "The old capacities are 1, 2, 4 and 8. Their sum is 15. The ninth new write is not a copy.",
    ],
    choose: [
      "A stream has unknown length and needs fast random indexing. How should storage grow?",
      "Multiply capacity by a fixed factor above one",
      "Allocate exactly one extra slot per append",
      "Growth costs form a geometric sum and direct indexing remains available.",
      "Repeated one-slot growth adds 1 + 2 + … + (n−1) copies when each expansion moves the array.",
    ],
  },
  {
    id: "stacks-queues",
    week: "9–10",
    idea: "Undo needs the most recent edit first. A print queue needs the oldest waiting job first. Both store a sequence, but the removal rule changes the behavior of the whole system.",
    theory: `A stack is last in, first out. Append and pop at one end. A queue is first in, first out. Add at the back and remove from the front. A deque supports operations at both ends. In Python use list.append and list.pop for a stack or collections.deque with popleft for a queue.
To implement a queue using stacks, send arrivals to an incoming stack. When an item is requested and the outgoing stack is empty, pop every incoming item onto outgoing. Reversal puts the oldest on top. Requests made while outgoing still contains items must leave incoming alone.`,
    proof:
      "Read outgoing from top to bottom, followed by incoming from bottom to top. That sequence is exactly the queue. Transferring an entire incoming stack into an empty outgoing stack leaves the sequence unchanged. Removing the outgoing top therefore returns the oldest waiting item.",
    trap: "Moving new arrivals onto a nonempty outgoing stack places them ahead of older items. Also avoid list.pop(0) in a long queue, since each removal shifts every remaining entry.",
    task: "Implement solve(ops) with two stacks. Nonzero integers arrive. A zero requests removal. Return all removed values in order, recording None on an empty request.",
    pseudo:
      "push arrivals onto incoming|on removal, if outgoing empty|  while incoming, move its top to outgoing|pop outgoing or report empty",
    python: `def solve(ops):
    incoming, outgoing, result = [], [], []
    for x in ops:
        if x:
            incoming.append(x)
        else:
            if not outgoing:
                while incoming:
                    outgoing.append(incoming.pop())
            result.append(outgoing.pop() if outgoing else None)
    return result`,
    tests: `assert solve([2, 9, 0, 4, 0, 0]) == [2, 9, 4]
assert solve([0]) == [None]`,
    cost: [
      "Θ(m) total",
      "O(m)",
      "Over m commands, each value is pushed into incoming, transferred at most once and popped at most once from outgoing. The two stacks together hold at most m items. A single removal can take linear time.",
    ],
    input: "4 8 0 6 0 0",
    format: "Enter arrivals and zeros for removals. The row shows logical queue order, front first.",
    example:
      "The first request transfers 8 and then 4. Once 4 leaves, 8 is still waiting in outgoing. When 6 arrives it must wait behind 8, even though it sits on a different stack.",
    trace: (a, add) => {
      const incoming: number[] = [],
        out: number[] = [],
        removed: (number | string)[] = []
      for (const x of a) {
        if (x) incoming.push(x)
        else {
          add(
            2,
            "Check outgoing",
            out.length
              ? "Its top is already the oldest arrival. Moving new arrivals here would put them ahead of older ones."
              : incoming.length
                ? "Outgoing is empty. Transfer one item at a time to reverse the order."
                : "Both stacks are empty. There is no item to return.",
            { incoming: incoming.join(", ") || "∅", outgoing: out.join(", ") || "∅" },
            [...out].reverse().concat(incoming),
          )
          if (!out.length) {
            while (incoming.length) {
              const moved = incoming.pop()!
              out.push(moved)
              add(
                3,
                "Transfer " + moved,
                incoming.length
                  ? "The popped value is newer than the values still in incoming. Put older values above it before removing anything."
                  : "The oldest arrival is finally at the top of outgoing.",
                { incoming: incoming.join(", ") || "∅", outgoing: out.join(", "), top: moved },
                [...incoming, ...[...out].reverse()],
                [incoming.length],
              )
            }
          }
          removed.push(out.pop() ?? "None")
        }
        add(
          x ? 1 : 4,
          x ? "Enqueue " + x : "Dequeue",
          x
            ? "Push onto incoming without disturbing older values."
            : "Take the top of outgoing or report an empty queue.",
          {
            incoming: incoming.join(", ") || "∅",
            outgoing: out.join(", ") || "∅",
            removed: removed.join(", ") || "∅",
          },
          [...out].reverse().concat(incoming),
        )
      }
      return removed.join(", ") || "No removals"
    },
    claim: [
      "A queue implemented with two stacks must transfer on every removal.",
      false,
      "The outgoing stack already holds older items in their removal order. Transferring prematurely breaks that order.",
    ],
    predict: [
      "For 7, 8, 0, 9, 0, what does the second removal return?",
      "8",
      "Trace what remains after the first transfer.",
      "7 leaves first. The outgoing stack still holds 8 when 9 arrives in incoming.",
    ],
    choose: [
      "Which structure keeps a breadth-first search in increasing distance order?",
      "FIFO queue",
      "LIFO stack",
      "Earlier distance layers enter first and are expanded before newly discovered deeper vertices.",
      "A stack immediately follows a new discovery, which can take the search deep before exploring nearer alternatives.",
    ],
  },
  {
    id: "hash-maps",
    idea: "A set answers “have I seen this key?” A map also remembers something about it, such as a frequency or index. This lets a scan replace repeated searches of the earlier input with a direct question.",
    theory: `A hash function maps a key to a number used to choose a bucket or starting slot. Different keys may collide. A table resolves collisions with equality checks, using methods such as chaining or probing. Keeping the ratio of live entries to capacity controlled helps keep probe sequences short. Equal keys must hash consistently.
For a target sum t, when you see x the only partner value that could work is t−x. Store earlier positions in a dictionary keyed by value. A lookup gives both the existence of a partner and its index. For a count-only question store frequencies instead and add the number of matching earlier positions.`,
    proof:
      "At the start of iteration j, the dictionary holds a representative position for every value strictly before j. A hit gives i < j and a[i]+a[j]=t. Conversely, if any solution ends at j, its earlier value must have been stored before we reach j. Overwriting repeated values is safe for finding any one pair.",
    trap: "Recording x before querying its complement permits one occurrence of t/2 to match itself. A plain set also loses the positions needed for an index answer.",
    task: "Write solve(a, target) returning two different zero-based indices whose values add to target, or None. Return the first finishing pair and use the most recent earlier match.",
    pseudo:
      "positions ← empty map|for each index j and value x|  look up target−x and return on a hit|  remember j under x|return none",
    python: `def solve(a, target):
    positions = {}
    for j, x in enumerate(a):
        need = target - x
        if need in positions:
            return positions[need], j
        positions[x] = j
    return None`,
    tests: `assert solve([4], 8) is None
assert solve([4, 4], 8) == (0, 1)
assert solve([-2, 6], 4) == (0, 1)`,
    cost: [
      "Expected O(n)",
      "O(n)",
      "At most n constant-expected-time dictionary operations of each type are needed for machine integers with well-distributed hashes. A distinct input can store n keys. Severe collision patterns can make total work quadratic.",
    ],
    input: "10 4 3 8 6",
    format: "Target first, then the array. The row excludes the target.",
    example:
      "With target 10, the first value asks for 6. It is absent, so record index zero under 4. The next two values also miss. When 6 appears, the earlier 4 can be retrieved without rescanning.",
    trace: ([t, ...a], add) => {
      need(!!a.length, "Include an array after the target.")
      const m = new Map<number, number>()
      for (const [j, x] of a.entries()) {
        const i = m.get(t - x)
        if (i !== undefined) {
          add(
            3,
            "Pair found",
            "The complement was stored at a strictly earlier position.",
            { target: t, need: t - x, i, j },
            a,
            [i, j],
          )
          return i + ", " + j
        }
        m.set(x, j)
        add(
          4,
          "Miss · store index",
          "The complement is absent. Make this index available to later values.",
          { j, need: t - x, positions: [...m].map(([k, v]) => k + "→" + v).join(" ") },
          a,
          [j],
        )
      }
      return "None"
    },
    claim: [
      "Two different keys with the same hash must represent the same dictionary entry.",
      false,
      "Collisions guide lookup to the same starting location. Key equality still distinguishes the entries.",
    ],
    predict: [
      "For target 10 and array [4, 4, 1, 6], which earlier index pairs with the 6?",
      "1",
      "Track which entry gets overwritten.",
      "The second 4 replaces index 0 with 1. At j=3 the complement is 4, so the lookup yields index 1.",
    ],
    choose: [
      "Count every index pair summing to a target, including duplicates. What should the map remember?",
      "Frequency of each earlier value",
      "Only its most recent index",
      "A new value contributes as many pairs as there are previous occurrences of its complement.",
      "The last index is enough to find one pair, but collapses multiple valid earlier partners.",
    ],
  },
  {
    id: "two-pointers",
    idea: "A sorted row gives you information about many candidates at once. Combine the smallest and largest remaining values. If even that largest partner is too small for the left value, there is no reason to try its other partners.",
    theory: `Place left at index zero and right at n−1. The interval between them is inclusive. Compare the two endpoint values’ sum to the target. Increase left on a shortfall and decrease right on an excess. Stop when the indices meet, since the same item cannot be used twice.
This is one of several pointer patterns. Reversing a sequence moves both ends on each swap. Removing duplicates from sorted data uses two forward pointers, one reading and one marking the next output slot. In each pattern name what has already been settled outside the active region.`,
    proof:
      "Maintain that any remaining valid pair has both indices in the current interval. When the sum is too small, all other partners of the left endpoint are no larger than the right endpoint. None can work. The mirror argument eliminates the right endpoint when the sum is too large. Each miss shortens the interval by one.",
    trap: "Negative numbers are fine. Unsorted input breaks the elimination argument. Sorting first adds time and can lose original indices unless each value travels with its index.",
    task: "Implement solve(a, target) for a nondecreasing array of integers. Return a pair of distinct zero-based indices, or None. Use no lookup table.",
    pseudo:
      "left ← 0, right ← last|while left < right|  return indices on equality|  advance left if low, otherwise retreat right",
    python: `def solve(a, target):
    left, right = 0, len(a) - 1
    while left < right:
        total = a[left] + a[right]
        if total == target:
            return left, right
        if total < target:
            left += 1
        else:
            right -= 1
    return None`,
    tests: `assert solve([-4, 1, 2, 5], 3) == (1, 2)
assert solve([5], 10) is None
assert solve([5, 5], 10) == (0, 1)`,
    cost: [
      "O(n)",
      "Θ(1)",
      "Each failed comparison shrinks the interval by one. There are at most n−1 comparisons, each using two indices and a sum. An immediate hit costs constant time.",
    ],
    input: "7 1 3 4 5 9",
    format: "Target, then at least two values in ascending order. Ties are allowed.",
    example:
      "Start with 1 and 9. The sum is too large even with the smallest available left value, so eliminate 9. Now 1 and 5 are too small. Move only the left pointer and continue.",
    trace: ([target, ...a], add) => {
      need(
        a.length >= 2 && a.every((v, i) => !i || v >= a[i - 1]),
        "Supply a target followed by at least two sorted numbers.",
      )
      let l = 0,
        r = a.length - 1
      while (l < r) {
        const sum = a[l] + a[r]
        add(
          sum === target ? 3 : 4,
          sum === target ? "Found" : sum < target ? "Eliminate left" : "Eliminate right",
          sum === target
            ? "The two indices are distinct and meet the target."
            : sum < target
              ? "Even the largest partner is too small for this left endpoint."
              : "Even the smallest partner is too large for this right endpoint.",
          { left: l, right: r, sum, target },
          a,
          [l, r],
        )
        if (sum === target) return l + ", " + r
        if (sum < target) l++
        else r--
      }
      return "None"
    },
    claim: [
      "A sorted array can contain negatives without invalidating this search.",
      true,
      "The proof uses the order of partner values. Adding a fixed negative value preserves that order.",
    ],
    predict: [
      "For [1, 3, 6, 10] and target 9, how many sum comparisons occur through the hit?",
      "3",
      "Write down the endpoint sums.",
      "11 removes 10. Then 7 removes 1. Finally 3+6 hits on comparison three.",
    ],
    choose: [
      "A sorted array must be searched for a pair under a constant-memory limit. Which technique fits?",
      "Inward pointers",
      "A map of previously visited items",
      "Ordering justifies eliminating an entire row of candidate pairs per move.",
      "A map can solve the problem but could store a distinct key per element, violating the memory limit.",
    ],
  },
  {
    id: "sliding-windows",
    idea: "A substring is a contiguous stretch of characters. Instead of restarting at every possible beginning, keep one valid stretch and extend its right edge. When a duplicate arrives, discard only as much of the left end as necessary.",
    theory: `For a fixed-length window, subtract the departing value and add the arriving one. A variable-length window needs a rule for restoring validity. Here the goal is the longest substring containing no repeated character. Remember the latest index of each character in a dictionary.
At right endpoint r, a previous occurrence at p inside the window forces the new left boundary past p. If p is already outside, the boundary must stay put. Use left = max(left, p+1). Record r, then measure the inclusive width r−left+1. Python iterates Unicode code points, which can differ from displayed symbols.`,
    proof:
      "Before appending, all characters in the active window are distinct. Only the new character can introduce a repetition. Moving just beyond its previous position restores uniqueness while keeping the longest possible valid suffix. Every substring has an ending position, so the maximum over these suffixes is globally optimal.",
    trap: "Blindly setting left to p+1 can move it backward. For sum-based windows, shrinking when a sum is too large needs a monotonicity argument. Negative values can bring an oversized sum back down.",
    task: "Implement solve(text) to return the length of the longest substring with no repeated characters. Treat case and punctuation as significant.",
    pseudo:
      "left ← best ← 0|for each character at r|  skip its previous occurrence if still inside|  update latest position and best width",
    python: `def solve(text):
    last = {}
    left = best = 0
    for r, char in enumerate(text):
        left = max(left, last.get(char, -1) + 1)
        last[char] = r
        best = max(best, r - left + 1)
    return best`,
    tests: `assert solve("abba") == 2
assert solve("pwwkew") == 3
assert solve("") == 0`,
    cost: [
      "Expected Θ(n)",
      "O(min(n, alphabet size))",
      "Each index is examined once and performs a constant number of expected-constant-time dictionary operations. The table remembers at most one position per distinct character. No substrings need to be copied.",
    ],
    input: "abbac",
    text: true,
    format: "Enter 1–16 non-space characters. Highlighting shows the current valid window.",
    example:
      "The second b forces left to index 2. The next a last appeared at index 0. That old a is outside the active window, so left must stay at 2. The final c lets the valid suffix grow again.",
    trace: (_, add, s) => {
      const a = Array.from(s)
      need(a.length <= 16 && !/\s/.test(s), "Use up to 16 non-space characters.")
      const m = new Map<string, number>()
      let left = 0,
        best = 0
      a.forEach((x, r) => {
        const prev = m.get(x) ?? -1,
          old = left
        left = Math.max(left, prev + 1)
        m.set(x, r)
        best = Math.max(best, r - left + 1)
        add(
          old === left ? 4 : 3,
          old === left ? "Extend" : "Skip duplicate",
          old === left
            ? "No matching character lies in the previous window."
            : "Starting after the previous match restores uniqueness.",
          { left, right: r, previous: prev, width: r - left + 1, best },
          a,
          Array.from({ length: r - left + 1 }, (_, i) => i + left),
        )
      })
      return best
    },
    claim: [
      "When a character repeats, its old index plus one is always the new left boundary.",
      false,
      "On abba, the final a was last seen at zero, but left has already reached two. Moving back would reintroduce both b characters.",
    ],
    predict: [
      "For text dvdf, what is the longest unique substring length?",
      "3",
      "When d repeats, keep the v.",
      "The second d pushes left just past the first d. The window vdf is valid and has length three.",
    ],
    choose: [
      "Find the longest contiguous span with at most two distinct symbols. What state is needed to shrink it?",
      "Counts of symbols in the window",
      "A set from which each outgoing symbol is deleted",
      "Decrement its count and remove a symbol only when the last copy leaves.",
      "Removing the first of several copies falsely reports that the symbol is gone.",
    ],
  },
  {
    id: "prefix-sums",
    idea: "A bank statement with running balances lets you recover a week’s net change using just two balances. Prefix sums apply the same idea to any array, paying for one scan so later range questions are cheap.",
    theory: `Let P[i] store the total of the first i values, ending just before index i. Start P[0] at zero. The new entry after reading a[i] is P[i+1] = P[i] + a[i]. There are n+1 entries for n values.
For a half-open range [l, r), subtract P[l] from P[r]. An inclusive right endpoint needs r+1 instead. A related pattern counts target-sum subarrays by counting earlier prefixes equal to current total minus target. Seed the count for total zero with one, so ranges starting at index zero are included.`,
    proof:
      "Expand P[r] into two adjacent sums, one before l and the other from l through r−1. The first is exactly P[l]. Subtraction cancels it even when some values are negative. Taking l=r therefore returns zero without a special case.",
    trap: "This representation is cheap to query but costly to update. Changing a[i] affects every prefix after i. For many interleaved updates and queries consider a Fenwick tree.",
    task: "Write solve(a, ranges) to return a list of sums for valid half-open ranges. Include empty ranges. Build the prefix array just once.",
    pseudo: "P ← [0]|append previous total + x for each x|for each (l,r) output P[r] − P[l]",
    python: `def solve(a, ranges):
    p = [0]
    for x in a:
        p.append(p[-1] + x)
    return [p[r] - p[l] for l, r in ranges]`,
    tests: `assert solve([5, -2, 4], [(0, 2), (1, 3)]) == [3, 2]
assert solve([], [(0, 0)]) == [0]`,
    cost: [
      "Θ(n + q)",
      "Θ(n) excluding output",
      "Building n+1 entries costs linear time and space. Each of q queries takes two reads and a subtraction. Returning q answers adds Θ(q) output storage.",
    ],
    input: "1 4 5 -2 7 3",
    format: "First enter l and r, then array values. The row shows prefix totals, not input values.",
    example:
      "We want indices 1 through 3. The first prefix entry is a sentinel zero. The last total includes the initial 5, so subtract the first one-item prefix. Notice how the negative entry decreases the running total.",
    trace: ([l, r, ...a], add) => {
      need(a.length > 0 && l >= 0 && l <= r && r <= a.length, "Use 0 ≤ l ≤ r ≤ array length.")
      const p = [0]
      a.forEach((x, i) => {
        p.push(p[i] + x)
        add(
          2,
          "Extend prefix",
          "Add the next value to the total before it.",
          { i, x, total: p[i + 1] },
          p,
          [i + 1],
        )
      })
      add(
        3,
        "Subtract",
        "The first l values appear in both totals and cancel.",
        { l, r, difference: p[r] - p[l] },
        p,
        [l, r],
      )
      return p[r] - p[l]
    },
    claim: [
      "A negative array entry invalidates prefix subtraction.",
      false,
      "Cancellation is an algebraic identity. It does not require the running totals to increase.",
    ],
    predict: [
      "For [3, −1, 8, 2], what is the sum over [1, 3)?",
      "7",
      "Index 3 is excluded.",
      "P[3]=10 and P[1]=3. The difference is 7, the sum of −1 and 8.",
    ],
    choose: [
      "A fixed ledger receives thousands of range-sum queries. Which approach gives constant query time?",
      "Precompute prefix totals",
      "Sum each slice on demand",
      "Two prefix reads are enough after a single scan.",
      "Summing a slice must visit each requested value and may allocate a temporary copy.",
    ],
  },
  {
    id: "linked-lists",
    idea: "A linked list stores the path to the next item instead of storing neighbors in adjacent array slots. The head is your entry point. If you overwrite the only reference to a suffix, the rest of the list becomes unreachable from that head.",
    theory: `A singly linked node stores a value and a next reference. The last reference is None. Once you have the predecessor, insertion or deletion after it changes a constant number of links. Locating that predecessor may itself take a scan. A doubly linked list stores a second link for going backward.
Reverse in place with two moving references. prev is the head of the reversed part and cur is the first untouched node. Save the successor before redirecting cur.next. Then advance both references. In a separate cycle-detection problem, two cursors moving one and two links per round eventually meet inside a cycle because their relative distance changes by one modulo its length.`,
    proof:
      "Initially the reversed prefix is empty. Each iteration removes one node from the original suffix and attaches it in front of the reversed prefix. Saving the successor preserves access to every other node. For an acyclic list the suffix shrinks to zero, leaving prev as the new head.",
    trap: "Comparing node values is not the same as comparing identities. Two distinct nodes may both store 4. A cycle detector must compare references. The reversal below assumes there is no cycle.",
    task: "Implement solve(head) to reverse an acyclic singly linked list by changing links and returning the new head. Do not allocate replacement nodes.",
    pseudo:
      "prev ← null|while head exists|  save head.next|  point head.next to prev|  advance prev and head|return prev",
    python: `class Node:
    def __init__(self, value, nxt=None):
        self.value, self.next = value, nxt

def solve(head):
    prev = None
    while head is not None:
        nxt = head.next
        head.next = prev
        prev, head = head, nxt
    return prev`,
    tests: `a = Node(1, Node(2))
b = solve(a)
assert b.value == 2 and b.next is a and a.next is None
assert solve(None) is None`,
    cost: [
      "Θ(n)",
      "Θ(1)",
      "Every node is visited once. Three references suffice regardless of list length. A recursive implementation would also need up to n pending calls.",
    ],
    input: "8 3 8 1",
    format:
      "Enter node values from head to tail. Each cell shows value → next node index. ∅ ends a chain.",
    example:
      "Index 0 and index 2 both hold 8 but represent different nodes. First detach node 0 by making its next link empty. Then make node 1 point to node 0. Track saved indices instead of relying on values.",
    trace: (a, add) => {
      const next = a.map((_, i) => (i + 1 < a.length ? i + 1 : -1))
      let prev = -1
      const label = (i: number) => (i < 0 ? "∅" : i)
      const links = () => a.map((x, j) => x + "→" + label(next[j]))
      let head = 0
      add(
        1,
        "Start with no reversed nodes",
        "Point prev at the empty list. The original head is still available.",
        { prev: "∅", head },
        links(),
        [head],
      )
      while (head !== -1) {
        add(
          2,
          "Check the current head",
          "This node belongs to the untouched suffix. Its outgoing link is about to change.",
          { head, prev: label(prev) },
          links(),
          [head],
        )
        const saved = next[head]
        add(
          3,
          "Save the successor",
          "Remember where to continue. Overwriting the link first would lose access to the remaining nodes.",
          { head, prev: label(prev), saved: label(saved) },
          links(),
          [head, saved],
        )
        next[head] = prev
        add(
          4,
          "Reverse link " + head,
          "This node now leads into the reversed prefix. The saved index still reaches the untouched suffix.",
          { head, prev: label(prev), saved: label(saved) },
          links(),
          [head, prev],
        )
        prev = head
        head = saved
        add(
          5,
          "Advance both references",
          "Move the prefix head onto the node just reversed. Continue from the saved successor.",
          { head: label(head), prev },
          links(),
          [head, prev],
        )
      }
      add(
        6,
        "Return the new head",
        "No untouched node remains. Following prev visits every original node in reverse order.",
        { prev, head: "∅" },
        links(),
        [prev],
      )
      return "Head at index " + prev
    },
    claim: [
      "Deleting a known successor of a known node in a singly linked list needs a full scan.",
      false,
      "With the predecessor in hand, assign its next pointer to its successor’s next. Searching for the predecessor is a separate cost.",
    ],
    predict: [
      "Reverse 9 → 3 → 6 → 4. After two iterations, what value does prev hold at its node?",
      "3",
      "Each processed node becomes the new prefix head.",
      "After one iteration prev is 9. After two it is 3 with next pointing to 9. The untouched suffix starts at 6.",
    ],
    choose: [
      "Detect a cycle without modifying nodes or allocating a visited set. Which method works?",
      "Fast and slow references",
      "Compare adjacent values",
      "Once inside a cycle the faster reference gains one position per round until they meet.",
      "A cycle can contain distinct values, and adjacent equal values can occur in a perfectly acyclic list.",
    ],
  },
  {
    id: "monotonic",
    level: "Intermediate",
    idea: "To find the next warmer day for each temperature, keep a stack of days still waiting. A warmer reading resolves several pending days at once. To find the maximum in a moving window, keep only readings that still have a chance to win.",
    theory: `For next strictly greater, keep unresolved indices with nonincreasing values. When a new value exceeds the top, pop that index and assign the new position as its first greater neighbor. Repeat until the top is at least as large. Push the new index.
For sliding maxima, a deque adds an expiry rule. Drop indices left of the window from the front. From the back remove values no greater than the newcomer. Append the new index. The front is now the largest remaining value. Removing old equal values is safe for the maximum value since the newer copy expires later.`,
    proof:
      "An earlier smaller value is dominated by the newcomer in every future window containing both. By the time the newer one expires the older one is already gone. Thus no discarded index is needed. The remaining indices increase in position and decrease in value, so the first one maximizes the current window.",
    trap: "Store indices rather than bare values to know exactly when an item expires. Equality handling depends on the question. Equal temperatures do not resolve a strictly warmer-day query.",
    task: "Implement solve(a, k) returning the maximum of every consecutive k-item window for 1 ≤ k ≤ n. Use a deque of candidate indices.",
    pseudo:
      "expire indices ≤ i−k from front|pop smaller or equal values from back|append i|when window full emit value at front",
    python: `from collections import deque

def solve(a, k):
    q, result = deque(), []
    for i, x in enumerate(a):
        while q and q[0] <= i-k:
            q.popleft()
        while q and a[q[-1]] <= x:
            q.pop()
        q.append(i)
        if i >= k-1:
            result.append(a[q[0]])
    return result`,
    tests: `assert solve([5, 2, 3, 1], 2) == [5, 3, 3]
assert solve([2, 2], 1) == [2, 2]`,
    cost: [
      "Θ(n)",
      "O(k) excluding output",
      "Every index enters once and can leave only once, from either end. Thus both while loops together perform at most n removals. Only indices inside the current window survive.",
    ],
    input: "3 5 2 4 1 6",
    format: "Window length first, then the values. Highlights show candidate indices.",
    example:
      "When 4 arrives, index 1 holding 2 can never win again, but the earlier 5 is still larger. A step later the 5 expires, making 4 the next maximum. Separate expiry from domination.",
    trace: ([k, ...a], add) => {
      need(k >= 1 && k <= a.length, "Choose k between 1 and the number of values.")
      const q: number[] = [],
        result: number[] = []
      a.forEach((x, i) => {
        while (q.length && q[0] <= i - k) {
          q.shift()
          add(1, "Expire front", "This index is now outside the window.", { i, k }, a, q)
        }
        while (q.length && a[q[q.length - 1]] <= x) {
          q.pop()
          add(
            2,
            "Drop dominated index",
            "The incoming item is at least as large and expires later.",
            { i, x },
            a,
            q,
          )
        }
        q.push(i)
        if (i >= k - 1) result.push(a[q[0]])
        add(
          3,
          "Add candidate",
          "The largest live candidate is at the front. Emit only for a full window.",
          { i, deque: q.join(", "), maxima: result.join(", ") || "—" },
          a,
          q,
        )
      })
      return result.join(", ")
    },
    claim: [
      "An inner loop that pops many candidates on one iteration forces a quadratic total.",
      false,
      "Those candidates cannot be popped again. Charge each removal to its one earlier insertion.",
    ],
    predict: [
      "For k=3 and [9, 4, 5, 2], what is the second window maximum?",
      "5",
      "Index zero expires.",
      "The second window is [4,5,2]. The 9 has expired and 5 dominates 4, leaving 5 at the front.",
    ],
    choose: [
      "Which structure supports expiring old candidates and discarding dominated new ones?",
      "A deque of indices",
      "A stack with access only to the newest end",
      "The oldest candidate expires at the front while smaller candidates leave from the back.",
      "A single stack can resolve next-greater queries but cannot efficiently evict the oldest bottom entry.",
    ],
  },
]
