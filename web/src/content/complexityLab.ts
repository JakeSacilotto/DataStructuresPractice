import type { Question } from "./questions"
import type { CodeTask } from "../StudyUnit"
export const labCode: CodeTask = {
  task: "Count the executions of the inner statement for a sequence of shrinking, integer-sized loops. Return the count for a positive input n. Try n = 8 by hand first.",
  pseudo: "total ← 0|while n > 0|  count n operations|  halve n, rounding down|return total",
  python: `def solve(n):
    total = 0
    while n > 0:
        for _ in range(n):
            total += 1
        n //= 2
    return total`,
  tests: `assert solve(8) == 15
assert solve(5) == 8
assert solve(1) == 1`,
}
function check(
  id: string,
  kind: string,
  prompt: string,
  snippet: string,
  choices: string[],
  answer: number,
  hint: string,
  secondHint: string,
  why: string[],
  level: Question["level"] = "Medium",
): Question {
  return { id, kind, prompt, snippet, choices, answer, hint, secondHint, why, level }
}
export const labQuestions = [
  check(
    "bounds",
    "Bounds",
    "Which statement is true for work f(n) = 4n + 8?",
    "",
    ["Θ(n²)", "Θ(n)", "Ω(n²)"],
    1,
    "Compare the ratio f(n)/n as n grows.",
    "For n ≥ 1, replace 8 with 8n to get an upper bound.",
    [
      "A quadratic upper bound is possible but there is no matching quadratic lower bound.",
      "For n ≥ 1, 4n ≤ 4n+8 ≤ 12n. Positive constant multiples of n bound both sides.",
      "The ratio f(n)/n² approaches zero, so no positive constant lower bound works.",
    ],
    "Easy",
  ),
  check(
    "growth",
    "Growth",
    "Which grows fastest for sufficiently large n?",
    "",
    ["n log₂ n", "2ⁿ", "n!"],
    2,
    "Compare what happens from n to n+1.",
    "The factorial gains a factor n+1 at each step.",
    [
      "A logarithmic multiplier cannot catch up with repeated doubling.",
      "Doubling is eventually slower than multiplying by the next integer.",
      "After n=4 the factorial already exceeds 2ⁿ. Its factor n+1 keeps exceeding two.",
    ],
    "Easy",
  ),
  check(
    "parallel",
    "Code analysis",
    "What are the tight time and auxiliary space costs for this code?",
    "for i in range(n):\n    tick()\nfor j in range(n):\n    tick()",
    ["Θ(n) time and Θ(1) space", "Θ(n²) time and Θ(1) space", "Θ(n) time and Θ(n) space"],
    0,
    "Check the indentation of the second loop.",
    "Only the two current indices must be stored.",
    [
      "Each loop runs once for n ticks. The sum 2n is linear and range does not materialize a list.",
      "The second loop starts after the first, not once per iteration.",
      "A Python range keeps bounds and a step rather than a list of n values.",
    ],
    "Easy",
  ),
  check(
    "geometric",
    "Unfamiliar code",
    "How many ticks occur asymptotically?",
    "width = n\nwhile width > 0:\n    for i in range(width):\n        tick()\n    width //= 2",
    ["Θ(n log n)", "Θ(n)", "Θ(log n)"],
    1,
    "List inner lengths at n = 16.",
    "Compare the resulting sum with twice its first term.",
    [
      "The inner loop does not process all n items on every pass.",
      "The first pass gives at least n ticks. Even before rounding down, n+n/2+n/4+… stays below 2n for finitely many passes.",
      "That counts outer iterations only. The first pass alone already costs n.",
    ],
  ),
  check(
    "dependent",
    "Dependent bounds",
    "How many ticks occur at n=6?",
    "for i in range(n):\n    for j in range(i + 1):\n        tick()",
    ["15", "36", "21"],
    2,
    "The first row includes j=0.",
    "Add the integers 1 through 6.",
    [
      "That would be the sum for range(i), omitting one value per row.",
      "Six is the longest row, not the length of every row.",
      "Rows have lengths 1, 2, 3, 4, 5 and 6. Pair opposite ends to obtain three groups of seven.",
    ],
  ),
  check(
    "stack",
    "Recursive space",
    "Which bounds include the live call stack? Assume n is a positive power of two.",
    "def f(n):\n    if n == 1: return 1\n    return f(n//2) + f(n//2)",
    ["Θ(n) time, Θ(log n) space", "Θ(log n) time, Θ(1) space", "Θ(n) time, Θ(n) space"],
    0,
    "Separate the total number of calls from the longest active path.",
    "The second recursive call starts after the first has returned.",
    [
      "A full tree with n leaves has 2n−1 calls. At most log₂ n+1 frames coexist.",
      "The algorithm visits both children, and each suspended caller needs storage.",
      "All calls contribute time but sibling frames do not coexist.",
    ],
    "Hard",
  ),
  check(
    "master",
    "Master Theorem",
    "What is the tight growth for this recurrence with a constant base case?",
    "T(n) = 4T(n/2) + n²",
    ["Θ(n²)", "Θ(n² log n)", "Θ(n³)"],
    1,
    "Compare n² with n raised to log₂ 4.",
    "Four children each do one quarter of their parent’s local work.",
    [
      "The root alone costs n². All levels contribute that order.",
      "Each level costs n² in aggregate. There are log₂ n internal levels, giving Θ(n² log n).",
      "There are logarithmically many levels, not n levels.",
    ],
    "Hard",
  ),
  check(
    "capacity",
    "Amortized cost",
    "With capacity initially 1 and doubling on overflow, what is the cost of append 9 alone and of the first 9 appends together? Count copies plus new writes.",
    "",
    ["1 and 9", "9 and 24", "8 and 15"],
    1,
    "Write down every full capacity encountered.",
    "Copies occur at capacities 1, 2, 4 and 8.",
    [
      "This ignores all transfers between buffers.",
      "The ninth append copies eight and writes one. Across nine appends, 1+2+4+8 old elements are copied and nine new elements written.",
      "Those are the copy counts only. Every append also writes the arriving item.",
    ],
  ),
  check(
    "logloop",
    "Doubling",
    "How many times does tick run when n = 16?",
    "i = 1\nwhile i <= n:\n    tick()\n    i *= 2",
    ["4", "5", "16"],
    1,
    "Check whether the final power of two qualifies.",
    "List i before each multiplication, starting at 1.",
    [
      "Four doublings reach 16, but the comparison still accepts 16.",
      "The successive values are 1, 2, 4, 8, 16. The next value 32 stops the loop.",
      "Incrementing by one would visit every integer. Doubling skips most values.",
    ],
  ),
  check(
    "choose",
    "Interview prep",
    "Which structure gives a guaranteed minimum lookup in constant time and logarithmic heap repairs after insertion or removal? Assume adequate allocated capacity.",
    "",
    ["Unsorted array", "Binary min-heap", "Hash set"],
    1,
    "Think about where the minimum must always be stored.",
    "A complete binary tree has logarithmic height.",
    [
      "An unsorted array can hide the minimum anywhere, requiring a scan.",
      "The root is the minimum. A repair follows at most one path up or down a complete binary tree.",
      "Hashing answers membership questions. Finding the smallest stored key needs a scan.",
    ],
  ),
]
