# DataStructuresPractice

Build a long-term, local study site for data structures, algorithms, and technical interviews. Start with CMPT 307. The curriculum and saved progress must accommodate other courses and independent study.

## Current scope

- The owner approved expanding every listed concept into a working learning module. Preserve the existing light theme, sidebar, dashboard and navigation. Prefer deep, tested instruction and functional practice over adding placeholder pages.
- Each module needs a simple explanation, technical reasoning, worked steps, pseudocode, Python where applicable, complexity derivations, common mistakes, interview application, interactive exploration and practice with feedback. Label the source, difficulty and availability accurately.
- Derive progress from published modules and saved activity. Separate completed sections, distinct questions attempted and accuracy. Keep coding self-checks separate from graded attempts.
- Read [the curriculum inventory](docs/curriculum.md) and [the development plan](docs/development-plan.md) before changing direction. The npm project lives in `web/`.
- Never push to GitHub without explicit approval.

## Protect private materials

- Treat `Cmpt 307/` as private, read-only local reference material. Preserve the root `/Cmpt 307/` ignore rule. Never force-add, upload, publish, serve, or bundle the folder or its contents.
- Keep extracts, OCR, annotations, screenshots, answer keys, and other copies out of tracked files, generated indexes, logs, fixtures, and build assets. Work locally and avoid retaining intermediate copies.
- Write original prose, diagrams, examples, questions, solutions, and tests. Record topic-level provenance such as a course week or a textbook chapter. Do not reproduce course text or closely adapt an exercise by changing names or numbers.
- Keep the web root separate from the repository root. Only load explicitly authored site content. Check dev server access, imports, static assets, and build output when changing file handling. The app must work with the private folder absent.
- Verify `git check-ignore -v -- "Cmpt 307/"` matches the root rule and `git ls-files -- "Cmpt 307"` prints nothing. Review staged paths and content before committing.

## Teaching quality comes first

- Assume a returning learner may have forgotten even the basic vocabulary. Introduce a term, symbol, index convention or relationship in plain language before relying on it. Knowing a definition does not imply understanding why an operation is needed.
- For every important concept explain what it is, why it exists, the concrete problem it solves, how it works, why each step is necessary, when to choose it and how it differs from similar structures or algorithms. State prerequisites, assumptions and trade-offs. Show what can go wrong if an essential step is omitted.
- Start with intuition and a small worked example. Connect each decision to a rule or invariant, then to precise terminology, pseudocode, Python where applicable, and interview applications. Prefer depth and correctness to the number of modules published.

## Interactive demonstrations are core instruction

- Build an accurate interactive demonstration wherever a concept benefits from one. Generate states by executing the algorithm on custom inputs and randomly generated valid examples. Keep the generated input stable for replay. Provide previous, next, play, pause, reset and adjustable speed.
- Highlight active elements and the corresponding pseudocode instruction in sync. Label variables, indices, nodes, pointers and relationships explicitly. At every step explain what is happening, why it is needed and what happens next. Include before-and-after views where they clarify a change. Keep intermediate decisions, comparisons, calls, mutations and repairs visible and reversible.
- For red-black trees show the current node, parent, uncle and grandparent and how to identify them. Include sibling and near/far nephews for deletion. Identify violated properties. Show every insertion and deletion fix-up case and its mirror. Animate recoloring separately from left and right rotations. Explain their purpose, show why rotations preserve BST ordering, follow violations upward and check every red-black invariant at the end.
- Apply the same standard to AVL trees, heaps, sorting, graph traversals, shortest paths, dynamic programming, recursion and other applicable topics. A final result, static picture, validation-only exercise or predetermined playback cannot substitute for an algorithm trace.

## Complexity is a major interview skill

- For each relevant algorithm and each data structure operation derive best, average and worst time when meaningful, auxiliary space including recursive frames, and amortized cost when applicable. Define all size parameters, primitive operations, probability assumptions, included outputs and memory conventions. If a case is undefined, explain why. Give contrasting inputs and compare alternatives.
- Derive each term by counting actual work, including repeated steps and peak live memory. For example, justify both the per-level work and number of levels in an n log n result. Distinguish expected, amortized and worst-case claims. Keep theoretical growth, instrumented operation counts and measured execution time distinct.
- Maintain a dedicated learning and practice section for Big O, Big Omega and Big Theta, constant through factorial growth (including logarithmic, linear, linearithmic, quadratic and exponential), sequential, nested and dependent loops, doubling and halving, recursion, recurrences, recursion trees, the Master Theorem, amortization, call-stack space and unfamiliar code. Include interactive growth charts, operation counters and input-size comparisons.

## Active learning and completion

- Provide guided learning with progressive hints and independent practice without advance assistance. Ask for a decision or prediction before revealing answers. After each attempt give detailed reasoning and explain errors, including the first divergent step when possible.
- Include next-operation predictions, red-black case and rotation choices, graph visitation order, filling DP cells, tracing recursive calls, time and space analysis of unfamiliar snippets and choosing data structures for scenarios. Test reasoning and transfer, not just recall.
- Treat implementation readiness separately from the learner's history. Mark a module complete only after all required content and interactive features work and have been tested. Keep partial coverage clearly labeled. Preserve prior progress as requirements evolve.
- Check agreement between implementation, pseudocode, snapshots, variable labels, derivations, practice keys, hints and solutions. Test edge cases, algorithm invariants, mirrored cases, custom and random inputs, replay and real controls. Never ship fake animations, fixed examples masquerading as general algorithms, incorrect explanations or nonfunctional controls.

## Learning and design

- Distinguish course coverage, reference reading, and interview additions. Link related lessons across study paths. Avoid duplicating lessons or progress records.
- Pair intuition with precise definitions, prerequisites, a worked trace, correctness reasoning, time and auxiliary space costs, and common errors. State input assumptions and distinguish worst, expected, and amortized costs when relevant.
- Give learners a chance to predict or solve before revealing hints or answers. Explain mistakes. Use original test cases that include boundaries and counterexamples.
- Use a professional light theme, compact topic sidebar, and readable main column. Prioritize the lesson and its controls. Avoid oversized cards, decorative clutter, and large empty areas.
- Make playback keyboard accessible and reversible. Provide visible focus, text equivalents for visual state, and reduced-motion support. Never rely on color alone.

## Development and verification

- Prefer free, local tools. Avoid required accounts, paid APIs, telemetry, and runtime dependencies on remote services.
- Separate content, pure algorithms, presentation, practice logic, and persistence. Use stable IDs independent of titles and routes. Version saved data, test migrations, and preserve progress on errors.
- Never evaluate learner code in the application context. Review isolation and resource limits before enabling execution.
- Keep changes focused. Test functionality and fix failures. Cover algorithm invariants, trace steps, content links, grading, scheduling, and storage as each is added. Exercise changed user journeys in a browser.
- Keep the README accurate for a fresh Windows checkout. Document prerequisites, install, local start, test, build, and backup instructions as they become available. Report what ran and any unverified behavior.
