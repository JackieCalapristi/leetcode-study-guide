/* The patterns. Tiers set the learning order; freq is how often the pattern shows up in phone screens (1–3). */
import type { Pattern, Tier } from '../types';

export const tiers: Tier[] = [
  { n: 1, name: "Foundations", blurb: "Most phone screens live here. Get these automatic before anything else." },
  { n: 2, name: "Core structures", blurb: "Linked lists, trees, heaps and search: the second wave of screen questions." },
  { n: 3, name: "Advanced", blurb: "Graphs and dynamic programming. Onsite favorites; worth it once tiers 1–2 are solid." },
];

export const patterns: Pattern[] = [
  {
    id: "arrays-hashing", name: "Arrays & Hashing", tier: 1, freq: 3,
    one: "Trade memory for time: a hash map or set turns 'have I seen this?' from O(n) into O(1).",
    signals: ["'Find a pair / duplicate / complement'", "Counting frequencies, grouping by a key", "'Subarray sums to k' (prefix sums + map)", "Brute force is two nested loops"],
    how: ["Walk the array once; for each item ask the map a question, then record the item.", "Group things by a canonical key (sorted string, count tuple).", "Prefix sums: sum(i..j) = prefix[j+1] − prefix[i]; store prefix counts in a map to count subarrays."],
    template: `seen = {}                      # value -> index
for i, x in enumerate(nums):
    need = target - x
    if need in seen:            # O(1) lookup
        return [seen[need], i]
    seen[x] = i`,
    complexity: "O(n) time, O(n) space",
    pitfalls: ["Check the map before inserting, or you'll pair an element with itself", "Lists aren't hashable: use tuples as keys", "Prefix-sum maps need {0: 1} seeded"],
    viz: ["array", { vals: [2, 7, 11, 15], hi: [1], pointers: { 1: "i" }, caption: "target 9: at 7, need 2, map says 2 is at index 0 → [0, 1]" }],
  },
  {
    id: "two-pointers", name: "Two Pointers", tier: 1, freq: 3,
    one: "Two indices move toward each other (or together) through a sorted array or string, so one pass replaces two loops.",
    signals: ["Sorted input", "Pairs / triplets that sum to a target", "Palindromes, reversing in place", "'In place, O(1) extra space'"],
    how: ["Opposite ends: L at 0, R at end; move whichever pointer makes the condition closer to true.", "Same direction: a slow writer and a fast reader (remove duplicates, move zeros).", "3Sum = sort + fix one + two pointers on the rest."],
    template: `l, r = 0, len(nums) - 1
while l < r:
    s = nums[l] + nums[r]
    if s == target:
        return [l, r]
    if s < target:
        l += 1                  # need bigger
    else:
        r -= 1                  # need smaller`,
    complexity: "O(n) time (O(n log n) if you sort first), O(1) space",
    pitfalls: ["Skip duplicates after a match in 3Sum", "l < r vs l <= r: think about the single middle element", "Only works on sorted data for sum problems"],
    viz: ["array", { vals: [1, 3, 4, 6, 8, 11], pointers: { 0: "L", 5: "R" }, fill: { 0: "#f6d5f0", 5: "#f6d5f0" }, caption: "sum too big → move R left; too small → move L right" }],
  },
  {
    id: "sliding-window", name: "Sliding Window", tier: 1, freq: 3,
    one: "Keep a window [l, r] over the array; grow r, and shrink l only when the window breaks a rule.",
    signals: ["Contiguous subarray / substring", "'Longest / shortest / max sum' with a constraint", "'At most k distinct', 'without repeating'"],
    how: ["Expand r every step and add nums[r] to the window state (count map, sum).", "While the window is invalid, remove nums[l] and l += 1.", "Record the answer after the window is valid again.", "Fixed-size windows: add the new element, drop the one that fell out."],
    template: `count = {}
l = best = 0
for r, ch in enumerate(s):
    count[ch] = count.get(ch, 0) + 1
    while count[ch] > 1:        # window invalid
        count[s[l]] -= 1
        l += 1
    best = max(best, r - l + 1)`,
    complexity: "O(n) time: each element enters and leaves once",
    pitfalls: ["Update the answer at the right moment (after shrinking for 'longest', while shrinking for 'shortest')", "Negative numbers break sum-based windows: use prefix sums instead"],
    viz: ["array", { vals: ["a", "b", "c", "a", "b", "b"], window: [1, 3], pointers: { 1: "L", 3: "R" }, caption: "longest without repeats: hit a duplicate → slide L past it" }],
  },
  {
    id: "stack", name: "Stack & Monotonic Stack", tier: 1, freq: 3,
    one: "Last in, first out: perfect for matching pairs and for 'next greater element' questions when kept in sorted order.",
    signals: ["Matching brackets / nested structure", "'Next greater / smaller element', 'days until warmer'", "Evaluate expressions, undo history", "Largest rectangle in histogram"],
    how: ["Matching: push openers, pop and compare on closers; stack must end empty.", "Monotonic: keep the stack increasing (or decreasing); before pushing, pop everything the new item 'resolves'.", "Store indices, not values, when you need distances."],
    template: `res = [0] * len(temps)
stack = []                      # indices, temps decreasing
for i, t in enumerate(temps):
    while stack and temps[stack[-1]] < t:
        j = stack.pop()
        res[j] = i - j          # i is j's next warmer day
    stack.append(i)`,
    complexity: "O(n): each index pushed and popped once",
    pitfalls: ["Check the stack isn't empty before peeking", "Leftover items at the end usually mean 'no answer' (0 / -1)"],
    viz: ["stack", { items: [73, 72, 71], incoming: 75, side: [["New 75 is warmer than the top:", true], ["pop 71, 72, 73 and record", false], ["their distances, then push 75.", false]] }],
  },
  {
    id: "binary-search", name: "Binary Search", tier: 1, freq: 2,
    one: "Halve the search space each step: on a sorted array, or on the answer itself when 'is x big enough?' is monotonic.",
    signals: ["Sorted (or rotated sorted) input", "O(log n) required", "'Minimum speed / capacity such that…' (search the answer)"],
    how: ["Keep an invariant: the answer is always in [lo, hi].", "mid = (lo + hi) // 2; decide which half can't contain the answer and discard it.", "Search on answer: define ok(x), find the smallest x where ok(x) is true."],
    template: `lo, hi = 0, len(nums) - 1
while lo <= hi:
    mid = (lo + hi) // 2
    if nums[mid] == target:
        return mid
    if nums[mid] < target:
        lo = mid + 1
    else:
        hi = mid - 1
return -1`,
    complexity: "O(log n) time, O(1) space",
    pitfalls: ["Off-by-one: decide lo <= hi vs lo < hi and stick to it", "Infinite loops when lo = mid without +1", "Rotated arrays: first find which half is sorted"],
    viz: ["array", { vals: [1, 3, 5, 7, 9, 11, 13], pointers: { 0: "lo", 3: "mid", 6: "hi" }, fill: { 4: "#f6d5f0", 5: "#f6d5f0", 6: "#f6d5f0" }, caption: "target 11 > 7 → throw away the left half" }],
  },
  {
    id: "linked-list", name: "Linked Lists", tier: 2, freq: 2,
    one: "Pointer surgery: reverse, merge and find cycles by carefully rewiring next pointers, often with a dummy head.",
    signals: ["Input is a ListNode", "Reverse, merge, reorder, remove nth from end", "Cycle detection, find middle"],
    how: ["Dummy head node removes edge cases when the head might change.", "Reverse: prev, cur, and save cur.next before rewiring.", "Fast/slow pointers: slow moves 1, fast moves 2; they meet in a cycle, slow ends at the middle.", "Nth from end: move fast n ahead, then move both."],
    template: `prev, cur = None, head
while cur:
    nxt = cur.next      # save
    cur.next = prev     # rewire
    prev, cur = cur, nxt
return prev             # new head`,
    complexity: "O(n) time, O(1) space",
    pitfalls: ["Losing the rest of the list by rewiring before saving next", "Null checks: fast and fast.next", "Draw it! Boxes and arrows beat mental juggling"],
    viz: ["list", { vals: [3, 2, 0, -4], cycleTo: 1, pointers: { 0: "slow" }, caption: "fast moves 2, slow moves 1: if there's a loop they meet" }],
  },
  {
    id: "trees", name: "Trees (DFS & BFS)", tier: 2, freq: 3,
    one: "Most tree problems are a recursive DFS that asks each child a question and combines the answers; level questions use BFS with a queue.",
    signals: ["Input is a TreeNode", "Depth, diameter, balanced, path sums (DFS)", "Level order, right side view, min depth (BFS)", "BST: in-order traversal is sorted"],
    how: ["Write the function as 'what does this node return to its parent?'", "Base case: None returns the neutral value (0, True, None).", "Pass extra state down as arguments (bounds for BST validation, running sum).", "BFS: queue, process one level at a time with for _ in range(len(q))."],
    template: `def depth(node):
    if not node:
        return 0
    left = depth(node.left)
    right = depth(node.right)
    return 1 + max(left, right)`,
    complexity: "O(n) time, O(h) space for recursion (h = height)",
    pitfalls: ["Global answer vs return value: diameter returns height but updates a best-so-far", "Validating a BST needs min/max bounds, not just parent comparisons"],
    viz: ["tree", { vals: [3, 9, 20, null, null, 15, 7], order: { 0: 1, 1: 2, 2: 3, 5: 4, 6: 5 }, caption: "BFS visits level by level (numbers); DFS goes deep first" }],
  },
  {
    id: "heap", name: "Heap / Priority Queue", tier: 2, freq: 2,
    one: "Always know the smallest (or largest) item in O(1), add or remove in O(log n): the tool for top-k and merging sorted things.",
    signals: ["'K largest / smallest / most frequent / closest'", "Merge k sorted lists", "Running median", "Scheduling by earliest time"],
    how: ["Top k largest: keep a min-heap of size k; pop when it grows past k.", "Python heapq is a min-heap; push negatives for a max-heap.", "Push tuples (priority, tiebreak, item) to compare safely.", "Two heaps (max of the low half, min of the high half) give a running median."],
    template: `import heapq
heap = []
for x in nums:
    heapq.heappush(heap, x)
    if len(heap) > k:
        heapq.heappop(heap)     # drop smallest
return heap[0]                  # kth largest`,
    complexity: "O(n log k) time, O(k) space",
    pitfalls: ["Forgetting heapq is min-only", "Comparing objects that aren't orderable: add a counter tiebreak"],
    viz: ["heap", { vals: [1, 3, 2, 7, 4, 5] }],
  },
  {
    id: "intervals", name: "Intervals", tier: 2, freq: 2,
    one: "Sort by start, then sweep: overlapping intervals are neighbors once sorted.",
    signals: ["List of [start, end] pairs", "Merge, insert, count overlaps", "Meeting rooms, minimum arrows"],
    how: ["Sort by start time.", "Overlap test: next.start <= current.end.", "Merge by extending current.end = max(current.end, next.end).", "Rooms needed = max simultaneous: sort starts and ends separately, or a min-heap of end times."],
    template: `intervals.sort()
merged = [intervals[0]]
for s, e in intervals[1:]:
    if s <= merged[-1][1]:          # overlap
        merged[-1][1] = max(merged[-1][1], e)
    else:
        merged.append([s, e])`,
    complexity: "O(n log n) for the sort, O(n) sweep",
    pitfalls: ["Touching endpoints: decide if [1,2] and [2,3] overlap", "Sort by end for 'max non-overlapping' greedy problems"],
    viz: ["intervals", { items: [[1, 3], [2, 6], [8, 10], [15, 18]], max: 18, step: 3, merged: [[1, 6], [8, 10], [15, 18]] }],
  },
  {
    id: "greedy", name: "Greedy", tier: 2, freq: 2,
    one: "Make the locally best choice at every step and never look back. Works when you can argue a local choice can't hurt.",
    signals: ["'Minimum number of steps / jumps / coins' with special structure", "Max subarray (Kadane)", "Can you reach the end?"],
    how: ["Find the quantity to track (farthest reach, current sum, gas surplus).", "Kadane: cur = max(x, cur + x); best = max(best, cur).", "Sanity check with a counterexample: if greedy fails, it's DP."],
    template: `cur = best = nums[0]
for x in nums[1:]:
    cur = max(x, cur + x)       # extend or restart
    best = max(best, cur)
return best`,
    complexity: "Usually O(n) time, O(1) space",
    pitfalls: ["Greedy that 'feels right' but has a counterexample (coin change with odd coins)", "Initialize with the first element when all values can be negative"],
    viz: ["array", { vals: [-2, 1, -3, 4, -1, 2, 1, -5], window: [3, 6], caption: "Kadane: drop the running sum when it goes negative → best = 6" }],
  },
  {
    id: "backtracking", name: "Backtracking", tier: 2, freq: 2,
    one: "Build candidates one choice at a time, recurse, then undo the choice: a DFS over the tree of decisions.",
    signals: ["'All subsets / permutations / combinations'", "Word search on a grid, N-Queens, sudoku", "Small n (≤ 15-20) with exponential answers"],
    how: ["Define the state (path so far, index / remaining choices).", "Base case: record a copy of the path.", "For each choice: make it, recurse, undo it.", "Prune branches that can't work (sum too big, duplicates)."],
    template: `res, path = [], []
def dfs(i):
    if i == len(nums):
        res.append(path[:])     # copy!
        return
    path.append(nums[i])        # choose
    dfs(i + 1)
    path.pop()                  # un-choose
    dfs(i + 1)
dfs(0)`,
    complexity: "Exponential: O(2^n) subsets, O(n!) permutations",
    pitfalls: ["Appending path instead of path[:]", "Duplicates: sort and skip equal neighbors at the same depth"],
    viz: ["choices", { levels: [["[]"], ["[1]", "[]"], ["[1,2]", "[1]", "[2]", "[]"]], good: ["[1,2]", "[1]", "[2]", "[]"] }],
  },
  {
    id: "graphs", name: "Graphs (BFS / DFS)", tier: 3, freq: 3,
    one: "Nodes and edges, including grids in disguise. DFS to explore and count components; BFS for shortest paths in unweighted graphs.",
    signals: ["Grid of cells ('islands', 'rotting oranges')", "Edges / prerequisites / connections given", "'Shortest number of steps' (BFS)", "Clone a graph"],
    how: ["Build an adjacency list from the edge list.", "Track visited to avoid infinite loops.", "Grid: neighbors are the 4 directions, bounds-checked.", "Multi-source BFS: start the queue with every source at once."],
    template: `from collections import deque
q, seen = deque([start]), {start}
steps = 0
while q:
    for _ in range(len(q)):     # one level
        node = q.popleft()
        if node == goal:
            return steps
        for nb in adj[node]:
            if nb not in seen:
                seen.add(nb); q.append(nb)
    steps += 1`,
    complexity: "O(V + E) time and space",
    pitfalls: ["Mark visited when you enqueue, not when you pop", "Recursion depth limits on big grids: use an explicit stack"],
    viz: ["graph", { nodes: [["A", 70, 110], ["B", 180, 50], ["C", 180, 170], ["D", 300, 50], ["E", 300, 170], ["F", 410, 110]], edges: [["A", "B"], ["A", "C"], ["B", "D"], ["C", "E"], ["D", "F"], ["E", "F"], ["B", "C"]], levels: { A: 0, B: 1, C: 1, D: 2, E: 2, F: 3 }, fill: { A: "#ff6a00" } }],
  },
  {
    id: "advanced-graphs", name: "Topological Sort, Union-Find, Dijkstra", tier: 3, freq: 2,
    one: "Ordering with dependencies (topological sort), connectivity as edges arrive (union-find), and shortest paths with weights (Dijkstra).",
    signals: ["Prerequisites / build order / 'can you finish'", "'Number of connected components', redundant connection", "Weighted edges, 'cheapest / fastest path'"],
    how: ["Kahn's algorithm: count in-degrees, queue the zeros, peel them off; if you can't take every node there's a cycle.", "Union-find: parent array with path compression and union by rank.", "Dijkstra: min-heap of (dist, node); pop the closest, relax its edges."],
    template: `indeg = [0] * n
for a, b in edges: adj[a].append(b); indeg[b] += 1
q = deque(i for i in range(n) if indeg[i] == 0)
order = []
while q:
    u = q.popleft(); order.append(u)
    for v in adj[u]:
        indeg[v] -= 1
        if indeg[v] == 0: q.append(v)
return order if len(order) == n else []  # [] = cycle`,
    complexity: "Topo O(V + E); union-find ~O(α(n)) per op; Dijkstra O(E log V)",
    pitfalls: ["Dijkstra doesn't handle negative edges", "Skip stale heap entries (dist > best[node])"],
    viz: ["graph", { directed: true, nodes: [["101", 70, 60], ["102", 70, 170], ["201", 220, 110], ["301", 370, 60], ["302", 370, 170]], edges: [["101", "201"], ["102", "201"], ["201", "301"], ["201", "302"]], levels: { 101: 0, 102: 0, 201: 1, 301: 2, 302: 2 }, fill: { 101: "#5ef2c4", 102: "#5ef2c4" } }],
  },
  {
    id: "dp-1d", name: "1-D Dynamic Programming", tier: 3, freq: 2,
    one: "The answer for i is built from answers for smaller i. Define dp[i], find the recurrence, fill it in order.",
    signals: ["'Number of ways', 'min cost', 'max profit' to reach i", "Choices at each step that affect the future (rob / skip)", "Brute force recursion repeats the same subproblems"],
    how: ["Say in words what dp[i] means.", "Write the recurrence from the last decision: dp[i] = f(dp[i-1], dp[i-2], …).", "Base cases, then fill left to right.", "Often only the last 1–2 values matter: O(1) space."],
    template: `# House robber: rob i or skip it
prev2 = prev1 = 0
for x in nums:
    prev2, prev1 = prev1, max(prev1, prev2 + x)
return prev1`,
    complexity: "Usually O(n) time, O(1)–O(n) space",
    pitfalls: ["Jumping to code before defining dp[i] in a sentence", "Off-by-one in base cases (dp of length n+1 helps)"],
    viz: ["grid", { rows: [["1", "2", "3", "5", "8", "13"]], colLabels: ["n=1", "2", "3", "4", "5", "6"], fill: { "0,3": "#f6d5f0", "0,4": "#f6d5f0", "0,5": "#ff6a00" }, caption: "climbing stairs: ways(n) = ways(n−1) + ways(n−2)" }],
  },
  {
    id: "dp-2d", name: "2-D Dynamic Programming", tier: 3, freq: 2,
    one: "Two indices (two strings, a grid, items × capacity). Fill a table where each cell depends on its neighbors above / left.",
    signals: ["Two strings compared (LCS, edit distance)", "Grid paths", "Knapsack: items and a capacity / target sum"],
    how: ["dp[i][j] = answer for prefixes s[:i], t[:j] (or cell (i, j)).", "Draw the table on the whiteboard and fill a few cells by hand.", "Recurrence uses dp[i-1][j], dp[i][j-1], dp[i-1][j-1].", "Roll to one row when only the previous row is needed."],
    template: `# Longest common subsequence
dp = [[0] * (len(b) + 1) for _ in range(len(a) + 1)]
for i in range(1, len(a) + 1):
    for j in range(1, len(b) + 1):
        if a[i-1] == b[j-1]:
            dp[i][j] = dp[i-1][j-1] + 1
        else:
            dp[i][j] = max(dp[i-1][j], dp[i][j-1])
return dp[-1][-1]`,
    complexity: "O(m·n) time, O(m·n) or O(n) space",
    pitfalls: ["Index shift between dp (1-based) and strings (0-based)", "Iteration order must compute dependencies first"],
    viz: ["grid", { rows: [["0", "0", "0", "0"], ["0", "1", "1", "1"], ["0", "1", "1", "2"], ["0", "1", "2", "2"]], colLabels: ["", "a", "c", "e"], rowLabels: ["", "a", "b", "c"], fill: { "1,1": "#f6d5f0", "2,3": "#f6d5f0", "3,3": "#ff6a00" }, arrows: [[2, 2, 3, 3]], side: [["LCS('abc', 'ace') = 2", true], ["match → diagonal + 1", false], ["else max(up, left)", false]] }],
  },
  {
    id: "tries", name: "Tries", tier: 3, freq: 1,
    one: "A tree of characters where each path from the root spells a prefix: fast prefix lookups and word search.",
    signals: ["'Starts with' / prefix queries", "Autocomplete, word dictionary with wildcards", "Searching many words on a board at once"],
    how: ["Node = dict of children + an end-of-word flag.", "Insert / search walk one character per level.", "Word Search II: put all words in a trie, DFS the board once."],
    template: `class Trie:
    def __init__(self):
        self.root = {}
    def insert(self, word):
        node = self.root
        for ch in word:
            node = node.setdefault(ch, {})
        node["$"] = True
    def starts_with(self, prefix):
        node = self.root
        for ch in prefix:
            if ch not in node: return False
            node = node[ch]
        return True`,
    complexity: "O(L) per operation for a word of length L",
    pitfalls: ["Forgetting the end flag (\"app\" vs \"apple\")", "Memory: prune found words in Word Search II"],
    viz: ["trie", { words: ["cat", "car", "do", "dog"] }],
  },
  {
    id: "bits", name: "Bit Manipulation", tier: 3, freq: 1,
    one: "Treat integers as arrays of bits: XOR cancels pairs, n & (n − 1) drops the lowest set bit.",
    signals: ["'Every element appears twice except one'", "Count set bits, power of two", "O(1) space constraint on number puzzles"],
    how: ["x ^ x = 0 and x ^ 0 = x, so XOR-ing everything leaves the odd one out.", "n & (n − 1) clears the lowest 1 bit; loop to count bits.", "Shift with >> and <<, mask with & 1."],
    template: `res = 0
for x in nums:
    res ^= x                # pairs cancel out
return res`,
    complexity: "O(n) time, O(1) space",
    pitfalls: ["Python ints are unbounded: mask with 0xFFFFFFFF for 32-bit problems"],
    viz: ["bits", { rows: [["n = 12", "1100"], ["n − 1 = 11", "1011"], ["n & (n−1)", "1000", true]], caption: "the lowest 1 bit is gone" }],
  },
];
