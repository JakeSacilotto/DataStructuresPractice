import { useState } from "react"
import { Check, Lightbulb, ArrowRight, RotateCcw } from "lucide-react"
import type { Question } from "./content/questions"
import { useLesson } from "./storage"
import { summarize } from "./study"
import { Link } from "react-router-dom"

export function Practice({ questions }: { questions: Question[] }) {
  const { progress: p, save } = useLesson()
  const index = p.question ?? 0
  const [choice, select] = useState<number>()
  const [hint, show] = useState(0)
  const [text, setText] = useState("")
  const [used, setUsed] = useState(false)
  const [checked, check] = useState(false)
  const q = questions[index]
  const tracing = q?.id === "trace"
  const values = text
    .trim()
    .replaceAll("−", "-")
    .split(/[,\s]+/)
  const required = q?.expected?.split(" ") ?? []
  const mismatch = required.findIndex((v, i) => v !== values[i])
  const summary = summarize(p, questions)
  function go(i: number) {
    save({ question: i })
    select(undefined)
    show(0)
    setText("")
    setUsed(false)
    check(false)
  }
  function grade() {
    if (checked || (q.expected ? !text.trim() : choice === undefined)) return
    const response = q.expected
      ? mismatch === -1 && required.length === values.length
        ? 0
        : 1
      : choice!
    select(response)
    save(
      {
        attempts: [
          ...p.attempts,
          { id: q.id, choice: response, correct: response === q.answer, time: Date.now(), hint: used },
        ],
      },
      true,
    )
    check(true)
  }
  return (
    <section className="panel practice">
      <header>
        <h2>Practice</h2>
        <span>
          Accuracy {summary.accuracy === null ? "—" : summary.accuracy + "%"} · {p.attempts.length}{" "}
          attempts
        </span>
      </header>
      <div className="segmented study-modes" role="group" aria-label="Practice mode">
        {["Guided", "Independent"].map((mode, i) => (
          <button
            key={mode}
            aria-pressed={!!p.independent === !!i}
            onClick={() => {
              show(0)
              save({ independent: !!i })
            }}
          >
            {mode}
          </button>
        ))}
      </div>
      <small>
        {p.independent
          ? "Work without hints. Feedback appears after you answer."
          : "Try first, then uncover one hint at a time."}
      </small>
      <div className="dots">
        {questions.map((question, i) => {
          const attempt = p.attempts.findLast((a) => a.id === question.id)
          return (
            <button
              key={question.id}
              className={attempt ? (attempt.correct ? "pass" : "miss") : ""}
              aria-current={i === index ? "step" : undefined}
              onClick={() => go(i)}
              aria-label={
                "Question " + (i + 1) + (attempt ? (attempt.correct ? ", correct" : ", review") : "")
              }
            >
              {i + 1}
            </button>
          )
        })}
      </div>
      {!q ? (
        <>
          <h2>{summary.practiced ? "Practice complete" : "End of practice set"}</h2>
          <p>
            You’ve tried {summary.answered} of {questions.length} questions. Accuracy includes retries.
            Check the reasoning behind any missed questions before moving on.
          </p>
          <button
            className="primary"
            onClick={() =>
              go(
                Math.max(
                  0,
                  questions.findIndex(
                    (question) => !p.attempts.findLast((a) => a.id === question.id)?.correct,
                  ),
                ),
              )
            }
          >
            Practise again <RotateCcw size={16} />
          </button>{" "}
          <Link className="secondary" to="/">
            Dashboard
          </Link>
        </>
      ) : (
        <>
          <small>
            Question {index + 1} of {questions.length} · {q.kind} ·{" "}
            {q.level ?? (index < 2 ? "Easy" : index < 5 ? "Medium" : "Hard")}
          </small>
          <h3>{q.prompt}</h3>
          {q.snippet && <pre className="listing">{q.snippet}</pre>}
          {q.expected && (
            <label>
              {tracing ? "Enter the sequence, separated by spaces or commas" : "Enter a whole number"}
              <input
                className="field"
                value={text}
                onChange={(e) => setText(e.target.value)}
                disabled={checked}
                onKeyDown={(e) => {
                  if (e.key === "Enter") grade()
                }}
              />
            </label>
          )}
          <div className="choices">
            {q.choices.map((c, i) => (
              <button
                key={c}
                disabled={checked}
                aria-pressed={choice === i}
                className={checked ? (q.answer === i ? "pass" : choice === i ? "miss" : "") : ""}
                onClick={() => select(i)}
              >
                <span>{String.fromCharCode(65 + i)}</span>
                {c}
                {checked && q.answer === i && <Check size={18} />}
              </button>
            ))}
          </div>
          {hint > 0 && !checked && !p.independent && (
            <div className="tip">
              {q.hint}
              {hint > 1 && (
                <p>
                  {q.secondHint ??
                    (tracing
                      ? "There are " +
                        required.length +
                        " states to report. The first is " +
                        required[0] +
                        "."
                      : q.expected
                        ? "Write down the input, identify what counts as a single step, and label positions starting at zero."
                        : q.id === "claim"
                          ? "Try to break the statement. One valid counterexample is enough to refute a universal claim."
                          : "Test each proposed answer against a boundary case, then check the exact operation or storage constraint in the question.")}
                </p>
              )}
            </div>
          )}
          {checked && choice !== undefined && (
            <div role="status" className="tip">
              <strong>{choice === q.answer ? "Correct" : "Not quite"}</strong>
              {tracing && choice !== 0 && (
                <p>
                  {mismatch === -1
                    ? "There are extra values after the final step."
                    : "The first difference is at step " +
                      (mismatch + 1) +
                      ". Expected " +
                      required[mismatch] +
                      ", received " +
                      (values[mismatch] ?? "no value") +
                      "."}
                </p>
              )}
              {q.expected && (
                <p>
                  Expected {q.expected}. You entered {text}.
                </p>
              )}
              <p>{q.why[choice] ?? q.why[q.answer]}</p>
              {choice !== q.answer && q.why[choice] && q.why[choice] !== q.why[q.answer] && (
                <p>{q.why[q.answer]}</p>
              )}
            </div>
          )}
          <div className="actions">
            {checked ? (
              <>
                <button className="secondary" onClick={() => go(index)}>
                  Try again
                </button>
                <button className="primary" onClick={() => go(index + 1)}>
                  {index === questions.length - 1 ? "See results" : "Next question"}
                  <ArrowRight size={16} />
                </button>
              </>
            ) : (
              <>
                {!p.independent && (
                  <button
                    className="secondary"
                    aria-expanded={hint > 0}
                    onClick={() => {
                      show((hint + 1) % 3)
                      setUsed(true)
                    }}
                  >
                    <Lightbulb size={16} />
                    {hint === 2 ? "Hide hints" : hint === 1 ? "Next hint" : "Show hint"}
                  </button>
                )}
                <button
                  className="primary"
                  disabled={q.expected ? !text.trim() : choice === undefined}
                  onClick={grade}
                >
                  Check answer
                </button>
              </>
            )}
          </div>
        </>
      )}
    </section>
  )
}
