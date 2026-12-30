import Dexie, { type Table } from "dexie"
import { createContext, useContext, useEffect, useState, type ReactNode } from "react"
import { dayKey, empty, initial, type Profile, type LessonProgress } from "./study"
import { useParams } from "react-router-dom"

const db = new Dexie("dsa-practice") as Dexie & { profiles: Table<Profile, string> }
db.version(1).stores({ profiles: "" })
type Update = (patch: Partial<Profile>, activity?: boolean) => void
const Context = createContext<{ progress: Profile; save: Update; status: string } | null>(null)
export function useStudy() {
  const state = useContext(Context)
  if (!state) throw new Error("Missing study provider")
  return state
}

export function useLesson() {
  const { lessonId } = useParams()
  const { progress: profile, save: update } = useStudy()
  if (!lessonId) throw new Error("Missing lesson ID")
  const progress = profile.lessons[lessonId] ?? empty
  const save = (patch: Partial<LessonProgress>, activity = false) => {
    update(
      { lesson: lessonId, lessons: { ...profile.lessons, [lessonId]: { ...progress, ...patch } } },
      activity,
    )
  }
  return { progress, save }
}

export function StudyProvider({ children }: { children: ReactNode }) {
  const [progress, set] = useState<Profile>()
  const [status, setStatus] = useState("Saved locally")
  const [available, enable] = useState(true)
  useEffect(() => {
    db.profiles
      .get("learner")
      .then((value) => set(value ? { ...initial, ...value } : initial))
      .catch(() => {
        enable(false)
        setStatus("Session only")
        set(initial)
      })
  }, [])
  if (!progress) return <main>Opening study library…</main>
  const save: Update = (patch, activity = false) => {
    const today = dayKey()
    const changes =
      activity && !progress.days.includes(today) ? { ...patch, days: [...progress.days, today] } : patch
    set((current) => ({ ...current!, ...changes }))
    if (!available) return
    setStatus("Saving…")
    db.transaction("rw", db.profiles, async () => {
      const latest = await db.profiles.get("learner")
      await db.profiles.put({ ...(latest ?? initial), ...changes }, "learner")
    })
      .then(() => setStatus("Saved locally"))
      .catch(() => {
        enable(false)
        setStatus("Session only")
      })
  }
  return (
    <Context.Provider value={{ progress, save, status }}>
      {!available && (
        <div role="alert">Local storage unavailable. Changes will only last this session.</div>
      )}
      {children}
    </Context.Provider>
  )
}
