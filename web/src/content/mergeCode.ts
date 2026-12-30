import type { CodeTask } from "../StudyUnit"
export const mergeCode: CodeTask = {
  task: "Implement solve(a) to sort integers stably. Use a single shared buffer and index ranges. Equal elements should always come from the left half first.",
  pseudo:
    "split [lo,hi) at its midpoint unless length ≤ 1|sort left and right recursively|take the smaller front, choosing left on ties|copy the merged buffer back into the range",
  python: `def solve(a):
    buf = [None] * len(a)
    def sort(lo, hi):
        if hi - lo <= 1:
            return
        mid = (lo + hi) // 2
        sort(lo, mid)
        sort(mid, hi)
        i, j = lo, mid
        for k in range(lo, hi):
            if j == hi or (i < mid and a[i] <= a[j]):
                buf[k] = a[i]
                i += 1
            else:
                buf[k] = a[j]
                j += 1
        for k in range(lo, hi):
            a[k] = buf[k]
    sort(0, len(a))
    return a`,
  tests: `assert solve([9, 2, 9, 3]) == [2, 3, 9, 9]
assert solve([]) == []
assert solve([4, 1, 3]) == [1, 3, 4]`,
}
