/* Tier 1 problems. Prompts are short paraphrases; the full statement is on LeetCode.
   Each: id (LeetCode slug), name, pattern, diff, prompt, ex, hints [nudge, insight], approach [], code, time, space, traps [] */
import type { Problem } from '../types';

export const tier1Problems: Problem[] = [
  /* ---------- Arrays & Hashing ---------- */
  {
    id: "contains-duplicate", name: "Contains Duplicate", pattern: "arrays-hashing", diff: "Easy",
    prompt: "Return true if any value appears at least twice in the array.",
    ex: "[1,2,3,1] → true",
    hints: ["What structure answers 'have I seen this before?' in O(1)?", "Add each number to a set; if it's already there, you found a duplicate."],
    approach: ["Make an empty set.", "For each number: if it's in the set return true, else add it.", "Return false after the loop."],
    code: `def containsDuplicate(nums):
    seen = set()
    for x in nums:
        if x in seen:
            return True
        seen.add(x)
    return False`,
    time: "O(n)", space: "O(n)", traps: ["Sorting works too (O(n log n), O(1) extra) — mention the trade-off"],
  },
  {
    id: "valid-anagram", name: "Valid Anagram", pattern: "arrays-hashing", diff: "Easy",
    prompt: "Given two strings, decide whether one is a rearrangement of the other's letters.",
    ex: "\"anagram\", \"nagaram\" → true",
    hints: ["Two strings are anagrams exactly when their letter counts match.", "Count letters of s up, letters of t down; every count must end at zero."],
    approach: ["If lengths differ, return false.", "Build a count map from s.", "Decrement for each char in t; any negative → false."],
    code: `def isAnagram(s, t):
    if len(s) != len(t):
        return False
    count = {}
    for a, b in zip(s, t):
        count[a] = count.get(a, 0) + 1
        count[b] = count.get(b, 0) - 1
    return all(v == 0 for v in count.values())`,
    time: "O(n)", space: "O(1) (26 letters)", traps: ["Unicode follow-up: a dict handles it, a fixed 26 array doesn't"],
  },
  {
    id: "two-sum", name: "Two Sum", pattern: "arrays-hashing", diff: "Easy",
    prompt: "Find the indices of the two numbers that add up to a target. Exactly one answer exists.",
    ex: "[2,7,11,15], target 9 → [0,1]",
    hints: ["For each number x you need target − x. How do you check for it instantly?", "Store value → index in a map as you go; look up the complement before inserting x."],
    approach: ["Walk the array with index i.", "If target − x is in the map, return [map[target − x], i].", "Otherwise record map[x] = i."],
    code: `def twoSum(nums, target):
    seen = {}
    for i, x in enumerate(nums):
        if target - x in seen:
            return [seen[target - x], i]
        seen[x] = i`,
    time: "O(n)", space: "O(n)", traps: ["Insert after checking so you don't use the same element twice", "Duplicates like [3,3] still work with check-then-insert"],
  },
  {
    id: "group-anagrams", name: "Group Anagrams", pattern: "arrays-hashing", diff: "Medium",
    prompt: "Group a list of words so that anagrams end up together.",
    ex: "[eat,tea,tan,ate,nat,bat] → [[eat,tea,ate],[tan,nat],[bat]]",
    hints: ["Anagrams share something you can use as a dictionary key.", "Use the sorted word (or a 26-count tuple) as the key in a map of lists."],
    approach: ["Map from key → list of words.", "Key = tuple of letter counts (or ''.join(sorted(w))).", "Return the map's values."],
    code: `from collections import defaultdict
def groupAnagrams(strs):
    groups = defaultdict(list)
    for w in strs:
        count = [0] * 26
        for ch in w:
            count[ord(ch) - ord('a')] += 1
        groups[tuple(count)].append(w)
    return list(groups.values())`,
    time: "O(n·k)", space: "O(n·k)", traps: ["Lists can't be dict keys — convert to tuple"],
  },
  {
    id: "top-k-frequent-elements", name: "Top K Frequent Elements", pattern: "arrays-hashing", diff: "Medium",
    prompt: "Return the k values that occur most often.",
    ex: "[1,1,1,2,2,3], k=2 → [1,2]",
    hints: ["First count. Then: how do you get the top k without fully sorting?", "Bucket sort by frequency: index = count, walk buckets from high to low. (A size-k heap also works.)"],
    approach: ["Count with a map.", "buckets[f] = values that appear f times.", "Walk f from n down to 1 collecting values until you have k."],
    code: `from collections import Counter
def topKFrequent(nums, k):
    count = Counter(nums)
    buckets = [[] for _ in range(len(nums) + 1)]
    for x, f in count.items():
        buckets[f].append(x)
    res = []
    for f in range(len(buckets) - 1, 0, -1):
        for x in buckets[f]:
            res.append(x)
            if len(res) == k:
                return res`,
    time: "O(n)", space: "O(n)", traps: ["Heap version is O(n log k): a fine answer, but say bucket sort exists"],
  },
  {
    id: "product-of-array-except-self", name: "Product of Array Except Self", pattern: "arrays-hashing", diff: "Medium",
    prompt: "For each position, return the product of every other element, without using division, in O(n).",
    ex: "[1,2,3,4] → [24,12,8,6]",
    hints: ["The answer at i = (product of everything left of i) × (product of everything right of i).", "One pass left-to-right storing prefix products, one pass right-to-left multiplying in suffix products."],
    approach: ["res[i] = product of nums[0..i-1] (prefix pass).", "Keep a running suffix product from the right; res[i] *= suffix.", "Output array doesn't count as extra space."],
    code: `def productExceptSelf(nums):
    n = len(nums)
    res = [1] * n
    prefix = 1
    for i in range(n):
        res[i] = prefix
        prefix *= nums[i]
    suffix = 1
    for i in range(n - 1, -1, -1):
        res[i] *= suffix
        suffix *= nums[i]
    return res`,
    time: "O(n)", space: "O(1) extra", traps: ["Zeros are why division is banned"],
  },
  {
    id: "longest-consecutive-sequence", name: "Longest Consecutive Sequence", pattern: "arrays-hashing", diff: "Medium",
    prompt: "Find the length of the longest run of consecutive integers in an unsorted array, in O(n).",
    ex: "[100,4,200,1,3,2] → 4 (1,2,3,4)",
    hints: ["Sorting is O(n log n). Can a set tell you where a run starts?", "x starts a run only if x − 1 is not in the set; count upward from starts only."],
    approach: ["Put everything in a set.", "For each x with x − 1 not in the set, count x, x+1, x+2… while present.", "Track the max length."],
    code: `def longestConsecutive(nums):
    s = set(nums)
    best = 0
    for x in s:
        if x - 1 not in s:
            y = x
            while y + 1 in s:
                y += 1
            best = max(best, y - x + 1)
    return best`,
    time: "O(n)", space: "O(n)", traps: ["Iterating the set (not nums) avoids repeated work on duplicates"],
  },
  {
    id: "subarray-sum-equals-k", name: "Subarray Sum Equals K", pattern: "arrays-hashing", diff: "Medium",
    prompt: "Count the contiguous subarrays whose elements sum to k. Numbers can be negative.",
    ex: "[1,1,1], k=2 → 2",
    hints: ["Negative numbers break the sliding window. Think prefix sums.", "sum(i..j) = k ⇔ prefix[j] − prefix[i−1] = k. Count earlier prefixes equal to prefix − k with a map."],
    approach: ["Running prefix sum, map of prefix → how many times seen, seeded {0: 1}.", "At each step add count[prefix − k] to the answer.", "Then record the current prefix."],
    code: `def subarraySum(nums, k):
    count = {0: 1}
    prefix = res = 0
    for x in nums:
        prefix += x
        res += count.get(prefix - k, 0)
        count[prefix] = count.get(prefix, 0) + 1
    return res`,
    time: "O(n)", space: "O(n)", traps: ["Forgetting {0: 1} misses subarrays that start at index 0"],
  },

  /* ---------- Two Pointers ---------- */
  {
    id: "valid-palindrome", name: "Valid Palindrome", pattern: "two-pointers", diff: "Easy",
    prompt: "Ignoring case and non-alphanumeric characters, does the string read the same both ways?",
    ex: "\"A man, a plan, a canal: Panama\" → true",
    hints: ["Compare from both ends inward.", "Skip non-alphanumerics with inner while loops, compare lowercase chars, move both pointers."],
    approach: ["l = 0, r = len − 1.", "Advance l / retreat r past non-alphanumerics.", "If lowercased chars differ return false; else move both."],
    code: `def isPalindrome(s):
    l, r = 0, len(s) - 1
    while l < r:
        while l < r and not s[l].isalnum():
            l += 1
        while l < r and not s[r].isalnum():
            r -= 1
        if s[l].lower() != s[r].lower():
            return False
        l += 1
        r -= 1
    return True`,
    time: "O(n)", space: "O(1)", traps: ["Keep l < r inside the skip loops"],
  },
  {
    id: "two-sum-ii-input-array-is-sorted", name: "Two Sum II (Sorted)", pattern: "two-pointers", diff: "Medium",
    prompt: "The array is sorted. Return 1-indexed positions of two numbers summing to target, using O(1) space.",
    ex: "[2,7,11,15], 9 → [1,2]",
    hints: ["Sorted + pair sum + O(1) space.", "Pointers at both ends: too small → move left up, too big → move right down."],
    approach: ["l = 0, r = n − 1.", "Compare nums[l] + nums[r] with target and move one pointer.", "Return [l+1, r+1] on a match."],
    code: `def twoSum(numbers, target):
    l, r = 0, len(numbers) - 1
    while l < r:
        s = numbers[l] + numbers[r]
        if s == target:
            return [l + 1, r + 1]
        if s < target:
            l += 1
        else:
            r -= 1`,
    time: "O(n)", space: "O(1)", traps: ["1-indexed output"],
  },
  {
    id: "3sum", name: "3Sum", pattern: "two-pointers", diff: "Medium",
    prompt: "Find all unique triplets that sum to zero.",
    ex: "[-1,0,1,2,-1,-4] → [[-1,-1,2],[-1,0,1]]",
    hints: ["Fix one number; now it's Two Sum II on the rest. What do you need first?", "Sort. For each i, two pointers on i+1..end; skip equal values to avoid duplicate triplets."],
    approach: ["Sort.", "For each i (skip if nums[i] == nums[i−1]): l = i+1, r = end.", "On a hit, record it, move both, and skip duplicates of nums[l]."],
    code: `def threeSum(nums):
    nums.sort()
    res = []
    for i in range(len(nums) - 2):
        if i and nums[i] == nums[i - 1]:
            continue
        l, r = i + 1, len(nums) - 1
        while l < r:
            s = nums[i] + nums[l] + nums[r]
            if s < 0:
                l += 1
            elif s > 0:
                r -= 1
            else:
                res.append([nums[i], nums[l], nums[r]])
                l += 1
                r -= 1
                while l < r and nums[l] == nums[l - 1]:
                    l += 1
    return res`,
    time: "O(n²)", space: "O(1) besides output", traps: ["Duplicate skipping in two places", "Early exit if nums[i] > 0"],
  },
  {
    id: "container-with-most-water", name: "Container With Most Water", pattern: "two-pointers", diff: "Medium",
    prompt: "Pick two vertical lines that, with the x-axis, hold the most water.",
    ex: "[1,8,6,2,5,4,8,3,7] → 49",
    hints: ["Start with the widest container. Which side can't possibly improve?", "Area is limited by the shorter line; move the shorter pointer inward, since moving the taller can only shrink area."],
    approach: ["l = 0, r = n − 1.", "area = (r − l) × min(h[l], h[r]); track the max.", "Move whichever side is shorter."],
    code: `def maxArea(height):
    l, r = 0, len(height) - 1
    best = 0
    while l < r:
        best = max(best, (r - l) * min(height[l], height[r]))
        if height[l] < height[r]:
            l += 1
        else:
            r -= 1
    return best`,
    time: "O(n)", space: "O(1)", traps: ["Be ready to explain why moving the shorter side is safe"],
  },
  {
    id: "trapping-rain-water", name: "Trapping Rain Water", pattern: "two-pointers", diff: "Hard",
    prompt: "Given bar heights, how much rain water is trapped between them?",
    ex: "[0,1,0,2,1,0,1,3,2,1,2,1] → 6",
    hints: ["Water above bar i = min(tallest to the left, tallest to the right) − height[i].", "Two pointers with leftMax and rightMax: the side with the smaller max is settled, so process it and move inward."],
    approach: ["l, r at ends; track leftMax, rightMax.", "If leftMax < rightMax: move l, update leftMax, add leftMax − h[l].", "Else do the same on the right."],
    code: `def trap(height):
    l, r = 0, len(height) - 1
    lmax = rmax = res = 0
    while l < r:
        if height[l] < height[r]:
            lmax = max(lmax, height[l])
            res += lmax - height[l]
            l += 1
        else:
            rmax = max(rmax, height[r])
            res += rmax - height[r]
            r -= 1
    return res`,
    time: "O(n)", space: "O(1)", traps: ["Prefix/suffix max arrays are a fine O(n) space first answer"],
  },

  /* ---------- Sliding Window ---------- */
  {
    id: "best-time-to-buy-and-sell-stock", name: "Best Time to Buy and Sell Stock", pattern: "sliding-window", diff: "Easy",
    prompt: "Buy one day, sell a later day. Return the max profit (0 if none).",
    ex: "[7,1,5,3,6,4] → 5",
    hints: ["For each sell day, what's the best buy day before it?", "Track the minimum price so far; profit = price − min."],
    approach: ["lowest = infinity, best = 0.", "For each price: update best with price − lowest, then lowest = min(lowest, price)."],
    code: `def maxProfit(prices):
    lowest = float('inf')
    best = 0
    for p in prices:
        lowest = min(lowest, p)
        best = max(best, p - lowest)
    return best`,
    time: "O(n)", space: "O(1)", traps: ["Can't sell before buying"],
  },
  {
    id: "longest-substring-without-repeating-characters", name: "Longest Substring Without Repeating Characters", pattern: "sliding-window", diff: "Medium",
    prompt: "Length of the longest substring with all distinct characters.",
    ex: "\"abcabcbb\" → 3",
    hints: ["Contiguous + longest + constraint → window.", "Grow r; when s[r] is already in the window, move l past its last position (store last index in a map)."],
    approach: ["Map char → last index; l = 0.", "If s[r] was seen at index ≥ l, set l = that index + 1.", "Update last[s[r]] = r and best = max(best, r − l + 1)."],
    code: `def lengthOfLongestSubstring(s):
    last = {}
    l = best = 0
    for r, ch in enumerate(s):
        if ch in last and last[ch] >= l:
            l = last[ch] + 1
        last[ch] = r
        best = max(best, r - l + 1)
    return best`,
    time: "O(n)", space: "O(min(n, alphabet))", traps: ["The ≥ l check: old positions outside the window don't count"],
  },
  {
    id: "longest-repeating-character-replacement", name: "Longest Repeating Character Replacement", pattern: "sliding-window", diff: "Medium",
    prompt: "You may change up to k characters. Longest substring that can become one repeated letter?",
    ex: "\"AABABBA\", k=1 → 4",
    hints: ["A window is fixable if (window length − count of its most common letter) ≤ k.", "Grow r, track counts and the max count; shrink l while the window needs more than k changes."],
    approach: ["count map, maxf = 0, l = 0.", "Add s[r]; maxf = max(maxf, count[s[r]]).", "While (r − l + 1) − maxf > k: drop s[l], l += 1.", "best = max(best, r − l + 1)."],
    code: `def characterReplacement(s, k):
    count = {}
    l = maxf = best = 0
    for r, ch in enumerate(s):
        count[ch] = count.get(ch, 0) + 1
        maxf = max(maxf, count[ch])
        while (r - l + 1) - maxf > k:
            count[s[l]] -= 1
            l += 1
        best = max(best, r - l + 1)
    return best`,
    time: "O(n)", space: "O(26)", traps: ["maxf never needs to decrease — a subtle but standard trick; explain it if asked"],
  },
  {
    id: "permutation-in-string", name: "Permutation in String", pattern: "sliding-window", diff: "Medium",
    prompt: "Does s2 contain some rearrangement of s1 as a substring?",
    ex: "s1=\"ab\", s2=\"eidbaooo\" → true",
    hints: ["A fixed-size window the length of s1.", "Slide it across s2 keeping letter counts; compare to s1's counts."],
    approach: ["Count s1.", "Window of len(s1) over s2: add the new char, remove the char that falls out.", "If counts match, return true."],
    code: `def checkInclusion(s1, s2):
    n = len(s1)
    need = [0] * 26
    win = [0] * 26
    for ch in s1:
        need[ord(ch) - 97] += 1
    for i, ch in enumerate(s2):
        win[ord(ch) - 97] += 1
        if i >= n:
            win[ord(s2[i - n]) - 97] -= 1
        if win == need:
            return True
    return False`,
    time: "O(26·n)", space: "O(26)", traps: ["Track a 'matches' counter for true O(n) if pushed"],
  },
  {
    id: "minimum-window-substring", name: "Minimum Window Substring", pattern: "sliding-window", diff: "Hard",
    prompt: "Smallest substring of s containing every character of t (with multiplicity).",
    ex: "s=\"ADOBECODEBANC\", t=\"ABC\" → \"BANC\"",
    hints: ["Expand until the window covers t, then shrink as far as possible while it still covers.", "Keep need counts and a 'formed' counter of how many distinct chars are satisfied."],
    approach: ["need = Counter(t), have = 0 satisfied kinds.", "Add s[r]; if its count reaches need, have += 1.", "While have == len(need): record window, remove s[l], update have, l += 1."],
    code: `from collections import Counter
def minWindow(s, t):
    need = Counter(t)
    window = {}
    have, want = 0, len(need)
    best = (float('inf'), 0, 0)
    l = 0
    for r, ch in enumerate(s):
        window[ch] = window.get(ch, 0) + 1
        if ch in need and window[ch] == need[ch]:
            have += 1
        while have == want:
            if r - l + 1 < best[0]:
                best = (r - l + 1, l, r)
            window[s[l]] -= 1
            if s[l] in need and window[s[l]] < need[s[l]]:
                have -= 1
            l += 1
    return "" if best[0] == float('inf') else s[best[1]:best[2] + 1]`,
    time: "O(|s| + |t|)", space: "O(alphabet)", traps: ["Record the answer inside the shrink loop, before removing"],
  },

  /* ---------- Stack ---------- */
  {
    id: "valid-parentheses", name: "Valid Parentheses", pattern: "stack", diff: "Easy",
    prompt: "Are the brackets ()[]{} properly matched and nested?",
    ex: "\"([]{})\" → true, \"(]\" → false",
    hints: ["The most recent unmatched opener must close first.", "Push openers; on a closer, pop and check it matches. Stack must end empty."],
    approach: ["Map closer → opener.", "Openers: push. Closers: stack empty or top mismatched → false; else pop.", "Return not stack."],
    code: `def isValid(s):
    pairs = {')': '(', ']': '[', '}': '{'}
    stack = []
    for ch in s:
        if ch in pairs:
            if not stack or stack.pop() != pairs[ch]:
                return False
        else:
            stack.append(ch)
    return not stack`,
    time: "O(n)", space: "O(n)", traps: ["Leftover openers at the end → false"],
  },
  {
    id: "min-stack", name: "Min Stack", pattern: "stack", diff: "Medium",
    prompt: "Design a stack that supports push, pop, top and getMin, all in O(1).",
    ex: "push -2, push 0, push -3, getMin → -3, pop, getMin → -2",
    hints: ["The minimum changes only when you push or pop. Can you remember the min at every depth?", "Store pairs (value, min so far) or keep a second stack of minimums."],
    approach: ["Each entry is (val, min(val, previous min)).", "getMin reads the top entry's min."],
    code: `class MinStack:
    def __init__(self):
        self.s = []
    def push(self, val):
        m = min(val, self.s[-1][1]) if self.s else val
        self.s.append((val, m))
    def pop(self):
        self.s.pop()
    def top(self):
        return self.s[-1][0]
    def getMin(self):
        return self.s[-1][1]`,
    time: "O(1) each", space: "O(n)", traps: ["A single 'current min' variable breaks after popping the min"],
  },
  {
    id: "evaluate-reverse-polish-notation", name: "Evaluate Reverse Polish Notation", pattern: "stack", diff: "Medium",
    prompt: "Evaluate an expression written in postfix (operators after operands).",
    ex: "[\"2\",\"1\",\"+\",\"3\",\"*\"] → 9",
    hints: ["Operands wait until an operator arrives.", "Push numbers; on an operator pop two (b then a), push a op b."],
    approach: ["Stack of ints.", "Operator: b = pop, a = pop, push result.", "Division truncates toward zero: int(a / b)."],
    code: `def evalRPN(tokens):
    stack = []
    for t in tokens:
        if t in "+-*/":
            b, a = stack.pop(), stack.pop()
            if t == '+': stack.append(a + b)
            elif t == '-': stack.append(a - b)
            elif t == '*': stack.append(a * b)
            else: stack.append(int(a / b))
        else:
            stack.append(int(t))
    return stack[0]`,
    time: "O(n)", space: "O(n)", traps: ["Pop order: the second pop is the left operand", "Python // floors negatives; use int(a / b)"],
  },
  {
    id: "daily-temperatures", name: "Daily Temperatures", pattern: "stack", diff: "Medium",
    prompt: "For each day, how many days until a warmer temperature? 0 if never.",
    ex: "[73,74,75,71,69,72,76,73] → [1,1,4,2,1,1,0,0]",
    hints: ["'Next greater element' → monotonic stack.", "Keep indices of days still waiting, temperatures decreasing; a warmer day pops and answers them."],
    approach: ["res = zeros; stack of indices.", "While today is warmer than the top's temp: pop j, res[j] = i − j.", "Push i."],
    code: `def dailyTemperatures(temps):
    res = [0] * len(temps)
    stack = []
    for i, t in enumerate(temps):
        while stack and temps[stack[-1]] < t:
            j = stack.pop()
            res[j] = i - j
        stack.append(i)
    return res`,
    time: "O(n)", space: "O(n)", traps: ["Store indices, not temps"],
  },
  {
    id: "largest-rectangle-in-histogram", name: "Largest Rectangle in Histogram", pattern: "stack", diff: "Hard",
    prompt: "Bars of width 1 with given heights: area of the largest rectangle inside the histogram?",
    ex: "[2,1,5,6,2,3] → 10",
    hints: ["Each bar's rectangle extends until a shorter bar on each side.", "Increasing stack of (start index, height). A shorter bar pops taller ones, computing their areas; it inherits the start of the last popped."],
    approach: ["Stack of (start, height), increasing heights.", "For bar i: while top height > h, pop (s, ht): area = ht × (i − s); start = s.", "Push (start, h). At the end, flush with width n − s."],
    code: `def largestRectangleArea(heights):
    stack = []
    best = 0
    for i, h in enumerate(heights):
        start = i
        while stack and stack[-1][1] > h:
            s, ht = stack.pop()
            best = max(best, ht * (i - s))
            start = s
        stack.append((start, h))
    for s, ht in stack:
        best = max(best, ht * (len(heights) - s))
    return best`,
    time: "O(n)", space: "O(n)", traps: ["Don't forget the bars left on the stack at the end"],
  },

  /* ---------- Binary Search ---------- */
  {
    id: "binary-search", name: "Binary Search", pattern: "binary-search", diff: "Easy",
    prompt: "Return the index of target in a sorted array, or -1.",
    ex: "[-1,0,3,5,9,12], 9 → 4",
    hints: ["Halve the range each step.", "lo <= hi loop; compare nums[mid] and discard the half that can't contain target."],
    approach: ["lo = 0, hi = n − 1.", "mid; equal → return; smaller → lo = mid + 1; bigger → hi = mid − 1."],
    code: `def search(nums, target):
    lo, hi = 0, len(nums) - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        if nums[mid] == target:
            return mid
        if nums[mid] < target:
            lo = mid + 1
        else:
            hi = mid - 1
    return -1`,
    time: "O(log n)", space: "O(1)", traps: ["Write this one perfectly from memory: it's the base of every variant"],
  },
  {
    id: "search-a-2d-matrix", name: "Search a 2D Matrix", pattern: "binary-search", diff: "Medium",
    prompt: "Rows are sorted and each row starts after the previous one ends. Is target in the matrix?",
    ex: "[[1,3,5,7],[10,11,16,20],[23,30,34,60]], 3 → true",
    hints: ["Read row by row, it's one long sorted array.", "Binary search over 0..m·n−1 and map mid to (mid // n, mid % n)."],
    approach: ["lo = 0, hi = m·n − 1.", "Value at mid = matrix[mid // n][mid % n].", "Standard binary search."],
    code: `def searchMatrix(matrix, target):
    m, n = len(matrix), len(matrix[0])
    lo, hi = 0, m * n - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        v = matrix[mid // n][mid % n]
        if v == target:
            return True
        if v < target:
            lo = mid + 1
        else:
            hi = mid - 1
    return False`,
    time: "O(log(m·n))", space: "O(1)", traps: ["Divide by columns (n), not rows"],
  },
  {
    id: "koko-eating-bananas", name: "Koko Eating Bananas", pattern: "binary-search", diff: "Medium",
    prompt: "Piles of bananas, h hours, eat at most k per hour from one pile. Minimum k to finish in time?",
    ex: "[3,6,7,11], h=8 → 4",
    hints: ["If speed k works, any faster speed works too. That monotonic yes/no is searchable.", "Binary search k in [1, max(piles)]; hours(k) = Σ ceil(p / k)."],
    approach: ["lo = 1, hi = max(piles).", "If hours(mid) ≤ h, mid works: hi = mid. Else lo = mid + 1.", "Return lo."],
    code: `def minEatingSpeed(piles, h):
    lo, hi = 1, max(piles)
    while lo < hi:
        k = (lo + hi) // 2
        hours = sum((p + k - 1) // k for p in piles)
        if hours <= h:
            hi = k
        else:
            lo = k + 1
    return lo`,
    time: "O(n log max)", space: "O(1)", traps: ["This 'search the answer' shape is the pattern to remember", "Ceil division: (p + k − 1) // k"],
  },
  {
    id: "find-minimum-in-rotated-sorted-array", name: "Find Minimum in Rotated Sorted Array", pattern: "binary-search", diff: "Medium",
    prompt: "A sorted array was rotated. Find the minimum in O(log n). Values are distinct.",
    ex: "[3,4,5,1,2] → 1",
    hints: ["Compare the middle with the right end: which side holds the drop?", "If nums[mid] > nums[hi], the min is right of mid; else it's at mid or left."],
    approach: ["lo = 0, hi = n − 1, loop while lo < hi.", "nums[mid] > nums[hi] → lo = mid + 1; else hi = mid.", "Return nums[lo]."],
    code: `def findMin(nums):
    lo, hi = 0, len(nums) - 1
    while lo < hi:
        mid = (lo + hi) // 2
        if nums[mid] > nums[hi]:
            lo = mid + 1
        else:
            hi = mid
    return nums[lo]`,
    time: "O(log n)", space: "O(1)", traps: ["hi = mid (not mid − 1): mid might be the min"],
  },
  {
    id: "search-in-rotated-sorted-array", name: "Search in Rotated Sorted Array", pattern: "binary-search", diff: "Medium",
    prompt: "Find target's index in a rotated sorted array of distinct values in O(log n).",
    ex: "[4,5,6,7,0,1,2], 0 → 4",
    hints: ["At any mid, one half is properly sorted.", "Figure out which half is sorted, check if target lies within it, and discard the other half accordingly."],
    approach: ["If nums[lo] ≤ nums[mid], left half sorted: target in [nums[lo], nums[mid]) → go left, else right.", "Otherwise right half sorted: target in (nums[mid], nums[hi]] → go right, else left."],
    code: `def search(nums, target):
    lo, hi = 0, len(nums) - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        if nums[mid] == target:
            return mid
        if nums[lo] <= nums[mid]:
            if nums[lo] <= target < nums[mid]:
                hi = mid - 1
            else:
                lo = mid + 1
        else:
            if nums[mid] < target <= nums[hi]:
                lo = mid + 1
            else:
                hi = mid - 1
    return -1`,
    time: "O(log n)", space: "O(1)", traps: ["<= in nums[lo] <= nums[mid] handles a two-element range"],
  }
];
