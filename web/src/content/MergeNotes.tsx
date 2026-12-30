import { MergeExercise } from "../MergeExercise"
import { Implementation } from "../StudyUnit"
import { mergeCode } from "./mergeCode"

export function Notes() {
  return (
    <article className="panel prose">
      <h2>Why split an array?</h2>
      <p>
        Imagine combining two piles of exam papers, each already sorted by student number. You only need
        to see the top paper of each pile. Take the smaller number and repeat. You never need to search
        beneath either top paper.
      </p>
      <p>
        Merge sort creates those sorted piles for you. It keeps halving the input until each piece has at
        most one item. Such a piece is already sorted. The work happens on the way back up, as the pieces
        are merged.
      </p>
      <div className="tip">
        <strong>What you need first</strong>
        <p>
          Arrays use zero-based positions. A recursive function calls itself on a smaller input and stops
          at a base case. Here that base case is a length of zero or one.
        </p>
      </div>
      <h2>The algorithm</h2>
      <p>
        Merge sort is a stable, comparison-based divide-and-conquer algorithm when ties favor the left
        half. It returns the same items in nondecreasing key order.
      </p>
      <ol>
        <li>
          <strong>Divide.</strong> For the range [lo, hi), split at the midpoint rounded down. The right
          endpoint hi is excluded. An odd length gives the right side one extra item.
        </li>
        <li>
          <strong>Sort each half.</strong> Recursively finish the left half, then the right. Both must be
          sorted before you merge.
        </li>
        <li>
          <strong>Merge.</strong> Compare the first unused keys and append the smaller item to a
          temporary buffer. Advance only the winning cursor. On a tie take the left item. Copy any
          leftovers, then copy the buffer back.
        </li>
      </ol>
      <h2>Why does this work?</h2>
      <p>
        At the start of each merge step, the buffer holds exactly the smallest items removed so far, in
        their final order. Initially it is empty. Since both remaining halves are sorted, the next
        smallest item must be one of the two front items. Taking it preserves that rule. Each step
        consumes one item, so eventually every item is in the buffer exactly once.
      </p>
      <p>
        This is a <strong>loop invariant</strong>. Together with the base case it gives an induction
        argument. If sorting smaller ranges works, the merge rule makes the whole range sorted too.
      </p>
      <h2>Where the cost comes from</h2>
      <p>
        For an even size n, two half-sized calls plus a linear merge give{" "}
        <code>T(n) = 2T(n/2) + Θ(n)</code>. Rounding uneven halves doesn’t change the growth rate.
      </p>
      <div className="levels">
        {[1, 2, 4, 8].map((groups) => (
          <div key={groups}>
            <span>
              {groups} × {8 / groups}
            </span>
            <div>
              {Array.from({ length: groups }, (_, i) => (
                <b key={i}>{8 / groups}</b>
              ))}
            </div>
            <small>{groups === 8 ? "Base cases" : "8 items"}</small>
          </div>
        ))}
      </div>
      <p>
        Read the diagram from the bottom up. For eight items there are three merge levels. Each writes
        eight items, so there are 24 buffer writes. Doubling the input adds one level. That is why the
        number of levels grows as log₂ n.
      </p>
      <table>
        <tbody>
          <tr>
            <th>Best, average and worst time</th>
            <td>Θ(n log n)</td>
          </tr>
          <tr>
            <th>Shared buffer</th>
            <td>Θ(n)</td>
          </tr>
          <tr>
            <th>Recursive stack</th>
            <td>Θ(log n)</td>
          </tr>
          <tr>
            <th>Total auxiliary space</th>
            <td>Θ(n)</td>
          </tr>
        </tbody>
      </table>
      <p>
        These costs describe the version that always merges. Already sorted input still gets copied at
        every level. The buffer is reused, so its capacity is counted once. The visualizer also stores
        snapshots for rewinding, which are outside the sorting algorithm.
      </p>
      <div className="tip">
        <strong>Common mistake</strong>
        <p>
          Do not advance both cursors after a comparison. Only one item entered the buffer. The other
          must compete with the next item. Testing the range endpoints before reading either array
          prevents an out-of-range access.
        </p>
      </div>
      <Implementation task={mergeCode} />
      <h2>Interview application</h2>
      <p>
        Use merge sort when predictable running time and stable ordering matter, such as sorting records
        by department while retaining earlier name order inside each department. If an array must be
        sorted with constant extra space, consider heapsort and weigh the loss of stability.
      </p>
      <details>
        <summary>Quick check · Why stop at length 0 as well as 1?</summary>
        <p>
          An empty range splits into two empty ranges. Without a zero-length base case, the next call
          would receive the same input forever.
        </p>
      </details>
    </article>
  )
}
export function Example() {
  return (
    <article className="panel prose">
      <h2>Follow two equal keys</h2>
      <p>
        Sort four records by score. The letters in <code>7a</code> and <code>7b</code> identify separate
        records with the same score. Only the numbers count in a comparison.
      </p>
      <div className="trace-tree">
        {[["7a  2  7b  4"], ["7a  2", "7b  4"], ["7a", "2", "7b", "4"], ["2  7a", "4  7b"]].map(
          (row, i) => (
            <div key={i}>
              <small>{["Input", "Split", "Base cases", "Merge pairs"][i]}</small>
              {row.map((v) => (
                <code key={v}>{v}</code>
              ))}
            </div>
          ),
        )}
      </div>
      <p>
        The left pair compares 7a with 2 and takes 2. Only 7a remains. Similarly, 4 comes before 7b on
        the right. The two sorted halves are ready.
      </p>
      <h2>Predict before revealing</h2>
      <details>
        <summary>1. Compare 2 and 4. Which cursor advances?</summary>
        <p>
          Take 2. Only the left cursor moves. The right cursor stays on 4. Advancing both would lose 4.
        </p>
      </details>
      <details>
        <summary>2. The fronts are now 7a and 4. What is written next?</summary>
        <p>4 is smaller. The buffer now contains [2, 4]. The right cursor moves to 7b.</p>
      </details>
      <details>
        <summary>3. Which 7 belongs next, and why?</summary>
        <p>
          Choose 7a because the left half came first. Choosing 7b would still order the numbers correctly
          but break stability. Append the remaining 7b without another comparison.
        </p>
      </details>
      <MergeExercise />
      <h2>Check the complete merge</h2>
      <table>
        <thead>
          <tr>
            <th>Left unused</th>
            <th>Right unused</th>
            <th>Buffer after step</th>
          </tr>
        </thead>
        <tbody>
          {[
            ["2, 7a", "4, 7b", "2"],
            ["7a", "4, 7b", "2, 4"],
            ["7a", "7b", "2, 4, 7a"],
            ["—", "7b", "2, 4, 7a, 7b"],
          ].map((row) => (
            <tr key={row[2]}>
              {row.map((v, i) => (
                <td key={i}>{v}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <p>
        The two pair merges used one comparison each. The final merge used three. That makes five key
        comparisons and eight buffer writes across both levels.
      </p>
      <h2>Try an uneven split</h2>
      <p>
        For [9, 1, 5], split before index 1. The left side is [9] and the right side is [1, 5]. Which
        half empties first in the final merge?
      </p>
      <details>
        <summary>Check your reasoning</summary>
        <p>
          The right half empties first. Both 1 and 5 beat 9. Copy 9 without another comparison to finish
          [1, 5, 9]. Splitting at the midpoint balances sizes, not values.
        </p>
      </details>
    </article>
  )
}
