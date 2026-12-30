import {
  ChartNoAxesColumn,
  Braces,
  ArrowDownWideNarrow,
  Network,
  Lightbulb,
  Waypoints,
  Shapes,
} from "lucide-react"

export const sources = ["All topics", "CMPT 307", "Interview prep"] as const
export type Source = (typeof sources)[number]
export type Concept = {
  name: string
  guide: string
  source: Exclude<Source, "All topics">
  lesson: string
}
const course = (lesson: string, name: string, guide: string): Concept => ({
  name,
  guide,
  source: "CMPT 307",
  lesson,
})
const prep = (lesson: string, name: string, guide: string): Concept => ({
  lesson,
  name,
  guide,
  source: "Interview prep",
})

export const topics = [
  {
    id: "analysis",
    name: "Algorithm Analysis",
    icon: ChartNoAxesColumn,
    color: "purple",
    intro: "Compare the work algorithms do as their inputs grow.",
    concepts: [
      course(
        "complexity-lab",
        "Complexity lab",
        "Compare growth rates and trace exact operation counts. Practise interpreting loops, recurrences, stack space and amortized costs.",
      ),
      course(
        "growth",
        "Asymptotic notation",
        "Count operations in terms of input size. Big O bounds growth from above, Ω from below, and Θ from both sides. A linear scan is also O(n²), but Θ(n) is more informative.",
      ),
      course(
        "recurrences",
        "Recurrences",
        "Sketch a recursive call tree. Count the work across one level, then count the levels. Check the master theorem’s assumptions before using it.",
      ),
      course(
        "randomized",
        "Randomized algorithms",
        "Separate randomness in the algorithm from randomness in the input. A random pivot gives quicksort expected Θ(n log n) time even on a fixed input of distinct keys.",
      ),
      course(
        "amortized",
        "Amortized analysis",
        "A single array expansion is expensive. Doubling capacity makes the total copying across n appends linear. This guarantee needs no assumption about luck.",
      ),
      prep(
        "cost-drills",
        "Time & space drills",
        "State the input size, count how often the inner operation runs, then count the largest amount of simultaneously live extra memory. Include recursive stack frames.",
      ),
    ],
  },
  {
    id: "linear",
    name: "Arrays & Strings",
    icon: Braces,
    color: "teal",
    intro: "Choose how to store a sequence and what to remember as you scan it.",
    concepts: [
      course(
        "dynamic-arrays",
        "Dynamic arrays",
        "An index gives direct access. Inserting at the front shifts the remaining items. Appending avoids that shift, though a full array may need a larger buffer.",
      ),
      course(
        "stacks-queues",
        "Stacks & queues",
        "A stack removes the most recent addition. A queue removes the oldest. With two stacks, reverse the incoming stack only when the outgoing stack is empty.",
      ),
      prep(
        "hash-maps",
        "Hash maps & sets",
        "For a target pair sum, look up the complement before recording the current number. This prevents an item from matching itself.",
      ),
      prep(
        "two-pointers",
        "Two pointers",
        "On a sorted array, a pair sum below the target lets you discard the left endpoint. Even its largest remaining partner is too small.",
      ),
      prep(
        "sliding-windows",
        "Sliding windows",
        "For a substring with no repeated letters, advance the left boundary past the last occurrence of a duplicate. Never move it backward.",
      ),
      prep(
        "prefix-sums",
        "Prefix sums",
        "Store a leading zero and cumulative totals. The sum over indices [i, j) is the total before j minus the total before i.",
      ),
      prep(
        "linked-lists",
        "Linked lists",
        "Before reversing a link, save the next node. Keep references to the reversed prefix and untouched suffix. Fast and slow cursors can reveal a cycle.",
      ),
      prep(
        "monotonic",
        "Monotonic stacks & deques",
        "Keep unresolved indices on a stack for a next-greater-element scan. Each index enters and leaves at most once. Use a deque when indices also expire from the front.",
      ),
    ],
  },
  {
    id: "sorting",
    name: "Sorting & Searching",
    icon: ArrowDownWideNarrow,
    color: "blue",
    intro: "Use order to reduce the work of rearranging or finding data.",
    concepts: [
      course(
        "merge-sort",
        "Merge Sort",
        "Divide a sequence into halves, sort each half and merge the results in one pass.",
      ),
      course(
        "quicksort",
        "Quicksort & selection",
        "A partition puts smaller keys on one side of a pivot. To select a rank, visit only the side that contains it. To sort, visit both.",
      ),
      course(
        "heapsort",
        "Heapsort",
        "Build a max-heap, swap the root with the final active element and shrink the heap. Repair the root after each extraction.",
      ),
      course(
        "sorting-bounds",
        "Sorting lower bounds",
        "A comparison must distinguish between possible input orders. Counting, radix and bucket sorts exploit information beyond pairwise comparisons.",
      ),
      prep(
        "binary-search",
        "Binary search",
        "Keep the first valid position inside a shrinking interval. For a lower bound in a sorted array, discard the midpoint only when it is strictly below the target.",
      ),
      prep(
        "intervals",
        "Merging intervals",
        "Sort by start time. Compare the next start with the current end, and extend the end only if necessary. Decide whether touching endpoints overlap.",
      ),
    ],
  },
  {
    id: "trees",
    name: "Trees, Heaps & Sets",
    icon: Network,
    color: "orange",
    intro: "Preserve a useful relationship as values are inserted, removed or joined.",
    concepts: [
      course(
        "bst",
        "Binary search trees",
        "An in-order walk visits keys in sorted order. Deleting a node with two children can use its successor, the minimum key in its right subtree.",
      ),
      course(
        "red-black",
        "Red-black trees",
        "Rotations preserve in-order order. Color rules constrain the longest root-to-leaf path relative to the shortest, keeping the height logarithmic.",
      ),
      course(
        "heaps",
        "Heaps & priority queues",
        "A heap orders parents against children, not siblings. Only the root is guaranteed to be the highest-priority item.",
      ),
      course(
        "disjoint-sets",
        "Disjoint sets",
        "Track connected groups using one representative per set. In the linked-list version, attaching the smaller group to the larger limits how often representatives change.",
      ),
      prep(
        "tries",
        "Tries & tree paths",
        "Store one character per edge in a prefix tree. Mark complete words separately, since a valid word can also be a prefix.",
      ),
      prep(
        "top-k",
        "Top-k & two heaps",
        "Keep the largest k items in a min-heap of size k. For a running median, balance a max-heap of smaller items with a min-heap of larger items.",
      ),
      prep(
        "union-find",
        "Union-find forests",
        "Join roots by rank or size. During a lookup, redirect visited nodes toward the root so later queries follow shorter paths.",
      ),
    ],
  },
  {
    id: "design",
    name: "Algorithm Design",
    icon: Lightbulb,
    color: "pink",
    intro: "Select a strategy from the structure of the problem.",
    concepts: [
      course(
        "divide-conquer",
        "Divide & conquer",
        "Divide into independent subproblems and combine their answers. Strassen’s method saves a recursive matrix multiplication at the cost of extra additions.",
      ),
      course(
        "dynamic-programming",
        "Dynamic programming",
        "Define exactly what one table cell means. For rod cutting, fix the first cut and reuse the best value for the remaining length. Save the winning choice to reconstruct a solution.",
      ),
      course(
        "greedy",
        "Greedy algorithms",
        "A locally best choice needs a proof. In unweighted activity selection, exchanging the first chosen activity for the earliest finisher leaves at least as much room.",
      ),
      course(
        "stable-matching",
        "Stable matching",
        "A blocking pair would both prefer each other to their assigned partners. Track which proposals have already been tried to explain why the process ends.",
      ),
      prep(
        "backtracking",
        "Backtracking",
        "Make a choice, explore, then undo it before taking the next branch. Prune only when the partial solution cannot lead to a valid answer.",
      ),
      prep(
        "grid-dp",
        "Subsequences & grid DP",
        "Decide which previous states determine the current one. If only the previous row matters, consider a rolling buffer and check the update direction.",
      ),
    ],
  },
  {
    id: "graphs",
    name: "Graphs & Networks",
    icon: Waypoints,
    color: "indigo",
    intro: "Represent connections and reason about paths, connectivity and capacity.",
    concepts: [
      course(
        "traversals",
        "BFS & DFS",
        "Use adjacency lists to visit neighbors. BFS expands a queue in layers and finds shortest unweighted paths. DFS follows a branch until it must return.",
      ),
      course(
        "mst",
        "Minimum spanning trees",
        "Kruskal’s algorithm processes edges by increasing weight. Add an edge only if its endpoints belong to different components.",
      ),
      course(
        "shortest-paths",
        "Shortest paths",
        "Relax an edge when it improves a known distance. Dijkstra needs nonnegative weights. Bellman–Ford can detect reachable negative cycles. Floyd–Warshall handles all pairs.",
      ),
      course(
        "flow",
        "Maximum flow",
        "An augmenting path increases flow. Reverse residual edges let a later path undo part of an earlier choice. A matching cut capacity certifies optimality.",
      ),
      prep(
        "topological",
        "Topological ordering",
        "Queue all vertices with no incoming edges. Remove them and update the remaining counts. Leftover vertices indicate a directed cycle.",
      ),
      prep(
        "grid-bfs",
        "Grid & multi-source BFS",
        "Start the queue with every source at distance zero. The first visit to a cell gives its minimum number of unweighted moves from any source.",
      ),
    ],
  },
  {
    id: "complexity",
    name: "Computational Complexity",
    icon: Shapes,
    color: "rose",
    intro: "Ask how hard a problem is, independently of a particular solution.",
    concepts: [
      course(
        "p-np",
        "P & NP",
        "For decision problems, distinguish finding an answer in polynomial time from verifying a short witness for a yes answer in polynomial time.",
      ),
      course(
        "reductions",
        "Reductions & NP-completeness",
        "To show a new problem is NP-hard, transform instances of a known NP-hard problem into it while preserving yes and no answers. For NP-completeness also show membership in NP.",
      ),
      course(
        "approximation",
        "Approximation algorithms",
        "A maximal matching supplies a lower bound on vertex cover size. Taking both endpoints of every matched edge covers all edges using at most twice the optimum.",
      ),
    ],
  },
]
export function filterTopics(source: Source) {
  return topics
    .map((t) => ({
      ...t,
      concepts: t.concepts.filter((c) => source === "All topics" || c.source === source),
    }))
    .filter((t) => t.concepts.length)
}
