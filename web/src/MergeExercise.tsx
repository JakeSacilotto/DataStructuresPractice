import { useState } from "react"
import { RotateCcw } from "lucide-react"
import { mergeTrace } from "./algorithms/merge"

const examples = [
  [7, 2, 7, 4],
  [6, 3, 8, 5, 1, 6],
  [2, 2, 1, 2, 0],
]
function challenge(example: number) {
  const input = examples[example]
  const trace = mergeTrace(input)
  const ready = trace.findLast((f) => f.stage === "Merge")!
  return {
    sides: [ready.array.slice(0, ready.mid), ready.array.slice(ready.mid)],
    answer: trace.at(-1)!.array,
  }
}

export function MergeExercise() {
  const [index, setIndex] = useState(0)
  const [count, setCount] = useState(0)
  const [feedback, say] = useState("")
  const { sides, answer } = challenge(index)
  const prefix = answer.slice(0, count)
  const finished = count === answer.length
  const remaining = sides.map((side) => side.filter((item) => !prefix.includes(item)))
  function pick(side: number) {
    const item = remaining[side][0]
    const correct = answer[count]
    if (item !== correct) {
      say(
        item.key === correct.key
          ? "Equal scores. Take the record from the earlier half to preserve the original order."
          : "Look at the other front item. Taking " +
              item.label +
              " now would put a larger number before a smaller one.",
      )
      return
    }
    setCount(count + 1)
    const other = remaining[1 - side][0]
    say(
      !other
        ? "Only one half has items left. Copy them in order."
        : other.key === item.key
          ? "Right. Taking the left record first keeps equal keys stable."
          : "Correct. " + item.label + " is the smallest remaining record.",
    )
  }
  function reset(n: number) {
    setIndex(n)
    setCount(0)
    say("")
  }
  return (
    <section className="exercise">
      <h3>Your turn · Build the sorted output</h3>
      <p>Choose a front item at each step. Keep equal keys in their original order.</p>
      <div className="pick">
        {remaining.map((items, i) => (
          <div key={i}>
            <small>{i === 0 ? "Left half" : "Right half"}</small>
            <div>
              {items.map((item, j) =>
                j === 0 ? (
                  <button className="primary" key={item.origin} onClick={() => pick(i)}>
                    Take {item.label}
                  </button>
                ) : (
                  <code key={item.origin}>{item.label}</code>
                ),
              )}
              {!items.length && <small>Empty</small>}
            </div>
          </div>
        ))}
      </div>
      <div className="array output">
        {answer.map((_, i) => (
          <div key={i} className={"cell " + (count > i ? "success" : "blank")}>
            {prefix[i]?.label}
          </div>
        ))}
      </div>
      <p role="status">
        {finished
          ? "Merged correctly. The output is sorted and all ties kept their original order."
          : feedback || "Which item comes first?"}
      </p>
      <div className="actions">
        <button className="secondary" onClick={() => reset(index)}>
          <RotateCcw size={14} />
          Restart
        </button>
        <button className="secondary" onClick={() => reset((index + 1) % examples.length)}>
          Another example
        </button>
      </div>
    </section>
  )
}
