# DataStructuresPractice development plan

**Status — core library available, teaching review in progress.** See [the README](../README.md) for setup and [the course inventory](curriculum.md) for source coverage. The original sidebar concepts are accessible. The stronger completion requirements in [AGENTS.md](../AGENTS.md) apply to existing and new work.

## Current learning library

| Topic group | CMPT 307 lessons | Interview lessons | Total |
| --- | ---: | ---: | ---: |
| Algorithm Analysis | 5 | 1 | 6 |
| Arrays & Strings | 2 | 6 | 8 |
| Sorting & Searching | 4 | 2 | 6 |
| Trees, Heaps & Sets | 4 | 3 | 7 |
| Algorithm Design | 4 | 2 | 6 |
| Graphs & Networks | 4 | 2 | 6 |
| Computational Complexity | 3 | 0 | 3 |
| **Available** | **26** | **16** | **42** |

Each lesson includes a focused implementation and editable trace. Nine companion examples bring the total to 51 Python examples. The shortest-path lesson lets learners switch between Bellman–Ford, Dijkstra and Floyd–Warshall. Other comparisons include BFS and DFS, stacks and queues, quickselect and quicksort, next greater and window maximum, top-k and running median, rod cutting and matrix chains, and activity selection and 0/1 knapsack.

### Teaching depth

- The complexity lab connects course analysis to interview drills. It includes a seven-curve comparison, exact counts for seven experiments, recursion tree and live stack views, prediction feedback, amortized copying, recurrence analysis and ten graded questions. The instrumentation stores snapshots and has its own memory cost, excluded from the algorithms being analyzed.
- The shared visualizer supports generated and custom examples, reversible playback, speed, step explanations, highlighted pseudocode and comparison with the preceding state. Detailed traces include pair enumeration, multi-pop, array growth, queue transfers, list reversal, partitioning, heap comparisons, lower-bound search, BFS neighbor checks and Bellman–Ford passes.
- Red-black updates use an ordered set with unique keys, black NIL leaves, both orientations of three insertion and four deletion repair cases, distinct color and rotation steps, relationship labels and invariant checks. The independent Python checker still targets a complete tree. Test the update trace against set contents, reconstructed black heights and all fourteen case presets.
- All standard lessons have input-sensitive complexity discussions. Guided practice offers progressive hints and independent mode defers assistance. The site saves the selection with the lesson.

The dashboard sums lessons studied and distinct attempted questions from the registry and IndexedDB. A studied lesson requires all three study sections and all distinct graded questions, independent of accuracy. The 220 graded questions include multiple choice, true/false, typed output and step sequences. All 42 modules also offer an ungraded Python draft with hints, tests and a reference solution. A study checkmark describes learner activity. Content remains under review until the full lesson meets the teaching and testing requirements.

Checks cover every original concept and lesson route, the supplied Python assertions, trace results, repeated attempts, custom input, narrow layouts, local storage, profile export and the private-file boundary. The build separates authored curriculum data from framework and application code.

Next, audit remaining traces against each pseudocode decision, especially companion algorithms, heap deletion, graph residual updates and DP table changes. Expand predictions and misconception-specific hints, and check edge cases against independent references before promoting individual lessons. AVL insertion and deletion need their own balanced-tree module. Randomized review, spaced repetition, code execution, timed interviews, mastery recommendations and importing progress remain future work.

Phase 1 uses typed React content components for the interactive notes, local CSS and a typed lesson registry. Markdown rendering, KaTeX, a coding editor and progress import can wait until their planned use cases arrive. The app already supports exporting a local JSON record.

## Start with one complete lesson

Build **merge sort** first. It connects week 2 analysis to week 6 questions about stability and space. It needs only an array, two cursors and a recursion trace. One lesson can test the experience end to end before investing in a full content library.

1. Open the lesson directly from the sidebar. Show a short intuitive explanation followed by the precise merge precondition and result.
2. Split `[7a, 2, 7b, 4]`, where the letters identify equal keys. Ask which 7 should be emitted first when merging the sorted halves. Let the learner step backward, replay or change the input.
3. Connect the cursor positions to pseudocode. After k items have been emitted, the output must contain the first k items of the stable merge of both halves. Show why taking the left item on ties preserves this invariant.
4. Derive the running time by summing work per level. For the standard implementation that always merges using a shared buffer, distinguish Θ(n log n) time, Θ(n) buffer space and Θ(log n) stack depth.
5. Ask an original complexity question, explain each choice, and offer a retry. Bookmark the lesson, reload, and resume with the attempt and position intact.

