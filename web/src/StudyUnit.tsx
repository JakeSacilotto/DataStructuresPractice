import { cases } from "./content/cases"
import { companions } from "./content/variants"
import { example } from "./algorithms/examples"
import { Instruction } from "./Instruction"
import { Shuffle } from "lucide-react"
import { useMemo, useState } from "react"
import { Link } from "react-router-dom"
import { Playback } from "./Playback"
import { Diagram } from "./Diagram"
import { useLesson } from "./storage"
import { simulate, type Unit } from "./content/unit"

export type CodeTask = Pick<Unit, "task" | "pseudo" | "python" | "tests">
export function Implementation({ task }: { task: CodeTask }) {
  return (
    <>
      <h2>From a plan to Python</h2>
      <p>{task.task}</p>
      <h3>Pseudocode</h3>
      <pre className="listing">{task.pseudo.split("|").join("\n")}</pre>
      <h3>Python 3</h3>
      <pre className="listing">{task.python}</pre>
      <h3>Check it yourself</h3>
      <pre className="listing">{task.tests}</pre>
    </>
  )
}
export function Coding({ task }: { task: CodeTask }) {
  const { progress: p, save } = useLesson()
  return (
    <details className="panel coding">
      <summary>Interview prep · Coding challenge · Self-check</summary>
      <p>{task.task}</p>
      <pre className="listing">{task.tests}</pre>
      <label>
        Draft your Python solution
        <textarea
          className="field"
          value={p.draft ?? ""}
          onChange={(e) => save({ draft: e.target.value })}
          spellCheck={false}
          maxLength={12000}
          rows={9}
        />
      </label>
      <small>
        Saved with this lesson. Code stays as text. Run the assertions in your own Python environment.
      </small>
      {!p.independent && (
        <details>
          <summary>Hint · Outline the steps</summary>
          <pre className="listing">{task.pseudo.split("|").join("\n")}</pre>
        </details>
      )}
      {p.independent && !p.draft?.trim() ? (
        <p>Draft a solution before checking the reference.</p>
      ) : (
        <details>
          <summary>Show reference solution</summary>
          <pre className="listing">{task.python}</pre>
          <p>
            Trace both programs on the assertions above. Check the assumptions, boundary cases and cost
            analysis in Notes. This exercise is ungraded.
          </p>
        </details>
      )}
    </details>
  )
}
export function UnitNotes({ unit: u }: { unit: Unit }) {
  return (
    <article className="panel prose">
      <h2>The idea</h2>
      <p>{u.idea}</p>
      <h2>How it works</h2>
      {u.theory.split("\n").map((s) => (
        <p key={s}>{s}</p>
      ))}
      <h2>Why it works</h2>
      <p>{u.proof}</p>
      <div className="tip">
        <strong>Common mistake</strong>
        <p>{u.trap}</p>
      </div>
      <Implementation task={u} />
      <h2>Time and space</h2>
      <table>
        <tbody>
          <tr>
            <th>Running time</th>
            <td>{u.cost[0]}</td>
          </tr>
          <tr>
            <th>Extra space</th>
            <td>{u.cost[1]}</td>
          </tr>
        </tbody>
      </table>
      <p>{u.cost[2]}</p>
      <h3>How the input changes the cost</h3>
      <p>{cases[u.id]}</p>
      <Link className="back" to="/learn/complexity-lab/notes">
        Compare growth rates in the complexity lab →
      </Link>
      {companions[u.id]?.map((c) => (
        <details key={c.name}>
          <summary>Compare · {c.name}</summary>
          <Implementation task={c} />
          <p>{c.analysis}</p>
          <p>{c.warning}</p>
        </details>
      ))}
      <h2>Interview application</h2>
      <p>{u.choose[0]}</p>
      <details>
        <summary>Compare two approaches</summary>
        <p>
          <strong>{u.choose[1]}</strong> — {u.choose[3]}
        </p>
        <p>
          <strong>{u.choose[2]}</strong> — {u.choose[4]}
        </p>
      </details>
    </article>
  )
}
export function UnitExample({ unit: u }: { unit: Unit }) {
  const frames = simulate(u, u.input)
  return (
    <article className="panel prose">
      <h2>Work through a small input</h2>
      <p>{u.format}</p>
      <pre className="listing">{u.input}</pre>
      <p>{u.example}</p>
      <h2>Trace the changes</h2>
      <p>
        Before opening each step, predict what will change. Follow the state from the previous step and
        check the reason for each decision.
      </p>
      {frames.map((f, i) => (
        <details key={i} open={i === 0}>
          <summary>
            {i + 1}. {f.title}
          </summary>
          <p>{f.reason}</p>
          <div className="facts">
            {Object.entries(f.state).map(([key, v]) => (
              <span key={key}>
                {key} <b>{String(v)}</b>
              </span>
            ))}
          </div>
          {!!f.cells.length && <pre className="listing">{f.cells.join("  ")}</pre>}
        </details>
      ))}
      <Link className="secondary" to={"/learn/" + u.id + "/visualizer"}>
        Try another input →
      </Link>
    </article>
  )
}
export function UnitLab({ unit, title }: { unit: Unit; title: string }) {
  const { progress: p, save } = useLesson()
  const options = companions[unit.id] ?? []
  const variant = options.find((c) => c.name === p.variant)
  return (
    <section className="panel lab">
      <h2>{title} visualizer</h2>
      {!!options.length && (
        <div className="variants">
          {[options[0].main, ...options.map((c) => c.name)].map((name, i) => (
            <button
              className="secondary"
              key={name}
              aria-pressed={name === (variant?.name ?? options[0].main)}
              onClick={() => {
                if (name !== (variant?.name ?? options[0].main))
                  save({ variant: i ? name : undefined, raw: undefined, step: 0 }, true)
              }}
            >
              {name}
            </button>
          ))}
        </div>
      )}
      <TracePanel
        key={variant?.name ?? unit.id}
        u={variant ? { ...unit, ...variant, trap: variant.warning } : unit}
        diagram={variant?.diagram ?? unit.id}
      />
    </section>
  )
}
export function TracePanel({ u, diagram }: { u: Unit; diagram: string }) {
  const { progress: p, save } = useLesson()
  const raw = p.raw ?? u.input
  const [draft, set] = useState(raw)
  const [error, warn] = useState("")
  const [revision, bump] = useState(0)
  const frames = useMemo(() => {
    try {
      return simulate(u, raw)
    } catch {
      return simulate(u, u.input)
    }
  }, [u, raw])
  const last = frames.length - 1
  const step = Math.min(last, p.step ?? 0)
  const f = frames[step]
  function apply(value: string) {
    bump((n) => n + 1)
    try {
      simulate(u, value)
      warn("")
      set(value)
      save({ raw: value, step: 0 }, true)
    } catch (err) {
      warn((err as Error).message)
    }
  }
  const columns =
    diagram === "matrix"
      ? Number(raw.trim().split(/[,\s]+/)[0])
      : u.id === "grid-bfs"
        ? raw.trim().split(/\s+/)[0].length
        : 0
  return (
    <>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          apply(draft)
        }}
      >
        <label htmlFor="custom">Input</label>
        <input id="custom" className="field" value={draft} onChange={(e) => set(e.target.value)} />
        <button className="secondary">Apply</button>
        <button
          type="button"
          className="secondary"
          aria-label="Random example"
          title="Random example"
          onClick={() => apply(example(u.id, p.variant))}
        >
          <Shuffle size={16} />
        </button>
        <button className="secondary" type="button" onClick={() => apply(u.input)}>
          Example
        </button>
      </form>
      <small>{u.format}</small>
      {error && (
        <p className="error" role="alert">
          {error} The current trace is unchanged.
        </p>
      )}
      <div className="sim live">
        <div className="stage">
          <div className="array-name">Input · {raw}</div>
          <Diagram id={diagram} raw={raw} frame={f} />
          <div
            className="sequence"
            style={
              columns
                ? { display: "grid", gridTemplateColumns: "repeat(" + columns + ", minmax(0,42px))" }
                : undefined
            }
          >
            {f.cells.map((v, i) => (
              <span key={i} className={f.focus.includes(i) ? "hot" : ""}>
                <small>{diagram === "matrix" ? Math.floor(i / columns) + "," + (i % columns) : i}</small>
                {v}
              </span>
            ))}
          </div>
          <div className="facts">
            {Object.entries(f.state).map(([key, v]) => (
              <span key={key}>
                {key} <b>{String(v)}</b>
              </span>
            ))}
          </div>
          <div className="caption" aria-live="polite">
            <strong>{f.title}</strong>
            <p>{f.reason}</p>
            {step < last && <small>Up next · {frames[step + 1].title}</small>}
          </div>
          <Instruction lines={[...u.pseudo.split("|"), "report result"]} line={f.line - 1} />
        </div>
        <Playback key={revision} step={step} last={last} />
      </div>
      {step > 0 && (
        <details>
          <summary>Compare with the previous step</summary>
          <p>
            {frames[step - 1].title} · {frames[step - 1].reason}
          </p>
          <pre className="listing">{frames[step - 1].cells.join("  ")}</pre>
          <div className="facts">
            {Object.entries(frames[step - 1].state).map(([k, v]) => (
              <span key={k}>
                {k} <b>{v}</b>
              </span>
            ))}
          </div>
        </details>
      )}
      <p className="tip">{u.trap}</p>
    </>
  )
}
