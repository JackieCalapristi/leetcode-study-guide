/* Cheat sheets: the screen framework, Big-O, Python toolkit, resources. */
import type { BigO, Framework, Resource, Snippet } from '../types';

export const framework: Framework = {
  steps: [
    { min: "0–5", name: "Understand", body: "Restate the problem. Ask about input size, duplicates, negatives, empty input, sortedness. Walk one example by hand.", flex: 1 },
    { min: "5–10", name: "Match + plan", body: "Say the brute force and its Big-O. Name the pattern the signals point to. Outline the approach in 3–4 bullet comments.", flex: 1.1 },
    { min: "10–30", name: "Implement", body: "Code from your plan, narrating as you go. Clean names, small helpers. Don't go silent for more than ~30 seconds.", flex: 2.4 },
    { min: "30–38", name: "Test", body: "Trace your example line by line, then edge cases. Fix bugs out loud: catching your own bug is a positive signal.", flex: 1.2 },
    { min: "38–45", name: "Optimize + discuss", body: "State time and space. Mention trade-offs or a faster approach. Leave time for your questions.", flex: 1 },
  ],
  talk: [
    "\"Let me restate it to make sure I've got it…\"",
    "\"Can the input be empty? Can values be negative? Roughly how big is n?\"",
    "\"The brute force is O(n²): check every pair. Let's do better.\"",
    "\"Because the array is sorted, two pointers should work here.\"",
    "\"I'll write the plan as comments first, then fill it in.\"",
    "\"Let me trace through the example to check it.\"",
    "\"This runs in O(n) time and O(n) space because of the map.\"",
  ],
  edges: ["Empty input / single element", "All duplicates, all the same value", "Negative numbers and zero", "Already sorted / reverse sorted", "Very large n (recursion depth, overflow)", "Target not present / no valid answer", "Off-by-one at both ends of a loop"],
  grading: [
    ["Communication", "Do they explain their thinking and take hints well?"],
    ["Problem solving", "Do they find a working approach and improve it?"],
    ["Coding", "Is the code correct, readable and idiomatic?"],
    ["Verification", "Do they test, catch bugs and handle edge cases?"],
  ],
};

export const bigO: BigO = {
  ladder: [
    ["O(1)", "hash lookup, array index", "any n"],
    ["O(log n)", "binary search, heap push/pop", "any n"],
    ["O(n)", "one pass, two pointers, sliding window", "n ≤ 10⁸"],
    ["O(n log n)", "sorting, heap of n", "n ≤ 10⁶"],
    ["O(n²)", "all pairs, 2-D DP", "n ≤ 10⁴"],
    ["O(2ⁿ)", "subsets, backtracking", "n ≤ 20"],
    ["O(n!)", "permutations", "n ≤ 10"],
  ],
  ops: [
    ["Array / list", "O(1)", "O(n)", "O(1) append, O(n) insert", "O(n) delete"],
    ["Hash map / set", "—", "O(1) avg", "O(1) avg", "O(1) avg"],
    ["Sorted array", "O(1)", "O(log n)", "O(n)", "O(n)"],
    ["Linked list", "O(n)", "O(n)", "O(1) at a known node", "O(1) at a known node"],
    ["Stack / queue (deque)", "top O(1)", "O(n)", "O(1)", "O(1)"],
    ["Binary heap", "min O(1)", "O(n)", "O(log n)", "O(log n) pop"],
    ["Balanced BST", "O(log n)", "O(log n)", "O(log n)", "O(log n)"],
    ["Trie", "—", "O(L)", "O(L)", "O(L)"],
  ],
};

export const python: Snippet[] = [
  ["Counting", "from collections import Counter\nCounter(\"banana\").most_common(2)  # [('a',3),('n',2)]"],
  ["Default dicts", "from collections import defaultdict\ngroups = defaultdict(list)\ngroups[key].append(x)"],
  ["Queue / BFS", "from collections import deque\nq = deque([start]); q.append(x); q.popleft()"],
  ["Heaps (min only)", "import heapq\nheapq.heappush(h, (priority, item))\nheapq.heappop(h); heapq.nlargest(k, nums)"],
  ["Binary search", "from bisect import bisect_left, bisect_right\ni = bisect_left(sorted_list, x)"],
  ["Sorting", "points.sort(key=lambda p: (p[0], -p[1]))\nsorted(words, key=len, reverse=True)"],
  ["Memoization", "from functools import cache\n@cache\ndef dp(i, j): ..."],
  ["Grids", "for dr, dc in ((1,0),(-1,0),(0,1),(0,-1)):\n    nr, nc = r + dr, c + dc\n    if 0 <= nr < R and 0 <= nc < C: ..."],
  ["Infinity + ints", "best = float('inf'); a // b floors; int(a / b) truncates"],
  ["Strings", "''.join(chars); s[::-1]; ord(c) - ord('a'); c.isalnum()"],
];

export const resources: Resource[] = [
  ["NeetCode roadmap", "https://neetcode.io/roadmap", "Pattern-ordered list with video explanations"],
  ["Blind 75 (original post)", "https://www.teamblind.com/post/New-Year-Gift---Curated-List-of-Top-75-LeetCode-Questions-to-Save-Your-Time-OaM1orEU", "The classic short list most of these problems come from"],
  ["Grokking the Coding Interview Patterns", "https://www.designgurus.io/course/grokking-the-coding-interview", "Same authors as Grokking System Design, organized by pattern"],
  ["Tech Interview Handbook", "https://www.techinterviewhandbook.org/coding-interview-study-plan/", "Free study plan, cheat sheets and behavioral prep"],
  ["LeetCode", "https://leetcode.com/problemset/", "Where you actually solve them"],
  ["Pramp: free live mock interviews", "https://www.pramp.com/", "Practice talking while coding with a real person"],
];
