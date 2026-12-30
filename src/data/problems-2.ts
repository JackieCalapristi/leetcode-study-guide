/* Tier 2 problems: linked lists, trees, heaps, intervals, greedy, backtracking. */
import type { Problem } from '../types';

export const tier2Problems: Problem[] = [
  /* ---------- Linked Lists ---------- */
  {
    id: "reverse-linked-list", name: "Reverse Linked List", pattern: "linked-list", diff: "Easy",
    prompt: "Reverse a singly linked list and return the new head.",
    ex: "1→2→3→4→5 → 5→4→3→2→1",
    hints: ["Walk the list flipping each next pointer. What do you need to remember so you don't lose the rest?", "Three variables: prev, cur, and nxt (saved before rewiring)."],
    approach: ["prev = None, cur = head.", "Save nxt = cur.next, set cur.next = prev, advance prev and cur.", "Return prev."],
    code: `def reverseList(head):
    prev, cur = None, head
    while cur:
        nxt = cur.next
        cur.next = prev
        prev, cur = cur, nxt
    return prev`,
    time: "O(n)", space: "O(1)", traps: ["Be ready for the recursive version too"],
  },
  {
    id: "merge-two-sorted-lists", name: "Merge Two Sorted Lists", pattern: "linked-list", diff: "Easy",
    prompt: "Merge two sorted linked lists into one sorted list.",
    ex: "1→2→4 + 1→3→4 → 1→1→2→3→4→4",
    hints: ["Repeatedly take the smaller head. How do you avoid special-casing the first node?", "A dummy node: append to tail, return dummy.next."],
    approach: ["dummy = tail = ListNode().", "While both lists: attach the smaller, advance it and tail.", "Attach whatever remains."],
    code: `def mergeTwoLists(a, b):
    dummy = tail = ListNode()
    while a and b:
        if a.val <= b.val:
            tail.next, a = a, a.next
        else:
            tail.next, b = b, b.next
        tail = tail.next
    tail.next = a or b
    return dummy.next`,
    time: "O(n + m)", space: "O(1)", traps: ["Dummy nodes save you from head edge cases in many list problems"],
  },
  {
    id: "linked-list-cycle", name: "Linked List Cycle", pattern: "linked-list", diff: "Easy",
    prompt: "Does the linked list loop back on itself? Use O(1) memory.",
    ex: "3→2→0→-4→(back to 2) → true",
    hints: ["A set of visited nodes works but costs O(n). Two runners at different speeds?", "Slow moves 1, fast moves 2. If they ever meet there's a cycle; if fast hits null there isn't."],
    approach: ["slow = fast = head.", "While fast and fast.next: move them; if slow is fast return true.", "Return false."],
    code: `def hasCycle(head):
    slow = fast = head
    while fast and fast.next:
        slow = slow.next
        fast = fast.next.next
        if slow is fast:
            return True
    return False`,
    time: "O(n)", space: "O(1)", traps: ["Follow-up: find where the cycle starts (reset one pointer to head, move both by 1)"],
  },
  {
    id: "reorder-list", name: "Reorder List", pattern: "linked-list", diff: "Medium",
    prompt: "Reorder L0→L1→…→Ln into L0→Ln→L1→Ln−1→… in place.",
    ex: "1→2→3→4→5 → 1→5→2→4→3",
    hints: ["It's three classic sub-problems glued together.", "Find the middle (fast/slow), reverse the second half, then merge the halves alternately."],
    approach: ["Middle with slow/fast; cut the list after slow.", "Reverse the second half.", "Weave: take one from each half in turn."],
    code: `def reorderList(head):
    slow, fast = head, head.next
    while fast and fast.next:
        slow, fast = slow.next, fast.next.next
    second, slow.next = slow.next, None
    prev = None
    while second:
        second.next, prev, second = prev, second, second.next
    first, second = head, prev
    while second:
        n1, n2 = first.next, second.next
        first.next, second.next = second, n1
        first, second = n1, n2`,
    time: "O(n)", space: "O(1)", traps: ["Cut the first half (slow.next = None) or you'll build a cycle"],
  },
  {
    id: "remove-nth-node-from-end-of-list", name: "Remove Nth Node From End", pattern: "linked-list", diff: "Medium",
    prompt: "Delete the nth node from the end in one pass.",
    ex: "1→2→3→4→5, n=2 → 1→2→3→5",
    hints: ["Keep two pointers exactly n apart.", "Start both at a dummy; move fast n+1 steps, then move both until fast is null. slow.next is the node to delete."],
    approach: ["dummy → head; slow = fast = dummy.", "Advance fast n + 1 times.", "Move both until fast is None; slow.next = slow.next.next."],
    code: `def removeNthFromEnd(head, n):
    dummy = ListNode(0, head)
    slow = fast = dummy
    for _ in range(n + 1):
        fast = fast.next
    while fast:
        slow, fast = slow.next, fast.next
    slow.next = slow.next.next
    return dummy.next`,
    time: "O(n)", space: "O(1)", traps: ["Removing the head is why the dummy exists"],
  },
  {
    id: "lru-cache", name: "LRU Cache", pattern: "linked-list", diff: "Medium",
    prompt: "Design a fixed-capacity cache with O(1) get and put that evicts the least recently used key.",
    ex: "cap 2: put(1), put(2), get(1), put(3) evicts 2",
    hints: ["You need O(1) lookup and O(1) 'move to most recent' / 'remove oldest'.", "Hash map key → node in a doubly linked list ordered by recency. (In Python, OrderedDict does both.)"],
    approach: ["Map + doubly linked list with dummy head/tail.", "get: move node to the front.", "put: insert/update at front; if over capacity remove tail.prev and its map entry."],
    code: `from collections import OrderedDict
class LRUCache:
    def __init__(self, capacity):
        self.cap = capacity
        self.d = OrderedDict()
    def get(self, key):
        if key not in self.d:
            return -1
        self.d.move_to_end(key)
        return self.d[key]
    def put(self, key, value):
        self.d[key] = value
        self.d.move_to_end(key)
        if len(self.d) > self.cap:
            self.d.popitem(last=False)`,
    time: "O(1) each", space: "O(capacity)", traps: ["Interviewers often ask you to build the linked list yourself: practice that version too"],
  },

  /* ---------- Trees ---------- */
  {
    id: "invert-binary-tree", name: "Invert Binary Tree", pattern: "trees", diff: "Easy",
    prompt: "Mirror a binary tree: swap every node's left and right children.",
    ex: "[4,2,7,1,3,6,9] → [4,7,2,9,6,3,1]",
    hints: ["What does each node need to do, assuming its subtrees handle themselves?", "Swap the children, then recurse into both."],
    approach: ["Base: None → None.", "Swap left and right.", "Invert both subtrees, return the node."],
    code: `def invertTree(root):
    if root:
        root.left, root.right = invertTree(root.right), invertTree(root.left)
    return root`,
    time: "O(n)", space: "O(h)", traps: []
  },
  {
    id: "maximum-depth-of-binary-tree", name: "Maximum Depth of Binary Tree", pattern: "trees", diff: "Easy",
    prompt: "Number of nodes on the longest root-to-leaf path.",
    ex: "[3,9,20,null,null,15,7] → 3",
    hints: ["Ask each child for its depth.", "depth(node) = 1 + max(depth(left), depth(right)); None has depth 0."],
    approach: ["Recursive DFS as in the hint.", "Or BFS counting levels."],
    code: `def maxDepth(root):
    if not root:
        return 0
    return 1 + max(maxDepth(root.left), maxDepth(root.right))`,
    time: "O(n)", space: "O(h)", traps: []
  },
  {
    id: "diameter-of-binary-tree", name: "Diameter of Binary Tree", pattern: "trees", diff: "Easy",
    prompt: "Length (in edges) of the longest path between any two nodes.",
    ex: "[1,2,3,4,5] → 3",
    hints: ["The longest path through a node = left height + right height.", "DFS returns height to the parent, but updates a global best with left + right at every node."],
    approach: ["best = 0.", "height(node): l, r = heights of children; best = max(best, l + r); return 1 + max(l, r).", "Return best."],
    code: `def diameterOfBinaryTree(root):
    best = 0
    def height(node):
        nonlocal best
        if not node:
            return 0
        l, r = height(node.left), height(node.right)
        best = max(best, l + r)
        return 1 + max(l, r)
    height(root)
    return best`,
    time: "O(n)", space: "O(h)", traps: ["The 'return one thing, record another' shape repeats in Max Path Sum"],
  },
  {
    id: "lowest-common-ancestor-of-a-binary-search-tree", name: "Lowest Common Ancestor of a BST", pattern: "trees", diff: "Medium",
    prompt: "In a BST, find the deepest node that has both p and q as descendants.",
    ex: "root 6, p=2, q=8 → 6",
    hints: ["The BST ordering tells you which way both nodes are.", "If both are smaller go left, both bigger go right; otherwise you've found the split point."],
    approach: ["cur = root.", "Both < cur → left; both > cur → right; else return cur."],
    code: `def lowestCommonAncestor(root, p, q):
    cur = root
    while cur:
        if p.val < cur.val and q.val < cur.val:
            cur = cur.left
        elif p.val > cur.val and q.val > cur.val:
            cur = cur.right
        else:
            return cur`,
    time: "O(h)", space: "O(1)", traps: ["Plain binary tree version needs a full DFS: know the difference"],
  },
  {
    id: "binary-tree-level-order-traversal", name: "Binary Tree Level Order Traversal", pattern: "trees", diff: "Medium",
    prompt: "Return node values level by level, left to right.",
    ex: "[3,9,20,null,null,15,7] → [[3],[9,20],[15,7]]",
    hints: ["Levels → BFS with a queue.", "Process exactly len(queue) nodes per round; that's one level."],
    approach: ["queue = [root].", "Each round: pop len(q) nodes, collect values, enqueue children.", "Append the level."],
    code: `from collections import deque
def levelOrder(root):
    if not root:
        return []
    res, q = [], deque([root])
    while q:
        level = []
        for _ in range(len(q)):
            node = q.popleft()
            level.append(node.val)
            if node.left: q.append(node.left)
            if node.right: q.append(node.right)
        res.append(level)
    return res`,
    time: "O(n)", space: "O(n)", traps: ["Right Side View = last value of each level"],
  },
  {
    id: "validate-binary-search-tree", name: "Validate Binary Search Tree", pattern: "trees", diff: "Medium",
    prompt: "Is this binary tree a valid BST (left subtree < node < right subtree, recursively)?",
    ex: "[5,1,4,null,null,3,6] → false",
    hints: ["Comparing a node only with its parent isn't enough.", "Pass down (low, high) bounds; every node must satisfy low < val < high."],
    approach: ["valid(node, low, high).", "Left child gets (low, node.val); right gets (node.val, high).", "Start with (−inf, inf)."],
    code: `def isValidBST(root):
    def valid(node, lo, hi):
        if not node:
            return True
        if not (lo < node.val < hi):
            return False
        return valid(node.left, lo, node.val) and valid(node.right, node.val, hi)
    return valid(root, float('-inf'), float('inf'))`,
    time: "O(n)", space: "O(h)", traps: ["In-order traversal must be strictly increasing: an equally good answer"],
  },
  {
    id: "kth-smallest-element-in-a-bst", name: "Kth Smallest Element in a BST", pattern: "trees", diff: "Medium",
    prompt: "Return the kth smallest value in a BST.",
    ex: "[3,1,4,null,2], k=1 → 1",
    hints: ["Which traversal visits a BST in sorted order?", "Iterative in-order with a stack; stop at the kth pop."],
    approach: ["Push all lefts.", "Pop, decrement k; if k == 0 return it.", "Go right and repeat."],
    code: `def kthSmallest(root, k):
    stack, cur = [], root
    while True:
        while cur:
            stack.append(cur)
            cur = cur.left
        cur = stack.pop()
        k -= 1
        if k == 0:
            return cur.val
        cur = cur.right`,
    time: "O(h + k)", space: "O(h)", traps: []
  },
  {
    id: "binary-tree-maximum-path-sum", name: "Binary Tree Maximum Path Sum", pattern: "trees", diff: "Hard",
    prompt: "Max sum of any path (any start and end node, following edges). Values can be negative.",
    ex: "[-10,9,20,null,null,15,7] → 42",
    hints: ["Same shape as Diameter: return one thing, record another.", "Return the best downward path from a node (only one side, ignore negatives); record node + left + right as a candidate."],
    approach: ["gain(node): l = max(gain(left), 0), r = max(gain(right), 0).", "best = max(best, node.val + l + r).", "Return node.val + max(l, r)."],
    code: `def maxPathSum(root):
    best = float('-inf')
    def gain(node):
        nonlocal best
        if not node:
            return 0
        l = max(gain(node.left), 0)
        r = max(gain(node.right), 0)
        best = max(best, node.val + l + r)
        return node.val + max(l, r)
    gain(root)
    return best`,
    time: "O(n)", space: "O(h)", traps: ["Initialize best to −inf (all-negative trees)"],
  },

  /* ---------- Heap ---------- */
  {
    id: "kth-largest-element-in-an-array", name: "Kth Largest Element in an Array", pattern: "heap", diff: "Medium",
    prompt: "Return the kth largest element (not necessarily distinct) without fully sorting.",
    ex: "[3,2,1,5,6,4], k=2 → 5",
    hints: ["Keep only the k biggest seen so far. Which heap makes the smallest of them easy to drop?", "Min-heap of size k; its top is the answer."],
    approach: ["Push each number; if size > k, pop.", "Return heap[0]."],
    code: `import heapq
def findKthLargest(nums, k):
    heap = []
    for x in nums:
        heapq.heappush(heap, x)
        if len(heap) > k:
            heapq.heappop(heap)
    return heap[0]`,
    time: "O(n log k)", space: "O(k)", traps: ["Quickselect is average O(n): mention it as the follow-up"],
  },
  {
    id: "k-closest-points-to-origin", name: "K Closest Points to Origin", pattern: "heap", diff: "Medium",
    prompt: "Return the k points closest to (0, 0).",
    ex: "[[1,3],[-2,2]], k=1 → [[-2,2]]",
    hints: ["Top-k by distance.", "Max-heap of size k on squared distance (push negatives in Python)."],
    approach: ["For each point push (−dist², point).", "Pop when size > k.", "Return the points left."],
    code: `import heapq
def kClosest(points, k):
    heap = []
    for x, y in points:
        heapq.heappush(heap, (-(x * x + y * y), x, y))
        if len(heap) > k:
            heapq.heappop(heap)
    return [[x, y] for _, x, y in heap]`,
    time: "O(n log k)", space: "O(k)", traps: ["No need for sqrt"],
  },
  {
    id: "merge-k-sorted-lists", name: "Merge k Sorted Lists", pattern: "heap", diff: "Hard",
    prompt: "Merge k sorted linked lists into one sorted list.",
    ex: "[1→4→5, 1→3→4, 2→6] → 1→1→2→3→4→4→5→6",
    hints: ["At each step you need the smallest head among k lists.", "Min-heap of (val, list index, node); pop smallest, push its next."],
    approach: ["Push each non-empty head.", "Pop, attach to tail, push node.next if any.", "Use the index as a tiebreaker so nodes are never compared."],
    code: `import heapq
def mergeKLists(lists):
    heap = [(node.val, i, node) for i, node in enumerate(lists) if node]
    heapq.heapify(heap)
    dummy = tail = ListNode()
    while heap:
        _, i, node = heapq.heappop(heap)
        tail.next = tail = node
        if node.next:
            heapq.heappush(heap, (node.next.val, i, node.next))
    return dummy.next`,
    time: "O(N log k)", space: "O(k)", traps: ["Tiebreaker avoids 'ListNode < ListNode' errors"],
  },
  {
    id: "find-median-from-data-stream", name: "Find Median from Data Stream", pattern: "heap", diff: "Hard",
    prompt: "Support addNum and findMedian over a growing stream of numbers.",
    ex: "add 1, add 2 → 1.5, add 3 → 2",
    hints: ["Split numbers into a lower half and an upper half.", "Max-heap for the low half, min-heap for the high half, sizes differ by at most 1."],
    approach: ["Push into low (max-heap via negatives), then move low's max to high.", "If high is bigger, move its min back to low.", "Median: low's top, or average of both tops."],
    code: `import heapq
class MedianFinder:
    def __init__(self):
        self.low, self.high = [], []    # low is a max-heap (negated)
    def addNum(self, num):
        heapq.heappush(self.low, -num)
        heapq.heappush(self.high, -heapq.heappop(self.low))
        if len(self.high) > len(self.low):
            heapq.heappush(self.low, -heapq.heappop(self.high))
    def findMedian(self):
        if len(self.low) > len(self.high):
            return -self.low[0]
        return (-self.low[0] + self.high[0]) / 2`,
    time: "O(log n) add, O(1) median", space: "O(n)", traps: ["Keep the balancing rule simple and consistent"],
  },

  /* ---------- Intervals ---------- */
  {
    id: "merge-intervals", name: "Merge Intervals", pattern: "intervals", diff: "Medium",
    prompt: "Merge all overlapping intervals.",
    ex: "[[1,3],[2,6],[8,10],[15,18]] → [[1,6],[8,10],[15,18]]",
    hints: ["Once sorted by start, overlaps are neighbors.", "Sort; extend the last merged interval if the next start ≤ its end, otherwise start a new one."],
    approach: ["Sort by start.", "Compare each to merged[−1] and extend or append."],
    code: `def merge(intervals):
    intervals.sort(key=lambda x: x[0])
    merged = [intervals[0]]
    for s, e in intervals[1:]:
        if s <= merged[-1][1]:
            merged[-1][1] = max(merged[-1][1], e)
        else:
            merged.append([s, e])
    return merged`,
    time: "O(n log n)", space: "O(n)", traps: ["max() on the end: one interval may contain the next"],
  },
  {
    id: "insert-interval", name: "Insert Interval", pattern: "intervals", diff: "Medium",
    prompt: "Insert a new interval into a sorted, non-overlapping list, merging as needed.",
    ex: "[[1,3],[6,9]] + [2,5] → [[1,5],[6,9]]",
    hints: ["Three phases: intervals entirely before, overlapping, entirely after.", "Copy the ones ending before new starts; absorb overlaps by widening new; copy the rest."],
    approach: ["Append intervals with end < new.start.", "While start ≤ new.end: new = [min starts, max ends].", "Append new, then the remainder."],
    code: `def insert(intervals, new):
    res, i, n = [], 0, len(intervals)
    while i < n and intervals[i][1] < new[0]:
        res.append(intervals[i]); i += 1
    while i < n and intervals[i][0] <= new[1]:
        new = [min(new[0], intervals[i][0]), max(new[1], intervals[i][1])]
        i += 1
    res.append(new)
    return res + intervals[i:]`,
    time: "O(n)", space: "O(n)", traps: ["Already sorted: don't re-sort"],
  },
  {
    id: "non-overlapping-intervals", name: "Non-overlapping Intervals", pattern: "intervals", diff: "Medium",
    prompt: "Minimum number of intervals to remove so the rest don't overlap.",
    ex: "[[1,2],[2,3],[3,4],[1,3]] → 1",
    hints: ["Equivalent: keep as many non-overlapping intervals as possible.", "Greedy: sort by end; keep an interval if it starts at or after the last kept end."],
    approach: ["Sort by end.", "Track the last kept end; count overlaps as removals."],
    code: `def eraseOverlapIntervals(intervals):
    intervals.sort(key=lambda x: x[1])
    end, removed = float('-inf'), 0
    for s, e in intervals:
        if s >= end:
            end = e
        else:
            removed += 1
    return removed`,
    time: "O(n log n)", space: "O(1)", traps: ["Sort by end, not start, for this greedy"],
  },
  {
    id: "meeting-rooms-ii", name: "Meeting Rooms II", pattern: "intervals", diff: "Medium",
    prompt: "Given meeting times, what's the minimum number of rooms needed? (LeetCode Premium; free on LintCode #919.)",
    ex: "[[0,30],[5,10],[15,20]] → 2",
    hints: ["You need as many rooms as the max number of meetings happening at once.", "Sort by start; min-heap of end times. Reuse a room if the earliest end ≤ this start."],
    approach: ["Sort by start.", "If heap[0] ≤ start, pop (room freed).", "Push this end. Answer = heap size."],
    code: `import heapq
def minMeetingRooms(intervals):
    intervals.sort()
    ends = []
    for s, e in intervals:
        if ends and ends[0] <= s:
            heapq.heappop(ends)
        heapq.heappush(ends, e)
    return len(ends)`,
    time: "O(n log n)", space: "O(n)", traps: ["Alternative: sort starts and ends separately and sweep"],
  },

  /* ---------- Greedy ---------- */
  {
    id: "maximum-subarray", name: "Maximum Subarray", pattern: "greedy", diff: "Medium",
    prompt: "Largest sum of a contiguous subarray.",
    ex: "[-2,1,-3,4,-1,2,1,-5,4] → 6",
    hints: ["A negative running sum can only hurt what comes next.", "Kadane: cur = max(x, cur + x); track the best cur."],
    approach: ["cur = best = nums[0].", "For each next x: cur = max(x, cur + x); best = max(best, cur)."],
    code: `def maxSubArray(nums):
    cur = best = nums[0]
    for x in nums[1:]:
        cur = max(x, cur + x)
        best = max(best, cur)
    return best`,
    time: "O(n)", space: "O(1)", traps: ["All-negative arrays: start from nums[0], not 0"],
  },
  {
    id: "jump-game", name: "Jump Game", pattern: "greedy", diff: "Medium",
    prompt: "nums[i] is your max jump length from i. Can you reach the last index?",
    ex: "[2,3,1,1,4] → true, [3,2,1,0,4] → false",
    hints: ["Track the farthest index you can reach so far.", "If you ever stand on an index beyond your reach, you're stuck."],
    approach: ["reach = 0.", "For each i: if i > reach return false; reach = max(reach, i + nums[i]).", "Return true."],
    code: `def canJump(nums):
    reach = 0
    for i, x in enumerate(nums):
        if i > reach:
            return False
        reach = max(reach, i + x)
    return True`,
    time: "O(n)", space: "O(1)", traps: ["Walking backward from the goal is another neat greedy"],
  },
  {
    id: "gas-station", name: "Gas Station", pattern: "greedy", diff: "Medium",
    prompt: "Circular route of stations with gas[i] and cost[i] to the next. Find the start index that completes the loop, or -1.",
    ex: "gas [1,2,3,4,5], cost [3,4,5,1,2] → 3",
    hints: ["If total gas < total cost, it's impossible. Otherwise exactly one answer exists.", "Run a tank from the current start; if it goes negative at i, no station up to i can be the start: restart at i + 1."],
    approach: ["If sum(gas) < sum(cost) return −1.", "tank = 0, start = 0; add gas − cost; on negative reset tank and start = i + 1."],
    code: `def canCompleteCircuit(gas, cost):
    if sum(gas) < sum(cost):
        return -1
    tank = start = 0
    for i in range(len(gas)):
        tank += gas[i] - cost[i]
        if tank < 0:
            tank, start = 0, i + 1
    return start`,
    time: "O(n)", space: "O(1)", traps: ["Explain why skipping all stations up to i is safe"],
  },

  /* ---------- Backtracking ---------- */
  {
    id: "subsets", name: "Subsets", pattern: "backtracking", diff: "Medium",
    prompt: "Return every subset of a list of distinct numbers.",
    ex: "[1,2,3] → [[],[1],[2],[1,2],[3],[1,3],[2,3],[1,2,3]]",
    hints: ["For each element there are two choices.", "DFS(i): include nums[i] and recurse, then exclude it and recurse; record the path at i == n."],
    approach: ["path list, res list.", "dfs(i): at the end append a copy.", "Choose, recurse, un-choose, recurse."],
    code: `def subsets(nums):
    res, path = [], []
    def dfs(i):
        if i == len(nums):
            res.append(path[:])
            return
        path.append(nums[i])
        dfs(i + 1)
        path.pop()
        dfs(i + 1)
    dfs(0)
    return res`,
    time: "O(n·2ⁿ)", space: "O(n)", traps: ["path[:] — a copy, not the live list"],
  },
  {
    id: "permutations", name: "Permutations", pattern: "backtracking", diff: "Medium",
    prompt: "Return all orderings of a list of distinct numbers.",
    ex: "[1,2,3] → 6 permutations",
    hints: ["Build the order one slot at a time from the unused numbers.", "Track used numbers; at full length record a copy."],
    approach: ["dfs(): if len(path) == n record.", "For each unused x: mark, append, recurse, pop, unmark."],
    code: `def permute(nums):
    res, path, used = [], [], [False] * len(nums)
    def dfs():
        if len(path) == len(nums):
            res.append(path[:])
            return
        for i, x in enumerate(nums):
            if not used[i]:
                used[i] = True
                path.append(x)
                dfs()
                path.pop()
                used[i] = False
    dfs()
    return res`,
    time: "O(n·n!)", space: "O(n)", traps: []
  },
  {
    id: "combination-sum", name: "Combination Sum", pattern: "backtracking", diff: "Medium",
    prompt: "Distinct candidates, reusable any number of times: all unique combinations that sum to target.",
    ex: "[2,3,6,7], 7 → [[2,2,3],[7]]",
    hints: ["To avoid duplicate combos, only pick candidates at index ≥ the last one you picked.", "dfs(i, remaining): either take candidates[i] again (stay at i) or move to i + 1."],
    approach: ["If remaining == 0 record; if < 0 or i == n stop.", "Take: append, dfs(i, rem − c), pop.", "Skip: dfs(i + 1, rem)."],
    code: `def combinationSum(candidates, target):
    res, path = [], []
    def dfs(i, rem):
        if rem == 0:
            res.append(path[:])
            return
        if rem < 0 or i == len(candidates):
            return
        path.append(candidates[i])
        dfs(i, rem - candidates[i])
        path.pop()
        dfs(i + 1, rem)
    dfs(0, target)
    return res`,
    time: "O(2^(t/min))", space: "O(t/min)", traps: ["Staying at i allows reuse; moving to i+1 prevents permutations of the same combo"],
  },
  {
    id: "word-search", name: "Word Search", pattern: "backtracking", diff: "Medium",
    prompt: "Can the word be spelled by adjacent (up/down/left/right) cells, using each cell at most once?",
    ex: "board ABCE/SFCS/ADEE, \"ABCCED\" → true",
    hints: ["Try every starting cell; from there explore neighbors matching the next letter.", "Mark the cell as visited while exploring (temporarily overwrite it), restore it on the way back."],
    approach: ["dfs(r, c, i): out of bounds or board[r][c] != word[i] → false.", "If i is the last index → true.", "Mark, try 4 directions, unmark."],
    code: `def exist(board, word):
    R, C = len(board), len(board[0])
    def dfs(r, c, i):
        if i == len(word):
            return True
        if not (0 <= r < R and 0 <= c < C) or board[r][c] != word[i]:
            return False
        ch, board[r][c] = board[r][c], '#'
        found = any(dfs(r + dr, c + dc, i + 1) for dr, dc in ((1,0),(-1,0),(0,1),(0,-1)))
        board[r][c] = ch
        return found
    return any(dfs(r, c, 0) for r in range(R) for c in range(C))`,
    time: "O(R·C·4^L)", space: "O(L)", traps: ["Always restore the cell, even when returning early"],
  }
];
