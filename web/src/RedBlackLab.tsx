import { TracePanel } from "./StudyUnit"
import type { Unit } from "./content/unit"
import { useMemo, useState } from "react"
import { Shuffle } from "lucide-react"
import { insertion, deletion, treeTrace, type TreeFrame } from "./algorithms/redBlack"
import { treeCases } from "./content/treeCases"
import { useLesson } from "./storage"
import { Playback } from "./Playback"
import { Instruction } from "./Instruction"
function TreePicture({ frame: f }: { frame: TreeFrame }) {
  const data = f.nodes.map((node, i) => ({ ...node, x: 31 + i * 49, y: 30 + node.depth * 65 }))
  const width = 62 + (data.length - 1) * 49,
    height = Math.max(...data.map((n) => n.y)) + 36
  return (
    <figure className="rb-picture">
      <svg
        role="img"
        aria-label={data
          .map(
            (n) =>
              (n.key || "NIL") +
              (n.red ? " red" : " black") +
              (n.parent ? " under " + n.parent : " root") +
              " " +
              n.roles.join(", "),
          )
          .join(". ")}
        viewBox={"0 0 " + width + " " + height}
        style={{ width }}
      >
        {data.map((n, i) => {
          const p = data.find((v) => v.key === n.parent)
          return (
            p && <line key={i} x1={p.x} y1={p.y} x2={n.x} y2={n.y} stroke="#98a8c1" strokeWidth="2" />
          )
        })}
        {data.map((n, i) => (
          <g key={i} transform={"translate(" + n.x + " " + n.y + ")"}>
            {n.active && <circle r="23" fill="white" stroke="#2563eb" strokeWidth="3" />}
            <circle r="18" fill={n.red ? "#bc2742" : "#1d3048"} />
            <text y="4" textAnchor="middle" fill="white" fontSize="12">
              {n.key ? n.key + (n.red ? "R" : "B") : "NIL"}
            </text>
            {n.roles.length > 0 && (
              <text y="34" textAnchor="middle" fill="#194782" fontSize="11">
                {n.roles.join("/")}
              </text>
            )}
          </g>
        ))}
      </svg>
      <figcaption>In order · {f.order.join(" → ") || "empty"}</figcaption>
    </figure>
  )
}
function randomOps() {
  const keys = new Set<number>()
  while (keys.size < 8) keys.add(1 + Math.floor(Math.random() * 99))
  const list = [...keys]
  return list.concat(list.filter((_, i) => i % 2 === 0).map((k) => -k)).join(" ")
}
export function RedBlackLab({ unit }: { unit: Unit }) {
  const { progress: p, save } = useLesson()
  return (
    <section className="panel lab rb">
      <h2>Red-black tree visualizer</h2>
      <div className="variants">
        {["Updates", "Check colors"].map((v, i) => (
          <button
            key={v}
            className="secondary"
            aria-pressed={i ? p.variant === "colors" : p.variant !== "colors"}
            onClick={() => save({ variant: i ? "colors" : undefined, step: 0 }, true)}
          >
            {v}
          </button>
        ))}
      </div>
      {p.variant === "colors" ? <TracePanel u={unit} diagram={unit.id} /> : <TreeUpdates />}
    </section>
  )
}
function TreeUpdates() {
  const { progress: p, save } = useLesson()
  const initial = "10 5 1 7 6 12 15 -1 -10"
  const raw = p.treeOps ?? initial
  const frames = useMemo(() => treeTrace(raw), [raw])
  const [draft, set] = useState(raw)
  const [revision, bump] = useState(0)
  const [error, warn] = useState("")
  const last = frames.length - 1,
    step = Math.min(p.step ?? 0, last),
    f = frames[step]
  function apply(s: string, rule?: string) {
    bump((i) => i + 1)
    try {
      const trace = treeTrace(s)
      const start = rule ? trace.findIndex((frame) => frame.rule === rule) : 0
      save({ treeOps: s, step: Math.max(0, start) }, true)
      set(s)
      warn("")
    } catch (e) {
      warn((e as Error).message)
    }
  }
  const code = f.op > 0 ? insertion : deletion
  return (
    <>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          apply(draft)
        }}
      >
        <label htmlFor="tree-ops">Input</label>
        <input className="field" id="tree-ops" value={draft} onChange={(e) => set(e.target.value)} />
        <button className="secondary">Apply</button>
        <button
          type="button"
          className="secondary"
          aria-label="Random example"
          onClick={() => apply(randomOps())}
        >
          <Shuffle size={16} />
        </button>
        <button type="button" className="secondary" onClick={() => apply(initial)}>
          Example
        </button>
      </form>
      <small>
        Insert with 5 or +5 and delete with −5 (type -5). Up to 24 operations and 12 live keys from 1 to
        99. Duplicate inserts and absent deletes leave the set unchanged.
      </small>
      {error && (
        <p role="alert" className="error">
          {error}
        </p>
      )}
      <div className="variants">
        <select
          className="secondary"
          value=""
          aria-label="Jump to repair"
          onChange={(e) => apply(treeCases[e.target.value], e.target.value)}
        >
          <option disabled value="">
            Jump to a repair…
          </option>
          {Object.keys(treeCases).map((k) => (
            <option key={k} value={k}>
              {k}
            </option>
          ))}
        </select>
        <small>
          I · parent side during insertion. D · short side during deletion. Rewind to see the setup.
        </small>
      </div>
      <div className="sim live">
        <div className="stage">
          <div className="array-name">
            {f.op > 0 ? "Insert " : "Delete "}
            {Math.abs(f.op)} · {f.rule || "Tree update"}
          </div>
          <div className="tree-work">
            <div>
              <TreePicture frame={f} />
              <small>
                R red · B black · Ring marks the active node. Omitted children are black NIL leaves.
              </small>
              <div className="facts">
                {Object.entries(f.roles).map(([k, v]) => (
                  <span key={k}>
                    {k} <b>{v}</b>
                  </span>
                ))}
              </div>
              <div className={f.issues.length ? "tree-error" : "tree-ok"}>
                {f.issues.join(" · ") ||
                  "Properties hold · " + f.blackHeight + " black nodes from root through NIL"}
              </div>
            </div>
            <Instruction lines={code} line={f.line} />
          </div>
          <div className="caption" aria-live="polite">
            <strong>{f.action}</strong>
            <p>{f.why}</p>
            {step < last && <small>Up next · {frames[step + 1].action}</small>}
          </div>
        </div>
        <Playback key={revision} step={step} last={last} />
      </div>
      {step > 0 && (
        <details>
          <summary>Compare with the previous step</summary>
          <TreePicture frame={frames[step - 1]} />
          <p>
            {frames[step - 1].action} · {frames[step - 1].why}
          </p>
        </details>
      )}
      <details>
        <summary>How to read the checks</summary>
        <p>
          The verifier walks both subtrees after every change. It checks ordered keys, parent links, the
          root and NIL colors, adjacent reds and black counts. A temporary warning between recoloring and
          rotating is expected. The first unequal counts in a branch explain why that subtree cannot yet
          return a single black count to its parent. Checks and snapshots are teaching overhead, excluded
          from update costs.
        </p>
      </details>
    </>
  )
}
