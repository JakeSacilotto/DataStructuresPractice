import { questions as defaultQuestions, type Question } from "./content/questions"
export type Attempt = { id: string; choice: number; correct: boolean; hint: boolean; time: number }
export type LessonProgress = {
  sections: string[]
  attempts: Attempt[]
  section?: string
  input?: number[]
  raw?: string
  variant?: string
  draft?: string
  independent?: boolean
  size?: number
  experiment?: string
  treeOps?: string
  step?: number
  question?: number
}
export type Profile = {
  bookmarks: string[]
  days: string[]
  lesson?: string
  name?: string
  lessons: Record<string, LessonProgress>
}
export const empty: LessonProgress = { sections: [], attempts: [] }
export const initial: Profile = { bookmarks: [], days: [], lessons: {} }
export function dayKey(d = new Date()) {
  return [d.getFullYear(), d.getMonth() + 1, d.getDate()].join("-")
}
export function summarize(p: LessonProgress, questions: Question[] = defaultQuestions) {
  const answered = questions.filter((q) => p.attempts.some((a) => a.id === q.id)).length
  const correct = p.attempts.filter((a) => a.correct).length
  const practiced = answered === questions.length
  const completed =
    practiced && ["notes", "example", "visualizer"].every((id) => p.sections.includes(id))
  return {
    answered,
    correct,
    practiced,
    completed,
    accuracy: p.attempts.length ? Math.round((100 * correct) / p.attempts.length) : null,
  }
}
