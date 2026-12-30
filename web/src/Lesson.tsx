import { useEffect, useEffectEvent } from "react"
import { ArrowLeft, ArrowRight, BookOpen, ListOrdered, Play, SquarePen, Check } from "lucide-react"
import { Link, useParams, Navigate } from "react-router-dom"
import { BookmarkButton } from "./Dashboard"
import { useLesson } from "./storage"
import { summarize } from "./study"
import { Practice } from "./Practice"
import { Coding } from "./StudyUnit"
import { lessons, type Module } from "./content/lessons"
import { topics } from "./content/catalog"

export function Lesson() {
  const { lessonId } = useParams()
  const lesson = lessons.find((l) => l.id === lessonId)
  return lesson ? <LessonPage key={lesson.id} lesson={lesson} /> : <Navigate to="/" replace />
}
function LessonPage({ lesson }: { lesson: Module }) {
  const { Notes, Example, Visualizer, questions } = lesson
  const sections = [
    { id: "notes", name: "Notes", icon: BookOpen, View: Notes },
    { id: "example", name: "Worked example", icon: ListOrdered, View: Example },
    { id: "visualizer", name: "Visualizer", icon: Play, View: Visualizer },
    { id: "practice", name: "Practice", icon: SquarePen, View: Practice },
  ]
  const { section } = useParams()
  const { progress: p, save } = useLesson()
  const index = sections.findIndex((s) => s.id === section)
  const current = sections[index]
  const next = sections[index + 1]
  const enter = useEffectEvent(() => {
    if (current) save({ section }, true)
  })
  useEffect(() => {
    enter()
  }, [section])
  if (!current) return <Navigate to={"/learn/" + lesson.id + "/notes"} replace />
  const done = (id: string) =>
    id === "practice" ? summarize(p, questions).practiced : p.sections.includes(id)
  const finish = () => {
    if (!done(current.id)) save({ sections: [...p.sections, current.id] }, true)
  }
  const route = "/learn/" + lesson.id + "/"
  return (
    <div className="lesson">
      <Link className="back" to={"/topics/" + lesson.topic}>
        <ArrowLeft />
        {topics.find((t) => t.id === lesson.topic)?.name}
      </Link>
      <header className="page-head">
        <h1>{lesson.title}</h1>
        <BookmarkButton id={lesson.id} />
      </header>
      <div className="subhead">
        {lesson.source} <span>·</span> {lesson.level} <span>·</span> {lesson.minutes} min <span>·</span>{" "}
        Content under review
      </div>
      <nav className="tabs">
        {sections.map((s) => (
          <Link key={s.id} aria-current={section === s.id ? "page" : undefined} to={route + s.id}>
            {done(s.id) ? <Check /> : <s.icon />}
            {s.name}
          </Link>
        ))}
      </nav>
      <current.View questions={questions} />
      {section === "practice" && <Coding task={lesson.code} />}
      {next && (
        <div className="actions">
          <button className="secondary" onClick={finish} disabled={done(current.id)}>
            {done(current.id) ? "Section complete" : "Mark complete"}
          </button>
          <Link className="primary" onClick={finish} to={route + next.id}>
            Next · {next.name}
            <ArrowRight size={16} />
          </Link>
        </div>
      )}
    </div>
  )
}
