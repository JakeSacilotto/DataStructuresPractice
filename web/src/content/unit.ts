import type { Question } from "./questions"
import { traceQuestion } from "./drills"
export type Value = number | string
export type Snapshot = {
  line: number
  title: string
  reason: string
  state: Record<string, Value>
  cells: Value[]
  focus: number[]
}
export type Emit = (
  line: number,
  title: string,
  reason: string,
  state: Snapshot["state"],
  cells?: Value[],
  focus?: number[],
) => void
export type Unit = {
  id: string
  week?: string
  level?: "Beginner" | "Intermediate" | "Advanced"
  idea: string
  theory: string
  proof: string
  trap: string
  cost: [time: string, space: string, reason: string]
  task: string
  pseudo: string
  python: string
  tests: string
  input: string
  format: string
  text?: boolean
  example: string
  trace: (values: number[], emit: Emit, raw: string) => Value
  claim: [statement: string, truth: boolean, reason: string]
  predict: [question: string, answer: string, hint: string, reason: string]
  choose: [question: string, right: string, wrong: string, why: string, whyWrong: string]
}
export function requireInput(ok: boolean, message: string) {
  if (!ok) throw new Error(message)
}
export function simulate(u: Unit, raw: string) {
  const s = raw.trim()
  requireInput(s.length > 0 && s.length <= 110, "Enter a nonempty example up to 110 characters.")
  const a = u.text ? [] : s.split(/[,\s]+/).map((v) => (/^-?\d+$/.test(v) ? Number(v) : NaN))
  requireInput(
    a.length <= 24 && a.every((n) => Number.isInteger(n) && Math.abs(n) <= 99),
    "Use 1–24 integers between −99 and 99.",
  )
  const frames: Snapshot[] = []
  const add: Emit = (line, title, reason, state, cells = a, focus = []) => {
    if (frames.length >= 1200) throw Error("This trace is too long. Use fewer values.")
    frames.push({
      line,
      title,
      reason,
      state: { ...state },
      cells: [...cells],
      focus: focus.filter((i) => i >= 0 && i < cells.length),
    })
  }
  const result = u.trace(a, add, s)
  if (!frames.length) add(1, "Base case", "No iterations are necessary for this input.", { input: s })
  const last = frames[frames.length - 1]
  add(
    u.pseudo.split("|").length + 1,
    "Result",
    "The stopping condition is satisfied. Check the result against your prediction.",
    { ...last.state, Result: result },
    last.cells,
  )
  return frames
}

export function practiceFor(u: Unit): Question[] {
  const [claim, truth, reason] = u.claim
  const [prompt, expected, hint, solution] = u.predict
  const [scenario, right, wrong, explain, misconception] = u.choose
  const [time, space, cost] = u.cost
  const wrongTime = time.includes("²") ? "Θ(n)" : time.includes("log") ? "Θ(1)" : "Θ(n²)"
  const wrongSpace = space.includes("Θ(1)") ? "Θ(n)" : "Θ(1)"
  const choices = [
    time + " time · " + space + " space",
    wrongTime + " time · " + space + " space",
    time + " time · " + wrongSpace + " space",
  ]
  const pairs = [...choices]
  const offset = u.id.length % pairs.length
  pairs.unshift(...pairs.splice(pairs.length - offset))
  const swap = u.id.length % 2
  return [
    {
      id: "claim",
      kind: "True or false",
      level: "Easy",
      prompt: claim,
      choices: ["True", "False"],
      answer: truth ? 0 : 1,
      hint: "Check the assumptions. Try a small boundary case before committing.",
      secondHint: u.trap,
      why: [reason, reason],
    },
    {
      id: "predict",
      kind: "Trace & predict",
      level: "Medium",
      prompt,
      expected,
      choices: [],
      answer: 0,
      hint,
      why: [solution],
    },
    {
      id: "strategy",
      kind: "Interview prep · Choose a strategy",
      level: "Medium",
      prompt: scenario,
      choices: swap ? [wrong, right] : [right, wrong],
      answer: swap,
      hint: "Which property of the input makes a step safe?",
      secondHint: u.idea,
      why: swap ? [misconception, explain] : [explain, misconception],
    },
    traceQuestion(u.id),
    {
      id: "cost",
      kind: "Time & space",
      level: "Hard",
      prompt:
        "For the implementation in the notes, which pair describes its running time and extra space under the stated assumptions?",
      choices: pairs,
      answer: offset,
      hint: "Separate repeated operations from memory that must coexist. Use the same variables and output convention as in the notes.",
      secondHint:
        "Count peak live storage first. For this implementation the space bound is " +
        space +
        ". Which remaining choices count all repeated work?",
      why: pairs.map((value, i) =>
        i === offset
          ? cost
          : value === choices[1]
            ? "The space term matches, but the work bound should be " + time + "."
            : "The time term matches, but peak extra storage should be " + space + ".",
      ),
    },
  ]
}
