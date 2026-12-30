import { type Unit, requireInput as need } from "./unit"
export const analysis: Unit[] = [
  {
    id: "growth",
    week: "1",
    idea: "If you double a guest list, checking each name takes twice as many checks. Introducing every pair takes roughly four times as many. Growth rates tell us which design will still be usable next year, independently of the speed of today’s machine.",
    theory: `Start by naming the input size n and the unit of work. In a word RAM model, indexing an array, comparing machine-sized keys and adding bounded counters cost constant time. Reading an entire string does not. Fix a case, such as the worst time among inputs of length n, before trying to bound it.
For nonnegative costs, f is O(g) if there are constants c > 0 and n₀ such that f(n) ≤ c g(n) whenever n ≥ n₀. Ω reverses that inequality. Θ needs both bounds, possibly with different constants. These symbols describe inequalities, not best versus worst cases. Little-o describes strict asymptotic domination. For positive g, f/g tending to zero suffices.
In increasing order, common rates are constant, logarithmic, linear, n log n, quadratic and exponential. Changing a logarithm’s base changes a constant factor. Adding a second independent input m is different. Two scans take Θ(n + m) unless a relationship between their sizes is known.`,
    proof:
      "Consider comparing each pair just once. With n items, the first has n−1 partners, the second has n−2, and the last has none. Pair the increasing sum with its reverse to get twice the sum equal to n(n−1). For n ≥ 2, n²/4 ≤ n(n−1)/2 ≤ n²/2. Those constants prove a tight quadratic bound.",
    trap: "Two loops do not automatically multiply. Consecutive loops add. Nested loops require summing the actual inner lengths. A tight bound also says nothing about which program wins on ten items.",
    task: "Implement solve(n) to count unordered pairs of distinct indices by visiting each pair once. Assume n is nonnegative. Explain how the closed form improves on enumeration if only the count matters.",
    pseudo:
      "count ← 0|for i from 0 through n−1|  for j from i+1 through n−1|    increment count|return count",
    python: `def solve(n):
    count = 0
    for i in range(n):
        for j in range(i + 1, n):
            count += 1
    return count`,
    tests: `assert solve(0) == 0
assert solve(5) == 10
assert solve(8) == 8 * 7 // 2`,
    cost: [
      "Θ(n²)",
      "Θ(1)",
      "The enumeration makes exactly n(n−1)/2 increments. Only two indices and a counter are live. Python ranges do not build a list. Computing n*(n−1)//2 directly takes constant word operations when the product fits.",
    ],
    input: "4",
    format: "One list length from 1 to 12. Highlighted indices form the current pair.",
    example:
      "Imagine four teams playing once against each other. Team 0 plays three matches. Team 1 has already played team 0, so it adds only two. The final new pairing is between teams 2 and 3. Look for the triangular pattern.",
    trace: ([n, ...rest], add) => {
      need(!rest.length && n > 0 && n <= 12, "Enter a length from 1 to 12.")
      let pairs = 0
      const row = Array.from({ length: n }, (_, i) => "T" + i)
      add(1, "Initialize", "No pair has been considered.", { pairs }, row)
      for (let i = 0; i < n; i++) {
        add(
          2,
          "Fix first index " + i,
          i === n - 1
            ? "There is no later partner. This final row contributes zero."
            : "Only later positions can form new pairs with this index.",
          { i, pairs, partners: n - i - 1 },
          row,
          [i],
        )
        for (let j = i + 1; j < n; j++) {
          add(
            3,
            "Choose partner " + j,
            "Start above i to exclude self-pairs and pairs previously counted.",
            { i, j, pairs },
            row,
            [i, j],
          )
          add(
            4,
            "Count a pair",
            "Keep j greater than i so the reverse ordering is never counted.",
            { i, j, pairs: ++pairs },
            row,
            [i, j],
          )
        }
      }
      add(
        5,
        "Return total",
        "Every pair has exactly one smaller index, so each was counted once.",
        { pairs },
        row,
      )
      return pairs
    },
    claim: [
      "If a runtime is Θ(n), it is also O(n²).",
      true,
      "An upper bound may be loose. For n ≥ 1, any constant multiple of n is bounded by the same multiple of n².",
    ],
    predict: [
      "How many new pairs are examined when the list grows from 6 to 7 items?",
      "6",
      "Count partners of just the new item.",
      "The original 15 pairs remain. Each old item can pair with the new one, making 21 in all. The increase is 6.",
    ],
    choose: [
      "A service needs only the number of possible handshakes among n people. How do you avoid visiting every pair?",
      "Compute n(n−1)/2",
      "List pairs in a set",
      "Each person has n−1 partners and every handshake is counted twice, so one division removes duplication.",
      "Deduplication still requires generating the pairs and storing quadratically many keys.",
    ],
  },
  {
    id: "recurrences",
    week: "2–3",
    level: "Intermediate",
    idea: "A recursive call hands work to smaller copies of the same problem. A recurrence is a bill that separates what the current call does itself from what it delegates. Counting just the number of levels misses how many calls share each level.",
    theory: `Write the stopping cost first. If one item needs constant work, T(1) = Θ(1). Then identify the number of subcalls, their sizes, and all the local work including copying. Two halves and a linear combine give T(n) = 2T(n/2) + n for a simplified model. A recursion tree turns that equation into rows of costs.
For T(n) = aT(n/b) + f(n), a ≥ 1 and b > 1 fixed, compare f with nᵖ where p = log_b a. When f is smaller by a polynomial factor, leaves dominate and the answer is Θ(nᵖ). For f = Θ(nᵖ), each level contributes the same order, giving Θ(nᵖ log n). When f is polynomially larger and a f(n/b) ≤ c f(n) eventually for c < 1, the root dominates and the answer is Θ(f).
These are common master theorem cases. A gap of only a logarithm need not fit them. For unbalanced branches or T(n−1), expand the sum or guess a bound and prove it by substitution. Always check the base case.`,
    proof:
      "Take n = 2ᵏ. At depth d there are 2ᵈ nodes of size n/2ᵈ, so a linear toll costs n in total. There are k internal levels and n leaves of cost one. Substituting T(n/2) = (n/2)(log₂ n−1 + 1) into the recurrence gives n(log₂ n + 1), and T(1) = 1 agrees.",
    trap: "Do not charge for slicing twice or ignore it entirely. A binary search that copies half the array at every call has a linear geometric sum of copying costs, even though it compares only logarithmically many keys.",
    task: "Write solve(n) to total the model cost for a power of two with unit leaf cost. Compute by levels rather than simulating every call.",
    pseudo:
      "start with one node of size n|add nodes × size to total|double node count and halve size|stop after counting size one",
    python: `def solve(n):
    assert n > 0 and n & (n - 1) == 0
    nodes, total = 1, 0
    while n:
        total += nodes * n
        nodes *= 2
        n //= 2
    return total`,
    tests: `assert solve(1) == 1
assert solve(8) == 32`,
    cost: [
      "Θ(log n) for the counter",
      "Θ(1)",
      "The counter compresses equal-sized calls into one row and halves the size each iteration. Its three variables occupy constant space. The algorithm it models instead does Θ(n log n) work and has logarithmic recursion depth.",
    ],
    input: "8",
    format: "One power of two from 1 to 64. Each cell represents one call and shows its size.",
    example:
      "One call of size eight becomes two calls of size four. At the third row you will see four calls of size two. Remember to charge the base cases once, not once per ancestor.",
    trace: ([n, ...r], add) => {
      need(!r.length && n > 0 && (n & (n - 1)) === 0, "Use a power of two up to 64.")
      let total = 0
      for (let nodes = 1; n >= 1; nodes *= 2, n /= 2) {
        const work = nodes * n
        total += work
        add(
          2,
          n === 1 ? "Count leaves" : "Charge this level",
          "Multiply identical call costs by the number of nodes on this level.",
          { nodes, size: n, work, total },
          Array(nodes).fill(n),
        )
      }
      return total
    },
    claim: [
      "The master theorem above applies directly to T(n)=T(n−1)+n.",
      false,
      "Subtracting one does not shrink by a fixed factor. Expanding gives n + (n−1) + … + 1, a quadratic sum.",
    ],
    predict: [
      "For T(n)=2T(n/2)+n with T(1)=1, what is T(4)?",
      "12",
      "Count the leaf row too.",
      "T(2)=2+2=4. Two such calls and the root toll of 4 give 12.",
    ],
    choose: [
      "A search checks one midpoint and recurses on just one half using indices. Which model fits?",
      "T(n/2) + Θ(1)",
      "2T(n/2) + Θ(1)",
      "Only one child is explored per level. Constant work repeated until size one gives Θ(log n).",
      "Two possible branches do not imply two calls. Visiting both would instead inspect linearly many nodes.",
    ],
  },
  {
    id: "randomized",
    week: "5",
    level: "Intermediate",
    idea: "Suppose a streaming service wants one uniformly chosen request without knowing how many will arrive. Keep a candidate. Every new request gets a smaller chance of replacing it. Early items get more opportunities to be replaced.",
    theory: `A randomized algorithm uses internal random choices. Its expected cost can be taken over those choices for a fixed input. Average-case analysis instead assumes a distribution of inputs. In a random permutation of distinct candidates, the chance that the ith is the best so far is 1/i by symmetry.
Let Xᵢ be 1 if a new record occurs, 0 otherwise. Its expectation is that probability. The expected number of records is the sum 1 + 1/2 + … + 1/n = Θ(log n). Linearity of expectation works even for dependent indicators. We borrow the same probabilities for a one-item reservoir sampler, which also works with repeated values because it samples positions.`,
    proof:
      "Assume every old position has chance 1/(i−1) of occupying the reservoir. At step i a fresh uniform draw replaces it with probability 1/i. Each old position therefore survives with probability (1/(i−1))((i−1)/i)=1/i. The first item enters with certainty, establishing the base case.",
    trap: "Replacing with probability one half on every step heavily favors recent items. A deterministic test draw sequence can demonstrate decisions, but it cannot establish that the underlying generator is uniform.",
    task: "Implement solve(stream, draw) to sample one item in a single pass, returning None for an empty stream. Supply random.randrange for draw in normal use. For tests, pass a function returning an index in [0, i).",
    pseudo:
      "candidate ← none|for item number i starting at 1|  draw one uniform integer in [0,i)|  replace candidate if draw is zero|return candidate",
    python: `def solve(stream, draw):
    pick = None
    for i, item in enumerate(stream, 1):
        if draw(i) == 0:
            pick = item
    return pick`,
    tests: `assert solve([], lambda i: 0) is None
assert solve([4, 7, 2], lambda i: i-1) == 4
assert solve([4, 7, 2], lambda i: 0) == 2`,
    cost: [
      "Θ(n)",
      "Θ(1)",
      "Every item causes one draw and one test, assuming a constant-time uniform draw. Only one item and a few counters survive. Expected replacements are logarithmic, but all n items must still be inspected.",
    ],
    input: "0 1 0 2",
    format: "Enter the draws for items numbered 1, 2, … . Draw i must lie between 0 and i−1.",
    example:
      "Request 1 enters immediately. Draw 1 for the second item keeps request 1. A zero at the third changes the candidate. The controls replay an exact sequence so you can reason about probability separately from a single outcome.",
    trace: (a, add) => {
      let pick = 0
      a.forEach((d, k) => {
        need(d >= 0 && d <= k, "Draw " + (k + 1) + " must be between 0 and " + k + ".")
        if (!d) pick = k + 1
        add(
          4,
          d ? "Keep" : "Replace",
          "Only one of the " + (k + 1) + " possible draws is zero.",
          { item: k + 1, draw: d, chance: "1/" + (k + 1), pick },
          a,
          [k],
        )
      })
      return pick
    },
    claim: [
      "Indicator variables must be independent before their expectations can be added.",
      false,
      "Linearity holds for any finite sum with finite expectations. Independence is needed for some product calculations instead.",
    ],
    predict: [
      "The draws for five requests are 0, 0, 2, 0, 4. Which request number survives?",
      "4",
      "Record the last zero.",
      "Requests 1, 2 and 4 replace the current candidate. The last draw is nonzero so 4 remains.",
    ],
    choose: [
      "How can a server choose one equally likely request from an unknown-length stream using constant storage?",
      "Replace on a 1/i event",
      "Always flip a fair coin",
      "A replacement probability of 1/i balances the earlier positions’ survival probabilities.",
      "The last item would have probability 1/2 regardless of how many requests were seen.",
    ],
  },
  {
    id: "amortized",
    week: "9",
    idea: "An editor may undo many actions with one command. That expensive command is possible only because earlier commands put actions on a stack. Amortized analysis spreads cost across the whole sequence, without assuming that users behave randomly.",
    theory: `Consider PUSH and MULTIPOP(k), which removes up to k items. Charge one unit of work per item moved, plus a constant overhead per command. With aggregate analysis each pushed item can be removed only once. For m commands starting empty, at most m pushes and m removals occur.
The accounting method charges each push two item credits. Spend one immediately and keep one on the item for its removal. The potential method expresses the same idea with Φ equal to stack size. Amortized charge = actual cost + Φafter − Φbefore. A push costs 1 + 1, while removing r items costs r − r. The fixed command overhead is added separately.`,
    proof:
      "Sum all the potential differences. Adjacent terms cancel, leaving just final potential minus initial potential. Initial potential is zero and final potential is nonnegative, so total amortized charge bounds actual work. If the stack starts full you must account for those initial credits.",
    trap: "A constant amortized bound is compatible with a single long delay. For a strict per-request latency target you must study the worst command separately.",
    task: "Implement solve(ops) for an initially empty stack. A positive integer pushes itself. A negative integer removes up to its magnitude. Return the total number of item moves, ignoring fixed overhead.",
    pseudo:
      "for each command|  push positive values and count one|  otherwise pop until empty or quota reached|return total moves",
    python: `def solve(ops):
    stack, moves = [], 0
    for x in ops:
        if x > 0:
            stack.append(x)
            moves += 1
        else:
            for _ in range(min(-x, len(stack))):
                stack.pop()
                moves += 1
    return moves`,
    tests: `assert solve([4, 5, -9]) == 4
assert solve([-3, 1, 2, -1]) == 3`,
    cost: [
      "Θ(m) total",
      "O(m)",
      "The outer loop reads m commands. All inner loops combined remove at most m items, assuming amortized constant list-end operations. At most m pushed items are live. A single multipop may still take Θ(m).",
    ],
    input: "4 2 6 -2 7 -9",
    format: "Positive values push. Negative values pop up to that many items. Zero does nothing.",
    example:
      "Three pushes bank three credits. Removing two items consumes two credits. After one more push, a request for nine pops can remove only the two remaining items. Compare actual moves to the accumulated charge.",
    trace: (a, add) => {
      const s: number[] = []
      let moves = 0,
        charge = 0
      for (const x of a) {
        add(
          1,
          "Read " + x,
          x > 0
            ? "A push pays one move and reserves one future pop."
            : "Remove at most " + -x + " items. Stop if the stack becomes empty.",
          { moves, charge, potential: s.length },
          s,
        )
        if (x > 0) {
          s.push(x)
          moves++
          charge += 2
          add(
            2,
            "Push " + x,
            "One unit pays for this write and the other becomes credit on the stack.",
            { moves, charge, potential: s.length },
            s,
            [s.length - 1],
          )
        } else {
          let remaining = -x
          while (remaining && s.length) {
            const item = s.pop()
            moves++
            remaining--
            add(
              3,
              "Pop " + item,
              "Use the credit saved on this item’s push. Actual moves increase while the total charge stays fixed.",
              { remaining, moves, charge, potential: s.length },
              s,
            )
          }
          if (remaining)
            add(
              3,
              "Stop early",
              "An empty stack cannot supply more items. The unused quota adds no moves.",
              { remaining, moves, charge, potential: s.length },
              s,
            )
        }
      }
      return moves
    },
    claim: [
      "A single multipop can take linear time even when the amortized cost per command is constant.",
      true,
      "First push m items, then remove all m. The last command does m moves, but across m+1 commands there are only 2m moves.",
    ],
    predict: [
      "Starting empty, execute 3, 8, −1, 5, −8. How many total item moves occur?",
      "6",
      "Count only successful pushes and removals.",
      "Three items enter. One leaves on the first pop and two on the final pop. Unused quota costs no item moves.",
    ],
    choose: [
      "How would you justify a bound for every possible sequence of undo commands?",
      "Charge each push for its future removal",
      "Assume undo sizes are uniformly random",
      "Each stored credit can pay for exactly one removal, regardless of the order.",
      "An input distribution gives an average, not a guarantee for every valid sequence.",
    ],
  },
  {
    id: "cost-drills",
    idea: "An interviewer asking about space usually wants the largest amount of additional storage alive at once. A loop that creates and drops a small object a million times can use far less peak memory than a single copy of a million elements.",
    theory: `Start with an explicit contract. Say whether you count the input, returned output, and call stack. Draw a timeline of allocations. A recursive function that passes indices has very different memory usage from one that copies a shorter suffix on every call.
Consider searching for a duplicate. Compare every pair to save memory, or remember the values already seen. A hash set trades extra storage for fast membership checks. State the hashing assumptions and distinguish the best early exit from the case where every value is distinct. Count the number of distinct keys, not the sum of the numeric values.`,
    proof:
      "Before index i the set contains exactly the values read at earlier positions. A hit proves there are two different occurrences. After a miss inserting the current value preserves the invariant. If all lookups miss, every position was the first occurrence of its value.",
    trap: "An early return does not make the worst case constant. Also count hidden copies. For instance, constructing a set from a slice allocates both the slice and the set.",
    task: "Write solve(a) to return True as soon as a repeated integer is encountered, without changing the input. Discuss the alternative when memory is scarce.",
    pseudo:
      "seen ← empty set|for x in input|  if x belongs to seen return true|  add x to seen|return false",
    python: `def solve(a):
    seen = set()
    for x in a:
        if x in seen:
            return True
        seen.add(x)
    return False`,
    tests: `assert solve([8, 3, 8])
assert not solve([])
assert not solve([1, 2, 3])`,
    cost: [
      "Expected O(n)",
      "O(n)",
      "At most n lookups and n insertions, each expected constant time for well-distributed word-sized keys. Distinct inputs force a full scan and n live keys. Pathological collisions can push the total to quadratic.",
    ],
    input: "5 2 9 2 7",
    format: "Enter an integer sequence. Each highlighted item is checked before it is stored.",
    example:
      "After the first three values, three keys are live. The fourth value is already among them. Nothing requires us to examine the fifth. Distinguish values inspected from values retained.",
    trace: (a, add) => {
      const s = new Set<number>()
      for (const [i, v] of a.entries()) {
        const found = s.has(v)
        if (!found) s.add(v)
        add(
          found ? 3 : 4,
          found ? "Duplicate" : "Remember " + v,
          found
            ? "The key was present before this index. Stop."
            : "A future copy can now be recognized.",
          { reads: i + 1, live: s.size, seen: [...s].join(", ") },
          a,
          [i],
        )
        if (found) return "True"
      }
      return "False"
    },
    claim: [
      "A recursive scan that uses one constant-size frame per element can consume linear stack space.",
      true,
      "Pending calls coexist until the base case returns. A loop using one index can avoid this cost.",
    ],
    predict: [
      "Scan [8, 6, 7, 6, 9]. How many distinct keys are stored at the early return?",
      "3",
      "Count occupied set entries, not reads.",
      "The set holds 8, 6 and 7. The fourth lookup hits 6 and the scan stops before 9.",
    ],
    choose: [
      "The input is already sorted and memory is tight. How should you detect duplicates?",
      "Compare adjacent values",
      "Build a hash set",
      "Equal keys occur in a contiguous run. A neighbor check is linear and uses constant additional memory.",
      "This works but stores up to n keys unnecessarily because the input order already groups duplicates.",
    ],
  },
]
