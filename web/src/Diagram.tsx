import type { Snapshot } from "./content/unit"
type Point = { x: number; y: number; label: string }
type Edge = [number, number, number?]
type DiagramProps = { id: string; raw: string; frame: Snapshot }
const networks = [
  "traversals",
  "mst",
  "shortest-paths",
  "flow",
  "topological",
  "disjoint-sets",
  "union-find",
  "approximation",
  "reductions",
  "p-np",
]
const trees = ["heaps", "red-black", "heapsort", "top-k", "bst"]
function treeLayout(id: string, frame: Snapshot) {
  const links: number[][] = frame.cells.map(() => [])
  const size = id === "heapsort" ? Number(frame.state.end ?? frame.cells.length) : frame.cells.length
  for (let i = 1; i < size; i++) {
    if (id === "bst") {
      let p = 0
      const side = () => Number(frame.cells[i] > frame.cells[p])
      while (links[p][side()] !== undefined) p = links[p][side()]
      links[p][side()] = i
    } else links[Math.floor((i - 1) / 2)][(i - 1) % 2] = i
  }
  const points: Point[] = [],
    edges: Edge[] = []
  let rank = 0
  function visit(i: number, depth: number) {
    const [l, r] = links[i]
    if (l !== undefined) {
      edges.push([i, l])
      visit(l, depth + 1)
    }
    points[i] = {
      label: String(frame.cells[i]),
      x: 24 + rank++ * Math.min(58, 440 / Math.max(1, size - 1)),
      y: 24 + depth * 53,
    }
    if (r !== undefined) {
      edges.push([i, r])
      visit(r, depth + 1)
    }
  }
  if (size) visit(0, 0)
  return { points, edges }
}
function networkLayout(id: string, values: number[]) {
  const [n, ...rest] = values
  const start = id === "reductions" ? 1 : id === "p-np" ? rest[0] + 1 : 0
  const weighted = ["mst", "shortest-paths", "flow"].includes(id)
  const edges: Edge[] = []
  for (let i = start; i < rest.length; i += weighted ? 3 : 2)
    edges.push([rest[i], rest[i + 1], weighted ? rest[i + 2] : undefined])
  const points = Array.from({ length: n }, (_, i) => {
    const angle = Math.PI + (2 * Math.PI * i) / n
    return { x: 184 + 153 * Math.cos(angle), y: 114 + 90 * Math.sin(angle), label: String(i) }
  })
  return { points, edges }
}

export function Diagram({ id, raw, frame }: DiagramProps) {
  const tree = trees.includes(id)
  if (!tree && !networks.includes(id)) return null
  const vals = raw
    .trim()
    .split(/[,\s]+/)
    .map(Number)
  const { points, edges } = tree ? treeLayout(id, frame) : networkLayout(id, vals)
  if (!points.length || (tree && points.length > 15)) return null
  const directed = ["shortest-paths", "flow", "topological"].includes(id)
  const width = tree ? Math.max(...points.map((p) => p.x)) + 24 : 368
  const height = tree ? Math.max(...points.map((p) => p.y)) + 25 : 228
  if (height > 360) return null
  const active =
    id === "p-np"
      ? frame.focus.map((i) => vals[i + 2])
      : id === "flow"
        ? String(frame.state.path ?? "")
            .split("→")
            .filter(Boolean)
            .map(Number)
        : frame.focus
  const caption = tree
    ? "Tree view of the current array"
    : directed
      ? "Input graph · arrows show direction"
      : "Undirected input graph"
  return (
    <figure className="structure">
      <svg
        role="img"
        aria-label={
          caption +
          " · " +
          edges
            .map(
              ([u, v, w]) =>
                points[u].label + " to " + points[v].label + (w === undefined ? "" : " weight " + w),
            )
            .join(", ")
        }
        viewBox={"0 0 " + width + " " + height}
        style={{ width: width + "px" }}
      >
        <defs>
          <marker
            id="arrow"
            viewBox="0 0 10 10"
            markerWidth="5"
            markerHeight="5"
            refX="9"
            refY="5"
            orient="auto"
          >
            <path d="M 0 0 L 10 5 L 0 10 z" fill="#526fa5" />
          </marker>
        </defs>
        {edges.map(([u, v, w], i) => {
          const a = points[u],
            b = points[v],
            dx = b.x - a.x,
            dy = b.y - a.y,
            len = Math.hypot(dx, dy),
            sign = i % 2 ? -1 : 1
          const offset = edges.some(
            ([x, y], j) => i !== j && ((x === v && y === u) || (x === u && y === v)),
          )
            ? 25 * (edges.some(([x, y]) => x === v && y === u) ? 1 : sign)
            : 0
          const cx = (a.x + b.x) / 2 - (offset * dy) / len,
            cy = (a.y + b.y) / 2 + (offset * dx) / len
          const ex = b.x + ((cx - b.x) * 18) / Math.hypot(cx - b.x, cy - b.y),
            ey = b.y + ((cy - b.y) * 18) / Math.hypot(cx - b.x, cy - b.y)
          return (
            <g key={i}>
              <path
                d={"M" + a.x + " " + a.y + " Q" + cx + " " + cy + " " + ex + " " + ey}
                fill="none"
                stroke={active.includes(u) && active.includes(v) ? "#255fed" : "#93aace"}
                strokeWidth={2}
                markerEnd={directed ? "url(#arrow)" : undefined}
              />
              {w !== undefined && (
                <text
                  x={a.x * 0.16 + cx * 0.48 + b.x * 0.36}
                  y={a.y * 0.16 + cy * 0.48 + b.y * 0.36}
                  stroke="white"
                  strokeWidth="5"
                  paintOrder="stroke"
                  fill="#1c4084"
                >
                  {w}
                </text>
              )}
            </g>
          )
        })}
        {points.map(({ x, y, label }, i) => (
          <g key={i} transform={"translate(" + x + " " + y + ")"}>
            <circle
              r={16}
              stroke={active.includes(i) ? "#225ff6" : "#abc1e8"}
              strokeWidth={active.includes(i) ? 3 : 1.5}
              fill={
                id === "red-black"
                  ? label === "R"
                    ? "#b42e50"
                    : "#18243d"
                  : active.includes(i)
                    ? "#225ff6"
                    : "#f0f5ff"
              }
            />
            <text fill={active.includes(i) || id === "red-black" ? "white" : "#163b86"}>{label}</text>
          </g>
        ))}
      </svg>
      <figcaption>
        {caption}
        {id === "flow" ? " · original capacities" : ""}
      </figcaption>
    </figure>
  )
}
