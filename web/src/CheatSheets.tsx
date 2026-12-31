import { ArrowUp, ArrowUpRight, Printer, Shuffle, StepForward } from "lucide-react"
import { useMemo, useState } from "react"
import { Link, Navigate, useLocation, useNavigate, useParams } from "react-router-dom"
import { topics } from "./content/catalog"
import { references, sheets, sorts, type SortId } from "./content/sheets"
import { sheetInput, sheetTrace } from "./algorithms/sortSheet"
import { Instruction } from "./Instruction"
import { TraceControls } from "./Playback"

function SortPlayer({ id, raw }: { id: SortId; raw: string }) {
  const [step, setStep] = useState(0)
  const { frames, lines } = useMemo(() => sheetTrace(id, raw), [id, raw])
  const f = frames[step]
  return (
    <>
      <div className="sort-stage">
        <div aria-live="polite">
          <small>Input · {raw}</small>
          <div className="sequence">
            {f.cells.map((v, i) => (
              <span
                key={i}
                className={f.focus.includes(i) ? "hot" : ""}
                aria-label={`Index ${i}, ${v}${f.focus.includes(i) ? ", active" : ""}`}
              >
                <small>{i}</small>
                {v}
              </span>
            ))}
          </div>
          <div className="facts">
            {Object.entries(f.state).map(([k, v]) => (
              <span key={k}>
                {k} <b>{v}</b>
              </span>
            ))}
          </div>
          <h3>{f.title}</h3>
          <p>{f.reason}</p>
          {frames[step + 1] && <small>Up next · {frames[step + 1].title}</small>}
        </div>
        <Instruction lines={lines} line={f.line - 1} />
      </div>
      <TraceControls step={step} last={frames.length - 1} onStep={setStep} />
    </>
  )
}

function Walkthrough({
  sort,
  raw,
  setRaw,
}: {
  sort: (typeof sorts)[number]
  raw: string
  setRaw: (input: string) => void
}) {
  const navigate = useNavigate()
  const [draft, setDraft] = useState(raw)
  const [error, setError] = useState("")
  const [revision, setRevision] = useState(0)
  function apply(text: string) {
    try {
      const input = sheetInput(text).join(" ")
      setRaw(input)
      setDraft(input)
      setError("")
      setRevision((r) => r + 1)
    } catch (e) {
      setError((e as Error).message)
    }
  }
  return (
    <section className="panel walk" id={sort.id} tabIndex={-1} aria-label="Sorting walkthrough">
      <header>
        <h2>{sort.name}</h2>
        <small>{sort.source}</small>
        <select
          className="secondary"
          aria-label="Compare another sort"
          value={sort.id}
          onChange={(e) => navigate("#" + e.target.value)}
        >
          {sorts.map((s) => (
            <option value={s.id} key={s.id}>
              {s.name}
            </option>
          ))}
        </select>
      </header>
      <p>{sort.use}</p>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          apply(draft)
        }}
      >
        <label htmlFor="sheet-input">Input</label>
        <input
          className="field"
          id="sheet-input"
          value={draft}
          maxLength={70}
          onChange={(e) => setDraft(e.target.value)}
        />
        <button className="secondary">Apply</button>
        <button
          className="secondary"
          type="button"
          aria-label="Random example"
          title="Random example"
          onClick={() =>
            apply(Array.from({ length: 5 }, () => Math.floor(Math.random() * 100)).join(" "))
          }
        >
          <Shuffle size={16} />
        </button>
        <small>1–8 integers from 0 to 99</small>
      </form>
      {error && (
        <p role="alert" className="error">
          {error} The trace is unchanged.
        </p>
      )}
      <SortPlayer key={sort.id + revision} id={sort.id} raw={raw} />
      <h3>Where the costs come from</h3>
      <p>{sort.why}</p>
      <div className="sheet-links">
        <Link to="#comparison">
          <ArrowUp size={15} />
          Back to comparison
        </Link>
        {"lesson" in sort && (
          <>
            <Link to={"/learn/" + sort.lesson + "/notes"}>
              Related notes <ArrowUpRight size={15} />
            </Link>
            <Link to={"/learn/" + sort.lesson + "/practice"}>
              Practice <ArrowUpRight size={15} />
            </Link>
          </>
        )}
      </div>
    </section>
  )
}

