/* Tier 3 problems: graphs, advanced graphs, DP, tries, bits. */
import type { Problem } from '../types';

export const tier3Problems: Problem[] = [
  /* ---------- Graphs ---------- */
  {
    id: "number-of-islands", name: "Number of Islands", pattern: "graphs", diff: "Medium",
    prompt: "Count groups of connected '1' cells (up/down/left/right) in a grid.",
    ex: "3 separate blobs of land → 3",
    hints: ["Each island is a connected component of a grid graph.", "Scan cells; at each unvisited '1', count it and flood-fill (DFS/BFS) the whole island to mark it."],
    approach: ["For every cell that is '1': count += 1, then sink it.", "sink(r, c): out of bounds or not '1' → stop; set to '0'; recurse 4 ways."],
    code: `def numIslands(grid):
    R, C = len(grid), len(grid[0])
    def sink(r, c):
        if 0 <= r < R and 0 <= c < C and grid[r][c] == '1':
            grid[r][c] = '0'
            sink(r + 1, c); sink(r - 1, c); sink(r, c + 1); sink(r, c - 1)
    count = 0
    for r in range(R):
        for c in range(C):
            if grid[r][c] == '1':
                count += 1
                sink(r, c)
    return count`,
    time: "O(R·C)", space: "O(R·C) worst-case recursion", traps: ["Ask if you may modify the grid; otherwise use a visited set"],
  },
  {
    id: "clone-graph", name: "Clone Graph", pattern: "graphs", diff: "Medium",
    prompt: "Deep-copy a connected undirected graph given one node.",
    ex: "4-node square → identical new square",
    hints: ["Traverse the graph; the hard part is not cloning a node twice (cycles!).", "Map original → clone. DFS: if seen return the clone; else create it, store it, then clone neighbors."],
    approach: ["clones = {}.", "dfs(node): return clones[node] if present.", "Create copy, store, copy.neighbors = [dfs(n) for n in node.neighbors]."],
    code: `def cloneGraph(node):
    clones = {}
    def dfs(n):
        if n in clones:
            return clones[n]
        copy = Node(n.val)
        clones[n] = copy
        copy.neighbors = [dfs(nb) for nb in n.neighbors]
        return copy
    return dfs(node) if node else None`,
    time: "O(V + E)", space: "O(V)", traps: ["Store the clone before recursing, or cycles loop forever"],
  },
  {
    id: "rotting-oranges", name: "Rotting Oranges", pattern: "graphs", diff: "Medium",
    prompt: "Each minute rot spreads to adjacent fresh oranges. Minutes until none are fresh, or -1.",
    ex: "[[2,1,1],[1,1,0],[0,1,1]] → 4",
    hints: ["Rot spreads from many places at once, one step per minute.", "Multi-source BFS: queue every rotten orange at time 0; count levels; check for leftover fresh."],
    approach: ["Queue all 2s; count fresh.", "BFS level by level, rotting neighbors and decrementing fresh.", "Return minutes if fresh == 0 else −1."],
    code: `from collections import deque
def orangesRotting(grid):
    R, C = len(grid), len(grid[0])
    q = deque((r, c) for r in range(R) for c in range(C) if grid[r][c] == 2)
    fresh = sum(row.count(1) for row in grid)
    minutes = 0
    while q and fresh:
        for _ in range(len(q)):
            r, c = q.popleft()
            for nr, nc in ((r+1,c),(r-1,c),(r,c+1),(r,c-1)):
                if 0 <= nr < R and 0 <= nc < C and grid[nr][nc] == 1:
                    grid[nr][nc] = 2
                    fresh -= 1
                    q.append((nr, nc))
        minutes += 1
    return minutes if fresh == 0 else -1`,
    time: "O(R·C)", space: "O(R·C)", traps: ["Loop condition 'while q and fresh' avoids counting an extra minute"],
  },
  {
    id: "pacific-atlantic-water-flow", name: "Pacific Atlantic Water Flow", pattern: "graphs", diff: "Medium",
    prompt: "Water flows to neighbors of equal or lower height. Which cells can reach both the top/left ocean and the bottom/right ocean?",
    ex: "5×5 heights grid → list of cells",
    hints: ["Searching from every cell is slow. Reverse the direction.", "DFS inward from each ocean's border cells, moving to neighbors of equal or greater height. Answer = intersection."],
    approach: ["pac, atl = sets.", "DFS from top row + left col into pac; bottom row + right col into atl.", "Return cells in both."],
    code: `def pacificAtlantic(heights):
    R, C = len(heights), len(heights[0])
    pac, atl = set(), set()
    def dfs(r, c, seen, prev):
        if (r, c) in seen or not (0 <= r < R and 0 <= c < C) or heights[r][c] < prev:
            return
        seen.add((r, c))
        for nr, nc in ((r+1,c),(r-1,c),(r,c+1),(r,c-1)):
            dfs(nr, nc, seen, heights[r][c])
    for c in range(C):
        dfs(0, c, pac, 0); dfs(R - 1, c, atl, 0)
    for r in range(R):
        dfs(r, 0, pac, 0); dfs(r, C - 1, atl, 0)
    return [list(x) for x in pac & atl]`,
    time: "O(R·C)", space: "O(R·C)", traps: ["The 'search from the goal backwards' trick shows up often"],
  },

  /* ---------- Advanced graphs ---------- */
  {
    id: "course-schedule", name: "Course Schedule", pattern: "advanced-graphs", diff: "Medium",
    prompt: "Courses with prerequisites: can you finish them all?",
    ex: "2 courses, [[1,0]] → true; [[1,0],[0,1]] → false",
    hints: ["It's impossible exactly when the prerequisite graph has a cycle.", "Kahn's algorithm: repeatedly take courses with no remaining prerequisites; if you take all n, there's no cycle."],
    approach: ["Build adjacency and in-degree.", "Queue in-degree-0 courses; pop, count, decrement neighbors.", "Return count == n."],
    code: `from collections import deque
def canFinish(n, prerequisites):
    adj = [[] for _ in range(n)]
    indeg = [0] * n
    for course, pre in prerequisites:
        adj[pre].append(course)
        indeg[course] += 1
    q = deque(i for i in range(n) if indeg[i] == 0)
    taken = 0
    while q:
        u = q.popleft()
        taken += 1
        for v in adj[u]:
            indeg[v] -= 1
            if indeg[v] == 0:
                q.append(v)
    return taken == n`,
    time: "O(V + E)", space: "O(V + E)", traps: ["Edge direction: pre → course", "Course Schedule II returns the order itself"],
  },
  {
    id: "redundant-connection", name: "Redundant Connection", pattern: "advanced-graphs", diff: "Medium",
    prompt: "A tree had one extra edge added. Return the edge that can be removed to make it a tree again (the last such in input order).",
    ex: "[[1,2],[1,3],[2,3]] → [2,3]",
    hints: ["Add edges one at a time; the first edge that connects two already-connected nodes closes a cycle.", "Union-find: if find(a) == find(b) before union, that's the answer."],
    approach: ["parent[i] = i.", "find with path compression.", "For each edge: same root → return it; else union."],
    code: `def findRedundantConnection(edges):
    parent = list(range(len(edges) + 1))
    def find(x):
        while parent[x] != x:
            parent[x] = parent[parent[x]]   # path compression
            x = parent[x]
        return x
    for a, b in edges:
        ra, rb = find(a), find(b)
        if ra == rb:
            return [a, b]
        parent[ra] = rb`,
    time: "~O(n)", space: "O(n)", traps: ["Union by rank is a nice-to-mention optimization"],
  },
  {
    id: "network-delay-time", name: "Network Delay Time", pattern: "advanced-graphs", diff: "Medium",
    prompt: "Weighted directed edges; a signal starts at node k. How long until all nodes receive it? -1 if some never do.",
    ex: "times [[2,1,1],[2,3,1],[3,4,1]], n=4, k=2 → 2",
    hints: ["Shortest path from one source with positive weights.", "Dijkstra with a min-heap; the answer is the largest shortest distance."],
    approach: ["Adjacency list.", "Heap of (time, node) from (0, k); pop the closest unvisited node, record it, push neighbors.", "If all n visited return max time."],
    code: `import heapq
def networkDelayTime(times, n, k):
    adj = {i: [] for i in range(1, n + 1)}
    for u, v, w in times:
        adj[u].append((v, w))
    dist = {}
    heap = [(0, k)]
    while heap:
        d, u = heapq.heappop(heap)
        if u in dist:
            continue
        dist[u] = d
        for v, w in adj[u]:
            if v not in dist:
                heapq.heappush(heap, (d + w, v))
    return max(dist.values()) if len(dist) == n else -1`,
    time: "O(E log V)", space: "O(V + E)", traps: ["Skip already-finalized nodes when popped"],
  },

  /* ---------- 1-D DP ---------- */
  {
    id: "climbing-stairs", name: "Climbing Stairs", pattern: "dp-1d", diff: "Easy",
    prompt: "Climb n steps taking 1 or 2 at a time. How many distinct ways?",
    ex: "n=3 → 3",
    hints: ["Your last move was either a 1-step or a 2-step.", "ways(n) = ways(n−1) + ways(n−2): Fibonacci."],
    approach: ["a, b = 1, 1 (ways to reach step 0 and 1).", "Repeat n − 1 times: a, b = b, a + b.", "Return b."],
    code: `def climbStairs(n):
    a, b = 1, 1
    for _ in range(n - 1):
        a, b = b, a + b
    return b`,
    time: "O(n)", space: "O(1)", traps: ["Start by writing the brute-force recursion, then notice the repeats: that's the DP story interviewers like"],
  },
  {
    id: "house-robber", name: "House Robber", pattern: "dp-1d", diff: "Medium",
    prompt: "Can't rob two adjacent houses. Max money?",
    ex: "[2,7,9,3,1] → 12",
    hints: ["At each house: rob it (and add the best up to two houses back) or skip it.", "dp[i] = max(dp[i−1], dp[i−2] + nums[i]); keep only two variables."],
    approach: ["prev2 = prev1 = 0.", "For each x: prev2, prev1 = prev1, max(prev1, prev2 + x).", "Return prev1."],
    code: `def rob(nums):
    prev2 = prev1 = 0
    for x in nums:
        prev2, prev1 = prev1, max(prev1, prev2 + x)
    return prev1`,
    time: "O(n)", space: "O(1)", traps: ["House Robber II (circle): run twice, excluding first or last"],
  },
  {
    id: "coin-change", name: "Coin Change", pattern: "dp-1d", diff: "Medium",
    prompt: "Fewest coins to make an amount (unlimited of each), or -1.",
    ex: "[1,2,5], 11 → 3",
    hints: ["Greedy fails (coins [1,3,4], amount 6). Think about the last coin used.", "dp[a] = 1 + min(dp[a − c]) over coins c ≤ a; dp[0] = 0."],
    approach: ["dp = [inf] * (amount + 1); dp[0] = 0.", "For a from 1..amount, for each coin: dp[a] = min(dp[a], dp[a − c] + 1).", "Return dp[amount] or −1."],
    code: `def coinChange(coins, amount):
    dp = [0] + [float('inf')] * amount
    for a in range(1, amount + 1):
        for c in coins:
            if c <= a:
                dp[a] = min(dp[a], dp[a - c] + 1)
    return dp[amount] if dp[amount] != float('inf') else -1`,
    time: "O(amount·coins)", space: "O(amount)", traps: ["Classic 'greedy looks right but isn't' — say why"],
  },
  {
    id: "longest-increasing-subsequence", name: "Longest Increasing Subsequence", pattern: "dp-1d", diff: "Medium",
    prompt: "Length of the longest strictly increasing subsequence (not necessarily contiguous).",
    ex: "[10,9,2,5,3,7,101,18] → 4",
    hints: ["dp[i] = length of the LIS ending at i, built from earlier smaller elements: O(n²).", "O(n log n): keep tails[k] = smallest tail of an increasing subsequence of length k+1; binary search where each x goes."],
    approach: ["tails = [].", "For each x: i = bisect_left(tails, x); replace tails[i] or append.", "Answer = len(tails)."],
    code: `from bisect import bisect_left
def lengthOfLIS(nums):
    tails = []
    for x in nums:
        i = bisect_left(tails, x)
        if i == len(tails):
            tails.append(x)
        else:
            tails[i] = x
    return len(tails)`,
    time: "O(n log n)", space: "O(n)", traps: ["tails isn't the actual subsequence", "Lead with the O(n²) DP, then optimize"],
  },
  {
    id: "word-break", name: "Word Break", pattern: "dp-1d", diff: "Medium",
    prompt: "Can the string be split into a sequence of dictionary words?",
    ex: "\"leetcode\", [leet, code] → true",
    hints: ["dp[i] = can s[:i] be segmented?", "dp[i] is true if some word w ends at i and dp[i − len(w)] is true."],
    approach: ["dp[0] = True.", "For i in 1..n, for each word: if s[i−len(w):i] == w and dp[i−len(w)] → dp[i] = True.", "Return dp[n]."],
    code: `def wordBreak(s, wordDict):
    dp = [True] + [False] * len(s)
    for i in range(1, len(s) + 1):
        for w in wordDict:
            if i >= len(w) and dp[i - len(w)] and s[i - len(w):i] == w:
                dp[i] = True
                break
    return dp[-1]`,
    time: "O(n·m·k)", space: "O(n)", traps: ["Memoized DFS is an equally good first answer"],
  },

  /* ---------- 2-D DP ---------- */
  {
    id: "unique-paths", name: "Unique Paths", pattern: "dp-2d", diff: "Medium",
    prompt: "Robot moves only right or down on an m×n grid. How many paths from top-left to bottom-right?",
    ex: "m=3, n=7 → 28",
    hints: ["You reach a cell from above or from the left.", "paths[r][c] = paths[r−1][c] + paths[r][c−1]; first row and column are 1. One row suffices."],
    approach: ["row = [1] * n.", "For each of the remaining m − 1 rows: row[c] += row[c − 1] for c ≥ 1.", "Return row[−1]."],
    code: `def uniquePaths(m, n):
    row = [1] * n
    for _ in range(m - 1):
        for c in range(1, n):
            row[c] += row[c - 1]
    return row[-1]`,
    time: "O(m·n)", space: "O(n)", traps: ["Combinatorics answer: C(m+n−2, m−1)"],
  },
  {
    id: "longest-common-subsequence", name: "Longest Common Subsequence", pattern: "dp-2d", diff: "Medium",
    prompt: "Length of the longest subsequence shared by two strings.",
    ex: "\"abcde\", \"ace\" → 3",
    hints: ["Compare the last characters of the two prefixes.", "Match → 1 + dp[i−1][j−1]; else max(dp[i−1][j], dp[i][j−1])."],
    approach: ["(m+1)×(n+1) table of zeros.", "Fill row by row with the recurrence.", "Return dp[m][n]."],
    code: `def longestCommonSubsequence(a, b):
    dp = [[0] * (len(b) + 1) for _ in range(len(a) + 1)]
    for i in range(1, len(a) + 1):
        for j in range(1, len(b) + 1):
            if a[i - 1] == b[j - 1]:
                dp[i][j] = dp[i - 1][j - 1] + 1
            else:
                dp[i][j] = max(dp[i - 1][j], dp[i][j - 1])
    return dp[-1][-1]`,
    time: "O(m·n)", space: "O(m·n)", traps: ["The extra row/column of zeros removes base-case branches"],
  },
  {
    id: "edit-distance", name: "Edit Distance", pattern: "dp-2d", diff: "Medium",
    prompt: "Fewest inserts, deletes or replacements to turn word1 into word2.",
    ex: "\"horse\" → \"ros\" = 3",
    hints: ["Same table as LCS. What are the three moves in terms of neighbor cells?", "Equal chars: dp[i−1][j−1]. Else 1 + min(insert dp[i][j−1], delete dp[i−1][j], replace dp[i−1][j−1])."],
    approach: ["dp[i][0] = i, dp[0][j] = j.", "Fill with the recurrence.", "Return dp[m][n]."],
    code: `def minDistance(a, b):
    m, n = len(a), len(b)
    dp = [[0] * (n + 1) for _ in range(m + 1)]
    for i in range(m + 1): dp[i][0] = i
    for j in range(n + 1): dp[0][j] = j
    for i in range(1, m + 1):
        for j in range(1, n + 1):
            if a[i - 1] == b[j - 1]:
                dp[i][j] = dp[i - 1][j - 1]
            else:
                dp[i][j] = 1 + min(dp[i][j - 1], dp[i - 1][j], dp[i - 1][j - 1])
    return dp[m][n]`,
    time: "O(m·n)", space: "O(m·n)", traps: ["Base cases: converting to/from the empty string"],
  },
  {
    id: "partition-equal-subset-sum", name: "Partition Equal Subset Sum", pattern: "dp-2d", diff: "Medium",
    prompt: "Can the array be split into two subsets with equal sums?",
    ex: "[1,5,11,5] → true",
    hints: ["Equivalent: is there a subset summing to total / 2? (0/1 knapsack.)", "Keep a set (or boolean array) of reachable sums; for each number, add it to every reachable sum."],
    approach: ["If total is odd → false; target = total // 2.", "reachable = {0}; for x: reachable |= {s + x for s in reachable}.", "Return target in reachable."],
    code: `def canPartition(nums):
    total = sum(nums)
    if total % 2:
        return False
    target = total // 2
    reach = {0}
    for x in nums:
        reach |= {s + x for s in reach if s + x <= target}
        if target in reach:
            return True
    return False`,
    time: "O(n·target)", space: "O(target)", traps: ["The classic table is dp[i][s]; the set version is the rolled-up row"],
  },

  /* ---------- Tries ---------- */
  {
    id: "implement-trie-prefix-tree", name: "Implement Trie (Prefix Tree)", pattern: "tries", diff: "Medium",
    prompt: "Build insert, search and startsWith for a prefix tree.",
    ex: "insert apple; search app → false; startsWith app → true",
    hints: ["Each node maps a character to a child node.", "Mark the node where a word ends; search needs that mark, startsWith doesn't."],
    approach: ["Root = {}.", "Walk/create one level per char.", "End flag on the last node."],
    code: `class Trie:
    def __init__(self):
        self.root = {}
    def insert(self, word):
        node = self.root
        for ch in word:
            node = node.setdefault(ch, {})
        node['$'] = True
    def _walk(self, s):
        node = self.root
        for ch in s:
            if ch not in node:
                return None
            node = node[ch]
        return node
    def search(self, word):
        node = self._walk(word)
        return node is not None and '$' in node
    def startsWith(self, prefix):
        return self._walk(prefix) is not None`,
    time: "O(L) each", space: "O(total chars)", traps: []
  },
  {
    id: "design-add-and-search-words-data-structure", name: "Design Add and Search Words", pattern: "tries", diff: "Medium",
    prompt: "Add words; search where '.' matches any single letter.",
    ex: "add bad, dad; search .ad → true",
    hints: ["A trie, plus branching when you hit a wildcard.", "DFS(node, i): normal char follows one child; '.' tries every child."],
    approach: ["Trie insert as usual.", "search via recursive dfs over (node, index)."],
    code: `class WordDictionary:
    def __init__(self):
        self.root = {}
    def addWord(self, word):
        node = self.root
        for ch in word:
            node = node.setdefault(ch, {})
        node['$'] = True
    def search(self, word):
        def dfs(node, i):
            if i == len(word):
                return '$' in node
            ch = word[i]
            if ch == '.':
                return any(dfs(child, i + 1) for k, child in node.items() if k != '$')
            return ch in node and dfs(node[ch], i + 1)
        return dfs(self.root, 0)`,
    time: "O(L) add, up to O(26^dots·L) search", space: "O(total chars)", traps: ["Skip the '$' key when branching"],
  },
  {
    id: "word-search-ii", name: "Word Search II", pattern: "tries", diff: "Hard",
    prompt: "Find every dictionary word that can be traced on the letter board.",
    ex: "board + [oath, pea, eat, rain] → [eat, oath]",
    hints: ["Running Word Search once per word is too slow.", "Put all words in a trie; DFS the board once, following trie children, and collect words at end markers."],
    approach: ["Build a trie with the full word stored at end nodes.", "DFS from each cell while the trie has a child for the letter.", "Record and remove found words to avoid duplicates."],
    code: `def findWords(board, words):
    root = {}
    for w in words:
        node = root
        for ch in w:
            node = node.setdefault(ch, {})
        node['$'] = w
    R, C, res = len(board), len(board[0]), []
    def dfs(r, c, node):
        ch = board[r][c]
        if ch not in node:
            return
        nxt = node[ch]
        if '$' in nxt:
            res.append(nxt.pop('$'))
        board[r][c] = '#'
        for nr, nc in ((r+1,c),(r-1,c),(r,c+1),(r,c-1)):
            if 0 <= nr < R and 0 <= nc < C:
                dfs(nr, nc, nxt)
        board[r][c] = ch
    for r in range(R):
        for c in range(C):
            dfs(r, c, root)
    return res`,
    time: "O(R·C·4^L)", space: "O(total chars)", traps: ["Pruning empty trie branches makes it much faster"],
  },

  /* ---------- Bits ---------- */
  {
    id: "single-number", name: "Single Number", pattern: "bits", diff: "Easy",
    prompt: "Every number appears twice except one. Find it in O(n) time, O(1) space.",
    ex: "[4,1,2,1,2] → 4",
    hints: ["Which operation makes a number cancel itself?", "XOR everything: pairs become 0, the single number remains."],
    approach: ["res = 0; res ^= x for each x."],
    code: `def singleNumber(nums):
    res = 0
    for x in nums:
        res ^= x
    return res`,
    time: "O(n)", space: "O(1)", traps: []
  },
  {
    id: "number-of-1-bits", name: "Number of 1 Bits", pattern: "bits", diff: "Easy",
    prompt: "Count the set bits in an unsigned integer.",
    ex: "11 (1011) → 3",
    hints: ["Check bits one at a time, or remove them one at a time.", "n & (n − 1) clears the lowest set bit; count how many times until n is 0."],
    approach: ["while n: n &= n − 1; count += 1."],
    code: `def hammingWeight(n):
    count = 0
    while n:
        n &= n - 1
        count += 1
    return count`,
    time: "O(set bits)", space: "O(1)", traps: []
  },
  {
    id: "counting-bits", name: "Counting Bits", pattern: "bits", diff: "Easy",
    prompt: "For every i from 0 to n, return how many 1 bits i has.",
    ex: "n=5 → [0,1,1,2,1,2]",
    hints: ["Reuse answers for smaller numbers.", "bits[i] = bits[i >> 1] + (i & 1): drop the last bit, add it back."],
    approach: ["res[0] = 0; res[i] = res[i >> 1] + (i & 1)."],
    code: `def countBits(n):
    res = [0] * (n + 1)
    for i in range(1, n + 1):
        res[i] = res[i >> 1] + (i & 1)
    return res`,
    time: "O(n)", space: "O(n)", traps: ["A tiny DP in disguise"],
  },
  {
    id: "missing-number", name: "Missing Number", pattern: "bits", diff: "Easy",
    prompt: "Array holds n distinct numbers from 0..n. Which one is missing?",
    ex: "[3,0,1] → 2",
    hints: ["Compare against what the full set would be.", "XOR all indices 0..n with all values (pairs cancel), or use n(n+1)/2 − sum."],
    approach: ["res = n; res ^= i ^ nums[i] for each i."],
    code: `def missingNumber(nums):
    res = len(nums)
    for i, x in enumerate(nums):
        res ^= i ^ x
    return res`,
    time: "O(n)", space: "O(1)", traps: ["Sum formula can overflow in fixed-width languages; XOR can't"],
  }
];
