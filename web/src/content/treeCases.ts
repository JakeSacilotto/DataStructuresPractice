import type { Question } from "./questions"
export const treeCases: Record<string, string> = {
  "I1-left": "7 1 8 4",
  "I1-right": "2 1 3 4",
  "I2-left": "8 1 2",
  "I2-right": "1 6 5",
  "I3-left": "3 2 1",
  "I3-right": "1 2 3",
  "D1-left": "1 6 2 3 5 4 -1",
  "D1-right": "5 3 6 4 1 2 -5",
  "D2-left": "2 1 3 4 -3 -1",
  "D2-right": "1 2 3 4 -4 -3",
  "D3-left": "1 4 2 3 -1",
  "D3-right": "3 4 1 2 -3",
  "D4-left": "1 3 2 4 -1",
  "D4-right": "3 4 2 1 -3",
}
export const repairs: Question[] = [
  {
    id: "uncle",
    level: "Medium",
    kind: "Insertion case",
    prompt:
      "Insert 4 after 7, 1, 8. The root 7 is black and both its children are red. What is the first repair?",
    choices: ["Rotate left at 1", "Blacken 1 and 8 and make 7 red", "Rotate right at 7"],
    answer: 1,
    hint: "Find the parent and its sibling before looking at the bend.",
    secondHint: "4 is the right child of 1. Its uncle 8 is red.",
    why: [
      "An inner bend only triggers I2 when the uncle is black.",
      "I1 applies. Both branches gain one black, compensated by making 7 red. Since 7 is the root, blacken it again. This increases all path counts equally.",
      "Promoting the parent is the line case with a black uncle. Here both branches can accept black together.",
    ],
  },
  {
    id: "bend",
    level: "Medium",
    kind: "Rotation",
    prompt:
      "Insert 5 into a tree with black root 1, red right child 6 and no other keys. Which rotation comes first?",
    choices: ["Right at 6", "Left at 1", "Left at 6"],
    answer: 0,
    hint: "Trace the two turns from 1 to 5.",
    secondHint:
      "An inner bend with a black NIL uncle must become an outer line. Promote 5 over 6 first.",
    why: [
      "Right then left forms a bend. Rotate right at 6 to move 5 up, blacken 5, redden 1 and rotate left at 1. The sorted order remains 1, 5, 6.",
      "Promoting 6 before straightening would leave 5 in the middle. The I3 color exchange requires a line.",
      "6 has no right child to promote. A left rotation requires one.",
    ],
  },
  {
    id: "deficit",
    level: "Hard",
    kind: "Deletion case",
    prompt:
      "A black NIL on the left is short one black. Its sibling is black with a red left child and black right child. Which repair prepares the final rotation?",
    choices: [
      "D2 · Move up",
      "D4 · Promote the sibling immediately",
      "D3 · Recolor and rotate right at the sibling",
    ],
    answer: 2,
    hint: "Label near and far from the deficient position.",
    secondHint: "The left child of this right sibling is near. We need a red far child for D4.",
    why: [
      "D2 requires two black nephews. The red near nephew can supply black locally.",
      "D4 needs a red far nephew to turn black. Here the far nephew is already black.",
      "Blacken the near child and redden the sibling. Rotate right at the sibling. The old sibling is now a red far child. Apply D4 and rotate left at the parent.",
    ],
  },
  {
    id: "propagation",
    level: "Hard",
    kind: "Deletion case",
    prompt:
      "The deficit is on the right. The parent is black and below the root. Its left child and both nephews are black. Where does the deficit move?",
    choices: ["To the parent", "To the far nephew", "It disappears"],
    answer: 0,
    hint: "Which branch can give up one black without creating adjacent reds?",
    secondHint: "Redden the black sibling. Now both branches have lost a black node.",
    why: [
      "D2 reduces the sibling side to match the deficient side. The whole subtree is one black short, so inspect the parent as the new current node.",
      "The nephews are black and cannot supply the extra black needed by D4.",
      "A red parent could absorb the deficit by turning black. This parent is already black and has an ancestor.",
    ],
  },
]
