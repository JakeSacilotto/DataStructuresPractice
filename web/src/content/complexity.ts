import { type Unit, requireInput as need } from "./unit"
import { edges, vertices, pairFormat } from "./network"
export const complexity: Unit[] = [
  {
    id: "p-np",
    week: "12",
    level: "Advanced",
    idea: "Finding a group of people who all know one another may require trying many groups. Checking a proposed group is easier. Verify that its members are distinct, then check each required pair. This difference between finding and verifying motivates P and NP.",
    theory: `A decision problem asks a yes-or-no question about a finitely encoded input. P contains decision problems solvable in time polynomial in that input length. NP contains decision problems whose yes instances admit polynomial-length certificates checked by a deterministic polynomial-time verifier. A verifier must accept some certificate for every yes instance and none for any no instance.
Every problem in P belongs to NP because its solver can ignore the certificate. Whether P equals NP is open. NP does not mean “non-polynomial.” A problem with a slow known algorithm may have a faster undiscovered one. Undecidability is different again: there is no algorithm guaranteed to halt with the correct answer on all inputs.
In CLIQUE the question is whether an undirected graph contains at least k mutually adjacent vertices. A witness needs just k distinct vertex IDs, since any larger clique has a k-member subset. A missing edge refutes that particular witness only.`,
    proof:
      "If the verifier accepts, all k IDs are valid and distinct, and each of their k(k−1)/2 unordered pairs is an edge. That is exactly a k-clique. Conversely, choosing k members of a real clique supplies a witness that passes every check. Both directions are needed.",
    trap: "Polynomial means polynomial in input length. A number written in b bits can be nearly 2ᵇ. A loop running that many iterations can be exponential in the encoding size. Also distinguish rejecting one witness from proving the instance has no witness.",
    task: "Implement solve(matrix, k, ids) for a simple undirected graph supplied as a Boolean adjacency matrix and k ≥ 1. Check a proposed k-clique without enumerating alternative candidates.",
    pseudo:
      "reject invalid size, IDs or duplicates|for every pair of candidate positions|  reject if matrix entry is false|accept after all checks",
    python: `def solve(matrix, k, ids):
    if len(ids) != k or len(set(ids)) != k:
        return False
    if any(v < 0 or v >= len(matrix) for v in ids):
        return False
    return all(matrix[ids[i]][ids[j]]
               for i in range(k) for j in range(i))`,
    tests: `g = [[0,1,0],[1,0,1],[0,1,0]]
assert solve(g, 2, [0,1])
assert not solve(g, 2, [0,2])
assert not solve(g, 2, [1,1])`,
    cost: [
      "Worst Θ(k²) for k valid IDs",
      "O(k)",
      "With the matrix supplied, each pair takes one indexed lookup. A valid clique requires every pair to be checked. The distinctness set holds at most k IDs. The matrix is input and the verifier does not build it.",
    ],
    input: "4 3 0 1 2 0 1 0 2 1 2",
    format:
      "Enter vertex count (2–8), k, then k candidate IDs. The remaining numbers are undirected edge pairs.",
    example:
      "The proposed certificate contains 0, 1 and 2. Verify distinct IDs before checking the three required edges. Delete the last edge and retry. A rejection says only that this chosen triple fails.",
    trace: ([n, k, ...a], add) => {
      need(k >= 1 && k <= 8 && a.length >= k, "Supply k from 1 to 8 and exactly k IDs before the edges.")
      const ids = a.slice(0, k),
        e = edges(n, a.slice(k))
      const valid = new Set(ids).size === k && ids.every((v) => v >= 0 && v < n)
      add(
        1,
        "Validate IDs",
        valid
          ? "All proposed members are distinct graph vertices."
          : "The certificate contains a missing or repeated vertex.",
        { n, k },
        ids,
      )
      if (!valid) return "Rejected"
      let checked = 0
      for (let i = 0; i < k; i++)
        for (let j = 0; j < i; j++) {
          const ok = e.some(([u, v]) => (u === ids[i] && v === ids[j]) || (v === ids[i] && u === ids[j]))
          add(
            3,
            "Check " + ids[i] + "–" + ids[j],
            ok ? "This required edge exists." : "A missing edge invalidates this witness.",
            { checked: ++checked },
            ids,
            [i, j],
          )
          if (!ok) return "Rejected"
        }
      return "Accepted"
    },
    claim: [
      "A problem being in NP rules out a polynomial-time algorithm.",
      false,
      "P is a subset of NP. A deterministic polynomial solver is also a verifier that ignores the certificate.",
    ],
    predict: [
      "How many edge checks are required to accept a valid clique of six distinct vertices?",
      "15",
      "Count unordered pairs.",
      "There are 6×5 ordered pairs and each undirected pair occurs twice. The verifier needs 15 checks.",
    ],
    choose: [
      "A team has a proposed schedule for a hard decision problem. What establishes that this instance is feasible?",
      "Verify the certificate against every constraint",
      "Reject the whole instance after one failed schedule",
      "One valid schedule is sufficient for a yes answer.",
      "Another schedule might satisfy all constraints. A failed candidate is not a proof of impossibility.",
    ],
  },
  {
    id: "reductions",
    week: "12",
    level: "Advanced",
    idea: "To show a new problem is at least as hard as a familiar hard problem, imagine a fast solver for the new one. Can you translate every instance of the familiar problem into a question that solver could answer?",
    theory: `A polynomial many-one reduction A ≤ₚ B computes f in polynomial time with x in A exactly when f(x) is in B. A solver for B would then solve A. To establish NP-completeness of B, prove membership in NP separately and reduce a known NP-hard problem to B. NP-hardness alone does not require membership.
For a simple undirected graph G, the complement has the same vertices and precisely the missing edges between distinct vertices. A k-clique in G becomes a k-member independent set in its complement. The complement of that vertex set must cover every edge there. Thus map CLIQUE(G,k) to VERTEX COVER(complement(G), n−k).
Another standard pattern maps a three-literal-per-clause formula to a graph. Make a vertex for each literal occurrence. Join compatible noncontradictory occurrences from different clauses. A clique as large as the clause count selects one consistent true literal per clause, and a satisfying assignment supplies such a selection.`,
    proof:
      "Forward direction: a clique’s vertices have no complement edges between them, so every complement edge touches one of the other n−k vertices. Reverse direction: remove a cover of size at most n−k from the complement. At least k vertices remain without edges between them, hence all their pairs were adjacent in G. The reversal of the size inequality matters.",
    trap: "Reducing the new problem to a known hard one can give an upper bound but does not establish hardness. Another mistake is mapping yes instances correctly while also accidentally mapping some no instances to yes.",
    task: "Implement solve(n, edges, k) returning the complement edge list and cover budget for the clique reduction. Assume distinct endpoints in 0 through n−1 and 0 ≤ k ≤ n.",
    pseudo:
      "record edges and set budget to n?k|visit each unordered vertex pair|emit exactly missing pairs|return emitted pairs and n−k",
    python: `def solve(n, edges, k):
    adj = [[False]*n for _ in range(n)]
    for u, v in edges:
        adj[u][v] = adj[v][u] = True
    missing = [(i, j) for i in range(n)
               for j in range(i+1, n) if not adj[i][j]]
    return missing, n-k`,
    tests: `assert solve(3, [(0,1),(1,2)], 2) == ([(0,2)], 1)
assert solve(2, [(1,0)], 2) == ([], 0)`,
    cost: [
      "Θ(n² + m)",
      "Θ(n²)",
      "In an explicit n-vertex graph, building the matrix requires n² slots and m edge updates. The loop visits each unordered pair once. The complement itself may contain quadratically many edges. This cost transforms the instance, not solves it.",
    ],
    format:
      "Vertex count from 2 to 8, then k, then undirected endpoint pairs. Cells list complement edges.",
    input: "4 3 0 1 0 2 1 2",
    example:
      "The first three vertices form a triangle. Only the three pairs involving vertex 3 are missing. Their complement edges are all covered by that single vertex, agreeing with a budget of 4−3.",
    trace: ([n, k, ...a], add) => {
      need(k >= 0 && k <= n, "Choose k between 0 and n.")
      const e = edges(n, a),
        out: string[] = []
      add(
        1,
        "Set cover budget",
        "Selecting k clique vertices leaves n−k vertices for the cover.",
        { n, k, budget: n - k },
        [],
      )
      for (const i of vertices(n))
        for (let j = i + 1; j < n; j++) {
          const ok = e.some(([u, v]) => (u === i && v === j) || (v === i && u === j))
          if (!ok) out.push(i + "–" + j)
          add(
            ok ? 2 : 3,
            "Inspect " + i + "–" + j,
            ok
              ? "An original edge is absent from the complement."
              : "An original nonedge becomes a required cover edge.",
            { budget: n - k, count: out.length },
            out,
          )
        }
      return "Budget " + (n - k) + " for " + out.length + " edges"
    },
    claim: [
      "If A reduces to B and B belongs to P, then A belongs to P.",
      true,
      "Compose the polynomial transformation with the polynomial solver. The output length of the first stage is polynomially bounded, so the composition is polynomial.",
    ],
    predict: [
      "A clique target of 4 in a 9-vertex graph maps to what cover budget in the complement?",
      "5",
      "Count vertices outside the candidate set.",
      "Outside a four-member independent set are 9−4=5 vertices. Those vertices cover every complement edge.",
    ],
    choose: [
      "A is known NP-complete and you want to prove B NP-hard. Which translation helps?",
      "Map A instances to equivalent B instances",
      "Map B instances to equivalent A instances",
      "A solver for B would solve every A instance after preprocessing.",
      "This shows that B can use an A solver. Even easy problems can reduce to a hard one.",
    ],
  },
  {
    id: "approximation",
    week: "12",
    level: "Advanced",
    idea: "Sometimes finding the best solution is too costly, but a guaranteed bound is still useful. For minimum vertex cover we can produce a legal solution and a lower bound on the optimum in one scan.",
    theory: `A vertex cover is a set touching every edge. A matching is a set of edges that share no endpoints. Scan the edges and pick an edge whenever neither endpoint has been selected yet. Include both endpoints in the cover. The picked edges form a maximal matching: no additional edge can be added at the end.
Maximal means unable to extend. Maximum means largest possible. Computing a maximum matching is unnecessary here. For a minimization problem, a factor-ρ guarantee means cost ≤ ρ times the optimal cost on every valid instance. It says nothing about the average quality. The guarantee below assumes all vertices have equal cost.`,
    proof:
      "Every skipped edge already touched a selected vertex when inspected and remains covered. Each picked edge contributes two new vertices. Since the picked edges share no endpoints, any valid cover must pay for at least one separate vertex per picked edge. Thus the returned size is twice a lower bound and at most twice the optimum.",
    trap: "Taking just one arbitrary endpoint of every matching edge may leave other edges uncovered. Conversely, summing one required vertex per arbitrary edge is not a valid lower bound if those edges share endpoints.",
    task: "Write solve(n, edges) returning a vertex cover using both endpoints of a greedy maximal matching. Use Boolean flags and return vertex IDs in ascending order.",
    pseudo:
      "mark no vertices|scan each edge once|if neither endpoint marked, mark both|return marked vertices",
    python: `def solve(n, edges):
    used = [False]*n
    for u, v in edges:
        if not used[u] and not used[v]:
            used[u] = used[v] = True
    return [i for i in range(n) if used[i]]`,
    tests: `assert solve(4, [(0,1),(0,2),(0,3)]) == [0,1]
assert solve(3, []) == []`,
    cost: [
      "Θ(V + E)",
      "Θ(V)",
      "Initialize and scan one flag per vertex. Each edge requires two indexed tests and at most two writes. No search for an optimal cover is performed.",
    ],
    input: "5 0 1 1 2 2 3 3 4",
    format: pairFormat + " Undirected. Each cell shows whether that vertex has entered the cover.",
    example:
      "Pick 0–1. Edge 1–2 is already covered. Picking 2–3 forces a second independent obligation on any solution. For this path the proposed cover has size four, while {1,3} suffices. The bound can be tight.",
    trace: ([n, ...a], add) => {
      const e = edges(n, a),
        used = vertices(n).map(() => false)
      let bound = 0
      const row = () => used.map((b) => (b ? "in" : "out"))
      add(1, "Start empty", "No edges have been processed yet.", { bound }, row())
      for (const [u, v] of e) {
        const take = !used[u] && !used[v]
        if (take) {
          used[u] = used[v] = true
          bound++
        }
        add(
          take ? 3 : 2,
          "Inspect " + u + "–" + v,
          take
            ? "Both endpoints are free. Add a disjoint edge to the matching and cover both endpoints."
            : "At least one endpoint already covers this edge.",
          { lowerBound: bound, coverSize: bound * 2 },
          row(),
          [u, v],
        )
      }
      return (
        "[" +
        vertices(n)
          .filter((i) => used[i])
          .join(", ") +
        "]"
      )
    },
    claim: [
      "The greedy proof requires a maximum-cardinality matching.",
      false,
      "Any maximal matching covers all edges through its endpoints. Disjointness alone provides the lower bound.",
    ],
    predict: [
      "If the matching contains five edges, how many vertices does the algorithm select?",
      "10",
      "Can two chosen edges share an endpoint?",
      "The edges are disjoint and each contributes two vertices. Any optimum needs at least five.",
    ],
    choose: [
      "You need a fast guaranteed cover for an unweighted graph. Which rule supports a factor-two proof?",
      "Take both endpoints of a maximal matching",
      "Take one arbitrary endpoint per matched edge",
      "Disjoint picked edges give a lower bound, and maximality implies coverage.",
      "In a star, choosing a leaf instead of the center leaves other spokes uncovered.",
    ],
  },
]
