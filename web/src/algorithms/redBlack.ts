type Side = "left" | "right"
type Node = { key: number; red: boolean; parent: Node | null; left: Node; right: Node }
// Keys start at 1. Distinct sentinels retain their parent and side during deletion.
function nil(parent: Node | null): Node {
  const leaf = { key: 0, red: false, parent } as Node
  leaf.left = leaf.right = leaf
  return leaf
}
const other = (d: Side): Side => (d === "left" ? "right" : "left")
const side = (n: Node): Side => (n.parent?.left === n ? "left" : "right")
const name = (n: Node) =>
  n.key ? String(n.key) : n.parent ? "NIL " + side(n) + " of " + n.parent.key : "NIL"
type Roles = Record<string, Node>
export const insertion = [
  "search by key",
  "attach red node at NIL",
  "while parent is red: inspect uncle",
  "  I1 red uncle → blacken parent and uncle",
  "  recolor grandparent red and continue there",
  "  I2 inner bend → rotate parent toward outer line",
  "  I3 line → blacken parent, redden grandparent",
  "  rotate grandparent to promote parent",
  "blacken root",
  "verify tree",
]
export const deletion = [
  "search by key",
  "if two children: find successor",
  "splice out node with at most one child",
  "while deficient child is black and below root:",
  "  D1 red sibling → swap colors with parent",
  "  promote sibling by rotation, refresh sibling",
  "  D2 black nephews → redden sibling, move up",
  "  D3 black far nephew → swap near and sibling colors",
  "  promote near nephew, refresh sibling",
  "  D4 red far nephew → sibling inherits parent color",
  "  blacken parent and far nephew",
  "  promote sibling by rotation, finish repair",
  "absorb deficit at red node or root",
  "verify tree",
]
export type TreeFrame = {
  op: number
  line: number
  action: string
  why: string
  rule: string
  roles: Record<string, string>
  issues: string[]
  order: number[]
  blackHeight: number
  nodes: {
    key: number
    parent: number | null
    red: boolean
    depth: number
    roles: string[]
    active: boolean
  }[]
}
export function treeTrace(raw: string) {
  const items = raw.trim().split(/[\s,]+/)
  if (items.length > 24 || !items.every((s) => /^[+-]?[1-9]\d?$/.test(s)))
    throw Error("Use up to 24 signed keys from 1 to 99. Example: 9 4 6 -4.")
  let root = nil(null),
    op = 0,
    rule = ""
  const frames: TreeFrame[] = []
  let roles: Roles = {}
  function emit(line: number, action: string, why: string, focus?: Node) {
    const issues: string[] = [],
      order: number[] = [],
      nodes: TreeFrame["nodes"] = []
    if (root.red) issues.push("Root " + root.key + " is red")
    function scan(n: Node, parent: Node | null, depth: number): number {
      if (n.parent !== parent) throw Error("Broken parent link")
      const tags = Object.keys(roles).filter((k) => roles[k] === n)
      const draw = () =>
        nodes.push({
          key: n.key,
          parent: parent?.key ?? null,
          red: n.red,
          depth,
          roles: tags,
          active: n === focus,
        })
      if (!n.key) {
        if (n.red) issues.push("Red NIL")
        if (tags.length || !parent || n === focus) draw()
        return 1
      }
      if (n.red && parent?.red) issues.push("Adjacent reds " + parent.key + " and " + n.key)
      const a = scan(n.left, n, depth + 1)
      draw()
      order.push(n.key)
      const b = scan(n.right, n, depth + 1)
      if (a && b && a !== b)
        issues.push("Unequal black counts below " + n.key + " (" + a + " left, " + b + " right)")
      return a && a === b ? a + Number(!n.red) : 0
    }
    const blackHeight = scan(root, null, 0)
    if (order.some((k, i) => i > 0 && order[i - 1] >= k)) throw Error("Search order lost")
    if (order.length > 12) throw Error("Use at most 12 live keys at once.")
    frames.push({
      op,
      line,
      action,
      why,
      rule,
      issues,
      order,
      nodes,
      blackHeight,
      roles: Object.fromEntries(Object.entries(roles).map(([k, v]) => [k, name(v)])),
    })
  }
  function replace(n: Node, child: Node) {
    if (n.parent) n.parent[side(n)] = child
    else root = child
    child.parent = n.parent
  }
  function paint(n: Node, red: boolean, line: number, why: string) {
    if (n.red === red) return
    n.red = red
    emit(line, "Color " + n.key + (red ? " red" : " black"), why, n)
  }
  function rotate(n: Node, promote: Side, line: number, why: string) {
    const d = other(promote),
      pivot = n[promote],
      middle = pivot[d]
    replace(n, pivot)
    n[promote] = middle
    middle.parent = n
    pivot[d] = n
    n.parent = pivot
    roles = { Pivot: pivot, Demoted: n, Middle: middle }
    emit(
      line,
      "Rotate " + d + " at " + n.key,
      why +
        " " +
        pivot.key +
        " rises. Its " +
        d +
        " subtree moves to the " +
        promote +
        " of " +
        n.key +
        " because all its keys fall between them. Check that the sorted sequence is unchanged.",
      pivot,
    )
  }
  function insert(z: Node, key: number) {
    z.key = key
    z.red = true
    z.left = nil(z)
    z.right = nil(z)
    roles = { Current: z }
    emit(
      1,
      "Attach red " + key,
      "Replacing a black NIL with a red node and two black NILs keeps each path’s black count. Check its parent and the root.",
      z,
    )
    while (z.parent?.red) {
      let p = z.parent
      const g = p.parent!,
        d = side(p),
        o = other(d),
        u = g[o]
      roles = { Current: z, Parent: p, Grandparent: g, Uncle: u }
      const bend = side(z) !== d
      rule = (u.red ? "I1" : bend ? "I2" : "I3") + "-" + d
      emit(
        2,
        rule + " · Inspect the family",
        "Follow two links upward from " +
          z.key +
          " to " +
          p.key +
          " and " +
          g.key +
          ". The parent is the " +
          d +
          " child. The uncle is the other child of " +
          g.key +
          ". " +
          (u.red
            ? "Both branches can take a black node."
            : bend
              ? "A black uncle and an inner bend require straightening."
              : "With a black uncle and a straight line we can promote the parent."),
        z,
      )
      if (u.red) {
        paint(p, false, 3, "Break the red pair. The opposite branch must receive the same black count.")
        paint(
          u,
          false,
          3,
          "Both branches now gained one black node. Remove one at their shared ancestor.",
        )
        paint(
          g,
          true,
          4,
          "Restore the old count through this subtree. A new red pair may appear one level higher.",
        )
        z = g
        roles = { Current: z }
        emit(
          4,
          "Continue at " + z.key,
          "Only the connection to the ancestor or the root color can still violate a rule.",
          z,
        )
        continue
      }
      if (bend) {
        rotate(
          p,
          o,
          5,
          "Straighten the inner bend so a single rotation at the grandparent will suffice.",
        )
        z = p
        p = z.parent!
        rule = "I3-" + d
        roles = { Current: z, Parent: p, Grandparent: g, Uncle: u }
        emit(
          2,
          "I3 · Now a line",
          "The old parent is now the outside child. The uncle is still black.",
          z,
        )
      }
      paint(p, false, 6, "The parent will replace a black grandparent at the top of the subtree.")
      paint(
        g,
        true,
        6,
        "The old grandparent will become a child. Keeping it black would give that branch an extra black node.",
      )
      rotate(g, d, 7, "Place the black node above both red nodes and restore equal path counts.")
      break
    }
    rule = ""
    roles = { Root: root }
    paint(root, false, 8, "Every path includes the root. Adding black here changes all counts equally.")
  }
  function remove(target: Node) {
    let y = target
    if (y.left.key && y.right.key) {
      y = y.right
      roles = { Target: target, Successor: y }
      emit(
        1,
        "Enter right subtree",
        "The replacement must exceed the target and precede every other larger key.",
        y,
      )
      while (y.left.key) {
        y = y.left
        roles.Successor = y
        emit(
          1,
          "Move to smaller candidate",
          "Follow left links until no smaller key remains in this subtree.",
          y,
        )
      }
    }
    const x = y.left.key ? y.left : y.right
    const lost = !y.red
    roles = { Remove: y, Replacement: x }
    emit(
      2,
      "Choose replacement",
      "The physical node " +
        y.key +
        " has at most one real child. Promote " +
        name(x) +
        ". " +
        (y !== target ? "Move the successor key into the target while keeping the target color. " : "") +
        (lost ? "Removing black creates a deficit." : "Removing red preserves black counts."),
      y,
    )
    target.key = y.key
    replace(y, x)
    roles = { Current: x }
    emit(
      2,
      "Unlink node",
      lost
        ? "One black node was removed from each path through this position. Track the missing black here."
        : "Black counts are unchanged. No color repair is needed.",
      x,
    )
    if (!lost) return
    let current = x
    while (current !== root && !current.red) {
      const p = current.parent!,
        d = side(current),
        o = other(d)
      let w = p[o]
      function inspect() {
        roles = { Current: current, Parent: p, Sibling: w, Near: w[d], Far: w[o] }
        rule = (w.red ? "D1" : !w[d].red && !w[o].red ? "D2" : !w[o].red ? "D3" : "D4") + "-" + d
        emit(
          3,
          rule + " · Inspect sibling",
          "The deficit is on the " +
            d +
            ". The sibling is the other child of " +
            p.key +
            ". Its " +
            d +
            " child is near the deficit, and its " +
            o +
            " child is far. Missing children count as black.",
          current,
        )
      }
      inspect()
      if (w.red) {
        paint(
          w,
          false,
          4,
          "A red sibling has black children. Give it the black parent’s color before promotion.",
        )
        paint(
          p,
          true,
          4,
          "Move the red color down so paths keep their previous black count after rotation.",
        )
        rotate(p, o, 5, "Expose a black sibling. The missing black is still at the same child.")
        w = p[o]
        inspect()
      }
      if (!w[d].red && !w[o].red) {
        paint(
          w,
          true,
          6,
          "Neither nephew can lend black. Remove one black on the sibling side too. Both sides now share the deficit.",
        )
        current = p
        roles = { Current: current }
        emit(
          6,
          "Move deficit to " + p.key,
          "A red node can absorb it by turning black. At a black root all paths lose equally. Otherwise inspect the next sibling.",
          current,
        )
        continue
      }
      if (!w[o].red) {
        paint(w[d], false, 7, "The near nephew is red and can become the new black sibling.")
        paint(w, true, 7, "The old sibling will move to the far position, providing a red nephew.")
        rotate(w, d, 8, "Turn a red near nephew into a red far nephew without moving the deficit.")
        w = p[o]
        inspect()
      }
      emit(
        9,
        "Copy parent color",
        "The sibling will take the parent’s place. " +
          (w.red === p.red ? "Its color already matches." : "Give it the parent’s color first."),
        w,
      )
      paint(w, p.red, 9, "Preserve the old contribution at the top of the subtree.")
      paint(p, false, 10, "The demoted parent must contribute a black node on the deficient side.")
      paint(w[o], false, 10, "Compensate the far path for the black level it will lose in the rotation.")
      rotate(
        p,
        o,
        11,
        "The newly black parent moves onto the short path. Both sides now have equal black counts.",
      )
      return
    }
    roles = { Current: current }
    if (current.red)
      paint(
        current,
        false,
        12,
        "Turn red into black to supply exactly the missing black on every path here.",
      )
    else
      emit(
        12,
        "Deficit reaches root",
        "Every path now loses one black node equally. No ancestor needs repair.",
        current,
      )
  }
  for (const item of items) {
    op = Number(item)
    rule = ""
    const k = Math.abs(op)
    let n = root
    for (;;) {
      roles = { Current: n }
      emit(
        0,
        (op > 0 ? "Insert " : "Delete ") + k + " · Check " + name(n),
        !n.key
          ? "This empty link ends the search."
          : k === n.key
            ? "The key is already present."
            : k + " is " + (k < n.key ? "smaller, so descend left." : "larger, so descend right."),
        n,
      )
      if (!n.key || n.key === k) break
      n = k < n.key ? n.left : n.right
    }
    const skip = op > 0 ? !!n.key : !n.key
    if (!skip) {
      if (op > 0) insert(n, k)
      else remove(n)
    }
    roles = {}
    rule = ""
    emit(
      op > 0 ? 9 : 13,
      "Verify all properties",
      (skip ? "No change. " + (op > 0 ? "Duplicate keys are ignored. " : "The key was absent. ") : "") +
        "Keys are strictly ordered. Every node has a valid color. The root and NIL leaves are black, red nodes have black children and all paths agree on black count.",
    )
    if (frames.at(-1)!.issues.length) throw Error("Unrepaired tree")
  }
  return frames
}
