import { useEffect, useEffectEvent, useState } from "react"
import { ChevronLeft, ChevronRight, Play, Pause, RotateCcw } from "lucide-react"
import { useLesson } from "./storage"
export function Playback({ step, last }: { step: number; last: number }) {
  const { progress: p, save } = useLesson()
  function recordStep(target: number) {
    save(
      {
        step: target,
        ...(target === last && !p.sections.includes("visualizer")
          ? { sections: [...p.sections, "visualizer"] }
          : {}),
      },
      true,
    )
  }
  return <TraceControls step={step} last={last} onStep={recordStep} />
}

export function TraceControls({
  step,
  last,
  onStep,
}: {
  step: number
  last: number
  onStep: (step: number) => void
}) {
  const [playing, play] = useState(false)
  const [speed, setSpeed] = useState(1)
  function move(n: number, automatic = false) {
    const target = Math.max(0, Math.min(n, last))
    if (!automatic || target === last) play(false)
    onStep(target)
  }
  function toggle() {
    if (!last) return
    if (step === last) move(0)
    play(!playing)
  }
  const advance = useEffectEvent(() => move(step + 1, true))
  useEffect(() => {
    if (!playing) return
    const timer = setTimeout(advance, 1550 / speed)
    return () => clearTimeout(timer)
  }, [playing, step, speed])
  const key = useEffectEvent((e: KeyboardEvent) => {
    if (
      document.querySelector("dialog[open]") ||
      !(e.target instanceof HTMLElement) ||
      e.target.closest("input,select,textarea") ||
      e.ctrlKey ||
      e.altKey ||
      e.metaKey
    )
      return
    if (e.key === "ArrowRight") {
      e.preventDefault()
      move(step + 1)
    }
    if (e.key === "ArrowLeft") {
      e.preventDefault()
      move(step - 1)
    }
    if (e.code === "Space" && !e.target.closest("button,a")) {
      e.preventDefault()
      toggle()
    }
  })
  useEffect(() => {
    const handle = (e: KeyboardEvent) => key(e)
    window.addEventListener("keydown", handle)
    return () => window.removeEventListener("keydown", handle)
  }, [])
  return (
    <div className="playback">
      <div className="timeline">
        <input
          type="range"
          aria-label="Trace step"
          min={0}
          max={last}
          value={step}
          onChange={(e) => move(+e.target.value)}
        />
        <span>
          Step {step + 1} of {last + 1}
        </span>
      </div>
      <div className="controls">
        <button className="icon" aria-label="Reset trace" onClick={() => move(0)}>
          <RotateCcw />
        </button>
        <button
          className="secondary"
          disabled={step === 0}
          onClick={() => move(step - 1)}
          aria-label="Previous step"
        >
          <ChevronLeft size={18} />
        </button>
        <button className="primary" onClick={toggle} disabled={!last}>
          {playing ? <Pause size={16} /> : <Play size={16} />}
          {playing ? "Pause" : step === last ? "Replay" : "Play"}
        </button>
        <button
          className="secondary"
          aria-label="Next step"
          disabled={step === last}
          onClick={() => move(step + 1)}
        >
          <ChevronRight size={18} />
        </button>
        <select
          className="secondary"
          aria-label="Playback speed"
          value={speed}
          onChange={(e) => setSpeed(+e.target.value)}
        >
          {[0.5, 1, 1.5, 2, 3].map((s) => (
            <option value={s} key={s}>
              {s}×
            </option>
          ))}
        </select>
      </div>
    </div>
  )
}
