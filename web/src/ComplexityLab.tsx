import { CallTree } from "./CallTree"
import { useState } from "react"
import { Link } from "react-router-dom"
import { Shuffle } from "lucide-react"
import { useLesson } from "./storage"
import { Playback } from "./Playback"
import { Instruction } from "./Instruction"
import { curves, counters, countTrace, experiment, type Experiment } from "./algorithms/counts"
import { labCode } from "./content/complexityLab"
import { Implementation } from "./StudyUnit"

const format = (v: number) => v.toLocaleString("en-US", { maximumFractionDigits: 2 })
const colors = ["#536581", "#047967", "#2459de", "#8c44bd", "#ca4a24", "#b52159", "#6d4900"]
export function GrowthChart() {
  const [size, set] = useState(6)
  const [log, scale] = useState(true)
  const [visible, toggle] = useState(curves.map(() => true))
  const end = 2 * size
  const values = Array.from({ length: end }, (_, i) => i + 1)
  const max = Math.max(1, ...curves.map((c, i) => (visible[i] ? c[2](end) : 0)))
  const height = log ? Math.ceil(Math.log10(1 + max)) : max
  const x = (n: number) => 64 + (500 * (n - 1)) / (end - 1)
  const y = (v: number) => 219 - (190 * (log ? Math.log10(v + 1) : v)) / height
  const ticks = log
    ? Array.from({ length: height + 1 }, (_, i) => (i === 0 ? 0 : 10 ** i - 1)).filter(
        (_, i) => i % Math.max(1, Math.ceil(height / 5)) === 0,
      )
    : [0, max / 4, max / 2, (max * 3) / 4, max]
  return (
    <div className="growth">
      <header>
        <label>
          Input n = {size}
          <input
            aria-label="Base input size"
            type="range"
            min="2"
            max="10"
            value={size}
            onChange={(e) => set(+e.target.value)}
          />
        </label>
        <label>
          <input type="checkbox" checked={log} onChange={(e) => scale(e.target.checked)} /> Log scale
        </label>
      </header>
      <svg
        role="img"
        aria-label={"Growth comparison up to " + end + " items. Numeric values in table below."}
        viewBox="0 0 610 264"
      >
        {ticks.map((v) => (
          <g key={v}>
            <line x1={64} x2={564} y1={y(v)} y2={y(v)} stroke="#e1e7f1" />
            <text textAnchor="end" x={55} y={y(v) + 4}>
              {v >= 10000 ? v.toExponential(0) : format(v)}
            </text>
          </g>
        ))}
        {curves.map(
          (c, i) =>
            visible[i] && (
              <g key={c[0]}>
                <polyline
                  fill="none"
                  strokeWidth={2.4}
                  stroke={colors[i]}
                  points={values.map((n) => x(n) + "," + y(c[2](n))).join(" ")}
                />
                {[size, end].map((n) => (
                  <circle key={n} r="4" fill={colors[i]} cx={x(n)} cy={y(c[2](n))} />
                ))}
              </g>
            ),
        )}
        {[1, size, end].map((n) => (
          <g key={n}>
            <line x1={x(n)} x2={x(n)} y1="24" y2="219" stroke="#7e90af" strokeDasharray="3 5" />
            <text x={x(n)} y="240" textAnchor="middle">
              {n}
            </text>
          </g>
        ))}
        <text x="314" y="258" textAnchor="middle">
          Input size
        </text>
      </svg>
      <small>
        {log
          ? "Vertical position uses log₁₀(1 + work) so small and large functions fit together."
          : "Vertical position is proportional to work. Hide the fastest curves to separate the slower ones."}{" "}
        The table uses unscaled function values.
      </small>
      <table>
        <thead>
          <tr>
            <th>Model</th>
            <th>n = {size}</th>
            <th>2n = {end}</th>
            <th>Factor</th>
          </tr>
        </thead>
        <tbody>
          {curves.map(([name, formula, fn, detail], i) => (
            <tr key={name}>
              <th>
                <label style={{ color: colors[i] }}>
                  <input
                    type="checkbox"
                    checked={visible[i]}
                    disabled={visible[i] && visible.filter(Boolean).length === 1}
                    onChange={() => toggle(visible.map((on, k) => (i === k ? !on : on)))}
                  />{" "}
                  {formula}
                </label>
                <details>
                  <summary>{name}</summary>
                  {detail}
                </details>
              </th>
              <td>{format(fn(size))}</td>
              <td>{fn(end) > 1e10 ? fn(end).toExponential(3) : format(fn(end))}</td>
              <td>
                {fn(end) / fn(size) > 1e6
                  ? (fn(end) / fn(size)).toExponential(2)
                  : format(fn(end) / fn(size))}
                ×
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
export function ComplexityNotes() {
  return (
    <article className="panel prose">
      <h2>How much more work will a larger input take?</h2>
      <p>
        Start with a concrete input. Let n be the number of records. Checking a record is one operation
        if its fields fit in fixed-size machine words. Comparing two long strings can inspect many
        characters, so count those separately. If a second list has m records, preserve both variables
        unless the problem relates them.
      </p>
      <p>
        A running time function T(n) describes work as the input grows. An exact count names one
        operation, such as a comparison. A growth bound ignores constant factors and small inputs.
        Elapsed time in milliseconds also depends on the machine, memory, language and workload. Neither
        the chart nor the step counter is a stopwatch.
      </p>
      <h2>Choose a case before a bound</h2>
      <p>
        Scan a nonempty list from the front, stopping at the first target. Best case, it is first and one
        comparison suffices. Worst case, it is absent or last and all n comparisons are needed. For a
        target present once and equally likely at each position, the average is (1+2+…+n)/n = (n+1)/2. A
        different probability model can change that average. Only an index is needed, so all three cases
        use constant extra space.
      </p>
      <p>
        Now take a particular cost function f, such as that worst case. For sufficiently large inputs,
        Big O is an upper bound, Big Omega (Ω) is a lower bound and Big Theta (Θ) is both. An upper bound
        requires a fixed positive constant c and threshold n₀ such that f(n) ≤ c·g(n) for all n ≥ n₀.
        Reverse the inequality for Ω. Two different positive constants can enclose f for Θ.
      </p>
      <p>
        For example, 2n ≤ 2n+7 ≤ 9n for n ≥ 1. This proves Θ(n). It is also O(n²), but that bound tells
        us less. Big O does not mean worst case. Even the best-case function can have an upper bound.
      </p>
      <h2>Compare seven growth models</h2>
      <p>
        Predict what happens when n doubles. Change n, turn individual curves on or off, and expand a
        name to see when the model occurs. Fractional values represent mathematical functions, not
        partial operations.
      </p>
      <GrowthChart />
      <h2>From a loop to a sum</h2>
      <p>
        For consecutive loops, add costs. For nested loops, determine how often the inner statement runs
        for each outer index. A fixed n visits on each of n rows gives n². If row i instead has i visits,
        the count is 0 + 1 + … + n−1 = n(n−1)/2. A counter that doubles from 1 reaches 2ᵏ after k
        updates. Solving 2ᵏ ≥ n gives k ≥ log₂ n. Rounding and strict versus inclusive comparisons affect
        the exact count.
      </p>
      <h2>Recursion trees and stack space</h2>
      <p>
        A recursive function calls itself on a smaller argument until a stopping rule, the base case,
        applies. A recurrence expresses its cost in terms of smaller costs. A recursion tree draws one
        node for every call. A stack frame is storage retained by a call until it returns. Only the
        active path occupies the call stack when sibling calls run one after another.
      </p>
      <p>
        In T(n) = 2T(n/2) + n the two children each handle half the input. At depth d there are 2ᵈ calls
        each doing n/2ᵈ local work. Multiplying gives n per level. Halving until size one takes log₂ n
        levels for powers of two. This gives Θ(n log n) time. With constant-size frames, peak stack space
        is Θ(log n). If a separate n-item merge buffer is needed, total auxiliary space is Θ(n).
      </p>
      <h2>The Master Theorem</h2>
      <p>
        For T(n) = aT(n/b) + f(n) with constant a ≥ 1, b &gt; 1, a constant base cost and nonnegative
        local work, compare f(n) with nᵖ where p = log_b a. This power gives the order of the number of
        leaves. These are the three standard cases.
      </p>
      <ol>
        <li>
          <strong>Leaves dominate.</strong> If f(n) is O(nᵖ⁻ᵋ) for some ε &gt; 0, the answer is Θ(nᵖ).
          Four half-size calls and a linear toll give Θ(n²).
        </li>
        <li>
          <strong>Levels balance.</strong> If f(n) is Θ(nᵖ), each level contributes the same order.
          Multiply by the depth for Θ(nᵖ log n). Two half-size calls and linear work give merge sort.
        </li>
        <li>
          <strong>Root dominates.</strong> If f(n) is Ω(nᵖ⁺ᵋ) and a·f(n/b) ≤ c·f(n) eventually for a
          constant c &lt; 1, level totals shrink geometrically. The answer is Θ(f(n)). With two half-size
          calls and n² local work, the child tolls sum to n²/2.
        </li>
      </ol>
      <p>
        Here ε means any fixed positive gap between exponents. T(n−1)+n does not fit the fixed-factor
        split. A logarithmic gap alone is not a polynomial gap. Expand the sum or prove a bound by
        induction if a listed case does not apply.
      </p>
      <h2>Amortized analysis</h2>
      <p>
        Sometimes one operation pays for many others. Append into a table that doubles only when full. A
        resize copies all live items, but the old capacities form a geometric sum. The first n appends
        copy fewer than 2n items altogether. Counting the n new writes gives fewer than 3n moves for
        every such sequence. This guarantee assumes no input distribution. An individual append can still
        take linear time.
      </p>
      <div className="tip">
        Interview routine · Identify sizes, name the primitive operation, write its sum or recurrence,
        solve it, then count the largest simultaneously live storage. Compare against a simpler
        alternative and state assumptions.
      </div>
      <p>
        <Link className="secondary" to="/learn/complexity-lab/visualizer">
          Open operation counter →
        </Link>
      </p>
      <Implementation task={labCode} />
    </article>
  )
}
export function ComplexityExample() {
  return (
    <article className="panel prose">
      <h2>Unfamiliar code · A shrinking inner loop</h2>
      <p>
        Trace this example on paper for n = 8. One tick means one increment. Predict the total before
        opening the explanation.
      </p>
      <pre className="listing">{labCode.python}</pre>
      <details>
        <summary>1. What changes between passes?</summary>
        <p>
          Integer division halves the width and discards any remainder. Starting with 8 gives widths 8,
          4, 2, 1. The next value 0 fails the guard. The loop cannot run forever for a positive integer.
        </p>
      </details>
      <details>
        <summary>2. Add or multiply?</summary>
        <p>
          Each width determines its own inner length. The running totals are 8, 12, 14, 15. Multiplying 8
          by four would assume that all rows have width eight. For n = 5, the widths are 5, 2, 1 and the
          total is 8.
        </p>
      </details>
      <details>
        <summary>3. Give tight time and space bounds</summary>
        <p>
          The first pass alone costs n. The whole sum is at most n(1+1/2+1/4+…) = 2n. The two bounds
          prove Θ(n). The count and current indices occupy constant auxiliary space. Values of the inputs
          do not affect the number of visits for a fixed n.
        </p>
      </details>
      <h2>Change one assumption</h2>
      <p>
        What if the inner loop always used the original input size? Its length would stay fixed across
        logarithmically many outer passes, so the cost would become Θ(n log n). The nesting depth did not
        change.
      </p>

      <h2>Predict the stack</h2>
      <p>
        Now try the recursion tree in the visualizer with size 4. Write down the total number of calls
        and maximum simultaneously live calls.
      </p>
      <details>
        <summary>Compare your prediction</summary>
        <p>
          The root makes two size-two calls, each making two leaves. That is seven calls altogether. Only
          the path 4 → 2 → 1 is active at the deepest moment, so three frames coexist. The two size-two
          loops spend four ticks together and the root spends four more.
        </p>
      </details>
    </article>
  )
}
export function CounterLab() {
  const { progress: p, save } = useLesson()
  const mode = experiment(p.experiment)
  const n = p.size ?? 4
  const info = counters[mode]
  const frames = countTrace(mode, n)
  const step = Math.min(frames.length - 1, p.step ?? 0)
  const f = frames[step]
  const [draft, set] = useState(String(n))
  const [version, bump] = useState(0)
  function reset(experiment: Experiment, size: number) {
    set(String(size))
    bump((k) => k + 1)
    save({ size, experiment, step: 0 }, true)
  }
  return (
    <section className="panel lab counter">
      <h2>Count the work</h2>
      <div className="variants">
        {Object.entries(counters).map(([id, c]) => (
          <button
            key={id}
            aria-pressed={mode === id}
            className="secondary"
            onClick={() => reset(experiment(id), n)}
          >
            {c.name}
          </button>
        ))}
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          reset(mode, Number(draft))
        }}
      >
        <label htmlFor="counter-n">Input size n</label>
        <input
          id="counter-n"
          className="field"
          type="number"
          min="1"
          max="16"
          required
          value={draft}
          onChange={(e) => set(e.target.value)}
        />
        <button className="secondary">Apply</button>
        <button
          type="button"
          className="secondary"
          aria-label="Random example"
          onClick={() => reset(mode, 1 + Math.floor(Math.random() * 16))}
        >
          <Shuffle size={16} />
        </button>
      </form>
      <small>
        One tick counts the selected operation, not the bookkeeping or elapsed time. Animation speed
        changes only playback.
      </small>
      <Prediction
        key={version}
        ticks={frames.at(-1)!.ticks}
        explanation={info.why}
        formula={info.formula}
      />
      <div className="sim live">
        <div className="stage">
          <div className="facts">
            <span>
              n <b>{n}</b>
            </span>
            <span>
              Ticks <b>{f.ticks}</b>
            </span>
            <span>{f.vars}</span>
            {mode === "calls" && (
              <span>
                Peak frames <b>{f.peak}</b>
              </span>
            )}
          </div>
          {mode === "calls" && (
            <div>
              <CallTree frames={frames.slice(0, step + 1)} />
              <strong>Live frames · caller to current</strong>
              <div className="sequence">
                {f.stack.map((v, i) => (
                  <span key={i} className={i === f.stack.length - 1 ? "hot" : ""}>
                    n={v}
                  </span>
                ))}
                {!f.stack.length && "Stack empty"}
              </div>
            </div>
          )}
          <Instruction lines={[...info.code, "finish"]} line={f.line} />
          <div className="caption" aria-live="polite">
            <strong>{f.action}</strong>
            <p>{f.why}</p>
            {step < frames.length - 1 && <small>Up next · {frames[step + 1].action}</small>}
          </div>
        </div>
        <Playback key={version} step={step} last={frames.length - 1} />
      </div>
      <details open={step === frames.length - 1}>
        <summary>Check the count and derivation</summary>
        <p>
          {info.formula} = {frames.at(-1)!.ticks} ticks for n = {n}. {info.cost}.
        </p>
        <p>{info.why}</p>
      </details>
      <details>
        <summary>Compare growth rates</summary>
        <GrowthChart />
      </details>
    </section>
  )
}
function Prediction({
  ticks,
  explanation,
  formula,
}: {
  ticks: number
  explanation: string
  formula: string
}) {
  const [guess, set] = useState("")
  const [checked, check] = useState(false)
  return (
    <details>
      <summary>Predict the final tick count</summary>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          check(true)
        }}
      >
        <label htmlFor="ticks">Your prediction</label>
        <input
          className="field"
          type="number"
          min="0"
          id="ticks"
          required
          value={guess}
          onChange={(e) => {
            set(e.target.value)
            check(false)
          }}
        />
        <button className="secondary">Check prediction</button>
      </form>
      {checked && (
        <p className="tip" role="status">
          <strong>
            {Number(guess) === ticks ? "Correct. " : Number(guess) < ticks ? "Too low. " : "Too high. "}
            {formula} = {ticks} ticks.
          </strong>{" "}
          {explanation}
        </p>
      )}
    </details>
  )
}
