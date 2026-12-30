import { useMemo, useState } from "react"
import { Shuffle } from "lucide-react"
import { Playback } from "./Playback"
import { mergeTrace, parseArray, pseudocode } from "./algorithms/merge"
import { useLesson } from "./storage"

const initialValues = [8, 3, 6, 2]
export function Visualizer() {
  const { progress: p, save } = useLesson()
  const values = p.input ?? initialValues
  const [input, setInput] = useState(values.join(", "))
  const [error, setError] = useState(false)
  const [revision, bump] = useState(0)
  const frames = useMemo(() => mergeTrace(values), [values])
  const last = frames.length - 1
  const step = Math.min(last, p.step ?? 0)
  const f = frames[step]
  const base = f.end - f.start <= 1
  const copying = f.line === 10
  const merging = f.line >= 5 && !copying
  function apply(a: number[] | null) {
    bump((n) => n + 1)
    if (!a) {
      setError(true)
      return
    }
    setError(false)
    setInput(a.join(", "))
    save({ input: a, step: 0 }, true)
  }
  return (
    <section className="panel lab">
      <header>
        <h2>Merge Sort visualizer</h2>
        <span>{f.comparisons} key comparisons</span>
      </header>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          apply(parseArray(input))
        }}
      >
        <label htmlFor="values">Input</label>
        <input
          className="field"
          id="values"
          placeholder="Empty array"
          value={input}
          onChange={(e) => setInput(e.target.value)}
        />
        <button className="secondary">Apply</button>
        <button
          type="button"
          className="secondary"
          aria-label="Randomize input"
          onClick={() => apply(Array.from({ length: 6 }, () => Math.floor(Math.random() * 20)))}
        >
          <Shuffle size={16} />
        </button>
      </form>
      <small className={error ? "error" : ""}>
        Use up to 8 integers from −99 to 99, separated by commas. Letters distinguish ties.
      </small>
      <div className="sim">
        <div className="stage">
          <div className="array-name">
            Array · {f.start} ≤ index &lt; {f.end}
          </div>
          <div className="array">
            {f.array.length === 0
              ? "[ ]"
              : f.array.map((item, k) => {
                  const active = k >= f.start && k < f.end
                  const pointer =
                    merging && (k === f.i && k < f.mid ? "i" : k === f.j && k < f.end ? "j" : "")
                  const used = merging && active && (k < f.mid ? k < f.i : k < f.j)
                  return (
                    <div
                      key={item.origin}
                      className={
                        "cell " +
                        (!active || used
                          ? "muted"
                          : base || copying
                            ? "success"
                            : k < f.mid
                              ? "left"
                              : "right") +
                        (k === f.mid && !base && active && !copying ? " gap" : "")
                      }
                    >
                      <small>{k}</small>
                      {item.label}
                      {pointer && <b>↑ {pointer}</b>}
                    </div>
                  )
                })}
          </div>
          <div className="array-name">Merge buffer</div>
          <div className="array output">
            {base
              ? "—"
              : f.array.slice(f.start, f.end).map((_, k) => (
                  <div className={"cell " + (f.output[k] ? "success" : "blank")} key={k}>
                    {f.output[k]?.label}
                  </div>
                ))}
          </div>
          <div className="caption" aria-live="polite">
            <strong>{f.stage}</strong>
            <p>{f.message}</p>
            {step < last && <small>Up next · {frames[step + 1].stage}</small>}
          </div>
        </div>
        <div className="trace-code">
          <div className="array-name">Pseudocode</div>
          <pre>
            {pseudocode.map((line, i) => (
              <span key={i} aria-current={i === f.line ? "step" : undefined}>
                {line}
              </span>
            ))}
          </pre>
          <small>
            hi is exclusive. The shared buffer is allocated once. ++ advances a cursor after use.
          </small>
        </div>
        <Playback key={revision} step={step} last={last} />
      </div>
      <p className="tip">Try 7, 2, 7, 4. Pause when the two 7s meet. Which cursor should move first?</p>
    </section>
  )
}
