// Generate valid domains rather than arbitrary text that the learner must repair.
export function example(id: string, variant?: string, random = Math.random) {
  const n = (size = 9) => Math.floor(random() * size)
  const series = (count = 6) => Array.from({ length: count }, () => 1 + n())
  const word = (length = 7) =>
    series(length)
      .map((v) => "abcd"[v % 4])
      .join("")
  const order = () => {
    const a = [0, 1, 2, 3]
    for (let i = 3; i > 0; i--) {
      const j = n(i + 1)
      ;[a[i], a[j]] = [a[j], a[i]]
    }
    return a.join("")
  }
  const seq = series()
  const sorted = [...seq].sort((a, b) => a - b)
  const graph = (weighted = false) => {
    const edges = [
      [0, 1],
      [0, 2],
      [1, 3],
      [2, 3],
      [3, 4],
      [1, 4],
    ]
    if (n(2)) edges.splice(n(edges.length), 1)
    return [5, ...edges.flatMap((pair) => (weighted ? [...pair, 1 + n()] : pair))]
  }
  const pairs = () => series(4).flatMap((v) => [v, v + n(5) + 1])
  switch (variant) {
    case "Quicksort":
    case "Next greater":
    case "Running median":
      return seq.join(" ")
    case "Matrix chain":
      return series(5).join(" ")
    case "0/1 knapsack":
      return [6 + n(5), ...series(8)].join(" ")
  }
  switch (id) {
    case "growth":
      return String(n(7) + 3)
    case "recurrences":
      return String(2 ** (n(5) + 2))
    case "randomized":
      return seq.map((_, i) => n(i + 1)).join(" ")
    case "amortized":
      return [seq[0], seq[1], -1 - n(3), seq[2], seq[3], -1 - n(4)].join(" ")
    case "stacks-queues":
      return [seq[0], seq[1], 0, seq[2], 0, 0].join(" ")
    case "hash-maps":
      return [seq[0] + seq[4], ...seq].join(" ")
    case "two-pointers":
      return [sorted[1] + sorted[4], ...sorted].join(" ")
    case "sliding-windows":
      return word()
    case "prefix-sums":
      return [n(3), 4 + n(3), ...seq.map((v) => v - 4)].join(" ")
    case "monotonic":
    case "top-k":
      return [2 + n(3), ...seq].join(" ")
    case "quicksort":
      return [n(6), ...seq].join(" ")
    case "binary-search":
      return [n(11), ...sorted].join(" ")
    case "intervals":
    case "greedy":
      return pairs().join(" ")
    case "red-black":
      return Array.from({ length: 7 }, () => (n(2) ? "B" : "R")).join("")
    case "disjoint-sets":
    case "union-find":
    case "traversals":
    case "topological":
    case "approximation":
      return graph().join(" ")
    case "p-np":
      return [5, 3, 0, 1, 2, ...graph().slice(1), 1, 2].join(" ")
    case "reductions":
      return [5, 2 + n(3), ...graph().slice(1)].join(" ")
    case "shortest-paths":
    case "flow":
    case "mst":
      return graph(true).join(" ")
    case "tries": {
      const key = word(3)
      return [key, key + word(1), n(2) ? key : word(4), word(3)].join(" ")
    }
    case "stable-matching":
      return Array.from({ length: 2 }, () => Array.from({ length: 4 }, order).join(" ")).join(" / ")
    case "backtracking":
      return [seq[1] + seq[3], ...seq].join(" ")
    case "grid-dp":
      return word(5) + " " + word(4)
    case "grid-bfs":
      return Array.from({ length: 4 }, (_, i) =>
        Array.from({ length: 4 }, (_, j) => (i + j === 0 || i + j === 6 ? "S" : n(4) ? "." : "#")).join(
          "",
        ),
      ).join(" ")
    default:
      return seq.join(" ")
  }
}
