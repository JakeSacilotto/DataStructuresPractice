import type { countTrace } from "./algorithms/counts"

type Call = {
  size: number
  start: number
  x: number
  y: number
  parent?: Call
  returned: boolean
  children: number
}
// Reconstruct the visible prefix from the actual enter and return events.
export function CallTree({ frames }: { frames: ReturnType<typeof countTrace> }) {
  const nodes: Call[] = [],
    active: Call[] = []
  for (const f of frames) {
    if (f.line === 0) {
      const parent = active.at(-1)
      const start = parent ? parent.start + (parent.children++ ? Math.floor(parent.size / 2) : 0) : 0
      const size = f.stack.at(-1)!
      const node = {
        size,
        start,
        x: (start + size / 2) * 40,
        y: 19 + active.length * 45,
        parent,
        returned: false,
        children: 0,
      }
      active.push(node)
      nodes.push(node)
    } else if (f.line === 2 || f.line === 7) active.pop()!.returned = true
  }
  const n = nodes[0].size
  return (
    <figure className="rb-picture">
      <svg
        width={40 * n}
        height={39 + Math.ceil(Math.log2(n)) * 45}
        role="img"
        aria-label={nodes.length + " calls entered, " + active.length + " active"}
      >
        {nodes.map(
          ({ parent, x, y }, i) =>
            parent && (
              <line
                key={i}
                x1={parent.x}
                y1={parent.y}
                x2={x}
                y2={y}
                stroke="#a1b6d9"
                strokeWidth="1.5"
              />
            ),
        )}
        {nodes.map((v, i) => (
          <g key={i} transform={"translate(" + v.x + " " + v.y + ")"}>
            <circle
              r="15"
              fill={v === active.at(-1) ? "#215bcd" : v.returned ? "#eef2f7" : "#deebff"}
              stroke={v.returned ? "#bac7d9" : "#215bcd"}
              strokeDasharray={v.returned ? "4 2" : undefined}
            />
            <text
              textAnchor="middle"
              y="4"
              fontSize="12"
              fill={v === active.at(-1) ? "white" : "#203653"}
            >
              {v.size}
            </text>
          </g>
        ))}
      </svg>
      <figcaption>
        {nodes.length} {nodes.length === 1 ? "call" : "calls"} entered · Each node shows the call size.
        Dashed nodes have returned.{" "}
        {active.length ? "The filled blue node is running." : "The stack is empty."}
      </figcaption>
    </figure>
  )
}