## Recommended stack

| Responsibility | Choice | Reason |
| --- | --- | --- |
| App | React, strict TypeScript, Vite, npm | One local client with reusable lesson controls and typed content. Keep the first release free of backend setup |
| Navigation and presentation | React Router, semantic HTML, CSS Modules and shared CSS variables | Link directly to a topic or activity and keep typography, layout and focus states consistent |
| Content | Local Markdown for prose, typed TypeScript records for activities and metadata, KaTeX for math | Write notes independently of UI code. Validate cross-links and render formulas locally |
| Visuals | SVG and HTML driven by pure TypeScript trace functions | Arrays, trees, graphs and tables need different renderers but can share playback and keyboard controls |
| Storage | IndexedDB through Dexie, versioned JSON export and import | Store attempts, bookmarks, review dates and drafts locally. Support migrations and a user-controlled backup |
| Testing | Vitest, React Testing Library, Playwright, TypeScript checks and ESLint | Test algorithms and study logic independently, then verify browser interactions and persistence |
| Challenge editing, later | CodeMirror with JavaScript as the proposed first language | Add editor support only when the challenge workflow is ready. Keep problem statements and test data language-independent |

Use free packages installed locally and commit the lockfile. Bundle fonts, math assets and other runtime dependencies locally. A local server should be enough to study without network access after setup. Defer accounts, sync, hosting, server databases and service workers until there is a specific need.

## Curriculum and navigation

Open to the last lesson or an introductory topic on a fresh profile. Keep a compact search field and collapsible topic groups in the sidebar. Show the active lesson, its prerequisites, progress and next action. Put practice, due cards, bookmarks and progress within easy reach. Use a readable main column with wider space available for diagrams. Collapse the sidebar on small screens.

| Sidebar group | Shared concepts and course material | Interview extensions |
| --- | --- | --- |
| Analysis and foundations | Growth rates, correctness, recurrence solving, probability, amortization | Complexity drills on real code and input constraints |
| Arrays, strings and linear structures | Dynamic tables, stack costs, queue examples | Hashing, pointers, windows, prefix sums, linked lists and deques |
| Searching, sorting and selection | Divide and conquer, merge sort, quicksort, heapsort, linear sorts, selection | Binary search boundaries, intervals and top-k |
| Trees, heaps and sets | BSTs, red-black trees, heaps, disjoint sets | Tries, ancestors, two heaps and optimized union-find |
| Algorithm design | Stable matching, matrix multiplication, dynamic programming and greedy proofs | Backtracking, subsequences and state design |
| Graphs and networks | Traversal, spanning trees, shortest paths, maximum flow | Grids, dependency ordering and multi-source traversal |
| Computational complexity | Verification, reductions, NP-completeness and approximation | Recognizing infeasible exact approaches and discussing trade-offs |

