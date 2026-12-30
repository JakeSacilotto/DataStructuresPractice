import { requireInput as need } from "./unit"
export function edges(n: number, a: number[], weighted = false) {
  const width = weighted ? 3 : 2
  need(
    n >= 2 && n <= 8 && a.length % width === 0,
    "Use 2–8 vertices and complete edge " + (weighted ? "triples." : "pairs."),
  )
  const result: number[][] = []
  for (let i = 0; i < a.length; i += width) {
    const [x, y, w] = a.slice(i, i + width)
    need(x >= 0 && x < n && y >= 0 && y < n && x !== y, "Use distinct endpoints from 0 through n−1.")
    result.push([x, y, w ?? 1])
  }
  return result
}
export function vertices(n: number) {
  return Array.from({ length: n }, (_, i) => i)
}
export const pairFormat = "Enter n (2–8 vertices numbered from 0), then endpoint pairs. No self-loops."
export const weightedFormat =
  "Enter n (2–8 vertices numbered from 0), then triples of start, end and weight. No self-loops."
