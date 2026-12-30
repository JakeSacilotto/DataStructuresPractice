# Curriculum inventory

The local collection has **41 PDFs**. The weekly material is strongest on analysis, proofs, algorithm design, sorting, and graphs. A second path should teach how to recognize a problem pattern, implement it under constraints, and test the result.

## Evidence and limits

| Local group | PDFs | PDF pages | What it provides |
| --- | ---: | ---: | --- |
| Weekly files | 30 | 983 | Lecture slides with annotations, diagrams, pseudocode, proofs, exercises, and incremental traces |
| Midterms folder | 9 | 79 | Four review documents, four problem-set or solution files, and one short practice document |
| Textbooks | 2 | 2,176 | A required text and a complementary design reference |
| **Total** | **41** | **3,238** | Page counts include repeated steps in slide sequences |

The inventory uses local filenames, extracted headings, outlines, examples, and selected passages. Week numbers follow filenames because some internal slide labels differ. Several formulas and handwritten annotations extract poorly. Check the relevant original pages visually before developing an individual proof, example, or answer. This is a topic map, not a verification of every solution.

## CMPT 307 weekly coverage

The second column gives the suffixes after each week number in the filenames. For example, week 2 with suffix 3 identifies `week2-3.pdf`. Repeated examples can become a single lesson with multiple playback steps.

| Week | Files | Substantive coverage | Suggested original activity |
| ---: | --- | --- | --- |
| 1 | 1, 2 | Computation model, asymptotic upper and lower bounds, tight bounds, stable matching, Gale–Shapley and termination | Find a blocking pair and trace how a proposal changes the matching |
| 2 | 1, 2, 3 | Matching implementation and efficiency, divide and conquer, merge sort, substitution, recursion trees, master theorem | Sum work by recursion level and check whether the theorem applies |
| 3 | 1, 2, 3 | Matrix multiplication and Strassen, binary search tree traversal, search, successor, insert and delete, red-black properties, rotations and insertion | Delete a two-child node, then predict an insertion repair in a separate tree |
| 4 | 2 | Red-black height bound, black height, insertion correctness, deletion and repair | Locate the first invariant violation after an update |
| 5 | 1, 2 | Hiring and indicator variables, random permutations, partitioning, randomized quicksort, order statistics and randomized selection | Compare partitions for different pivots, then discard the side that cannot contain rank k |
| 6 | 1, 2, 3 | Heapify, heap construction, heapsort, comparison lower bounds, stability, extra space, counting, radix and bucket sorts | Sort tagged duplicates and check whether equal keys retain their order |
| 7 | 1, 2 | Dynamic programming, rod cutting, memoization, bottom-up tables, solution reconstruction, matrix-chain multiplication | Reveal repeated subproblems, then recover a sequence of cuts |
| 8 | 1, 2, 3 | Matrix-chain ordering, optimal substructure, overlapping subproblems, greedy choice, knapsack variants, activity selection | Construct a counterexample to a greedy rule and explain which assumption fails |
| 9 | 1, 2, 3 | Greedy correctness, aggregate, accounting and potential methods, stack operations, resizing tables, linked-list disjoint sets and weighted union | Track actual and amortized work across several array expansions |
| 10 | 1, 2 | Adjacency lists and matrices, BFS, DFS, path reconstruction, discovery and finish times, edge types, spanning trees, cuts and safe edges | Predict the queue or DFS timestamps before advancing a traversal |
| 11 | 1, 2, 3 | Kruskal, relaxation, Bellman–Ford, Dijkstra, all-pairs paths via matrices and Floyd–Warshall, flow networks, cuts and residual edges | Choose a shortest-path method from the edge constraints and justify it |
| 12 | 1, 2, 3 | Ford–Fulkerson, max-flow/min-cut, decidability, P, NP, NP-hardness and completeness, verification, reductions, satisfiability, clique and vertex-cover approximation | Update a residual graph or check the direction of a reduction |

Only the second week 4 file is present. The numbering alone does not establish a missing lesson. No standalone programming projects, runnable test suites, or lecture recordings were found in the folder.

## Review and practice

| Local material | Pages | Study use |
| --- | ---: | --- |
| Midterm 1 | 11 | Growth rates, stable matching, merge sort and recurrence review |
| Midterm 2 | 18 | Red-black tree proofs, probability, selection, heaps and sorting comparisons |
| Midterm 3 | 1 | Brief dynamic programming and rod-cutting review |
| Midterm 4 | 23 | Graph representations, traversals, spanning trees and shortest paths |
| Problem set 1 | 3 | Bounds, matching, recurrences and trees. No separate solution file found |
| Problem set 2 and solutions | 3 + 8 | Heaps, selection, tree properties, probability and expected-cost reasoning |
| Problem set 3 solutions | 10 | Dynamic programming, greedy design, amortized analysis and disjoint sets. No separate question file found |
| Practice | 2 | Coin-change recurrence and implementing queue operations with stacks |

The four numbered midterm documents appear to be review notes. Do not assume they are past exam papers. Use the types of reasoning they emphasize to design fresh questions.

## Reference reading

The week 1 reading list identifies **Introduction to Algorithms**, fourth edition, by Cormen, Leiserson, Rivest and Stein (1,312 PDF pages) as the required text and **Algorithm Design** by Kleinberg and Tardos (864 PDF pages) as the reference. Use the first to check definitions, invariants and bounds, and the second for modeling, design strategies and proof techniques. A chapter's presence in either book does not establish lecture coverage.

## Proposed interview supplements

These are recommendations for the second path. Some foundations occur in the notes or textbooks. The additions below describe what to teach beyond the depth observed in weekly files.

| Priority | Connection to existing material | Additional practice |
| --- | --- | --- |
| First | Arrays occur throughout sorting and resizing. Hash tables appear in matching | Arrays and strings, maps and sets, frequency counts, prefix sums, two pointers, fixed and variable sliding windows |
| First | Binary search appears in recurrence examples | Exact match, first and last valid positions, half-open intervals, binary search over a feasible answer |
| First | Lists support disjoint sets. Stacks and queues occur in analysis, traversal and practice | Pointer reversal, fast and slow pointers, cycle detection, deques, monotonic stacks and queues |
| Next | Tree operations and heaps are established topics | Path and ancestor problems, level-order traversal, serialization, tries, top-k, two heaps and k-way merge |
| Next | Traversals, Kruskal and linked-list sets are covered | Grid search, multi-source BFS, topological ordering, dependency cycles, union-find forests with rank and path compression |
| Next | Recursion, greedy choice and dynamic programming are covered | Backtracking with pruning, interval merging, subsequences, grid DP, state compression and reconstructing answers |
| Later | Extends the core structures | Bit manipulation, cache design using a map and linked list, streaming queries and mixed timed interviews |

For each pattern, ask the learner to identify a constraint, propose a baseline, improve it, state an invariant, and test edge cases. Include a nearby case where the pattern fails. For example, a sum-based window that shrinks whenever the target is exceeded can miss a later solution when negative numbers are allowed.

See [the development plan](development-plan.md) for how both paths share navigation, content and progress.
