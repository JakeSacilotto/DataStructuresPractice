import { type Unit, requireInput as need } from "./unit"
import { edges, vertices, pairFormat, weightedFormat } from "./network"
export const graphs: Unit[] = [
  {
    id: "traversals",
    week: "10",
    idea: "A graph models objects as vertices and relationships as edges. Breadth-first search spreads from a start in waves. Depth-first search follows one branch as far as it can before returning. The order matters when the question asks for a shortest route.",
    theory: `An adjacency list stores neighbors for each vertex. An undirected edge is usually stored twice. A matrix needs a slot for every ordered pair but answers edge membership directly. Lists are particularly helpful on sparse graphs.
BFS gives the source distance zero and enqueues it. Pop the oldest vertex, assign each unseen neighbor one greater distance, record its parent and enqueue it. A parent chain read backward reconstructs a shortest path. A single source cannot reach other components.
DFS uses recursion or an explicit stack. Record discovery when entering a vertex and finish when all its edges are processed. The intervals of two vertices are nested for ancestry and otherwise disjoint. In directed DFS an edge to an active ancestor is a back edge and proves a cycle. Edges to finished vertices may be forward or cross edges.`,
    proof:
      "The BFS queue contains vertices in nondecreasing distance, since processing a layer appends only the next layer. If a shorter path to a newly discovered vertex existed, its predecessor on that path would have been processed in an earlier layer. That contradicts first discovery. This proof assumes equal edge costs.",
    trap: "Marking visited only when removing from the queue can enqueue a shared neighbor several times. DFS finds a path but may commit to a long detour before seeing a shortcut.",
    task: "Write solve(adj, source) for unweighted adjacency lists. Return minimum edge counts from source or −1 for unreachable vertices. Use a FIFO queue.",
    pseudo:
      "assign source distance 0 and enqueue|pop oldest vertex u|inspect v and skip if already seen|  set d[v] ← d[u]+1 and enqueue v|repeat until empty",
    python: `from collections import deque

def solve(adj, source):
    dist = [-1] * len(adj)
    dist[source] = 0
    queue = deque([source])
    while queue:
        u = queue.popleft()
        for v in adj[u]:
            if dist[v] == -1:
                dist[v] = dist[u] + 1
                queue.append(v)
    return dist`,
    tests: `assert solve([[1,2],[3],[3],[],[]], 0) == [0,1,1,2,-1]
assert solve([[]], 0) == [0]`,
    cost: [
      "O(V + E)",
      "O(V)",
      "Initial distances cost Θ(V). A discovered vertex enters the queue once and its adjacency list is scanned once. Each undirected edge appears twice. The queue and distance table fit in linear vertex space. A matrix instead requires checking a full row per visit.",
    ],
    input: "5 0 1 0 2 1 3 2 3",
    format: pairFormat + " Undirected. Start at 0. Cells show distances.",
    example:
      "Vertices 1 and 2 enter the first layer. Both can reach vertex 3, but only the first discovery enqueues it. Vertex 4 has no connection. Check that its entry keeps the unseen marker.",
    trace: ([n, ...a], add) => {
      const e = edges(n, a),
        adj = vertices(n).map(() => [] as number[])
      for (const [u, v] of e) {
        adj[u].push(v)
        adj[v].push(u)
      }
      const d = Array(n).fill(-1),
        q = [0]
      d[0] = 0
      add(
        1,
        "Enqueue the source",
        "Reaching vertex 0 takes zero edges. All other distances are still unknown.",
        { queue: "0" },
        d,
        [0],
      )
      while (q.length) {
        const u = q.shift()!
        add(
          2,
          "Expand " + u,
          "The queue front has the smallest unprocessed distance.",
          { queue: q.join(", ") || "∅", u },
          d,
          [u],
        )
        for (const v of adj[u]) {
          add(
            3,
            "Check neighbor " + v,
            d[v] < 0
              ? "No earlier layer reached this vertex. It can be discovered from " + u + "."
              : "The first discovery already found a shortest route. Enqueuing again would repeat work.",
            { u, v, queue: q.join(", ") || "∅" },
            d,
            [u, v],
          )
          if (d[v] < 0) {
            d[v] = d[u] + 1
            q.push(v)
            add(
              4,
              "Discover " + v,
              "Mark now so another parent cannot enqueue this vertex twice.",
              { parent: u, queue: q.join(", ") },
              d,
              [u, v],
            )
          }
        }
      }
      add(
        5,
        "Queue empty",
        "All vertices reachable from the source have been processed. Remaining −1 entries are unreachable.",
        { queue: "∅" },
        d,
      )
      return d.join(", ")
    },
    claim: [
      "The first DFS path to a target always minimizes the number of edges.",
      false,
      "An edge order can explore 0→1→2→3 before considering a direct edge 0→3. DFS does not expand by distance.",
    ],
    predict: [
      "From 0 in a graph with edges 0–1, 0–2, 2–3 and 3–4, what is the BFS distance to 4?",
      "3",
      "Count edges, not vertices.",
      "The path 0–2–3–4 contains three edges. Vertex 1 is a dead end.",
    ],
    choose: [
      "Find the fewest transfers between stations when every move costs one. Which traversal guarantees it?",
      "BFS",
      "DFS stopping at first arrival",
      "The FIFO layers make first discovery optimal by edge count.",
      "The first explored branch may contain a detour regardless of how short another branch is.",
    ],
  },
  {
    id: "mst",
    week: "10–11",
    level: "Intermediate",
    idea: "A company wants to connect every office while paying as little as possible for the installed links. A minimum spanning tree minimizes the sum of construction costs, even if a particular journey between offices takes a longer route.",
    theory: `For a connected undirected graph, a spanning tree touches all V vertices, has V−1 edges and contains no cycle. Kruskal processes edges by nondecreasing weight. Accept an edge if its endpoints currently belong to different components. Union their sets and continue. For a disconnected graph the same procedure returns a minimum spanning forest.
A cut partitions the vertices into two groups. It respects the chosen forest if no selected edge crosses it. Consider a component and everything outside it. The next cheapest edge leaving that component is a light crossing edge. This connects the greedy rule to the cut property. Equal weights may create several optimal trees. Negative weights cause no difficulty.`,
    proof:
      "Suppose an optimal tree containing our earlier choices lacks the proposed edge. Adding it forms one cycle. The cycle must also cross the cut on another edge, which cannot be an earlier choice. Replace that edge with the proposed light edge. The result remains a tree and its cost does not increase.",
    trap: "Sorting by weight is insufficient if cycles are accepted. Checking whether both endpoints have been seen is also wrong. Two already visited vertices can belong to distinct components.",
    task: "Implement solve(n, edges) for undirected triples (u, v, weight). Return the minimum forest weight, including when the graph is disconnected. Use size-weighted roots.",
    pseudo:
      "start with singleton components and sort edges by increasing cost|find both component roots|skip equal roots to avoid a cycle|otherwise join roots and add the cost",
    python: `def solve(n, edges):
    p, sizes = list(range(n)), [1]*n
    def root(i):
        while p[i] != i:
            i = p[i]
        return i
    total = 0
    for u, v, w in sorted(edges, key=lambda e: e[2]):
        x, y = root(u), root(v)
        if x == y:
            continue
        if sizes[x] < sizes[y]:
            x, y = y, x
        p[y] = x
        sizes[x] += sizes[y]
        total += w
    return total`,
    tests: `assert solve(3, [(0,1,5), (1,2,1), (0,2,2)]) == 3
assert solve(4, [(0,2,-1)]) == -1`,
    cost: [
      "O(V + E log(E+1) + E log V)",
      "O(V + E)",
      "Sort E triples and perform two finds per edge. Size weighting bounds each root walk by logarithmic height. Python sorted allocates a list of edges in addition to the two vertex arrays. On connected graphs sorting dominates.",
    ],
    format: weightedFormat + " Undirected. Each cell shows the current component label.",
    input: "4 0 1 2 0 2 3 1 2 1 2 3 6 1 3 4",
    example:
      "First join 1 and 2 for cost 1. Connecting 0 to 1 costs 2. The weight-3 edge is tempting but now stays inside one component. Skip it and connect vertex 3 with the weight-4 edge.",
    trace: ([n, ...a], add) => {
      const e = edges(n, a, true).sort((x, y) => x[2] - y[2])
      let labels = vertices(n),
        total = 0
      const chosen: string[] = []
      add(1, "Singleton components", "Start with no installed links.", { total }, labels)
      for (const [u, v, w] of e) {
        const x = labels[u],
          y = labels[v]
        if (x !== y) {
          labels = labels.map((l) => (l === y ? x : l))
          total += w
          chosen.push(u + "–" + v)
        }
        add(
          x === y ? 3 : 4,
          (x === y ? "Skip " : "Join ") + u + "–" + v,
          x === y
            ? "A path already connects these endpoints. Adding the edge would close a cycle."
            : "This is a cheapest edge crossing between components. Labels display membership, independent of root implementation.",
          { weight: w, total, chosen: chosen.join(", ") || "∅" },
          labels,
          [u, v],
        )
      }
      return total
    },
    claim: [
      "A minimum spanning tree must also preserve shortest paths from a fixed root.",
      false,
      "For edges 0–1 and 1–2 of weight 2 and 0–2 of weight 3, the tree costs 4. Its path from 0 to 2 costs 4, yet the direct edge costs 3.",
    ],
    predict: [
      "A connected graph with eight vertices has an MST with how many edges?",
      "7",
      "Track how many components each successful union removes.",
      "Eight singleton components become one after exactly seven successful joins.",
    ],
    choose: [
      "Connect all sites with minimum total cable cost. Which objective fits?",
      "Minimum spanning tree",
      "Single-source shortest paths",
      "The bill counts each installed edge once regardless of which routes later use it.",
      "Optimizing each route from one source can require more total installed cable.",
    ],
  },
  {
    id: "shortest-paths",
    week: "11",
    level: "Intermediate",
    idea: "Think of each current distance as the price of a route you already know. An edge offers a possible discount. If reaching its tail and taking the edge is cheaper, lower the estimate and remember the predecessor. This operation is relaxation.",
    theory: `Initialize the source at zero and all other distances at infinity. Relax u→v with weight w only if d[u]+w < d[v]. On nonnegative edges Dijkstra repeatedly finalizes the smallest tentative distance. A later detour cannot become cheaper by adding nonnegative edges.
Bellman–Ford permits negative weights. Scan every edge up to V−1 times. Stop early if a pass makes no change. A further improvement proves a negative cycle reachable from the source. Distances to vertices reachable from such a cycle are unbounded below.
For all pairs, Floyd–Warshall uses a matrix and introduces allowed intermediate vertices one by one. With k outermost, update D[i,j] by the minimum of its current value and D[i,k]+D[k,j]. It costs Θ(V³) time and Θ(V²) space. Negative diagonal entries flag negative cycles.`,
    proof:
      "After pass i, routes using at most i edges have all had a chance to propagate. In-place scans can propagate even farther. Without a reachable negative cycle, an optimal simple path exists for every reachable destination, using at most V−1 edges. Thus no improvement should remain after that many passes.",
    trap: "One negative edge is not a negative cycle. Also, a cycle in an unreachable component cannot lower a distance from the chosen source. Guard against relaxing from a finite sentinel used as infinity.",
    task: "Write solve(n, edges) for directed weighted edges from source zero. Return distances, with infinity for unreachable vertices, or None if a negative cycle is reachable.",
    pseudo:
      "set d[0] to zero, others to infinity|repeat at most V passes|  relax every edge|  return distances if unchanged|report reachable negative cycle after Vth improvement",
    python: `def solve(n, edges):
    d = [float("inf")] * n
    d[0] = 0
    for _ in range(n):
        changed = False
        for u, v, w in edges:
            if d[u]+w < d[v]:
                d[v] = d[u]+w
                changed = True
        if not changed:
            return d
    return None`,
    tests: `assert solve(3, [(0,1,2), (0,2,5), (2,1,-4)]) == [0,1,5]
assert solve(2, [(0,1,1), (1,0,-2)]) is None`,
    cost: [
      "O(V + VE)",
      "Θ(V)",
      "Initialize V entries and perform at most V scans of E edges. Each candidate needs one addition and comparison. The distance list is linear, and the input edge list is reused.",
    ],
    format: weightedFormat + " Directed edges. Source is 0. Cells show tentative distances.",
    input: "4 1 3 2 0 1 4 0 2 5 2 1 -3",
    example:
      "The edge from 1 to 3 appears before we know how to reach 1. The first pass lowers the estimate for 1 twice. The next pass propagates that improvement to 3. A final unchanged pass is the stopping certificate.",
    trace: ([n, ...a], add) => {
      const e = edges(n, a, true),
        d = Array(n).fill(Infinity)
      d[0] = 0
      const row = () => d.map((v) => (isFinite(v) ? v : "∞"))
      add(1, "Initialize", "Only the source has a known route.", { source: 0 }, row(), [0])
      for (let pass = 1; pass <= n; pass++) {
        let changed = false
        add(
          2,
          "Begin pass " + pass,
          "A new scan can extend routes using distances learned on earlier edges. Clear the change flag.",
          { pass, changed: "no" },
          row(),
        )
        for (const [u, v, w] of e) {
          const alt = d[u] + w,
            better = alt < d[v]
          add(
            3,
            "Compare route to " + v,
            isFinite(alt)
              ? "Add " + w + " to " + d[u] + " and compare with the current distance."
              : "The tail is still unreachable. This edge cannot yet supply a route.",
            { pass, u, v, weight: w, candidate: isFinite(alt) ? alt : "∞" },
            row(),
            [u, v],
          )
          if (better) {
            d[v] = alt
            changed = true
          }
          add(
            3,
            "Test " + u + " → " + v,
            better
              ? "The new route is cheaper. Lower the distance."
              : "No strict improvement through this edge.",
            { pass, weight: w, candidate: isFinite(alt) ? alt : "∞" },
            row(),
            [u, v],
          )
        }
        if (!changed) {
          add(4, "Stop", "No distance changed in this pass.", { pass }, row())
          return row().join(", ")
        }
      }
      add(
        5,
        "Improvement on pass " + n,
        "A simple path has at most V−1 edges. A strict improvement now implies a reachable negative cycle.",
        { pass: n },
        row(),
      )
      return "Reachable negative cycle"
    },
    claim: [
      "Dijkstra’s finalization argument remains valid with negative edges as long as there is no cycle.",
      false,
      "A vertex finalized at 2 might later be reached by a cost-5 prefix followed by an edge of −4. There need not be any cycle.",
    ],
    predict: [
      "Edges are 0→1 at 6, 0→2 at 4 and 2→1 at −3. What is the final distance to 1?",
      "1",
      "Compare the direct route with the route via 2.",
      "Going through 2 costs 4−3=1, improving the direct estimate 6.",
    ],
    choose: [
      "A directed graph has negative rebates and may have a reachable negative cycle. Choose a single-source algorithm.",
      "Bellman–Ford",
      "Standard Dijkstra",
      "Repeated relaxations allow later improvements and a final cycle check.",
      "Finalizing the smallest tentative label assumes no negative edge can undo that decision.",
    ],
  },
  {
    id: "flow",
    week: "11–12",
    level: "Advanced",
    idea: "A delivery network has limited capacity on each directed route. The goal is total throughput from source to sink. A path with spare capacity can carry extra flow, but earlier routing decisions may also need to be undone.",
    theory: `Each original edge carries a nonnegative amount at most its capacity. At intermediate vertices total incoming flow equals total outgoing flow. The flow value is net output at the source. A residual edge describes a possible change. Sending δ forward removes δ units of forward capacity and adds δ units of reverse capacity, allowing that much flow to be cancelled later.
Ford–Fulkerson looks for any source-to-sink residual path and augments by its smallest remaining capacity. Here we choose a shortest path by edge count using BFS, the Edmonds–Karp rule. A cut partitions the vertices with source and sink on opposite sides. Its capacity sums only original edges going forward across the cut.`,
    proof:
      "Augmentation respects every edge bound because δ is the bottleneck. Intermediate vertices gain equal incoming and outgoing flow. When no path remains, take the vertices reachable from the source in the residual graph. Every original edge leaving that set is saturated and any incoming edge has zero flow. Net flow equals this cut capacity. No feasible flow can exceed any cut, proving optimality.",
    trap: "A reverse residual edge is permission to cancel a decision. It need not correspond to an original route. Forgetting it can make the first routing choice permanently block the best solution.",
    task: "Implement solve(n, edges) to return maximum flow from vertex 0 to n−1 for integral positive capacities. Combine parallel capacities and keep residual edges in both directions.",
    pseudo:
      "build residual capacities and neighbor sets|BFS on positive residual edges|if sink unreachable return flow|find smallest residual on path|subtract forward, add reverse and increase flow",
    python: `from collections import deque

def solve(n, edges):
    adj = [set() for _ in range(n)]
    r = [[0]*n for _ in range(n)]
    for u, v, c in edges:
        adj[u].add(v)
        adj[v].add(u)
        r[u][v] += c
    flow, sink = 0, n-1
    while True:
        parent = [-1]*n
        parent[0] = 0
        q = deque([0])
        while q:
            u = q.popleft()
            for v in adj[u]:
                if parent[v] < 0 and r[u][v] > 0:
                    parent[v] = u
                    q.append(v)
        if parent[sink] < 0:
            return flow
        v, delta = sink, float("inf")
        while v:
            u = parent[v]
            delta = min(delta, r[u][v])
            v = u
        flow += delta
        v = sink
        while v:
            u = parent[v]
            r[u][v] -= delta
            r[v][u] += delta
            v = u`,
    tests: `assert solve(3, [(0,1,5),(1,2,2),(0,2,1)]) == 3
assert solve(2, []) == 0`,
    cost: [
      "O(V² + E + (F+1)(V+E))",
      "O(V² + E)",
      "The matrix takes quadratic initialization. A BFS and path update take O(V+E). Integral capacities make each successful augmentation worth at least one, so F units of final flow give this simple bound. The stronger Edmonds–Karp analysis bounds augmentations by O(VE), independent of F, since shortest residual distances never decrease and reusing a saturated edge requires its tail distance to rise.",
    ],
    input: "4 0 1 3 0 2 2 1 2 1 1 3 2 2 3 3",
    format:
      weightedFormat +
      " Use positive capacities. Source 0, sink n−1. Cells show remaining directed capacity.",
    example:
      "Two direct branches send two units each. One spare unit entering vertex 1 can also move to vertex 2 and then to the sink. The source has only five outgoing units of capacity, giving a matching upper bound.",
    trace: ([n, ...a], add) => {
      const e = edges(n, a, true)
      need(
        e.every((p) => p[2] > 0),
        "Capacities must be positive.",
      )
      const r = vertices(n).map(() => Array(n).fill(0))
      for (const [u, v, c] of e) r[u][v] += c
      let flow = 0
      const row = () =>
        r.flatMap((line, u) => line.flatMap((w, v) => (w ? [u + "→" + v + " (" + w + ")"] : [])))
      add(
        1,
        "Initialize residual network",
        "All capacity is available before sending flow.",
        { flow },
        row(),
      )
      for (;;) {
        const parent = Array(n).fill(-1),
          q = [0]
        parent[0] = 0
        while (q.length) {
          const u = q.shift()!
          for (let v = 0; v < n; v++)
            if (parent[v] < 0 && r[u][v] > 0) {
              parent[v] = u
              q.push(v)
            }
        }
        if (parent[n - 1] < 0) {
          add(
            3,
            "No augmenting path",
            "The reachable side defines a cut whose capacity matches the current flow.",
            {
              flow,
              reachable: vertices(n)
                .filter((v) => parent[v] >= 0)
                .join(", "),
            },
            row(),
          )
          return flow
        }
        let delta = Infinity
        const route = [n - 1]
        for (let v = n - 1; v; v = parent[v]) {
          delta = Math.min(delta, r[parent[v]][v])
          route.unshift(parent[v])
        }
        add(
          4,
          "Choose path",
          "The smallest residual on the path limits its extra flow.",
          { path: route.join("→"), delta, flow },
          row(),
        )
        for (let v = n - 1; v; v = parent[v]) {
          r[parent[v]][v] -= delta
          r[v][parent[v]] += delta
        }
        flow += delta
        add(
          5,
          "Update residuals",
          "Decrease each forward capacity and increase its reverse by the same amount.",
          { delta, flow },
          row(),
        )
      }
    },
    claim: [
      "If a feasible flow equals the capacity of some source-sink cut, the flow is maximum.",
      true,
      "Every unit of net flow must cross the cut and cannot exceed its forward capacity. Equality gives matching lower and upper bounds.",
    ],
    predict: [
      "One residual path has capacities 8, 3 and 5. How much can it carry in one augmentation?",
      "3",
      "Every edge on that path carries the same extra flow.",
      "The bottleneck is 3. Sending 4 would exceed the middle edge even though both other edges could carry it.",
    ],
    choose: [
      "Which object lets a later augmentation revise earlier routing?",
      "Reverse residual capacity",
      "Only unused original forward capacity",
      "A reverse step cancels existing forward flow and frees capacity for a different path.",
      "With forward-only choices a poor first assignment may leave no path even while a better routing exists.",
    ],
  },
  {
    id: "topological",
    level: "Intermediate",
    idea: "A build system needs prerequisites before dependents. A topological order lists each vertex after everything pointing into it. A directed cycle makes that impossible because some item on the cycle would have to come first.",
    theory: `Treat u→v as “u must precede v.” The in-degree of v counts pending prerequisites. Kahn’s algorithm initializes a queue of all zero-in-degree vertices. Emit one, remove its outgoing constraints by decrementing neighbor counts and enqueue any newly ready vertex.
Several orders may be correct. For deterministic alphabetical tie-breaking use a min-heap of ready names. The ordinary queue uses discovery order. An alternative DFS method outputs reverse finish order after confirming there are no back edges. This is an interview extension of traversal and edge classification.`,
    proof:
      "Every emitted vertex has no unfinished prerequisites. If vertices remain but none has zero in-degree, follow an incoming edge backward from each remaining vertex. A finite set forces a repeat, hence a directed cycle. Other blocked descendants may remain too, so the leftover set need not be the exact cycle.",
    trap: "Enqueue only when a count reaches zero. A vertex discovered from one parent can still be waiting on another. Reversing the meaning of an edge produces a valid order for the wrong problem.",
    task: "Implement solve(n, edges) returning any prerequisite-first ordering of all vertices or None for a cycle. Include isolated vertices.",
    pseudo:
      "count all incoming edges|queue vertices with count zero|emit a ready vertex and decrement its dependents|enqueue newly ready dependents|reject an incomplete ordering",
    python: `from collections import deque

def solve(n, edges):
    adj, degree = [[] for _ in range(n)], [0]*n
    for u, v in edges:
        adj[u].append(v)
        degree[v] += 1
    ready = deque(i for i in range(n) if degree[i] == 0)
    order = []
    while ready:
        u = ready.popleft()
        order.append(u)
        for v in adj[u]:
            degree[v] -= 1
            if degree[v] == 0:
                ready.append(v)
    return order if len(order) == n else None`,
    tests: `assert solve(3, [(1,2),(0,2)]) == [0,1,2]
assert solve(2, [(0,1),(1,0)]) is None`,
    cost: [
      "Θ(V + E)",
      "Θ(V + E)",
      "Build neighbor lists and counts once, then process each vertex and edge at most once. The adjacency lists constructed from the supplied edges require linear graph space, with an additional O(V) for the queue and counts.",
    ],
    input: "4 0 2 1 2 2 3",
    format: pairFormat + " Directed prerequisite → dependent. Cells show pending counts.",
    example:
      "Both 0 and 1 start ready. Emitting 0 reduces the count at 2 to one, which is insufficient. Only after 1 leaves the queue can 2 unlock 3. Add edge 3→2 to see a cycle.",
    trace: ([n, ...a], add) => {
      const e = edges(n, a),
        d = Array(n).fill(0)
      for (const [, v] of e) d[v]++
      const ready = vertices(n).filter((i) => !d[i]),
        order: number[] = []
      add(
        2,
        "Find ready tasks",
        "Only zero incoming counts qualify.",
        { ready: ready.join(", ") || "∅" },
        d,
        ready,
      )
      while (ready.length) {
        const u = ready.shift()!
        order.push(u)
        for (const [from, v] of e) if (from === u && --d[v] === 0) ready.push(v)
        add(
          3,
          "Emit " + u,
          "Remove its outgoing constraints. Newly unblocked tasks join the queue.",
          { order: order.join(", "), ready: ready.join(", ") || "∅" },
          d,
          [u],
        )
      }
      if (order.length < n)
        add(
          5,
          "Blocked",
          "Every remaining task has a pending prerequisite. A cycle exists.",
          { left: n - order.length },
          d,
        )
      return order.length === n ? order.join(", ") : "None"
    },
    claim: [
      "A directed acyclic graph has exactly one topological order.",
      false,
      "Two isolated vertices can appear in either order. More generally simultaneous ready vertices allow different valid choices.",
    ],
    predict: [
      "With dependencies 0→2, 1→2, 2→3, what is the pending count at 2 just after emitting 0?",
      "1",
      "Count only prerequisites not yet emitted.",
      "Vertex 2 began with two incoming edges. Only 0 has been processed, so 1 is still pending.",
    ],
    choose: [
      "Which method reports whether every course can be taken given prerequisite pairs?",
      "Topological ordering with a processed count",
      "Undirected connected components",
      "Processing all tasks certifies feasibility. An unfinished remainder proves a directed cycle.",
      "Undirected connectivity ignores constraint direction and cannot distinguish a chain from a directed dependency cycle.",
    ],
  },
  {
    id: "grid-bfs",
    level: "Intermediate",
    idea: "Imagine several fire stations dispatching vehicles at once. The first vehicle to reach a cell comes from a nearest station when every move takes one time unit. One queue can represent all expanding fronts.",
    theory: `Make each open cell a vertex. Add an edge for each allowed move to another open cell. We use four directions and no diagonals. Put every source in the initial queue with distance zero. A barrier never enters the queue.
Popping a cell with distance d discovers each unseen neighbor at d+1. Store its distance before enqueueing it to avoid duplicate work when two waves meet. If an actual route is needed, store the predecessor that first discovered the cell and follow parents back to a source.`,
    proof:
      "Initially all distance-zero positions precede all future discoveries. When expanding distance d, the queue places new positions after the rest of layer d. An earlier arrival by any source would require a predecessor in a previously processed layer, contradicting the unseen test.",
    trap: "Running one full BFS per source repeats work. Starting the second source only after completing the first also breaks the shared layer order. For nonuniform travel times use a suitable weighted shortest-path method.",
    task: "Implement solve(grid) on a nonempty rectangular grid of S, . and #. Return nearest-source distances. Use −1 for walls and unreachable cells.",
    pseudo:
      "enqueue all S cells at distance zero|pop a cell and examine four neighbors|skip walls, visited or out-of-range positions|assign next distance and enqueue",
    python: `from collections import deque

def solve(grid):
    h, w = len(grid), len(grid[0])
    d, q = [[-1]*w for _ in grid], deque()
    for i in range(h):
        for j in range(w):
            if grid[i][j] == 'S':
                d[i][j] = 0
                q.append((i,j))
    while q:
        i, j = q.popleft()
        for x,y in ((i-1,j),(i+1,j),(i,j-1),(i,j+1)):
            if 0 <= x < h and 0 <= y < w and grid[x][y] != '#' and d[x][y] < 0:
                d[x][y] = d[i][j]+1
                q.append((x,y))
    return d`,
    tests: `assert solve(["S..S"]) == [[0,1,1,0]]
assert solve(["S#."]) == [[0,-1,-1]]`,
    cost: [
      "Θ(rows × columns)",
      "O(rows × columns)",
      "Scanning the grid finds all sources. Each discovered cell enters once and checks at most four neighbors. The grid of distances and the largest possible initial queue each scale with the number of cells.",
    ],
    text: true,
    input: "S.. .#. ..S",
    format: "Enter rows separated by spaces, up to 5 × 5. S is a source, # a wall and . an open cell.",
    example:
      "Two opposite corners start at zero. Both spread before any distance-one cell expands. The center remains a wall. Observe how competing waves meet along the opposite diagonal without a cell entering the queue twice.",
    trace: (_, add, s) => {
      const g = s.split(/\s+/),
        w = g[0].length
      need(
        w <= 5 && g.length <= 5 && g.every((r) => r.length === w && /^[S.#]+$/.test(r)),
        "Use equal-length rows of S, . and #, up to 5 × 5.",
      )
      const d = g
          .join("")
          .split("")
          .map((x) => (x === "S" ? "0" : x)),
        q = vertices(d.length).filter((i) => d[i] === "0")
      add(
        1,
        "Seed every source",
        "All sources precede every later discovery.",
        { queue: q.join(", ") || "∅" },
        d,
        q,
      )
      while (q.length) {
        const i = q.shift()!,
          x = i % w
        for (const j of [i - w, i + w, x > 0 ? i - 1 : -1, x < w - 1 ? i + 1 : -1])
          if (d[j] === ".") {
            d[j] = String(Number(d[i]) + 1)
            q.push(j)
          }
        add(
          2,
          "Expand cell " + i,
          "Assign one extra move to newly reached open neighbors. Their first distance is final.",
          { distance: d[i], queue: q.join(", ") || "∅" },
          d,
          [i],
        )
      }
      return d.map((x) => (x === "." || x === "#" ? -1 : x)).join(", ")
    },
    claim: [
      "Initializing every source at zero makes the first discovery the distance to a nearest source.",
      true,
      "The queue processes layers from all sources together. Any strictly shorter route would have been processed earlier.",
    ],
    predict: [
      "For the single row S....S, what distance is assigned at zero-based column 3?",
      "2",
      "Measure from both ends.",
      "Column 3 is three steps from the left source and two from the right. The smaller distance wins.",
    ],
    choose: [
      "Compute distance to the closest charging station in a large uniform grid.",
      "One multi-source BFS",
      "One independent search per station",
      "The shared queue visits each reachable cell once regardless of source count.",
      "Independent runs are correct after taking minima but can repeat the full grid traversal for every station.",
    ],
  },
]