function SortingSheet() {
  const { hash } = useLocation()
  const [raw, setRaw] = useState("24 8 31 12 8")
  const selected = sorts.find((s) => "#" + s.id === hash)
  return (
    <>
      <h2 id="comparison">Sorting algorithms</h2>
      <p>
        Read each cost as a growth rate (Θ). For example, 1 means constant and n means linear in the
        number of items. <span className="screen-only">Select a sort to step through it.</span>
      </p>
      <div className="panel sheet-table">
        <table aria-label="Sorting algorithms">
          <thead>
            <tr>
              {["Algorithm", "Best", "Average", "Worst", "Space", "Stable", "How it works"].map((h) => (
                <th key={h} scope="col">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {sorts.map((s) => (
              <tr key={s.id} className={selected === s ? "chosen" : ""}>
                <th scope="row">
                  <Link to={"#" + s.id}>
                    <StepForward size={14} />
                    {s.name}
                  </Link>
                </th>
                <td data-label="Best">{s.best}</td>
                <td data-label="Average">{s.average}</td>
                <td data-label="Worst">{s.worst}</td>
                <td data-label="Space">{s.space}</td>
                <td data-label="Stable" className="stability">
                  {s.stable ? "Yes" : "No"}
                </td>
                <td>{s.how}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="sheet-key">
        <p>
          <b>Best, average and worst</b> compare running time for the same input size. <b>Space</b>{" "}
          counts peak extra memory in the worst case, including temporary arrays and recursive calls.
        </p>
        <p>
          <b>n</b> items · <b>k</b> possible key values · <b>d</b> digits per key · <b>b</b> possible
          values per digit. <b>Stable</b> means tied records keep their original order.
        </p>
        <p>
          <b>Average</b> assumes uniformly shuffled distinct keys for comparison sorts. Bucket sort
          assumes independent, uniformly distributed values with n equal ranges. Key comparisons, moves
          and digit reads each cost constant time.
        </p>
        <p>
          <b>* Heapsort</b> takes linear time when all keys tie and repairs stop early. With distinct
          keys, the best case is Θ(n log n). <b>Quicksort</b> averages Θ(log n) stack space but can reach
          Θ(n).
        </p>
        <p>
          CMPT 307 · Weeks 2, 5 and 6. Insertion, selection and bubble sort are interview supplements.
        </p>
      </div>
      {selected && <Walkthrough sort={selected} raw={raw} setRaw={setRaw} />}
    </>
  )
}

function ReferenceSheet({ id }: { id: keyof typeof references }) {
  const ref = references[id]
  return (
    <>
      <h2>{ref.title}</h2>
      <p>{ref.intro}</p>
      <div className="panel sheet-table reference">
        <table aria-label={ref.title}>
          <thead>
            <tr>
              {ref.columns.map((h) => (
                <th key={h} scope="col">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {ref.rows.map(([name, cost, other, advice, lesson]) => (
              <tr key={name}>
                <th scope="row">
                  <Link to={"/learn/" + lesson + "/notes"}>
                    {name}
                    <ArrowUpRight size={14} />
                  </Link>
                </th>
                <td data-label={ref.columns[1]}>{cost}</td>
                <td data-label={ref.columns[2]}>{other}</td>
                <td>{advice}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p>{ref.note}</p>
    </>
  )
}

function TopicSheet() {
  const [filter, set] = useState("")
  const groups = topics
    .map((t) => ({
      ...t,
      concepts: t.concepts.filter((c) =>
        [t.name, c.name, c.guide, c.source]
          .join(" ")
          .toLowerCase()
          .includes(filter.trim().toLowerCase()),
      ),
    }))
    .filter((t) => t.concepts.length)
  return (
    <>
      <h2>All topics at a glance</h2>
      <input
        className="field"
        type="search"
        placeholder="Filter by concept, keyword or study path"
        aria-label="Filter all topics"
        value={filter}
        onChange={(e) => set(e.target.value)}
      />
      {!groups.length && <p>No matches. Try “heap” or “path”.</p>}
      {groups.map((t) => (
        <section key={t.id} className="topic-sheet">
          <h3>
            <t.icon size={18} />
            {t.name}
          </h3>
          {t.concepts.map((c) => (
            <article key={c.lesson}>
              <div>
                <Link to={"/learn/" + c.lesson + "/notes"}>
                  {c.name}
                  <ArrowUpRight size={14} />
                </Link>
                <small>{c.source}</small>
              </div>
              <p>{c.guide}</p>
            </article>
          ))}
        </section>
      ))}
    </>
  )
}

export function CheatSheets() {
  const { sheet = "sorting" } = useParams()
  const current = sheets.find((s) => s.id === sheet)
  if (!current) return <Navigate to="/cheat-sheets" replace />
  return (
    <div className="sheets">
      <header>
        <h1>Cheat sheets</h1>
        <button className="secondary" onClick={() => window.print()}>
          <Printer size={16} />
          Print sheet
        </button>
      </header>
      <nav aria-label="Cheat sheets">
        {sheets.map((s) => (
          <Link
            key={s.id}
            aria-current={s === current ? "page" : undefined}
            to={"/cheat-sheets/" + s.id}
          >
            {s.name}
          </Link>
        ))}
      </nav>
      {current.id === "sorting" ? (
        <SortingSheet />
      ) : current.id === "topics" ? (
        <TopicSheet />
      ) : (
        <ReferenceSheet id={current.id} />
      )}
    </div>
  )
}
