import { type Unit, requireInput as need } from "./unit"
export const trees: Unit[] = [
  {
    id: "bst",
    week: "3",
    idea: "A binary search tree puts smaller keys in the left subtree and larger keys in the right. A comparison can rule out an entire subtree, provided the ordering holds for every descendant. We ignore duplicate insertions here.",
    theory: `Follow the comparison path from the root until you find the key or reach a missing link. Insert there. In-order traversal visits left subtree, node, then right subtree, so the output is sorted. To find the successor of a node with a right child, take the leftmost node in that right subtree. Otherwise ascend until you first come from a left child.
Deletion has three cases. Remove a leaf directly. Replace a one-child node by its child. For two children, replace the key with its successor and delete that successor from its former position. It has no left child, so the remaining repair is simple.`,
    proof:
      "Search maintains that any possible match lies within the current subtree. For a strict successor query, also remember the best seen key above the target. At a larger key, its entire right subtree is even larger. Keep the key as a candidate and search left. At a smaller or equal key only the right can improve the answer.",
    trap: "Checking only parent-child comparisons misses global violations. A key 12 in the left subtree of 10 is invalid even if it is the right child of 8. Validate with inherited lower and upper bounds.",
    task: "Write solve(root, x) to find the smallest key strictly greater than x in a strict BST. Return None when no such key exists. The query need not be present.",
    pseudo:
      "best ← none|while node exists|  if key > x remember key and go left|  else go right|return best",
    python: `class Node:
    def __init__(self, key, left=None, right=None):
        self.key, self.left, self.right = key, left, right

def solve(root, x):
    best = None
    while root:
        if root.key > x:
            best, root = root.key, root.left
        else:
            root = root.right
    return best`,
    tests: `t = Node(8, Node(3), Node(12, Node(10)))
assert solve(t, 8) == 10
assert solve(t, 12) is None`,
    cost: [
      "O(h + 1)",
      "Θ(1)",
      "A search descends at most one edge per level of a tree of height h. A balanced tree takes logarithmic time. Ordered insertions into an ordinary BST can produce a chain of n nodes. The iterative search keeps only a candidate and a node pointer.",
    ],
    format:
      "Target first, then insertion order. Cells show keys. State shows the child links and search path.",
    input: "8 8 3 12 10 15 9",
    example:
      "At 8, equality cannot satisfy a strict successor query. Turn right to 12. Keep 12 as a fallback, then repeatedly turn left to improve it. The smallest larger key is not necessarily the first larger one.",
    trace: ([x, ...a], add) => {
      need(a.length > 0, "Enter keys after the query.")
      const row: number[] = [],
        links: number[][] = []
      for (const v of a) {
        let i = 0
        while (i < row.length && v !== row[i]) {
          const d = Number(v > row[i])
          if (links[i][d] === undefined) links[i][d] = row.length
          i = links[i][d]
        }
        if (i === row.length) {
          row.push(v)
          links.push([])
          add(
            1,
            "Insert " + v,
            "Follow smaller keys left and larger keys right to the first missing link.",
            {
              links: row
                .map(
                  (k, j) => k + "→(" + (row[links[j][0]] ?? "·") + "," + (row[links[j][1]] ?? "·") + ")",
                )
                .join(" "),
            },
            row,
            [i],
          )
        }
      }
      let i = 0,
        best: number | string = "None"
      while (i !== undefined) {
        const v = row[i]
        if (v > x) best = v
        add(
          v > x ? 4 : 5,
          v > x ? "Try left" : "Try right",
          v > x
            ? "Keep this candidate and look for a smaller valid successor."
            : "This node and its left subtree cannot be strictly larger.",
          { query: x, key: v, best },
          row,
          [i],
        )
        i = links[i][Number(v <= x)]
      }
      return best
    },
    claim: [
      "A search tree with n keys always supports logarithmic search.",
      false,
      "Inserting 1, 2, 3 and so on creates a rightward chain if the tree does not rebalance.",
    ],
    predict: [
      "Insert 7, 11, 9, 12, 8. What is the strict successor of 7?",
      "8",
      "Find the leftmost key of its right subtree.",
      "Turn right to 11, then left to 9 and left to 8. No smaller key above 7 remains.",
    ],
    choose: [
      "How should you check whether an entire binary tree is a strict BST?",
      "Pass an allowed interval to each child",
      "Compare only adjacent generations",
      "Ancestor bounds remain active even after several turns.",
      "A descendant may satisfy its parent and violate an ancestor.",
    ],
  },
  {
    id: "red-black",
    week: "3–4",
    level: "Advanced",
    idea: "A binary search tree (BST) stores smaller keys to the left of each node and larger keys to its right. Searching follows one branch at each comparison. Insert increasing keys into an unbalanced tree and it becomes a chain, so finding the largest key takes a full scan. Red-black trees use one color bit per node to limit how much longer one route can be than another. This avoids rebuilding an entire tree after each update.",
    theory: `Each internal node is red or black, the root is black and every missing child is treated as a black NIL leaf. A red node has black children. Every path from any node to a descendant NIL contains the same number of black nodes. A parent is one step above a node. The grandparent is two steps above it. The uncle is the other child of the grandparent. A rotation promotes a child over its parent. A left rotation promotes the right child, and a right rotation promotes the left child. In both cases the subtree with keys between the two moves across, keeping the in-order sequence (left, node, right) unchanged. For example, rotate left at 4 with right child 9 and 9’s left child 6. Now 9 has left child 4 and 4 has right child 6. Both trees read 4, 6, 9.
An outer line follows two left links or two right links from the grandparent. An inner bend changes direction. The shape matters only after checking the parent and uncle colors.
Insert as in a BST and color the new leaf red. A black parent needs no repair. With a red parent, a red uncle lets you recolor parent and uncle black and the grandparent red, then continue at the grandparent. A black uncle calls for rotations. Convert an inner bend to an outer line, then blacken the parent, redden the grandparent and rotate to promote the parent. Mirror left and right as needed. Finish with a black root.
Deleting a black node can leave one path short of a black node. Repair uses sibling colors and rotations to move or discharge that deficit. The visualizer executes updates. The Python exercise below builds a separate checker for a complete tree.
To delete a node with two children, replace its key with the smallest key in its right subtree (the successor). Physically remove the successor, which has no left child. Its color determines whether we lost black. A red replacement can turn black. If the short path is through a black child, look across at the sibling. The sibling’s child closest to the short path is called near. Its other child is far. If the short child is on the right, interchange left and right throughout.
D1. A red sibling cannot lend a black node. Swap its color with the black parent and rotate to promote the sibling. The new sibling is black. D2. With a black sibling and two black nephews, redden the sibling so both sides lose one black. Continue at the parent. At the root the loss is uniform.
D3. With a black sibling, red near child and black far child, exchange colors with the near child and rotate to promote it. The old sibling becomes the new red far child. D4. A red far child lets the sibling take the parent’s place and color. Blacken the parent and far child, then promote the sibling. The parent adds black to the short path while the far child replaces black lost on the long path.
For example, insert 1, 4, 2, 3 and delete 1. Just before deletion the black root 2 has black children 1 and 4, and 4 has a red left child 3. Removing 1 makes a short left path. D3 moves 3 above 4 by rotating right. D4 rotates left at 2. The final root 3 and both children 2 and 4 are black.
A search or rejected duplicate insertion can finish at the root in one comparison. A uniformly chosen stored key takes Θ(log n) comparisons on average because only a small fraction of keys fit near the top. Worst-case search takes Θ(log n).
Every insertion of a new key follows a full path to NIL. Even the shortest such path is logarithmic for a large tree. A tree holding n keys needs height at least log₂(n+1)−1, and red nodes cannot be adjacent, so at least half of a longest path is black. Every path to NIL has the same black count. This gives Θ(log n) time for fresh insertions in all cases. In this deletion algorithm, finding the physical node to unlink also descends to a node with a missing child, either directly or via its successor. Starting from the root that costs Θ(log n), even if the target key is at the root. A missing key also takes a full path to rule out. Repair can travel one path upward. Each rotation moves a fixed number of links, so it costs constant time. Iterative updates with parent links need constant auxiliary space beyond the tree. Choose this structure for ordered ranges and guaranteed bounds. Hash tables favor exact lookups but have no built-in key order.`,
    proof:
      "Count black nodes below a node including the final NIL as black height b. By induction each child contains at least 2^(b−1)−1 internal nodes, so the parent contains at least 2ᵇ−1. Adjacent reds are forbidden, hence no root path is longer than twice its black height. Combining gives h ≤ 2 log₂(n+1).",
    trap: "Equal ordinary heights are not required. A red child can add one edge without adding a black node. Do not count an absent child as a red node or ignore its path.",
    task: "Check a nonempty complete tree whose BST ordering is already valid. solve(colors) receives level-order B and R labels. Verify the root, red-parent rule and equal black heights, counting each NIL as one.",
    pseudo:
      "reject red root|visit children before parent|reject red-red edges or unequal returned counts|return common count plus one for black",
    python: `def solve(colors):
    def height(i):
        if i >= len(colors):
            return 1
        l, r = height(2*i+1), height(2*i+2)
        if l < 0 or l != r:
            return -1
        if colors[i] == "R" and i and colors[(i-1)//2] == "R":
            return -1
        return l + (colors[i] == "B")
    return bool(colors) and colors[0] == "B" and height(0) >= 0`,
    tests: `assert solve("BRR")
assert not solve("BBR")
assert not solve("BRRR")`,
    cost: [
      "Worst Θ(n)",
      "O(log n) on complete input",
      "The validator combines two counts once per node. Only the active path occupies stack frames. Completeness bounds depth here. Checking arbitrary pointer trees can require O(h) stack space even when they are invalid.",
    ],
    format: "Enter up to 15 colors in level order using B and R. The shape fills left to right.",
    text: true,
    input: "BRRBBBB",
    example:
      "The four black nodes at indices 3 through 6 each return two including their black NIL. Both red parents pass two upward without adding one. The root then adds one. Change the final B to R to expose a violation.",
    trace: (_, add, s) => {
      need(/^[RB]{1,15}$/.test(s), "Use 1 to 15 capital B or R labels.")
      const h: number[] = []
      for (let i = s.length - 1; i >= 0; i--) {
        const l = h[i * 2 + 1] ?? 1,
          r = h[i * 2 + 2] ?? 1,
          red = s[i] === "R" && (!i || s[Math.floor((i - 1) / 2)] === "R")
        h[i] = red || l < 0 || l !== r ? -1 : l + Number(s[i] === "B")
        add(
          h[i] < 0 ? 3 : 4,
          "Check node " + i,
          red
            ? "Red root or two consecutive reds."
            : h[i] < 0
              ? "The child counts disagree or a child is already invalid."
              : "Equal child counts. Only a black node increases the count.",
          { i, left: l, right: r, returned: h[i] },
          s.split(""),
          [i],
        )
      }
      return h[0] < 0 ? "Invalid" : "Valid"
    },
    claim: [
      "A rotation preserves the in-order key sequence.",
      true,
      "Only the local parent relationships change. The middle subtree stays between the two pivot keys. Colors may still need repair.",
    ],
    predict: [
      "For BRR, how many black nodes are counted on a root-to-NIL path, including both endpoints?",
      "2",
      "Include the root and the missing leaf.",
      "The black root contributes one, the red child zero and the black NIL one.",
    ],
    choose: [
      "After inserting a red leaf under a red parent, the uncle is also red. What is the standard first repair?",
      "Recolor both relatives and propagate upward",
      "Color only the new leaf black",
      "Blackening parent and uncle equally and reddening the grandparent maintains black counts above the subtree.",
      "Adding black only on the new path changes its black height.",
    ],
  },
  {
    id: "heaps",
    week: "6 & 11",
    idea: "A priority queue returns the most urgent item. A min-heap implements this by keeping only enough order to guarantee that the smallest priority is at the root. Looking at the next job is cheaper than keeping every job sorted.",
    theory: `Store a complete tree in an array. Node i has parent (i−1)//2 for i > 0. Each parent is no larger than its children. Append a new key at the next free position to preserve the shape, then bubble it upward while it is smaller than its parent.
To remove the minimum, move the last item into the root and sift it down toward the smaller child. Equal priorities may emerge in either order. For FIFO ties, use pairs of priority and increasing arrival number. Python heapq maintains a min-heap in a normal list.`,
    proof:
      "On insertion, only the new edge can violate heap order. Swapping the new key with its parent repairs that edge. The old parent is no greater than its former descendants, so it fits in the lower position. The only remaining possible violation lies one edge higher.",
    trap: "Iterating the underlying array does not produce sorted priorities. For example [1,8,2] is a valid min-heap. Searching for an arbitrary key can still take linear time.",
    task: "Implement solve(heap, x) to insert x into an existing min-heap in place. Return the new minimum. Avoid rebuilding or sorting the whole list.",
    pseudo: "append key at next leaf|while parent is larger|  exchange and climb|return root",
    python: `def solve(heap, x):
    heap.append(x)
    i = len(heap) - 1
    while i:
        p = (i - 1) // 2
        if heap[p] <= heap[i]:
            break
        heap[p], heap[i] = heap[i], heap[p]
        i = p
    return heap[0]`,
    tests: `h = [3, 8, 5]
assert solve(h, 1) == 1 and h == [1, 3, 5, 8]
assert solve([], 4) == 4`,
    cost: [
      "O(log(n+1)) heap work per insert",
      "Θ(1) working space",
      "The inserted key travels at most the height of the complete tree, with one comparison per level. The list itself needs n slots. We exclude backing-array growth, which is amortized constant per append but occasionally linear.",
    ],
    format: "Enter priorities in arrival order. Each is inserted into the same min-heap.",
    input: "6 9 4 1",
    example:
      "The first two jobs already satisfy the order. Priority 4 arrives as the right child of 6 and swaps up. Priority 1 then climbs two edges. Compare the final array with ascending order.",
    trace: (a, add) => {
      const h: number[] = []
      for (const x of a) {
        let i = h.push(x) - 1
        add(1, "Append leaf", "Fill the next free slot to preserve the complete shape.", { x, i }, h, [
          i,
        ])
        while (i) {
          const p = Math.floor((i - 1) / 2)
          if (h[p] <= x) {
            add(2, "Stop", "Parent priority is already no larger.", { i, p }, h, [i, p])
            break
          }
          add(
            2,
            "Compare with parent",
            "The new key " + x + " is smaller than " + h[p] + ". This edge violates min-heap order.",
            { i, p, x },
            h,
            [i, p],
          )
          ;[h[p], h[i]] = [h[i], h[p]]
          add(
            3,
            "Bubble up",
            "The child has higher urgency and must precede its parent.",
            { from: i, to: p },
            h,
            [p, i],
          )
          i = p
        }
        add(
          4,
          "Minimum " + h[0],
          "The inserted key is at the root or below a parent no greater than itself. The next insertion can start at a new leaf.",
          { minimum: h[0] },
          h,
          [0],
        )
      }
      return h[0]
    },
    claim: [
      "The second-smallest key must occur at index 1 in a min-heap with distinct keys.",
      false,
      "It may be the right child at index 2. The heap does not order siblings.",
    ],
    predict: [
      "Insert 1 into [3, 5, 7, 9]. How many upward swaps occur?",
      "2",
      "Follow parents of index 4.",
      "The new key swaps with 5 at index 1 and then 3 at index 0.",
    ],
    choose: [
      "A scheduler frequently adds jobs and removes the most urgent. Which representation keeps both operations efficient?",
      "A binary heap",
      "An unsorted list scanned for each removal",
      "Both modifications need at most a tree path, and the minimum is immediately visible.",
      "Appending is cheap, but finding the minimum every time scans all pending jobs.",
    ],
  },
  {
    id: "disjoint-sets",
    week: "9",
    idea: "Imagine merging clubs while answering whether two people belong to the same club. Assign each member a representative label. A membership check compares labels. A merge must update the members of one entire club.",
    theory: `Make-set starts each item alone. Find returns its current representative. Union joins two sets unless their representatives already agree. In the linked-list representation each item points to its set header, which records the size and list endpoints.
Weighted union relabels the smaller group and splices it onto the larger. In a graph, process each undirected edge as a union. A path chains these equivalences, making two vertices share a representative precisely when processed edges connect them. This structure alone does not support arbitrary edge deletions.`,
    proof:
      "Each time a member changes its label, its new group is at least twice as large as its old one. Starting at size one, a member can move at most floor(log₂ n) times. This is a bound on total relabeling, not on the cost of one merge of two large groups.",
    trap: "Union must compare representatives, not just the two input IDs. Otherwise a redundant edge can trigger a self-merge and corrupt the size.",
    task: "Implement solve(n, edges) returning the number of components on vertices 0 through n−1. Model weighted list merging with Python lists of members and direct labels.",
    pseudo:
      "start with singleton groups|look up both labels|if distinct relabel the smaller group|append it to the larger and remove its header",
    python: `def solve(n, edges):
    label = list(range(n))
    groups = {i: [i] for i in range(n)}
    for u, v in edges:
        a, b = label[u], label[v]
        if a == b:
            continue
        if len(groups[a]) < len(groups[b]):
            a, b = b, a
        for member in groups[b]:
            label[member] = a
        groups[a].extend(groups.pop(b))
    return len(groups)`,
    tests: `assert solve(4, [(0, 1), (1, 0)]) == 3
assert solve(3, [(0, 1), (2, 0)]) == 1`,
    cost: [
      "O(n log n + m)",
      "O(n)",
      "m edge checks take constant time each under ordinary dictionary assumptions. Each of n members moves logarithmically many times at most. List extensions charge amortized work to moved members. Only current group memberships and labels are stored.",
    ],
    input: "5 0 1 2 3 1 3 0 2",
    format:
      "Vertex count 1–12, then endpoint pairs. Cells contain each vertex’s current representative.",
    example:
      "The first two edges make two size-two components. Their union changes two labels. The last edge joins vertices that are already connected, so no label changes. Isolated vertex 4 still counts.",
    trace: ([n, ...a], add) => {
      need(
        n > 0 && n <= 12 && a.length % 2 === 0 && a.every((v) => v >= 0 && v < n),
        "Supply n from 1 to 12 and valid vertex pairs.",
      )
      const labels = Array.from({ length: n }, (_, i) => i)
      let groups = n
      add(1, "Make sets", "Each item starts in its own component.", { groups }, labels)
      for (let i = 0; i < a.length; i += 2) {
        let x = labels[a[i]],
          y = labels[a[i + 1]]
        const size = (k: number) => labels.filter((v) => v === k).length
        if (size(x) < size(y)) [x, y] = [y, x]
        const moved: number[] = []
        if (x !== y) {
          groups--
          labels.forEach((v, j) => {
            if (v === y) {
              labels[j] = x
              moved.push(j)
            }
          })
        }
        add(
          x === y ? 2 : 3,
          "Join " + a[i] + " and " + a[i + 1],
          moved.length
            ? "The smaller group adopts the larger representative."
            : "Equal representatives. No action is needed.",
          { groups, moved: moved.length },
          labels,
          moved,
        )
      }
      return groups
    },
    claim: [
      "A weighted list union can change Θ(n) labels in one operation.",
      true,
      "Merging two groups of size n/2 changes half of the labels. Doubling limits how often each element pays this cost.",
    ],
    predict: [
      "Starting at size 1, how many times at most can a member be relabeled among 16 elements?",
      "4",
      "Double until reaching 16.",
      "The successive minimum sizes after moves are 2, 4, 8 and 16. A fifth move would need 32 members.",
    ],
    choose: [
      "With direct labels, which merge policy controls total relabeling?",
      "Move the smaller group",
      "Always move the first argument",
      "Every moved member at least doubles its group size.",
      "Repeatedly putting the growing set first could relabel it after every singleton arrives.",
    ],
  },
  {
    id: "tries",
    idea: "A trie stores shared prefixes just once. To find a word, follow one edge per character from a root representing the empty prefix. Reaching a node means the prefix exists. A separate marker tells you whether a complete word ends there.",
    theory: `A root-to-node path spells a prefix. Each node maps the next character to another node. Insertion creates only missing edges and marks the final node terminal. Searching stops at the first missing edge. To autocomplete, first locate a prefix and then traverse descendants, emitting a result at each terminal.
A depth-first walk can keep the current path in a buffer, appending before recursion and popping on return. That same pattern enumerates paths in ordinary trees. For deletion remove the marker, then prune only empty nonterminal nodes so other words survive.`,
    proof:
      "After following i characters the current node represents exactly the first i characters. There is at most one outgoing edge for the next character. Missing that edge makes the requested path impossible. A terminal marker at the final node is therefore both necessary and sufficient for exact membership.",
    trap: "A leaf test cannot recognize all words. The node for “car” may have a child for “cart” and still represent a valid word. Hashing entire words is simpler if no prefix operations are needed.",
    task: "Build solve(words, query) returning True for an exact match only. Use nested dictionaries with a terminal key that cannot be confused with a character.",
    pseudo:
      "walk or create edges for every word|mark each word end|walk the query without creating edges|check the final marker",
    python: `def solve(words, query):
    root = {}
    for word in words:
        node = root
        for c in word:
            node = node.setdefault(c, {})
        node[None] = True
    node = root
    for c in query:
        if c not in node:
            return False
        node = node[c]
    return None in node`,
    tests: `assert not solve(["cart", "cat"], "car")
assert solve(["car", "cart"], "car")`,
    cost: [
      "Expected O(S + L)",
      "O(S + 1)",
      "S is the total inserted character count and L is query length. Each character needs an expected constant-time dictionary operation. At most one new node appears per inserted character. A query alone needs constant extra working space.",
    ],
    input: "car cart cat cab",
    text: true,
    format:
      "Enter the query first, then space-separated words. Use up to 8 words of 1–10 lowercase letters.",
    example:
      "The words share c and ca. Inserting cart creates a path through car, but no word ends at car. Querying car reaches a node with a t child. Check its terminal marker separately.",
    trace: (_, add, s) => {
      const [q, ...words] = s.split(/\s+/)
      need(
        words.length > 0 && words.length <= 8 && [q, ...words].every((v) => /^[a-z]{1,10}$/.test(v)),
        "Supply a lowercase query followed by 1 to 8 short words.",
      )
      const paths = new Set<string>(),
        ends = new Set<string>()
      for (const w of words) {
        for (let i = 1; i <= w.length; i++) paths.add(w.slice(0, i))
        ends.add(w)
        add(
          2,
          "Insert " + w,
          "Reuse shared prefixes. Mark only the full path terminal.",
          { nodes: paths.size + 1, terminal: [...ends].join(", ") },
          w.split(""),
        )
      }
      let prefix = ""
      for (const c of q) {
        prefix += c
        const ok = paths.has(prefix)
        add(
          3,
          "Follow " + c,
          ok
            ? "This prefix exists. Continue to check the complete query."
            : "The missing edge rules out the word.",
          { prefix, terminal: ends.has(prefix) ? "yes" : "no" },
          q.split(""),
          [prefix.length - 1],
        )
        if (!ok) return "False"
      }
      return ends.has(q) ? "True" : "False"
    },
    claim: [
      "Every internal trie node must represent a complete word.",
      false,
      "Internal nodes exist to connect prefixes. A dictionary containing only dog still needs nodes for d and do.",
    ],
    predict: [
      "Insert car, cart and cat. How many distinct non-root nodes exist?",
      "5",
      "Count unique nonempty prefixes.",
      "The nodes are c, ca, car, cart and cat. A terminal marker adds no node.",
    ],
    choose: [
      "Which index supports incremental search as a user types each prefix?",
      "Trie with one current node",
      "An unsorted set of full words alone",
      "Follow one additional edge for each new character, then traverse matching descendants.",
      "Exact membership is fast, but finding all matching prefixes generally scans the full set.",
    ],
  },
  {
    id: "top-k",
    level: "Intermediate",
    idea: "To remember the three highest scores, you only need to compare each newcomer with the weakest current winner. A min-heap of winners puts that cutoff at its root.",
    theory: `Until k values have arrived, insert all of them. Thereafter discard any value at or below the minimum retained key. Replace the root with a larger arrival and repair the heap. At the end the root is the kth largest value, counting duplicates. The other entries are not in ranked order.
Running medians use a different split. Put the smaller half into a max-heap and the larger half into a min-heap. Maintain every lower value ≤ every upper value and keep sizes equal or the lower side one larger. Move a boundary key across to rebalance. The median is the lower root for odd size and the mean of the roots for even size.`,
    proof:
      "Once full, the heap contains a multiset of k largest values seen so far. A value below the cutoff cannot displace any winner. One above it must displace one current minimum. Equal arrivals are interchangeable for a value-only query. Induction preserves the top-k multiset.",
    trap: "A max-heap of k winners exposes the largest winner, not the weakest one that must be evicted. A median also depends on the growing middle rank, so a fixed-size heap is insufficient.",
    task: "Implement solve(stream, k) returning the kth largest score for positive k, or None when fewer than k scores arrive. Allow repeated scores.",
    pseudo:
      "push until k items are held|if newcomer exceeds root, replace root and repair|return root only if heap is full",
    python: `from heapq import heappush, heapreplace

def solve(stream, k):
    h = []
    for x in stream:
        if len(h) < k:
            heappush(h, x)
        elif x > h[0]:
            heapreplace(h, x)
    return h[0] if len(h) == k else None`,
    tests: `assert solve([9, 4, 9, 2], 2) == 9
assert solve([3], 2) is None`,
    cost: [
      "O(n log(k+1))",
      "O(k)",
      "A full heap accepts or rejects using one comparison. Repairs need at most logarithmic time in k. The heap stores at most k entries even if n is huge. Exact running medians instead store all n values.",
    ],
    format: "Enter positive k followed by scores. The row shows the min-heap of retained winners.",
    input: "3 7 2 9 4 8 1",
    example:
      "After 7, 2 and 9 the cutoff is 2. The next two arrivals each replace the cutoff. A score of 1 cannot enter the top three. Read the first cell rather than the last.",
    trace: ([k, ...a], add) => {
      need(k >= 1 && a.length > 0, "Enter positive k and at least one score.")
      const h: number[] = []
      for (const x of a) {
        let op = "Reject"
        if (h.length < k) {
          op = "Insert"
          let i = h.push(x) - 1
          while (i) {
            const p = Math.floor((i - 1) / 2)
            if (h[p] <= x) break
            h[i] = h[p]
            i = p
          }
          h[i] = x
        } else if (x > h[0]) {
          op = "Replace"
          let i = 0
          while (2 * i + 1 < h.length) {
            let j = 2 * i + 1
            if (h[j + 1] < h[j]) j++
            if (x <= h[j]) break
            h[i] = h[j]
            i = j
          }
          h[i] = x
        }
        add(
          op === "Insert" ? 1 : 2,
          op + " " + x,
          op === "Reject"
            ? "The new score cannot improve the cutoff."
            : op === "Insert"
              ? "The heap has room."
              : "Evict the weakest winner and restore min-heap order.",
          { k, cutoff: h.length === k ? h[0] : "—" },
          h,
          [0],
        )
      }
      return h.length === k ? h[0] : "None"
    },
    claim: [
      "The top-k cutoff can decrease after the heap is full.",
      false,
      "A replacement occurs only with a larger key. All other retained keys were already at least the old cutoff.",
    ],
    predict: [
      "What is the third largest score in 5, 9, 5, 7, 1?",
      "5",
      "Count repeated scores independently.",
      "Descending order starts 9, 7, 5. The other 5 cannot raise the cutoff.",
    ],
    choose: [
      "Find the exact median after every arrival. Which state fits?",
      "Two balanced heaps",
      "The three largest keys",
      "The two roots expose the two middle candidates after each rebalance.",
      "As the stream grows, the median can lie far below all three winners.",
    ],
  },
  {
    id: "union-find",
    level: "Intermediate",
    idea: "Instead of rewriting every member’s label on a merge, let one representative point to another. Members find their current representative by climbing a parent chain until a node points to itself.",
    theory: `Initialize parent[i]=i and size[i]=1. Find follows links to the root. Union first finds both roots, then attaches the smaller tree under the larger one. A rank variant attaches lower rank below higher rank and increases rank only for a tie. After compression, rank is an upper bound rather than the current height.
Path compression reconnects the visited vertices directly to their root. Path halving, used here, jumps to a grandparent on every iteration. Both avoid repeating long walks and preserve membership. These operations are useful for incremental connectivity and cycle checks in Kruskal’s algorithm.`,
    proof:
      "Only distinct roots are connected, so union cannot create a parent cycle. Each time a node gains depth through a size-based attachment its group at least doubles. This bounds height by log₂ n before any shortening. A grandparent belongs to the same component, so skipping to it cannot change the representative.",
    trap: "Setting parent[u] = v for arbitrary nonroots can detach a subtree and split a component. Update root sizes only at the surviving root. Deleting a graph edge generally cannot be undone by reversing one pointer.",
    task: "Write solve(n, edges) to count undirected edges that join vertices already connected when processed. Include self-loops and repeated edges.",
    pseudo:
      "find by jumping to grandparent|for each edge find both roots|count if equal|else link smaller root below larger and add sizes",
    python: `def solve(n, edges):
    p, size = list(range(n)), [1]*n
    def find(i):
        while p[i] != i:
            p[i] = p[p[i]]
            i = p[i]
        return i
    redundant = 0
    for a, b in edges:
        a, b = find(a), find(b)
        if a == b:
            redundant += 1
            continue
        if size[a] < size[b]:
            a, b = b, a
        p[b] = a
        size[a] += size[b]
    return redundant`,
    tests: `assert solve(3, [(0, 1), (1, 2), (2, 0)]) == 1
assert solve(2, [(1, 1)]) == 1`,
    cost: [
      "O(n + m α(n)) amortized",
      "Θ(n)",
      "Initialize n vertices and perform a constant number of finds and at most one link per edge. Size weighting alone gives logarithmic depth. The stronger standard bound with path halving uses the slowly growing inverse Ackermann function α. It is an aggregate guarantee, not a constant bound on every find.",
    ],
    input: "4 0 1 2 3 0 2 3 1",
    format: "Vertex count 1–12 followed by endpoint pairs. Each cell holds its parent index.",
    example:
      "Join 0 with 1 and 2 with 3. Merging the two groups makes 3 reach 0 via 2. The final edge asks about 3 and 1, shortening the route from 3 before detecting a redundant connection.",
    trace: ([n, ...a], add) => {
      need(
        n >= 1 && n <= 12 && a.length % 2 === 0 && a.every((x) => x >= 0 && x < n),
        "Use n from 1 to 12 and valid vertex pairs.",
      )
      const p = Array.from({ length: n }, (_, i) => i),
        size = Array(n).fill(1)
      let count = 0
      function find(i: number) {
        while (i !== p[i]) {
          p[i] = p[p[i]]
          add(
            1,
            "Jump to grandparent",
            "Skipping a parent stays in the same component.",
            { node: i, parent: p[i] },
            p,
            [i],
          )
          i = p[i]
        }
        return i
      }
      for (let i = 0; i < a.length; i += 2) {
        let x = find(a[i]),
          y = find(a[i + 1])
        if (x === y) count++
        else {
          if (size[x] < size[y]) [x, y] = [y, x]
          p[y] = x
          size[x] += size[y]
        }
        add(
          x === y ? 3 : 4,
          x === y ? "Redundant" : "Link roots",
          x === y
            ? "Both endpoints already share a root."
            : "Attach the smaller tree to limit depth growth.",
          { x, y, count, size: size[x] },
          p,
          [x, y],
        )
      }
      return count
    },
    claim: [
      "Path compression can change a node’s parent without changing its representative.",
      true,
      "The shortcut always leads to an ancestor with the same root.",
    ],
    predict: [
      "How many edges are redundant in order (0,1), (2,3), (0,3), (1,2), (0,2)?",
      "2",
      "After the third edge, count the components.",
      "The first three edges connect all four vertices. Both remaining edges have endpoints in that same group.",
    ],
    choose: [
      "For frequent additions of undirected edges and connectivity queries, what avoids repeated full graph scans?",
      "Union-find",
      "DFS from scratch per query",
      "Roots summarize exactly the connected components as edges arrive.",
      "DFS works but can revisit every edge and vertex on each query.",
    ],
  },
]
