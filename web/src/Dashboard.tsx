import {
  ArrowRight,
  ChevronRight,
  Clock3,
  CalendarDays,
  Bookmark,
  BookOpen,
  ChartNoAxesColumn,
  Check,
  GraduationCap,
  ArrowLeft,
  Target,
  BookOpenCheck,
} from "lucide-react"
import { Link, Navigate, useParams } from "react-router-dom"
import { useState } from "react"
import { filterTopics, topics, sources, type Source } from "./content/catalog"
import { activeLesson, lessons } from "./content/lessons"
import { useStudy } from "./storage"
import { dayKey, summarize, empty } from "./study"

function MergeDiagram() {
  const rows = [
    [8, 3, 6, 2],
    [3, 8, 2, 6],
    [2, 3, 6, 8],
  ]
  return (
    <svg
      className="diagram"
      aria-label="Merge sort diagram. Sort each pair, then merge the pairs in ascending order."
      role="img"
      viewBox="0 0 302 206"
    >
      <defs>
        <marker id="tip" markerWidth="6" markerHeight="6" refX="4" refY="3" orient="auto">
          <path d="M1 1 4 3 1 5" stroke="#709bfb" fill="none" strokeWidth="1.25" strokeLinecap="round" />
        </marker>
      </defs>
      {[
        "M151 45 V52 Q151 59 144 59 H62 Q55 59 55 66 V78",
        "M151 45 V52 Q151 59 158 59 H240 Q247 59 247 66 V78",
        "M55 124 V135 Q55 142 62 142 H123 Q130 142 130 149 V158",
        "M247 124 V135 Q247 142 240 142 H179 Q172 142 172 149 V158",
      ].map((p) => (
        <path key={p} d={p} fill="none" stroke="#84aaff" strokeWidth="1.7" markerEnd="url(#tip)" />
      ))}
      {rows.map((row, r) =>
        row.map((v, i) => {
          const x = i * 46 + 62 + (r === 1 ? (i < 2 ? -50 : 50) : 0)
          return (
            <g key={r + "-" + i} transform={"translate(" + x + " " + (r * 78 + 5) + ")"}>
              <rect x="0" y="3" width="40" height="40" rx="8" fill={r === 2 ? "#1348c8" : "#c7dbff"} />
              <rect
                width="40"
                height="40"
                rx="8"
                fill={r === 2 ? "#316df5" : r === 1 ? "#e0ecff" : "white"}
                stroke={r === 2 ? "#245de1" : "#94baff"}
              />
              <text
                x="20"
                y="26"
                fontSize="18"
                textAnchor="middle"
                fontWeight="650"
                fill={r === 2 ? "white" : "#1d4fbc"}
              >
                {v}
              </text>
            </g>
          )
        }),
      )}
    </svg>
  )
}
function Feature() {
  const { progress: p } = useStudy()
  const lessonInfo = activeLesson(p.lesson)
  const current = p.lessons[lessonInfo.id] ?? empty
  const { completed } = summarize(current, lessonInfo.questions)
  return (
    <section className="feature">
      <div className="feature-copy">
        <div className="eyebrow">
          <BookOpen size={16} />
          {completed ? "Study session finished" : p.lesson ? "Continue learning" : "Start learning"}
        </div>
        <h2>{lessonInfo.title}</h2>
        <p>{lessonInfo.description}</p>
        <div className="meta">
          <span>
            <Clock3 />
            {lessonInfo.minutes} min
          </span>
          <b>·</b>
          <span>
            <ChartNoAxesColumn />
            {lessonInfo.level}
          </span>
        </div>
        <Link
          className="primary"
          to={"/learn/" + lessonInfo.id + "/" + (completed ? "notes" : current.section || "notes")}
        >
          {completed ? "Review lesson" : p.lesson ? "Resume lesson" : "Start lesson"}
          <ArrowRight size={17} />
        </Link>
      </div>
      {lessonInfo.id === "merge-sort" ? (
        <MergeDiagram />
      ) : (
        <svg className="diagram" role="group" aria-label="Lesson sections" viewBox="0 0 302 206">
          {["Notes", "Worked example", "Visualizer", "Practice"].map((name, i) => {
            const done =
              i === 3
                ? summarize(current, lessonInfo.questions).practiced
                : current.sections.includes(["notes", "example", "visualizer"][i])
            return (
              <a
                key={name}
                href={
                  "/learn/" + lessonInfo.id + "/" + ["notes", "example", "visualizer", "practice"][i]
                }
                aria-label={name + (done ? ", completed" : "")}
              >
                <g transform={"translate(30 " + (12 + 48 * i) + ")"}>
                  <rect
                    width="236"
                    height="38"
                    rx="9"
                    fill={done ? "#2864ed" : "#fff"}
                    stroke="#b4cdfc"
                  />
                  <text x="16" y="24" fill={done ? "white" : "#2150af"} fontSize="14">
                    {done ? "✓" : i + 1}
                    {"  "}
                    {name}
                  </text>
                </g>
              </a>
            )
          })}
        </svg>
      )}
    </section>
  )
}
function Activity() {
  const { progress: p } = useStudy()
  const counts = lessons.map((m) => summarize(p.lessons[m.id] ?? empty, m.questions))
  const now = new Date()
  const week = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(now)
    d.setDate(now.getDate() - ((now.getDay() + 6) % 7) + i)
    return d
  })
  return (
    <section className="panel activity">
      <h2>Your progress</h2>
      <div className="metrics">
        {(
          [
            [BookOpenCheck, "Lessons studied", counts.filter((c) => c.completed).length, lessons.length],
            [
              Target,
              "Practice questions",
              counts.reduce((n, c) => n + c.answered, 0),
              lessons.reduce((n, m) => n + m.questions.length, 0),
            ],
          ] as const
        ).map(([Icon, title, n, total]) => (
          <div key={String(title)}>
            <div className="metric-row">
              <Icon size={17} />
              {String(title)}
              <strong>
                {String(n)} <span>/ {String(total)}</span>
              </strong>
            </div>
            <progress aria-label={String(title)} value={Number(n)} max={Number(total)} />
          </div>
        ))}
      </div>
      <div className="week-label">This week</div>
      <div className="week">
        {week.map((d) => {
          const done = p.days.includes(dayKey(d))
          return (
            <div
              key={dayKey(d)}
              className={done ? "done" : dayKey(d) === dayKey(now) ? "today" : ""}
              title={d.toDateString() + (done ? " · Studied" : "")}
            >
              <span>{d.toLocaleDateString("en-US", { weekday: "narrow" })}</span>
              <b>{done ? <Check size={15} /> : d.getDate()}</b>
            </div>
          )
        })}
      </div>
    </section>
  )
}
function Catalog() {
  const [filter, set] = useState<Source>("All topics")
  return (
    <section className="catalog">
      <header>
        <h2>Study topics</h2>
        <div className="segmented">
          {sources.map((s) => (
            <button key={s} aria-pressed={s === filter} onClick={() => set(s)}>
              {s}
            </button>
          ))}
        </div>
      </header>
      <div className="panel topic-list">
        {filterTopics(filter).map((t) => (
          <Link
            key={t.id}
            to={
              "/topics/" + t.id + (filter === "All topics" ? "" : "?track=" + encodeURIComponent(filter))
            }
          >
            <div className={"tile " + t.color}>
              <t.icon />
            </div>
            <div className="topic-name">
              <h3>{t.name}</h3>
              <span>
                {t.concepts
                  .slice(0, 3)
                  .map((c) => c.name)
                  .join("  ·  ")}
              </span>
            </div>
            <span className="concept-count">
              {t.concepts.length} {t.concepts.length === 1 ? "concept" : "concepts"}
            </span>
            <ChevronRight size={18} />
          </Link>
        ))}
      </div>
    </section>
  )
}
export function Dashboard() {
  return (
    <>
      <header className="page-head">
        <h1>Dashboard</h1>
        <span>
          <CalendarDays size={16} />
          {new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}
        </span>
      </header>
      <div className="overview">
        <Feature />
        <Activity />
      </div>
      <Catalog />
    </>
  )
}
export function BookmarkButton({ id }: { id: string }) {
  const { progress: p, save } = useStudy()
  const marked = p.bookmarks.includes(id)
  return (
    <button
      className={"secondary mark" + (marked ? " marked" : "")}
      aria-pressed={marked}
      onClick={() =>
        save({ bookmarks: marked ? p.bookmarks.filter((b) => b !== id) : [...p.bookmarks, id] })
      }
    >
      <Bookmark size={16} fill={marked ? "currentColor" : "none"} />
      {marked ? "Bookmarked" : "Bookmark"}
    </button>
  )
}
export function Topic() {
  const { id } = useParams()
  const { progress } = useStudy()
  const t = topics.find((t) => t.id === id)
  const track = new URLSearchParams(window.location.search).get("track")
  if (!t) return <Navigate to="/" />
  return (
    <>
      <Link className="back" to="/">
        <ArrowLeft />
        Dashboard
      </Link>
      <header className="page-head">
        <h1>{t.name}</h1>
        <BookmarkButton id={t.id} />
      </header>
      <p>{t.intro}</p>
      {t.id === "sorting" && (
        <Link className="back" to="/cheat-sheets">
          Compare sorting algorithms on one sheet <ArrowRight />
        </Link>
      )}
      {sources
        .slice(1)
        .sort((a, b) => Number(b === track) - Number(a === track))
        .map((s) => {
          const list = t.concepts.filter((c) => c.source === s)
          return (
            !!list.length && (
              <section className="guide" key={s}>
                <h2>
                  <GraduationCap />
                  {s}
                </h2>
                <div className="panel">
                  {list.map((c) => {
                    const m = lessons.find((l) => l.id === c.lesson)
                    const saved = progress.lessons[c.lesson]
                    const stats = m ? summarize(saved ?? empty, m.questions) : null
                    return (
                      <article key={c.name} id={"c" + t.concepts.indexOf(c)}>
                        <h3>{c.name}</h3>
                        <p>{c.guide}</p>
                        {m && stats ? (
                          <div className="lesson-row">
                            <Link
                              className="primary"
                              to={
                                "/learn/" +
                                m.id +
                                "/" +
                                (stats.completed ? "notes" : (saved?.section ?? "notes"))
                              }
                            >
                              {stats.completed
                                ? "Review lesson"
                                : saved
                                  ? "Resume lesson"
                                  : "Open lesson"}{" "}
                              <ArrowRight size={16} />
                            </Link>
                            <Link className="secondary" to={"/learn/" + m.id + "/practice"}>
                              Practice
                            </Link>
                            <small className={stats.completed ? "completed" : ""}>
                              {stats.completed ? "✓ Studied" : saved ? "In progress" : "Available"} ·{" "}
                              {m.level} · {stats.answered}/{m.questions.length} questions · Content under
                              review
                            </small>
                          </div>
                        ) : (
                          <small>In development · Overview only</small>
                        )}
                      </article>
                    )
                  })}
                </div>
              </section>
            )
          )
        })}
    </>
  )
}
export function Bookmarks() {
  const { progress: p } = useStudy()
  return (
    <>
      <header className="page-head">
        <h1>Bookmarks</h1>
      </header>
      <section className="panel guide">
        {p.bookmarks.length === 0 ? (
          <article>
            <h3>Save a topic or lesson for later</h3>
            <p>
              Use the Bookmark button on a study guide or lesson. Your saved material will appear here.
            </p>
            <Link className="primary" to="/">
              Browse topics <ArrowRight size={16} />
            </Link>
          </article>
        ) : (
          p.bookmarks.map((id) => {
            const topic = topics.find((t) => t.id === id)
            return (
              <article className="bookmark-row" key={id}>
                <Link to={topic ? "/topics/" + id : "/learn/" + id + "/notes"}>
                  {topic?.name || lessons.find((m) => m.id === id)?.title || id}
                </Link>
                <BookmarkButton id={id} />
              </article>
            )
          })
        )}
      </section>
    </>
  )
}
