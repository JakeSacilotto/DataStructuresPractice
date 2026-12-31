# DataStructuresPractice

A local study site for data structures, algorithms and technical interviews. Seven topic groups contain 42 lessons, 220 graded questions and 42 self-check Python challenges. The lessons are available for study while their depth is reviewed against the teaching standards in [AGENTS.md](AGENTS.md).

## Run locally

Use Node.js 24 with npm. From the repository root in PowerShell, run these commands to install the locked dependencies and start the site.

```powershell
cd web
npm.cmd ci
npm.cmd run dev
```

Open [http://127.0.0.1:5173/](http://127.0.0.1:5173/). Keep the terminal running while studying. Press Ctrl+C to stop. On subsequent visits run just `npm.cmd run dev` from `web/`. On macOS or Linux use `npm` in place of `npm.cmd`.

## Study

- Open [Cheat sheets](http://127.0.0.1:5173/cheat-sheets) in the sidebar to compare nine sorting algorithms, their time and space costs, stability and how they work. Select a sort and try the same input across methods. These examples are ungraded and leave lesson progress unchanged. Use **Print sheet** for a clean reference. The other tabs cover data structures, graphs, Big O and a searchable overview of all lessons.

- Start in the [Complexity lab](http://127.0.0.1:5173/learn/complexity-lab/notes) under Algorithm Analysis. Toggle growth curves and compare n with 2n. In the visualizer choose one of seven experiments, enter n from 1 through 16, predict the number of ticks, then step through the code. **Recursion tree** shows all calls made so far alongside the much smaller set of live calls. Ticks count operations. Playback speed has no bearing on running time.
- In [Red-black trees](http://127.0.0.1:5173/learn/red-black/visualizer), try `1 4 2 3 -1` or jump to a specific repair and rewind. Positive keys insert, negative keys remove. **Check colors** opens the separate complete-tree validation exercise.
- In Practice, **Guided** offers hints in stages. **Independent** hides hints and asks for a draft before showing the Python reference. The mode is remembered per lesson. Only checked graded answers affect accuracy.

- Open any sidebar topic or search with Ctrl+K. For a refresher, start with [Asymptotic notation](http://127.0.0.1:5173/learn/growth/notes), then work through Arrays & Strings and Sorting & Searching. The dashboard keeps Merge Sort as the initial featured lesson. Use the course and interview filters to find relevant material.
- Choose **Next** or **Mark complete** to record a section. The visualizer also records completion on reaching the last frame. Use the arrow keys to step and Space to play or pause when focus is outside the controls.
- Use **Apply** to trace a custom input. In lessons with multiple algorithms, switch methods in the visualizer to load the corresponding example and restart playback. Expand **Compare** in the notes for the companion Python implementation and complexity analysis.
- Finish the notes, example and visualizer and attempt every graded question to complete a lesson. Dashboard counts cover all published lessons and distinct questions attempted. Accuracy counts every graded attempt, including retries. The week view marks days when you opened or worked on a lesson.
- Practice has selectable and typed responses. Trace questions accept a sequence separated by commas or spaces. The coding challenge saves your draft and provides hints, assertions and a reference solution. Run your own code separately in Python. The site never runs learner code or counts a draft toward accuracy.
- **Resume lesson** returns to the last section. Bookmarks, attempts, trace input and position, and profile preferences are saved in IndexedDB in the current browser profile. Use the same browser and address each time. Other profiles, private windows, localhost and preview ports have separate data.
- **Settings → Export progress** downloads a JSON copy for your records. Import is planned for a later phase. Clearing site data removes progress. If storage is unavailable, a warning appears and the session runs in memory.

## Verify changes

Run from `web/`. The unit tests also check the authored Python examples and need Python 3 available as `python` on Windows or `python3` elsewhere. Studying in the browser requires no Python installation. Browser tests use a temporary profile and automatically start the local server if necessary. On Windows they use installed Chrome or Edge at the standard paths. If neither is available, run `npx.cmd playwright install chromium` once.

```powershell
npm.cmd run check
npm.cmd test
npm.cmd run test:e2e
npm.cmd run build
npm.cmd run preview
```

## Add material

Add a topic or concept with a source label and stable ID in `web/src/content/catalog.ts`. Add a typed `Unit` to its subject file, an input comparison in `cases.ts`, valid random generation in `algorithms/examples.ts`, a sequence question in `drills.ts` and tests. Each trace event takes a one-based line number in the pipe-separated pseudocode. Register any new subject file in `lessons.ts`. The registry also supports dedicated React views such as Merge Sort and the Complexity lab. Preserve IDs when changing titles. A concept without a registered lesson displays an overview labeled in development.

## Project documents

- [Course inventory and interview supplements](docs/curriculum.md)
- [Recommended stack, architecture and development phases](docs/development-plan.md)
- [Project and contributor guidelines](AGENTS.md)

The private `Cmpt 307/` directory stays outside the web root and is ignored by Git. The app has no dependency on it.