Use one topic library with ordered paths. **CMPT 307** follows the available weeks and links to review checkpoints. **Interview prep** starts with complexity, arrays, hashing and search, then uses the [priority list](curriculum.md#proposed-interview-supplements). Allow either path to open the same lesson. Label extensions on the lesson or activity where they begin. A future course adds a path and any new material it needs.

## Proposed architecture

The following layout describes future files. Keep the npm project and web server rooted in `web/`, a sibling of the private folder.

```text
web/
  src/
    app/              routes, layout, search and path selection
    content/          authored lessons, manifests, practice banks and paths
    algorithms/       pure implementations and trace event types
    visualizers/      shared playback and structure-specific renderers
    study/            grading, scheduling and progress calculations
    features/         lesson, practice, review, challenge and progress views
    storage/          repository interface, IndexedDB, migrations and backups
    ui/               shared accessible controls and theme
  tests/              integration, browser and build checks
```

**Content model.** Give each topic, lesson, question, card and challenge a permanent ID. A lesson specifies its topic, prerequisites, source labels, objectives, prose and ordered activity IDs. A path lists lesson IDs and optional week references. Keep revisions separate from IDs. Validate duplicate IDs, missing references, prerequisite cycles, invalid answers and broken routes before building.

**Playback.** Generate deterministic events from an input and optional random seed. Render the current step from events and cached snapshots. Keep timers in the player. Provide play, pause, previous, next, seek, speed, reset and editable input. Show the active pseudocode line and explain what changed in text. Limit trace size and test replay against the final algorithm result.

**Persistence.** Save attempts as events with item ID, revision, topic, time, score and hints used. Store bookmarks, last position, card schedules, preferences and challenge drafts separately. Derive summaries from attempts. Keep completion distinct from demonstrated mastery. Use a fixed local host and port, and explain that switching browser profiles or origins can hide data and clearing site data can erase it. Validate imports before writing, offer a backup before replacement and test rollback on failure.

**Private content boundary.** Keep the development server on loopback, restrict file serving to the app and its dependencies, and use an explicit content manifest. Do not scan the repository or link to local PDFs from the app. Verify that direct requests for private paths fail, that only approved assets enter the build, and that a clean checkout works without the course folder.

**Coding challenges.** Start with prompts, constraints, examples, progressive hints, solutions, explanations, editable drafts and visible test cases. Before adding automatic execution, design and test a separate, disposable execution environment with no access to app storage or network, bounded output and time limits. A worker alone is insufficient isolation. Keep self-check mode available until the runner passes its safety checks.

## Implementation milestones

Each phase should leave a usable local app. Add tests and update setup documentation with the feature they describe.

| Phase | Deliverable | Ready when |
| --- | --- | --- |
| 0. Planning | Inventory, guidelines and this proposal | Owner approves implementation |
| 1. First lesson | App shell, topic navigation, merge sort lesson, trace, one graded question, bookmark and resume | A fresh checkout runs locally. Keyboard playback, duplicate keys, empty inputs, grading, reload and private-file checks pass |
| 2. Core study library | Analysis, recursion, sorting, arrays, hashing, binary search, trees and heaps. Add worked examples, interview labels, search and complexity drills | Both paths reuse lessons. Search and links work. Every published lesson has a checked example, cost analysis and practice |
| 3. Retention and progress | Randomized quizzes by topic and difficulty, flashcards, spaced review, weak topics and backup tools | Seeded quizzes reproduce failures. Due dates, sparse histories, reload, migrations and export/import round trips pass |
| 4. Course depth | Complete remaining weekly topics including matching, probability, balanced trees, DP, greedy design, amortization, sets, graphs, flow, reductions and approximation | Every inventory row maps to original lessons or explicit cross-links. Tree, graph and DP traces agree with tested implementations |
| 5. Interview practice | Complete prioritized patterns, challenges with hints and tests, mixed sessions, optional timer and solution review | Reference solutions pass normal, boundary and adversarial cases. Drafts survive reload. Automated runs require verified isolation |
| 6. Release checks and expansion | Accessibility, responsive layout, offline use with local server, performance and a guide for adding courses | A clean install builds and passes tests. An additional study path can reuse existing progress without changing UI or storage code |

### Practice rules to validate

- **Quizzes** sample without replacement from a filtered pool. Show a smaller quiz when the pool is short. Scale difficulty from recognition to tracing to design and justification.
- **Cards** start with a transparent interval schedule. A missed card returns for review in the session. Successful recalls advance through 1, 3, 7, 14 and 30 days. Store the due date and test day boundaries with a controllable clock.
- **Weak topics** initially show first-try accuracy over the latest 10 distinct questions per topic. Require at least five before ranking and show the sample size. Offer targeted practice and show limited evidence separately. Treat these thresholds as adjustable defaults.

## Local setup target

The app targets Node.js 24. The npm lockfile is in `web/`. See the [README](../README.md) for Windows commands and browser prerequisites.

| Proposed command from the repository root | Expected result |
| --- | --- |
| `cd web` then `npm ci` | Install locked dependencies |
| `npm run dev` | Start the site at a documented, stable loopback address |
| `npm run check` and `npm test` | Check types, lint, content and unit/component behavior |
| `npx playwright install chromium` then `npm run test:e2e` | Prepare the test browser and verify primary journeys |
| `npm run build` then `npm run preview` | Inspect the production build and verify local assets |

For regular study, document a single start command and a consistent address. Make backup and restore instructions easy to find before users accumulate substantial progress.
