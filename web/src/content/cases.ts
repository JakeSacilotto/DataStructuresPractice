// These comparisons describe the exact task in each set of notes.
// A distribution is needed only when the operation count varies.
export const cases: Record<string, string> = {
  growth:
    "Fix n. Reordering the input cannot change any loop bound, so best, mean and worst counts coincide. For n = 5 the row lengths are 4, 3, 2, 1, 0. Doubling n to 10 changes 10 visits to 45, close to the fourfold increase predicted for large n.",
  recurrences:
    "A fixed power of two determines the entire call tree. At n = 8 the counter visits four levels, each worth eight units including the leaves. At 16 it visits five. Input order cannot improve this. Materializing the tree instead of tracking one level would need space for 2n−1 nodes.",
  randomized:
    "Even if every draw is zero, there is only one replacement per item. If no later draw is zero, there is still a test per item. Best, expected and worst time are linear. With independent uniform draws, the expected number of writes is 1 + 1/2 + … + 1/n because item i replaces the current sample with probability 1/i.",
  amortized:
    "An empty removal takes constant time. After n pushes a request to remove n items pays for n pops at once. A sequence of m commands always reads m commands and charges each successful pop to an earlier push. The resulting constant amortized cost applies even to deliberately expensive sequences. An average for a single request would require probabilities for the stack height and command.",
  "cost-drills":
    "Two equal values at the front give a constant-time exit. Distinct keys force n membership tests, expected linear work with well-distributed hashes. With a duplicate guaranteed at a uniformly chosen second occurrence from positions 2 through n, the mean scan length is (n+2)/2. Severe collisions can turn a single lookup into a linear scan. Sorting first would trade early exit for ordered comparisons.",
  "dynamic-arrays":
    "Indexing and replacing one element each take constant time. Inserting at index i shifts n−i entries. With space available and i uniform from 0 to n this averages n/2 shifts, ranging from zero at the end to n at the front. Deleting the element at i shifts n−i−1 entries. Appends alone avoid these shifts, but the fifth append in the example still copies four references. A linked list avoids shifting if you already hold the predecessor.",
  "stacks-queues":
    "A stack push or pop at the list end costs constant amortized time. For a queue request, a ready outgoing top gives a constant-time removal. Requesting the first removal after n arrivals forces n transfers. Alternating arrivals and requests keeps each transfer short. The mix determines the average latency, while the amortized guarantee covers every mix. A deque supports direct operations at both ends.",
  "hash-maps":
    "Two complementary values at the start stop the scan after two reads. With no pair, every value is checked, yielding linear expected work with good hashing. A lookup and insertion each cost expected constant time under that model but can inspect a linear number of colliding entries. The scan length also depends on where a solution occurs. A sorted array instead allows two moving indices with no table.",
  "two-pointers":
    "On [1, 3, 6, 9], target 10 succeeds on the first check. Target 20 pushes the left index right three times. In general a miss uses n−1 probes. An average depends on the distribution of inputs and targets. If half of requests miss, at least half pay for n−1 probes, so the average is linear. Sorting first adds a separate sorting cost.",
  "sliding-windows":
    'Both "aaaa" and "abcd" require four reads. The first keeps one dictionary entry, the second four. The number of index updates varies but never exceeds n. With well-distributed hashes this is linear for any input pattern. Adversarial collisions can require a scan of the stored alphabet per operation. A direct index table avoids that risk for a small fixed alphabet.',
  "prefix-sums":
    "The empty interval and the entire array take exactly two prefix reads each. All queries have the same asymptotic cost. Replacing one value can change every later prefix, from one update at the end to n at the beginning. Uniform update positions average (n+1)/2 changed entries. For frequent edits a Fenwick tree trades constant queries for logarithmic queries and updates.",
  "linked-lists":
    "Reversal always changes n links, even when all stored values are equal. For a separate lookup by position the first item takes one visit, the last n and a uniform valid index averages (n+1)/2. Inserting after a known node saves that search. A packed array instead gives constant-time indexing but may shift a whole suffix on insertion.",
  monotonic:
    "On a decreasing run the deque can hold all k candidates. On increasing values it usually holds one. A large value after a falling run can remove Θ(k) candidates at once. Every sequence still costs Θ(n), hence constant amortized work per arrival, regardless of distribution. Rescanning each full window would cost Θ((n−k+1)k).",
  quicksort:
    "The code selects one rank using the last key as pivot. A first partition that lands on k stops after n−1 comparisons. On increasing input, selecting the smallest repeatedly discards just the last key. For a uniformly random permutation of distinct keys each pivot rank is uniform, giving linear expected selection work. Repeated equal keys can defeat this two-way split. Three-way partitioning groups equals. Full quicksort does both recursive calls and can use linear stack space on bad splits.",
  heapsort:
    "If every key ties, each sift stops after one comparison and the whole sort is linear for this implementation. Uniformly random permutations of distinct keys take Θ(n log n) on average. Distinguishing n! equally likely orders requires at least log₂(n!) average binary decisions, matching the heap upper bound. Unlike merge sort, heap swaps can reverse equal records.",
  "sorting-bounds":
    "At fixed n and key range k the best, average and worst orders agree. Even if all n keys equal 999, the code initializes and scans 1,000 bins. A million possible keys and ten records favor a comparison sort. Many records with a tiny range favor counting. The range, not the number of distinct keys actually seen, controls the bins.",
  "binary-search":
    "For eight values, a target below every entry leaves lengths 8, 4, 2, 1, 0. One above every entry leaves 8, 3, 1, 0. The two paths differ by one comparison. Even an equal middle key cannot end this lower-bound search because earlier duplicates may exist. Best, average and worst time all grow logarithmically. A membership-only search can stop immediately on equality.",
  intervals:
    "Already ordered starts allow Python’s adaptive sort to identify one run in linear time. Uniformly shuffled distinct starts need Θ(n log n) comparisons on average and some inputs cost that much in the worst case. Once sorted, both disjoint intervals and fully nested intervals need n visits, but their outputs contain n ranges and one range respectively.",
  bst: "Search may hit the root immediately. A strict successor search continues until a missing link, which can be one step away. In a chain of increasing keys, a query above every key visits all n. In a balanced tree a uniform successful search takes logarithmic time on average. Ordinary insertion and deletion also follow one or two paths, with linear worst case unless balance is maintained.",
  "red-black":
    "For the complete-tree checker, a red root fails before recursion starts. A black root causes both subtrees to be visited even when one is invalid. Thus the best is constant and worst is linear. With equally probable root colors the average remains linear. The visualizer also checks every stored node after each teaching step. That extra work is separate from the cost of updating a tree.",
  heaps:
    "A key greater than its parent needs no swaps. A new global minimum rises one edge per level. The average depends on the arrival distribution. Repeated increasing keys need no climbs, while decreasing keys force every climb to the root. Reading the minimum costs one access. Removing it can cost up to logarithmic time. Finding an arbitrary key can require scanning all leaves.",
  "disjoint-sets":
    "Initially each label costs one write. Looking up a label and testing equality are constant-time operations. A redundant union changes nothing. Joining two equal halves updates n/2 labels. Repeated equal-size joins give about n/2 relabels at each of log₂ n levels. Adding singletons to one group costs one relabel each. The order of unions therefore matters more than a single typical cost.",
  tries:
    "Insert a length-L word by following or creating L links. Search for a missing first letter stops after one dictionary lookup. A shared prefix of length L requires all L, even on a miss. Mean work depends on common prefix lengths and hashing. A hash set also processes the word to form a hash but cannot directly walk a prefix to its completions.",
  "top-k":
    "After filling k positions, every score below the threshold costs one comparison. Rising scores keep replacing the minimum, which can force logarithmic repairs. Under a uniform arrival order with distinct scores, item i beyond the first k enters the winners with probability k/i. Sum those probabilities to estimate replacements. Retaining all n scores for a final sort uses more space when k is small.",
  "union-find":
    "A root lookup or a redundant union of roots can take constant time. Joining equal-size trees can produce a deepest path of logarithmic length before compression. Path halving shortens later walks through those ancestors. One expensive walk does not contradict the near-constant amortized guarantee. The average for a single lookup depends on the earlier queries.",
  "divide-conquer":
    "The same splits happen even when the first item already determines the answer. Every input of a fixed length has the same call count. At n = 8 there are eight leaves and seven internal calls but only four simultaneous frames. An iterative scan can remove the stack if no larger divide-and-conquer computation needs those subresults.",
  "dynamic-programming":
    "Changing prices can change the first cut chosen, but every candidate is still tested. At length four the table tries 1 + 2 + 3 + 4 = 10 cuts. Best, average and worst fill costs agree. Storing the chosen first cut per length adds linear space and makes reconstruction possible without repeating the search.",
  greedy:
    "For meetings supplied in finish order the adaptive sort and scan are linear. Uniformly shuffled distinct finish times need Θ(n log n) comparisons on average, also the worst order of growth. Whether all meetings overlap or none do, the scan still tests every meeting. The selected output size changes from one to n.",
  "stable-matching":
    "If all first choices differ, n proposals suffice. If everyone ranks receivers in the same order, the successive receivers get n, n−1, …, 1 proposals, a quadratic total. Average proposal counts require a model of preferences. Without the supplied inverse ranks, searching a receiver’s list on every comparison could cost another factor of n.",
  backtracking:
    "Target zero returns immediately. A target larger than the sum of all positive entries never triggers either early success or overshoot, exposing every subset. The average depends on target size and value order. A table indexed by remaining target can reuse repeated states when the target is a small integer.",
  "grid-dp":
    "Identical strings and strings with no common character both fill m × n cells. The update rule changes but the number of cells does not, so all three time cases agree. A full table costs Θ(mn) space and makes it easier to trace a common subsequence backward. The rolling row keeps only what the next cell needs.",
  traversals:
    "With adjacency lists already supplied, an isolated source costs Θ(V) to initialize distances but examines no edges. A connected graph forces all 2E neighbor checks. The work is Θ(V + reached edge entries). An average requires a distribution of source components. A depth-first traversal visits the same reachable set but does not guarantee shortest unweighted distances.",
  mst: "Even a tree input goes through edge sorting in this implementation. Equal ordering work need not mean equal find costs. A star whose edges arrive already ordered can use short root walks and a linear adaptive sort. Uniformly shuffled distinct weights cost Θ(E log E) comparisons on average to sort. In dense graphs an alternative grows the tree from a vertex and avoids ordering all edges.",
  "shortest-paths":
    "For a chain ordered away from the source, one scan spreads every distance and the next confirms no change. Reverse that edge order and each pass can reveal only one more vertex. This ranges from Θ(V + E) to Θ(V + VE). An average needs an edge-order and weight model. Nonnegative weights permit Dijkstra to settle vertices more directly.",
  flow: "With no source-to-sink path, initialization and one failed search suffice. A single high-capacity path may also deliver all F units at once. Many separate unit paths force many searches. The F-dependent upper bound can therefore overestimate the work. An average based on F alone ignores the arrangement of the paths.",
  topological:
    "An initial directed cycle may leave no vertex ready. Even then all edges have already been read to build the counts. For a chain, every removal releases exactly one new vertex. For isolated vertices all are ready immediately. All patterns cost linear time in vertices plus edges, with different peak queue sizes.",
  "grid-bfs":
    "A blocked map and a completely open map require the same initial scan. All shapes of a given area therefore have linear best, mean and worst time in that area. Making every cell a source fills the entire queue immediately. A single central source instead expands in layers.",
  "p-np":
    "After the size and distinctness checks, the first missing edge can stop the pair scan immediately. A valid certificate requires all k(k−1)/2 lookups. A distribution over candidate certificates is needed for the average. Guessing every k-element subset would repeat this check up to n choose k times.",
  reductions:
    "The matrix method visits every pair even for an empty graph. A complete graph produces an empty complement and an empty graph produces every possible edge. Time for fixed n and m does not depend on their order. Sparse input alone cannot guarantee a small explicit output.",
  approximation:
    "All edges are read even if the first selected pair already covers the entire graph. A star selects just two vertices, while disjoint edges require both endpoints of each edge. The size of the answer changes, but all cases still initialize V flags and visit E edges.",
}
