export type Question = {
  id: string
  kind: string
  level?: "Easy" | "Medium" | "Hard"
  expected?: string
  prompt: string
  choices: string[]
  answer: number
  hint: string
  secondHint?: string
  snippet?: string
  why: string[]
}
export const questions: Question[] = [
  {
    id: "fronts",
    kind: "Trace",
    prompt:
      "Merge [2, 6, 8] and [1, 4, 9]. You have written [1, 2]. Which two values do you compare next?",
    choices: ["2 and 4", "6 and 4", "6 and 9", "8 and 9"],
    answer: 1,
    hint: "Cross off the values already written. Look only at the first unused item on each side.",
    why: [
      "2 is already in the output. Advance that cursor.",
      "The left cursor moved past 2 to 6. The right moved past 1 to 4. Write 4 next.",
      "4 is still waiting in front of 9. Skipping it would break sorted order.",
      "These are the last values. Start at the front of each remaining half.",
    ],
  },
  {
    id: "stable",
    kind: "Stability",
    prompt:
      "The sorted halves are [3a, 7] and [3b, 5]. Both 3s have the same key. Which result is stable?",
    choices: ["[3b, 3a, 5, 7]", "[3a, 5, 3b, 7]", "[3a, 3b, 5, 7]"],
    answer: 2,
    hint: "Sorted order concerns keys. Stability also concerns the original order of equal keys.",
    why: [
      "The keys are sorted but the two 3s have swapped places.",
      "5 appears before a smaller key. This result is not sorted.",
      "The left 3 was earlier in the input. Taking it first keeps equal keys in order.",
    ],
  },
  {
    id: "levels",
    kind: "Time complexity",
    prompt:
      "An array has 16 elements. Across the entire level where pairs are merged into groups of four, how many elements are written to the buffer?",
    choices: ["16", "4", "8", "64"],
    answer: 0,
    hint: "Count the groups produced on just this level, then multiply by the size of a group.",
    why: [
      "Four merges write four items each. Every item participates once per level.",
      "There are four merges, but each writes four elements.",
      "Each merge consumes both of its two-element halves.",
      "That counts all four merge levels. This question asks about one level.",
    ],
  },
  {
    id: "sorted",
    kind: "Time complexity",
    prompt:
      "For the version that always merges, what is the tight time bound on an already sorted array of n items?",
    choices: ["Θ(log n)", "Θ(n)", "Θ(n log n)", "Θ(n²)"],
    answer: 2,
    hint: "Even if the left side always wins, the algorithm still copies the remaining items.",
    why: [
      "This counts levels without counting the work at each level.",
      "An optimized boundary check could skip ordered merges. This version still copies every level.",
      "Each level still moves Θ(n) items, across Θ(log n) levels.",
      "Halving the ranges prevents a linear number of levels.",
    ],
  },
  {
    id: "memory",
    kind: "Space complexity",
    prompt: "With one shared n-item buffer and recursive calls, what is the peak auxiliary space?",
    choices: ["Θ(1)", "Θ(n)", "Θ(n log n)", "Θ(log n)"],
    answer: 1,
    hint: "Peak space counts what exists at the same time, not every write during the run.",
    why: [
      "The buffer grows with the input.",
      "The shared buffer uses n slots. Adding a logarithmic call stack still gives Θ(n).",
      "The same buffer is reused across levels. This counts cumulative writes instead.",
      "That covers the recursive stack but leaves out the buffer.",
    ],
  },
  {
    id: "bound",
    kind: "Interview prep",
    prompt:
      "You merge two nonempty sorted lists of 3 and 5 values. At most how many key comparisons are needed?",
    choices: ["3", "5", "8", "7"],
    answer: 3,
    hint: "As soon as either list is empty, every remaining item is copied for free in terms of comparisons.",
    why: [
      "Three comparisons can be enough when the shorter list empties immediately. Consider interleaved lists.",
      "The shorter list can stay nonempty until near the end.",
      "The final item has no opponent left.",
      "Each comparison removes one candidate. After seven removals only one remains. Try [2, 4, 7] and [1, 3, 5, 6, 8].",
    ],
  },
]
