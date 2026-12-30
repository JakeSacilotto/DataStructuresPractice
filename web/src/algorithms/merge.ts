export type Item = { key: number; label: string; origin: number }
export type Frame = {
  array: Item[]
  start: number
  mid: number
  end: number
  i: number
  j: number
  output: Item[]
  line: number
  stage: string
  message: string
  comparisons: number
}
export const pseudocode = [
  "sort(a, lo, hi):",
  "  if hi - lo ≤ 1: return",
  "  mid = ⌊(lo + hi) / 2⌋",
  "  sort(a, lo, mid)",
  "  sort(a, mid, hi)",
  "  i = lo, j = mid, k = lo",
  "  while i < mid or j < hi:",
  "    if j == hi or (i < mid and a[i] ≤ a[j]):",
  "      buf[k++] = a[i++]",
  "    else: buf[k++] = a[j++]",
  "  copy buf[lo:hi] into a[lo:hi]",
]
export function parseArray(value: string) {
  if (!value.trim()) return []
  const tokens = value.trim().split(/[\s,]+/)
  if (tokens.length > 8 || tokens.some((x) => !/^-?\d{1,2}$/.test(x))) return null
  return tokens.map(Number)
}

// Half-open ranges match the pseudocode. A frame snapshots only small teaching inputs.
export function mergeTrace(values: number[]) {
  const frames: Frame[] = []
  const array = values.map((key, origin) => {
    const same = values.filter((v) => v === key).length
    return {
      key,
      origin,
      label:
        String(key) +
        (same > 1
          ? String.fromCharCode(97 + values.slice(0, origin).filter((v) => v === key).length)
          : ""),
    }
  })
  let comparisons = 0
  function sort(start: number, end: number) {
    const mid = Math.floor((start + end) / 2)
    let i = start,
      j = mid
    const output: Item[] = []
    function emit(line: number, stage: string, message: string) {
      frames.push({
        array: array.slice(),
        start,
        mid,
        end,
        i,
        j,
        output: output.slice(),
        comparisons,
        line,
        stage,
        message,
      })
    }
    if (end - start <= 1) {
      emit(
        1,
        "Base case",
        end === start
          ? "An empty array is already sorted."
          : "One item is already sorted. Return without comparing.",
      )
      return
    }
    emit(
      2,
      "Divide",
      "Split indices " +
        start +
        " through " +
        (end - 1) +
        " before index " +
        mid +
        ". Sort the left half first, then the right.",
    )
    sort(start, mid)
    sort(mid, end)
    emit(5, "Merge", "Both halves are sorted. Start a cursor at the front of each half.")
    while (i < mid || j < end) {
      const both = i < mid && j < end
      const left = j === end || (i < mid && array[i].key <= array[j].key)
      const tie = both && array[i].key === array[j].key
      if (both) {
        comparisons++
        emit(
          7,
          "Compare",
          "Compare " +
            array[i].label +
            " with " +
            array[j].label +
            ". " +
            (tie ? "Equal keys. Which came first in the input?" : "Which is smaller?"),
        )
      }
      const chosen = left ? array[i++] : array[j++]
      output.push(chosen)
      emit(
        left ? 8 : 9,
        both ? "Take " + (left ? "left" : "right") : "Copy remainder",
        "Append " +
          chosen.label +
          ". " +
          (!both
            ? "The other half is empty, so no comparison is needed."
            : tie
              ? "Take the left item on a tie to preserve the original order."
              : "It is the smallest remaining key. Advance its cursor."),
      )
    }
    array.splice(start, output.length, ...output)
    emit(
      10,
      start === 0 && end === array.length ? "Sorted" : "Copy back",
      "Copy the buffer back into the highlighted range. " +
        (output.length === array.length
          ? "The whole array is now sorted."
          : "This range is now sorted."),
    )
  }
  sort(0, array.length)
  return frames
}
