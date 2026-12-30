import type { Question } from "./questions"
// Prompt, expected state after each operation, and the reasoning to show after submission.
const drills: Record<string, [string, string, string]> = {
  growth: [
    "For five teams, give the number of NEW pairs contributed by each team in order, including the final team.",
    "4 3 2 1 0",
    "Only pair with later indices. Each successive team has one fewer eligible partner. These rows sum to 10.",
  ],
  recurrences: [
    "Starting with one size-16 call, trace the number of calls at each level when every non-leaf splits in two down to size one.",
    "1 2 4 8 16",
    "Each parent makes two children. The last level has 16 calls of size one. The number of calls doubles even though total size per level stays constant.",
  ],
  randomized: [
    "Record the selected request number after each draw in 0, 1, 2, 0, 3. Start numbering at one.",
    "1 1 1 4 4",
    "A zero selects the incoming request. The two nonzero draws keep request 1. Request 4 then survives the last draw.",
  ],
  amortized: [
    "For stack commands 3, 2, −1, 4, −8, enter the potential (stack size) after each command.",
    "1 2 1 2 0",
    "A push increases potential by one. A removal decreases it by the actual number removed, so the final request consumes two credits.",
  ],
  "cost-drills": [
    "Trace the number of live set entries after each lookup and possible insertion in [3, 9, 8, 9].",
    "1 2 3 3",
    "The first three items are new. The fourth is a hit, so the algorithm returns without allocating a fourth entry.",
  ],
  "dynamic-arrays": [
    "Starting with capacity 1, give capacity after each of six appends.",
    "1 2 4 4 8 8",
    "Growth happens just before appends 2, 3 and 5. A full table does not expand until an additional slot is requested.",
  ],
  "stacks-queues": [
    "Give the outputs in order for commands 3, 1, 0, 2, 0, 4, 0, 0. Zero removes from the queue.",
    "3 1 2 4",
    "The first reversal leaves 1 waiting behind 3. Incoming 2 cannot bypass 1. A second reversal supplies 2 before 4.",
  ],
  "hash-maps": [
    "For target 7 and [3, 6, 5, 1], trace the requested complement on each lookup, including the hit.",
    "4 1 2 6",
    "Subtract each incoming value from 7. On the final lookup the earlier 6 satisfies the request.",
  ],
  "two-pointers": [
    "For sorted [1, 2, 5, 9] with target 7, give the endpoint sums through the hit.",
    "10 6 7",
    "10 eliminates the right endpoint. 6 eliminates the left. The remaining pair 2 and 5 sums to 7.",
  ],
  "sliding-windows": [
    "For text abbac, give the zero-based left boundary after each character.",
    "0 0 2 2 2",
    "The second b forces left past index 1. The old a lies outside that window, so left cannot move back.",
  ],
  "prefix-sums": [
    "Build every prefix entry for [4, −6, 1, 8], including the sentinel.",
    "0 4 -2 -1 7",
    "Start at zero and add exactly one item per step. Prefix entries can decrease or become negative.",
  ],
  "linked-lists": [
    "Starting at 6 → 4 → 8, give the value at prev after each reversal iteration.",
    "6 4 8",
    "Each iteration moves the current node to the front of the reversed prefix. prev follows original traversal order.",
  ],
  monotonic: [
    "For [6, 2, 4, 1, 7] and width 3, give all full-window maxima.",
    "6 4 7",
    "4 removes 2 but not 6. Then 6 expires. The final 7 dominates all remaining candidates.",
  ],
  quicksort: [
    "Use the last pivot 4 on [5, 1, 3, 7, 4]. Give the boundary b after each of the four scan comparisons, starting b at 0.",
    "0 1 2 2",
    "5 stays on the larger side. Moving 1 and 3 increments b twice. 7 leaves it unchanged.",
  ],
  heapsort: [
    "For max-heap [9, 7, 6, 1, 3], enter the entire array after one extraction and repair, including the frozen suffix.",
    "7 3 6 1 9",
    "Exchange 3 with 9. Promote 7, the larger child. The displaced 3 already dominates 1.",
  ],
  "sorting-bounds": [
    "Count [2, 0, 3, 2, 0]. Give the frequency bins for keys 0 through 3.",
    "2 0 2 1",
    "Two zeros, no ones, two twos and one three. Their counts sum to the input length.",
  ],
  "binary-search": [
    "For target 4 in [1, 3, 4, 4, 8, 9], give the midpoint indices inspected by lower bound, in order.",
    "3 1 2",
    "With [0,6), mid 3 lowers hi to 3. Mid 1 raises lo to 2. Mid 2 lowers hi to 2 and the boundaries meet.",
  ],
  intervals: [
    "For [0,6], [2,3], [5,8], [9,11] give the end of the active merged range after each input.",
    "6 6 8 11",
    "Containment preserves 6, overlap extends it to 8, and the gap opens a new interval ending at 11.",
  ],
  bst: [
    "Insert 8, 4, 12, 10, 9. List the keys inspected when searching for the strict successor of 8.",
    "8 12 10 9",
    "Equality goes right. Each larger candidate then sends the search left to look for an improvement.",
  ],
  "red-black": [
    "For BRR in level order, list the returned counts for left child, right child, then root. Include NIL.",
    "1 1 2",
    "Each red child inherits a NIL count of one. The black root adds one to the common child count.",
  ],
  heaps: [
    "Insert 6, 9, 4, 1 into an empty min-heap. Give the root after each insertion.",
    "6 6 4 1",
    "9 stays below 6. Then 4 moves one level and 1 moves two levels to become the minimum.",
  ],
  "disjoint-sets": [
    "For 5 singletons, trace the remaining number of groups after edges 0–1, 2–3, 1–2, 3–0.",
    "4 3 2 2",
    "Only the first three pairs join different components. The last edge stays inside the component containing 0 through 3.",
  ],
  tries: [
    "Insert car, cat, car, card. Give the total number of non-root nodes after each insertion.",
    "3 4 4 5",
    "The second word adds only t. The duplicate adds no node. The last word extends car with d.",
  ],
  "top-k": [
    "Keep the largest two items of 7, 3, 6, 1, 9. Give the cutoff after each arrival starting with the second.",
    "3 6 6 7",
    "The pairs retained are {3,7}, {6,7}, {6,7}, {7,9}. Their minima are the cutoffs.",
  ],
  "union-find": [
    "For four vertices, record cumulative redundant-edge counts after 0–1, 1–0, 2–3, 1–2, 0–3.",
    "0 1 1 1 2",
    "Only the second and final edges find equal roots. A repeated connection is counted without changing components.",
  ],
  "divide-conquer": [
    "For [4, 9, 5, 7] list the three combine results in left-first recursive order.",
    "9 7 9",
    "Take the maximum in the first pair, then the second pair, then compare the two winners.",
  ],
  "dynamic-programming": [
    "Prices are 2, 6, 7, 9. List best revenues for lengths 1 through 4.",
    "2 6 8 12",
    "For length 3 take 1+2 for 8. For length 4 the two length-two pieces earn 12.",
  ],
  greedy: [
    "For [0,2), [1,3), [2,5), [4,6), trace the room’s next free time after each candidate.",
    "2 2 5 5",
    "Accept the first and third meetings. Conflicts do not change the end of the last accepted meeting.",
  ],
  "stable-matching": [
    "With applicant lists 01 01 and mentor lists 10 01, list the applicant IDs making proposals in queue order.",
    "0 1 0",
    "Applicant 0 starts. Applicant 1 takes mentor 0, returning applicant 0 to the queue for mentor 1.",
  ],
  backtracking: [
    "For [4, 2, 3] with target 5, give the remainders after the first two take decisions and after undoing the second take.",
    "1 -1 1",
    "Taking 4 leaves 1, taking 2 overshoots, and undoing it restores the parent remainder 1.",
  ],
  "grid-dp": [
    "For strings AB and ACB, enter the final DP row including its leading zero.",
    "0 1 1 2",
    "Against empty the answer is zero. A matches, C adds nothing and B extends the common subsequence to AB.",
  ],
  traversals: [
    "BFS from 0 on edges 0–2, 2–1, 1–3. Give distances in vertex order 0 through 3.",
    "0 2 1 3",
    "Visit order is 0, 2, 1, 3. Index the result by vertex ID, not by visit position.",
  ],
  mst: [
    "For edges 0–1 at 1, 1–2 at 2, 0–2 at 3 and 2–3 at 4, give the running Kruskal weight after each edge.",
    "1 3 3 7",
    "The third edge closes a cycle and adds nothing. The last connects the remaining vertex.",
  ],
  "shortest-paths": [
    "From vertex 0, scan 1→2 at 2, 0→1 at 3, 0→2 at 8 in order. Give d[2] after each of the first two full passes.",
    "8 5",
    "The first relaxation cannot use an unknown d[1]. The next pass uses d[1]=3 and improves 8 to 5.",
  ],
  flow: [
    "Before augmenting, the three forward residuals along the path are 6, 4, 7. Give all three forward residuals after a maximal push.",
    "2 0 3",
    "The bottleneck is four. Subtract four along every forward edge and add four to each reverse edge.",
  ],
  topological: [
    "Process edges 0→2, 1→2, 2→3. Trace in-degree of vertex 2 initially, after 0 is emitted and after 1 is emitted.",
    "2 1 0",
    "Both prerequisites must be removed. The second decrement makes 2 ready.",
  ],
  "grid-bfs": [
    "For the row S...S, give the distance at every cell from left to right.",
    "0 1 2 1 0",
    "Sources start at zero, adjacent cells take one move and the middle is two moves from either source.",
  ],
  "p-np": [
    "For a valid clique witness, give cumulative pair checks after verifying the first 1, 2, 3 and 4 members.",
    "0 1 3 6",
    "Each new vertex adds a check against every earlier one, so increments are 0, 1, 2 and 3.",
  ],
  reductions: [
    "For n=7, give the corresponding vertex-cover budgets for clique targets 2, 4 and 6.",
    "5 3 1",
    "Transform k to n−k. Requiring a larger independent set leaves fewer vertices available to cover the complement.",
  ],
  approximation: [
    "Scan 0–1, 1–2, 2–3, 3–4. Give the selected cover size after each edge.",
    "2 2 4 4",
    "The first and third edges have two unmarked endpoints. The others already touch the cover.",
  ],
}
export function traceQuestion(id: string): Question {
  const [prompt, expected, why] = drills[id]
  return {
    id: "trace",
    level: "Hard",
    kind: "Step-by-step trace",
    prompt,
    expected,
    answer: 0,
    choices: [],
    why: [why],
    hint: "Write one state per requested step. Keep the value unchanged if a step does no work.",
  }
}
