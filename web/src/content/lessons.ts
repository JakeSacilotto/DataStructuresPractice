import { RedBlackLab } from "../RedBlackLab"
import { repairs } from "./treeCases"
import { ComplexityNotes, ComplexityExample, CounterLab } from "../ComplexityLab"
import { labQuestions, labCode } from "./complexityLab"
import { createElement } from "react"
import { analysis } from "./analysis"
import { linear } from "./linear"
import { sorting } from "./sorting"
import { topics } from "./catalog"
import { practiceFor, type Unit } from "./unit"
import { UnitNotes, UnitExample, UnitLab, type CodeTask } from "../StudyUnit"
import { mergeCode } from "./mergeCode"
import type { ComponentType } from "react"
import { questions, type Question } from "./questions"
import { Notes, Example } from "./MergeNotes"
import { Visualizer } from "../Visualizer"
export type Module = {
  id: string
  title: string
  topic: string
  minutes: number
  level: string
  source: string
  description: string
  code: CodeTask
  Notes: ComponentType
  Example: ComponentType
  Visualizer: ComponentType
  questions: Question[]
}
import { trees } from "./trees"
import { design } from "./design"
import { graphs } from "./graphs"
import { complexity } from "./complexity"
export const units = [...analysis, ...linear, ...sorting, ...trees, ...design, ...graphs, ...complexity]
export const lessons: Module[] = [
  {
    id: "merge-sort",
    title: "Merge Sort",
    topic: "sorting",
    minutes: 20,
    level: "Beginner",
    source: "CMPT 307 · Weeks 2 & 6",
    description: "Split an array into smaller parts, then merge them back in sorted order.",
    code: mergeCode,
    Notes,
    Example,
    Visualizer,
    questions,
  },
  {
    id: "complexity-lab",
    topic: "analysis",
    title: "Complexity lab",
    level: "Beginner",
    minutes: 35,
    source: "CMPT 307 · Analysis with interview drills",
    description: "Compare growth and trace loop operations, recursive calls and dynamic array copies.",
    Notes: ComplexityNotes,
    Example: ComplexityExample,
    Visualizer: CounterLab,
    questions: labQuestions,
    code: labCode,
  },
  ...units.map(buildModule),
]
export function activeLesson(id?: string) {
  return lessons.find((m) => m.id === id) ?? lessons[0]
}
function buildModule(unit: Unit): Module {
  const topic = topics.find((t) => t.concepts.some((c) => c.lesson === unit.id))!
  const concept = topic.concepts.find((c) => c.lesson === unit.id)!
  const title = concept.name
  return {
    title,
    id: unit.id,
    topic: topic.id,
    minutes: unit.level === "Advanced" ? 30 : 20,
    level: unit.level ?? "Beginner",
    source: concept.source + (unit.week ? " · Week " + unit.week : ""),
    description: concept.guide,
    Notes: () => createElement(UnitNotes, { unit }),
    Example: () => createElement(UnitExample, { unit }),
    Visualizer:
      unit.id === "red-black"
        ? () => createElement(RedBlackLab, { unit })
        : () => createElement(UnitLab, { unit, title }),
    code: unit,
    questions: unit.id === "red-black" ? [...practiceFor(unit), ...repairs] : practiceFor(unit),
  }
}
