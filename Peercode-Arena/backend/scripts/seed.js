require('dotenv').config();
const mongoose = require('mongoose');
const Problem = require('../models/Problem');

const problems = [
  {
    number: 1,
    title: "Two Sum",
    slug: "two-sum",
    difficulty: "Easy",
    tags: ["Array", "Hash Table"],
    description: `Given an array of integers \`nums\` and an integer \`target\`, return indices of the two numbers such that they add up to \`target\`.

You may assume that each input would have **exactly one solution**, and you may not use the same element twice.

**Example 1:**
\`\`\`
Input: nums = [2,7,11,15], target = 9
Output: [0,1]
Explanation: Because nums[0] + nums[1] == 9, we return [0, 1].
\`\`\`

**Example 2:**
\`\`\`
Input: nums = [3,2,4], target = 6
Output: [1,2]
\`\`\`

**Constraints:**
- 2 <= nums.length <= 10^4
- -10^9 <= nums[i] <= 10^9`,
    testCases: [
      { input: "[[2,7,11,15], 9]", expected: "[0,1]", explanation: "nums[0] + nums[1] = 2 + 7 = 9" },
      { input: "[[3,2,4], 6]", expected: "[1,2]" },
      { input: "[[3,3], 6]", expected: "[0,1]" },
      { input: "[[1,2,3,4,5], 9]", expected: "[3,4]" },
      { input: "[[-1,-2,-3,-4,-5], -8]", expected: "[2,4]" }
    ],
    codeTemplates: {
      javascript: `/**
 * @param {number[]} nums
 * @param {number} target
 * @return {number[]}
 */
function twoSum(nums, target) {
  // Your code here
};`,
      python: `class Solution:
    def twoSum(self, nums: List[int], target: int) -> List[int]:
        # Your code here
        pass`
    },
    hints: ["Try using a hash map to store complements", "For each number, check if its complement (target - num) exists in the map"]
  },
  {
    number: 2,
    title: "Palindrome Number",
    slug: "palindrome-number",
    difficulty: "Easy",
    tags: ["Math"],
    description: `Given an integer \`x\`, return \`true\` if \`x\` is a **palindrome**, and \`false\` otherwise.

**Example 1:**
\`\`\`
Input: x = 121
Output: true
\`\`\`

**Example 2:**
\`\`\`
Input: x = -121
Output: false
Explanation: From left to right, it reads -121. From right to left, it becomes 121-.
\`\`\`

**Constraints:** -2^31 <= x <= 2^31 - 1`,
    testCases: [
      { input: "[121]", expected: "true" },
      { input: "[-121]", expected: "false" },
      { input: "[10]", expected: "false" },
      { input: "[0]", expected: "true" },
      { input: "[1221]", expected: "true" }
    ],
    codeTemplates: {
      javascript: `/**
 * @param {number} x
 * @return {boolean}
 */
function isPalindrome(x) {
  // Your code here
};`
    }
  },
  {
    number: 3,
    title: "Roman to Integer",
    slug: "roman-to-integer",
    difficulty: "Easy",
    tags: ["Hash Table", "Math", "String"],
    description: `Given a roman numeral, convert it to an integer.

Roman numerals are represented by seven different symbols: I(1), V(5), X(10), L(50), C(100), D(500), M(1000).

**Example 1:**
\`\`\`
Input: s = "III"
Output: 3
\`\`\`

**Example 2:**
\`\`\`
Input: s = "LVIII"
Output: 58
\`\`\`

**Example 3:**
\`\`\`
Input: s = "MCMXCIV"
Output: 1994
\`\`\``,
    testCases: [
      { input: '["III"]', expected: "3" },
      { input: '["LVIII"]', expected: "58" },
      { input: '["MCMXCIV"]', expected: "1994" },
      { input: '["IV"]', expected: "4" },
      { input: '["IX"]', expected: "9" }
    ],
    codeTemplates: {
      javascript: `/**
 * @param {string} s
 * @return {number}
 */
function romanToInt(s) {
  // Your code here
};`
    }
  },
  {
    number: 4,
    title: "Longest Common Prefix",
    slug: "longest-common-prefix",
    difficulty: "Easy",
    tags: ["String"],
    description: `Write a function to find the longest common prefix string amongst an array of strings. If there is no common prefix, return an empty string \`""\`.

**Example 1:**
\`\`\`
Input: strs = ["flower","flow","flight"]
Output: "fl"
\`\`\`

**Example 2:**
\`\`\`
Input: strs = ["dog","racecar","car"]
Output: ""
\`\`\``,
    testCases: [
      { input: '[["flower","flow","flight"]]', expected: '"fl"' },
      { input: '[["dog","racecar","car"]]', expected: '""' },
      { input: '[["interview","inter","internal"]]', expected: '"inter"' },
      { input: '[["a"]]', expected: '"a"' },
      { input: '[["ab","a"]]', expected: '"a"' }
    ],
    codeTemplates: {
      javascript: `/**
 * @param {string[]} strs
 * @return {string}
 */
function longestCommonPrefix(strs) {
  // Your code here
};`
    }
  },
  {
    number: 5,
    title: "Valid Parentheses",
    slug: "valid-parentheses",
    difficulty: "Easy",
    tags: ["String", "Stack"],
    description: `Given a string \`s\` containing just the characters \`'('\`, \`')'\`, \`'{'\`, \`'}'\`, \`'['\` and \`']'\`, determine if the input string is valid.

An input string is valid if: Open brackets must be closed by the same type of brackets, and open brackets must be closed in the correct order.

**Example 1:**
\`\`\`
Input: s = "()"
Output: true
\`\`\`

**Example 2:**
\`\`\`
Input: s = "()[]{}"
Output: true
\`\`\`

**Example 3:**
\`\`\`
Input: s = "(]"
Output: false
\`\`\``,
    testCases: [
      { input: '["()"]', expected: "true" },
      { input: '["()[]{}"]', expected: "true" },
      { input: '["(]"]', expected: "false" },
      { input: '["([)]"]', expected: "false" },
      { input: '["{[]}"]', expected: "true" }
    ],
    codeTemplates: {
      javascript: `/**
 * @param {string} s
 * @return {boolean}
 */
function isValid(s) {
  // Your code here
};`
    }
  },
  {
    number: 6,
    title: "Merge Two Sorted Lists",
    slug: "merge-two-sorted-lists",
    difficulty: "Easy",
    tags: ["Linked List", "Recursion"],
    description: `You are given the heads of two sorted linked lists \`list1\` and \`list2\`. Merge the two lists into one **sorted** list. Return the head of the merged linked list.

**Example 1:**
\`\`\`
Input: list1 = [1,2,4], list2 = [1,3,4]
Output: [1,1,2,3,4,4]
\`\`\`

**Example 2:**
\`\`\`
Input: list1 = [], list2 = []
Output: []
\`\`\``,
    testCases: [
      { input: "[[1,2,4],[1,3,4]]", expected: "[1,1,2,3,4,4]" },
      { input: "[[],[]]", expected: "[]" },
      { input: "[[],[0]]", expected: "[0]" },
      { input: "[[1,3,5],[2,4,6]]", expected: "[1,2,3,4,5,6]" },
      { input: "[[1],[2]]", expected: "[1,2]" }
    ],
    codeTemplates: {
      javascript: `/**
 * @param {number[]} list1
 * @param {number[]} list2
 * @return {number[]}
 */
function mergeTwoLists(list1, list2) {
  // Treat inputs as arrays for simplicity
  const result = [];
  let i = 0, j = 0;
  // Your code here
  return result;
};`
    }
  },
  {
    number: 7,
    title: "Remove Duplicates from Sorted Array",
    slug: "remove-duplicates-from-sorted-array",
    difficulty: "Easy",
    tags: ["Array", "Two Pointers"],
    description: `Given an integer array \`nums\` sorted in **non-decreasing order**, remove the duplicates **in-place** such that each unique element appears only once. Return the number of unique elements.

**Example 1:**
\`\`\`
Input: nums = [1,1,2]
Output: 2, nums = [1,2,_]
\`\`\`

**Example 2:**
\`\`\`
Input: nums = [0,0,1,1,1,2,2,3,3,4]
Output: 5
\`\`\``,
    testCases: [
      { input: "[[1,1,2]]", expected: "2" },
      { input: "[[0,0,1,1,1,2,2,3,3,4]]", expected: "5" },
      { input: "[[1]]", expected: "1" },
      { input: "[[1,2,3]]", expected: "3" },
      { input: "[[1,1,1,1]]", expected: "1" }
    ],
    codeTemplates: {
      javascript: `/**
 * @param {number[]} nums
 * @return {number}
 */
function removeDuplicates(nums) {
  // Your code here
};`
    }
  },
  {
    number: 8,
    title: "Remove Element",
    slug: "remove-element",
    difficulty: "Easy",
    tags: ["Array", "Two Pointers"],
    description: `Given an integer array \`nums\` and an integer \`val\`, remove all occurrences of \`val\` in \`nums\` in-place. Return the number of elements not equal to val.

**Example 1:**
\`\`\`
Input: nums = [3,2,2,3], val = 3
Output: 2
\`\`\`

**Example 2:**
\`\`\`
Input: nums = [0,1,2,2,3,0,4,2], val = 2
Output: 5
\`\`\``,
    testCases: [
      { input: "[[3,2,2,3], 3]", expected: "2" },
      { input: "[[0,1,2,2,3,0,4,2], 2]", expected: "5" },
      { input: "[[1], 1]", expected: "0" },
      { input: "[[1,2,3,4,5], 6]", expected: "5" },
      { input: "[[], 1]", expected: "0" }
    ],
    codeTemplates: {
      javascript: `/**
 * @param {number[]} nums
 * @param {number} val
 * @return {number}
 */
function removeElement(nums, val) {
  // Your code here
};`
    }
  },
  {
    number: 9,
    title: "Find the Index of the First Occurrence in a String",
    slug: "find-the-index-of-the-first-occurrence-in-a-string",
    difficulty: "Easy",
    tags: ["String", "Two Pointers"],
    description: `Given two strings \`haystack\` and \`needle\`, return the index of the first occurrence of \`needle\` in \`haystack\`, or \`-1\` if \`needle\` is not part of \`haystack\`.

**Example 1:**
\`\`\`
Input: haystack = "sadbutsad", needle = "sad"
Output: 0
\`\`\`

**Example 2:**
\`\`\`
Input: haystack = "leetcode", needle = "leeto"
Output: -1
\`\`\``,
    testCases: [
      { input: '["sadbutsad", "sad"]', expected: "0" },
      { input: '["leetcode", "leeto"]', expected: "-1" },
      { input: '["hello", "ll"]', expected: "2" },
      { input: '["a", "a"]', expected: "0" },
      { input: '["mississippi", "issip"]', expected: "4" }
    ],
    codeTemplates: {
      javascript: `/**
 * @param {string} haystack
 * @param {string} needle
 * @return {number}
 */
function strStr(haystack, needle) {
  // Your code here
};`
    }
  },
  {
    number: 10,
    title: "Search Insert Position",
    slug: "search-insert-position",
    difficulty: "Easy",
    tags: ["Array", "Binary Search"],
    description: `Given a sorted array of distinct integers and a target value, return the index if the target is found. If not, return the index where it would be if it were inserted in order.

You must write an algorithm with \`O(log n)\` runtime complexity.

**Example 1:**
\`\`\`
Input: nums = [1,3,5,6], target = 5
Output: 2
\`\`\`

**Example 2:**
\`\`\`
Input: nums = [1,3,5,6], target = 2
Output: 1
\`\`\``,
    testCases: [
      { input: "[[1,3,5,6], 5]", expected: "2" },
      { input: "[[1,3,5,6], 2]", expected: "1" },
      { input: "[[1,3,5,6], 7]", expected: "4" },
      { input: "[[1], 0]", expected: "0" },
      { input: "[[1,3], 2]", expected: "1" }
    ],
    codeTemplates: {
      javascript: `/**
 * @param {number[]} nums
 * @param {number} target
 * @return {number}
 */
function searchInsert(nums, target) {
  // Your code here (use binary search!)
};`
    }
  },
  {
    number: 11,
    title: "Length of Last Word",
    slug: "length-of-last-word",
    difficulty: "Easy",
    tags: ["String"],
    description: `Given a string \`s\` consisting of words and spaces, return the length of the **last** word in the string.

A **word** is a maximal substring consisting of non-space characters only.

**Example 1:**
\`\`\`
Input: s = "Hello World"
Output: 5
\`\`\`

**Example 2:**
\`\`\`
Input: s = "   fly me   to   the moon  "
Output: 4
\`\`\``,
    testCases: [
      { input: '["Hello World"]', expected: "5" },
      { input: '["   fly me   to   the moon  "]', expected: "4" },
      { input: '["luffy is still joyboy"]', expected: "6" },
      { input: '["a"]', expected: "1" },
      { input: '["day"]', expected: "3" }
    ],
    codeTemplates: {
      javascript: `/**
 * @param {string} s
 * @return {number}
 */
function lengthOfLastWord(s) {
  // Your code here
};`
    }
  },
  {
    number: 12,
    title: "Plus One",
    slug: "plus-one",
    difficulty: "Easy",
    tags: ["Array", "Math"],
    description: `You are given a **large integer** represented as an integer array \`digits\`, where each \`digits[i]\` is the \`ith\` digit of the integer. Increment the large integer by one and return the resulting array of digits.

**Example 1:**
\`\`\`
Input: digits = [1,2,3]
Output: [1,2,4]
\`\`\`

**Example 2:**
\`\`\`
Input: digits = [9]
Output: [1,0]
\`\`\``,
    testCases: [
      { input: "[[1,2,3]]", expected: "[1,2,4]" },
      { input: "[[4,3,2,1]]", expected: "[4,3,2,2]" },
      { input: "[[9]]", expected: "[1,0]" },
      { input: "[[9,9,9]]", expected: "[1,0,0,0]" },
      { input: "[[0]]", expected: "[1]" }
    ],
    codeTemplates: {
      javascript: `/**
 * @param {number[]} digits
 * @return {number[]}
 */
function plusOne(digits) {
  // Your code here
};`
    }
  },
  {
    number: 13,
    title: "Add Binary",
    slug: "add-binary",
    difficulty: "Easy",
    tags: ["String", "Math", "Bit Manipulation"],
    description: `Given two binary strings \`a\` and \`b\`, return their sum as a binary string.

**Example 1:**
\`\`\`
Input: a = "11", b = "1"
Output: "100"
\`\`\`

**Example 2:**
\`\`\`
Input: a = "1010", b = "1011"
Output: "10101"
\`\`\``,
    testCases: [
      { input: '["11", "1"]', expected: '"100"' },
      { input: '["1010", "1011"]', expected: '"10101"' },
      { input: '["0", "0"]', expected: '"0"' },
      { input: '["1", "1"]', expected: '"10"' },
      { input: '["111", "111"]', expected: '"1110"' }
    ],
    codeTemplates: {
      javascript: `/**
 * @param {string} a
 * @param {string} b
 * @return {string}
 */
function addBinary(a, b) {
  // Your code here
};`
    }
  },
  {
    number: 14,
    title: "Sqrt(x)",
    slug: "sqrtx",
    difficulty: "Easy",
    tags: ["Math", "Binary Search"],
    description: `Given a non-negative integer \`x\`, return the square root of \`x\` rounded down to the nearest integer. The returned integer should be non-negative as well.

**Example 1:**
\`\`\`
Input: x = 4
Output: 2
\`\`\`

**Example 2:**
\`\`\`
Input: x = 8
Output: 2
Explanation: The square root of 8 is 2.82842..., and since we round it down to the nearest integer, 2 is returned.
\`\`\``,
    testCases: [
      { input: "[4]", expected: "2" },
      { input: "[8]", expected: "2" },
      { input: "[0]", expected: "0" },
      { input: "[1]", expected: "1" },
      { input: "[16]", expected: "4" }
    ],
    codeTemplates: {
      javascript: `/**
 * @param {number} x
 * @return {number}
 */
function mySqrt(x) {
  // Your code here
};`
    }
  },
  {
    number: 15,
    title: "Climbing Stairs",
    slug: "climbing-stairs",
    difficulty: "Easy",
    tags: ["Dynamic Programming", "Math", "Memoization"],
    description: `You are climbing a staircase. It takes \`n\` steps to reach the top. Each time you can either climb \`1\` or \`2\` steps. In how many distinct ways can you climb to the top?

**Example 1:**
\`\`\`
Input: n = 2
Output: 2
Explanation: There are two ways to climb to the top.
1. 1 step + 1 step
2. 2 steps
\`\`\`

**Example 2:**
\`\`\`
Input: n = 3
Output: 3
\`\`\``,
    testCases: [
      { input: "[2]", expected: "2" },
      { input: "[3]", expected: "3" },
      { input: "[1]", expected: "1" },
      { input: "[5]", expected: "8" },
      { input: "[10]", expected: "89" }
    ],
    codeTemplates: {
      javascript: `/**
 * @param {number} n
 * @return {number}
 */
function climbStairs(n) {
  // Your code here (hint: Fibonacci!)
};`
    }
  },
  {
    number: 16,
    title: "Best Time to Buy and Sell Stock",
    slug: "best-time-to-buy-and-sell-stock",
    difficulty: "Easy",
    tags: ["Array", "Dynamic Programming"],
    description: `You are given an array \`prices\` where \`prices[i]\` is the price of a given stock on the \`ith\` day. You want to maximize your profit by choosing a single day to buy one stock and choosing a different day in the future to sell that stock. Return the maximum profit you can achieve. If you cannot achieve any profit, return \`0\`.

**Example 1:**
\`\`\`
Input: prices = [7,1,5,3,6,4]
Output: 5
Explanation: Buy on day 2 (price = 1) and sell on day 5 (price = 6), profit = 6-1 = 5.
\`\`\``,
    testCases: [
      { input: "[[7,1,5,3,6,4]]", expected: "5" },
      { input: "[[7,6,4,3,1]]", expected: "0" },
      { input: "[[1,2]]", expected: "1" },
      { input: "[[2,4,1]]", expected: "2" },
      { input: "[[1]]", expected: "0" }
    ],
    codeTemplates: {
      javascript: `/**
 * @param {number[]} prices
 * @return {number}
 */
function maxProfit(prices) {
  // Your code here
};`
    }
  },
  {
    number: 17,
    title: "Single Number",
    slug: "single-number",
    difficulty: "Easy",
    tags: ["Array", "Bit Manipulation"],
    description: `Given a non-empty array of integers \`nums\`, every element appears twice except for one. Find that single one. You must implement a solution with a linear runtime complexity and use only constant extra space.

**Example 1:**
\`\`\`
Input: nums = [2,2,1]
Output: 1
\`\`\`

**Example 2:**
\`\`\`
Input: nums = [4,1,2,1,2]
Output: 4
\`\`\``,
    testCases: [
      { input: "[[2,2,1]]", expected: "1" },
      { input: "[[4,1,2,1,2]]", expected: "4" },
      { input: "[[1]]", expected: "1" },
      { input: "[[1,0,1]]", expected: "0" },
      { input: "[[7,3,7,3,5]]", expected: "5" }
    ],
    codeTemplates: {
      javascript: `/**
 * @param {number[]} nums
 * @return {number}
 */
function singleNumber(nums) {
  // Hint: XOR!
};`
    }
  },
  {
    number: 18,
    title: "Linked List Cycle",
    slug: "linked-list-cycle",
    difficulty: "Easy",
    tags: ["Hash Table", "Linked List", "Two Pointers"],
    description: `Given an array representation of a linked list, determine if it has a cycle. For this problem, we simulate the linked list with an array - a cycle is indicated by a repeated value appearing in the sequence.

**Example 1:**
\`\`\`
Input: nums = [3,2,0,4,2]
Output: true (value 2 repeats)
\`\`\`

**Example 2:**
\`\`\`
Input: nums = [1,2]
Output: false
\`\`\``,
    testCases: [
      { input: "[[3,2,0,4,2]]", expected: "true" },
      { input: "[[1,2]]", expected: "false" },
      { input: "[[1]]", expected: "false" },
      { input: "[[1,1]]", expected: "true" },
      { input: "[[1,2,3,4,5,3]]", expected: "true" }
    ],
    codeTemplates: {
      javascript: `/**
 * @param {number[]} nums
 * @return {boolean}
 */
function hasCycle(nums) {
  // Check if any value appears more than once
  // Your code here
};`
    }
  },
  {
    number: 19,
    title: "Intersection of Two Arrays II",
    slug: "intersection-of-two-arrays-ii",
    difficulty: "Easy",
    tags: ["Array", "Hash Table", "Two Pointers", "Sorting"],
    description: `Given two integer arrays \`nums1\` and \`nums2\`, return an array of their intersection. Each element in the result must appear as many times as it shows in both arrays.

**Example 1:**
\`\`\`
Input: nums1 = [1,2,2,1], nums2 = [2,2]
Output: [2,2]
\`\`\`

**Example 2:**
\`\`\`
Input: nums1 = [4,9,5], nums2 = [9,4,9,8,4]
Output: [4,9] or [9,4]
\`\`\``,
    testCases: [
      { input: "[[1,2,2,1],[2,2]]", expected: "[2,2]" },
      { input: "[[4,9,5],[9,4,9,8,4]]", expected: "[9,4]" },
      { input: "[[1],[1]]", expected: "[1]" },
      { input: "[[1,2],[3,4]]", expected: "[]" },
      { input: "[[3,1,2],[1,1,2,3,3]]", expected: "[3,1,2]" }
    ],
    codeTemplates: {
      javascript: `/**
 * @param {number[]} nums1
 * @param {number[]} nums2
 * @return {number[]}
 */
function intersect(nums1, nums2) {
  // Your code here
};`
    }
  },
  {
    number: 20,
    title: "Excel Sheet Column Number",
    slug: "excel-sheet-column-number",
    difficulty: "Easy",
    tags: ["Math", "String"],
    description: `Given a string \`columnTitle\` that represents the column title as appears in an Excel sheet, return its corresponding column number.

A=1, B=2, ..., Z=26, AA=27, AB=28, ...

**Example 1:**
\`\`\`
Input: columnTitle = "A"
Output: 1
\`\`\`

**Example 2:**
\`\`\`
Input: columnTitle = "AB"
Output: 28
\`\`\`

**Example 3:**
\`\`\`
Input: columnTitle = "ZY"
Output: 701
\`\`\``,
    testCases: [
      { input: '["A"]', expected: "1" },
      { input: '["AB"]', expected: "28" },
      { input: '["ZY"]', expected: "701" },
      { input: '["Z"]', expected: "26" },
      { input: '["AA"]', expected: "27" }
    ],
    codeTemplates: {
      javascript: `/**
 * @param {string} columnTitle
 * @return {number}
 */
function titleToNumber(columnTitle) {
  // Your code here
};`
    }
  },
  {
    number: 21,
    title: "Reverse Bits",
    slug: "reverse-bits",
    difficulty: "Easy",
    tags: ["Divide and Conquer", "Bit Manipulation"],
    description: `Reverse bits of a given 32 bits unsigned integer.

**Example 1:**
\`\`\`
Input: n = 43261596 (binary: 00000010100101000001111010011100)
Output: 964176192 (binary: 00111001011110000010100101000000)
\`\`\`

**Example 2:**
\`\`\`
Input: n = 4294967293 (binary: 11111111111111111111111111111101)
Output: 3221225471 (binary: 10111111111111111111111111111111)
\`\`\``,
    testCases: [
      { input: "[43261596]", expected: "964176192" },
      { input: "[0]", expected: "0" },
      { input: "[1]", expected: "2147483648" },
      { input: "[2147483648]", expected: "1" },
      { input: "[255]", expected: "4278190080" }
    ],
    codeTemplates: {
      javascript: `/**
 * @param {number} n - a positive integer
 * @return {number} - a positive integer
 */
function reverseBits(n) {
  // Your code here
};`
    }
  },
  {
    number: 22,
    title: "Number of 1 Bits",
    slug: "number-of-1-bits",
    difficulty: "Easy",
    tags: ["Divide and Conquer", "Bit Manipulation"],
    description: `Write a function that takes the binary representation of a positive integer and returns the number of set bits it has (also known as the **Hamming weight**).

**Example 1:**
\`\`\`
Input: n = 11
Output: 3
Explanation: The input binary string 1011 has a total of three set bits.
\`\`\`

**Example 2:**
\`\`\`
Input: n = 128
Output: 1
\`\`\``,
    testCases: [
      { input: "[11]", expected: "3" },
      { input: "[128]", expected: "1" },
      { input: "[4294967293]", expected: "31" },
      { input: "[0]", expected: "0" },
      { input: "[255]", expected: "8" }
    ],
    codeTemplates: {
      javascript: `/**
 * @param {number} n
 * @return {number}
 */
function hammingWeight(n) {
  // Your code here
};`
    }
  },
  {
    number: 23,
    title: "House Robber",
    slug: "house-robber",
    difficulty: "Easy",
    tags: ["Array", "Dynamic Programming"],
    description: `You are a professional robber planning to rob houses along a street. Each house has a certain amount of money stashed, the only constraint stopping you from robbing each of them is that adjacent houses have security systems connected.

Given an integer array \`nums\` representing the amount of money of each house, return the maximum amount of money you can rob tonight **without alerting the police**.

**Example 1:**
\`\`\`
Input: nums = [1,2,3,1]
Output: 4
\`\`\`

**Example 2:**
\`\`\`
Input: nums = [2,7,9,3,1]
Output: 12
\`\`\``,
    testCases: [
      { input: "[[1,2,3,1]]", expected: "4" },
      { input: "[[2,7,9,3,1]]", expected: "12" },
      { input: "[[1]]", expected: "1" },
      { input: "[[2,1]]", expected: "2" },
      { input: "[[1,2,3,4,5]]", expected: "9" }
    ],
    codeTemplates: {
      javascript: `/**
 * @param {number[]} nums
 * @return {number}
 */
function rob(nums) {
  // Your code here (DP!)
};`
    }
  },
  {
    number: 24,
    title: "Reverse Linked List",
    slug: "reverse-linked-list",
    difficulty: "Easy",
    tags: ["Linked List", "Recursion"],
    description: `Given the array representation of a linked list \`head\`, reverse the list and return the reversed array.

**Example 1:**
\`\`\`
Input: head = [1,2,3,4,5]
Output: [5,4,3,2,1]
\`\`\`

**Example 2:**
\`\`\`
Input: head = [1,2]
Output: [2,1]
\`\`\`

**Example 3:**
\`\`\`
Input: head = []
Output: []
\`\`\``,
    testCases: [
      { input: "[[1,2,3,4,5]]", expected: "[5,4,3,2,1]" },
      { input: "[[1,2]]", expected: "[2,1]" },
      { input: "[[]]", expected: "[]" },
      { input: "[[1]]", expected: "[1]" },
      { input: "[[3,5,2,9,1]]", expected: "[1,9,2,5,3]" }
    ],
    codeTemplates: {
      javascript: `/**
 * @param {number[]} head
 * @return {number[]}
 */
function reverseList(head) {
  // Your code here
};`
    }
  },
  {
    number: 25,
    title: "Contains Duplicate",
    slug: "contains-duplicate",
    difficulty: "Easy",
    tags: ["Array", "Hash Table", "Sorting"],
    description: `Given an integer array \`nums\`, return \`true\` if any value appears **at least twice** in the array, and return \`false\` if every element is distinct.

**Example 1:**
\`\`\`
Input: nums = [1,2,3,1]
Output: true
\`\`\`

**Example 2:**
\`\`\`
Input: nums = [1,2,3,4]
Output: false
\`\`\``,
    testCases: [
      { input: "[[1,2,3,1]]", expected: "true" },
      { input: "[[1,2,3,4]]", expected: "false" },
      { input: "[[1,1,1,3,3,4,3,2,4,2]]", expected: "true" },
      { input: "[[1]]", expected: "false" },
      { input: "[[0,0]]", expected: "true" }
    ],
    codeTemplates: {
      javascript: `/**
 * @param {number[]} nums
 * @return {boolean}
 */
function containsDuplicate(nums) {
  // Your code here
};`
    }
  },
  {
    number: 26,
    title: "Summary Ranges",
    slug: "summary-ranges",
    difficulty: "Easy",
    tags: ["Array"],
    description: `You are given a sorted unique integer array \`nums\`. A **range** [a,b] is the set of all integers from \`a\` to \`b\` (inclusive). Return the smallest sorted list of ranges that cover all the numbers in the array exactly.

**Example 1:**
\`\`\`
Input: nums = [0,1,2,4,5,7]
Output: ["0->2","4->5","7"]
\`\`\`

**Example 2:**
\`\`\`
Input: nums = [0,2,3,4,6,8,9]
Output: ["0","2->4","6","8->9"]
\`\`\``,
    testCases: [
      { input: "[[0,1,2,4,5,7]]", expected: '["0->2","4->5","7"]' },
      { input: "[[0,2,3,4,6,8,9]]", expected: '["0","2->4","6","8->9"]' },
      { input: "[[]]", expected: "[]" },
      { input: "[[-1]]", expected: '["-1"]' },
      { input: "[[1,3]]", expected: '["1","3"]' }
    ],
    codeTemplates: {
      javascript: `/**
 * @param {number[]} nums
 * @return {string[]}
 */
function summaryRanges(nums) {
  // Your code here
};`
    }
  },
  {
    number: 27,
    title: "Power of Two",
    slug: "power-of-two",
    difficulty: "Easy",
    tags: ["Math", "Bit Manipulation", "Recursion"],
    description: `Given an integer \`n\`, return \`true\` if it is a power of two. Otherwise, return \`false\`.

An integer \`n\` is a power of two, if there exists an integer \`x\` such that \`n == 2^x\`.

**Example 1:**
\`\`\`
Input: n = 1
Output: true
\`\`\`

**Example 2:**
\`\`\`
Input: n = 16
Output: true
\`\`\``,
    testCases: [
      { input: "[1]", expected: "true" },
      { input: "[16]", expected: "true" },
      { input: "[3]", expected: "false" },
      { input: "[0]", expected: "false" },
      { input: "[-16]", expected: "false" }
    ],
    codeTemplates: {
      javascript: `/**
 * @param {number} n
 * @return {boolean}
 */
function isPowerOfTwo(n) {
  // Your code here
};`
    }
  },
  {
    number: 28,
    title: "Palindrome Linked List",
    slug: "palindrome-linked-list",
    difficulty: "Easy",
    tags: ["Linked List", "Two Pointers", "Stack"],
    description: `Given an array representation of a linked list \`head\`, return \`true\` if it is a palindrome or \`false\` otherwise.

**Example 1:**
\`\`\`
Input: head = [1,2,2,1]
Output: true
\`\`\`

**Example 2:**
\`\`\`
Input: head = [1,2]
Output: false
\`\`\``,
    testCases: [
      { input: "[[1,2,2,1]]", expected: "true" },
      { input: "[[1,2]]", expected: "false" },
      { input: "[[1]]", expected: "true" },
      { input: "[[1,2,3,2,1]]", expected: "true" },
      { input: "[[1,2,3,4,5]]", expected: "false" }
    ],
    codeTemplates: {
      javascript: `/**
 * @param {number[]} head
 * @return {boolean}
 */
function isPalindrome(head) {
  // Your code here
};`
    }
  },
  {
    number: 29,
    title: "Move Zeroes",
    slug: "move-zeroes",
    difficulty: "Easy",
    tags: ["Array", "Two Pointers"],
    description: `Given an integer array \`nums\`, move all \`0\`'s to the end of it while maintaining the relative order of the non-zero elements.

**Note:** you must do this in-place without making a copy of the array. Return the modified array.

**Example 1:**
\`\`\`
Input: nums = [0,1,0,3,12]
Output: [1,3,12,0,0]
\`\`\`

**Example 2:**
\`\`\`
Input: nums = [0]
Output: [0]
\`\`\``,
    testCases: [
      { input: "[[0,1,0,3,12]]", expected: "[1,3,12,0,0]" },
      { input: "[[0]]", expected: "[0]" },
      { input: "[[1,2,3]]", expected: "[1,2,3]" },
      { input: "[[0,0,1]]", expected: "[1,0,0]" },
      { input: "[[1,0,0,2,3]]", expected: "[1,2,3,0,0]" }
    ],
    codeTemplates: {
      javascript: `/**
 * @param {number[]} nums
 * @return {number[]}
 */
function moveZeroes(nums) {
  // Your code here
  return nums;
};`
    }
  },
  {
    number: 30,
    title: "First Bad Version",
    slug: "first-bad-version",
    difficulty: "Easy",
    tags: ["Binary Search", "Interactive"],
    description: `You are a product manager and currently leading a team to develop a new product. Unfortunately, the latest version of your product fails the quality check. Since each version is developed based on the previous version, all the versions after a bad version are also bad.

Given \`n\` versions [1, 2, ..., n] and a \`bad\` version number, find the first bad version. Return the bad version number.

Use binary search to find it efficiently.

**Example 1:**
\`\`\`
Input: [n=5, bad=4]
Output: 4
\`\`\``,
    testCases: [
      { input: "[5, 4]", expected: "4" },
      { input: "[1, 1]", expected: "1" },
      { input: "[10, 3]", expected: "3" },
      { input: "[100, 50]", expected: "50" },
      { input: "[7, 7]", expected: "7" }
    ],
    codeTemplates: {
      javascript: `/**
 * @param {number} n - total versions
 * @param {number} bad - the first bad version
 * @return {number}
 */
function firstBadVersion(n, bad) {
  // isBadVersion(version) returns true if version >= bad
  const isBadVersion = (v) => v >= bad;
  // Your binary search here
};`
    }
  },
  {
    number: 31,
    title: "Word Pattern",
    slug: "word-pattern",
    difficulty: "Easy",
    tags: ["Hash Table", "String"],
    description: `Given a \`pattern\` and a string \`s\`, find if \`s\` follows the same pattern. Here **follow** means a full match, such that there is a bijection between a letter in \`pattern\` and a non-empty word in \`s\`.

**Example 1:**
\`\`\`
Input: pattern = "abba", s = "dog cat cat dog"
Output: true
\`\`\`

**Example 2:**
\`\`\`
Input: pattern = "abba", s = "dog cat cat fish"
Output: false
\`\`\``,
    testCases: [
      { input: '["abba", "dog cat cat dog"]', expected: "true" },
      { input: '["abba", "dog cat cat fish"]', expected: "false" },
      { input: '["aaaa", "dog cat cat dog"]', expected: "false" },
      { input: '["ab", "dog dog"]', expected: "false" },
      { input: '["a", "dog"]', expected: "true" }
    ],
    codeTemplates: {
      javascript: `/**
 * @param {string} pattern
 * @param {string} s
 * @return {boolean}
 */
function wordPattern(pattern, s) {
  // Your code here
};`
    }
  },
  {
    number: 32,
    title: "Ransom Note",
    slug: "ransom-note",
    difficulty: "Easy",
    tags: ["Hash Table", "String", "Counting"],
    description: `Given two strings \`ransomNote\` and \`magazine\`, return \`true\` if \`ransomNote\` can be constructed by using the letters from \`magazine\` and \`false\` otherwise.

Each letter in \`magazine\` can only be used once in \`ransomNote\`.

**Example 1:**
\`\`\`
Input: ransomNote = "a", magazine = "b"
Output: false
\`\`\`

**Example 2:**
\`\`\`
Input: ransomNote = "aa", magazine = "aab"
Output: true
\`\`\``,
    testCases: [
      { input: '["a", "b"]', expected: "false" },
      { input: '["aa", "aab"]', expected: "true" },
      { input: '["bg", "efjbdfbdgfjhhaiigfhbaejahgfbbgbjagbddfgdiaigdadhcfcj"]', expected: "true" },
      { input: '["abc", "ab"]', expected: "false" },
      { input: '["", "abc"]', expected: "true" }
    ],
    codeTemplates: {
      javascript: `/**
 * @param {string} ransomNote
 * @param {string} magazine
 * @return {boolean}
 */
function canConstruct(ransomNote, magazine) {
  // Your code here
};`
    }
  },
  {
    number: 33,
    title: "Valid Anagram",
    slug: "valid-anagram",
    difficulty: "Easy",
    tags: ["Hash Table", "String", "Sorting"],
    description: `Given two strings \`s\` and \`t\`, return \`true\` if \`t\` is an anagram of \`s\`, and \`false\` otherwise.

An **Anagram** is a word or phrase formed by rearranging the letters of a different word or phrase, typically using all the original letters exactly once.

**Example 1:**
\`\`\`
Input: s = "anagram", t = "nagaram"
Output: true
\`\`\`

**Example 2:**
\`\`\`
Input: s = "rat", t = "car"
Output: false
\`\`\``,
    testCases: [
      { input: '["anagram", "nagaram"]', expected: "true" },
      { input: '["rat", "car"]', expected: "false" },
      { input: '["a", "a"]', expected: "true" },
      { input: '["ab", "a"]', expected: "false" },
      { input: '["listen", "silent"]', expected: "true" }
    ],
    codeTemplates: {
      javascript: `/**
 * @param {string} s
 * @param {string} t
 * @return {boolean}
 */
function isAnagram(s, t) {
  // Your code here
};`
    }
  },
  {
    number: 34,
    title: "Flood Fill",
    slug: "flood-fill",
    difficulty: "Easy",
    tags: ["Array", "Depth-First Search", "Breadth-First Search", "Matrix"],
    description: `You are given an image represented by an \`m x n\` grid of integers. You are also given three integers \`sr\`, \`sc\`, and \`color\`. Perform a **flood fill** starting from the pixel \`image[sr][sc]\`.

Return the modified image after performing the flood fill.

**Example 1:**
\`\`\`
Input: image = [[1,1,1],[1,1,0],[1,0,1]], sr = 1, sc = 1, color = 2
Output: [[2,2,2],[2,2,0],[2,0,1]]
\`\`\``,
    testCases: [
      { input: "[[[1,1,1],[1,1,0],[1,0,1]], 1, 1, 2]", expected: "[[2,2,2],[2,2,0],[2,0,1]]" },
      { input: "[[[0,0,0],[0,0,0]], 0, 0, 0]", expected: "[[0,0,0],[0,0,0]]" },
      { input: "[[[1,1,1],[1,1,0],[1,0,1]], 0, 0, 2]", expected: "[[2,2,2],[2,2,0],[2,0,1]]" },
      { input: "[[[0,0,0],[0,1,1]], 1, 1, 1]", expected: "[[0,0,0],[0,1,1]]" },
      { input: "[[[1]], 0, 0, 2]", expected: "[[2]]" }
    ],
    codeTemplates: {
      javascript: `/**
 * @param {number[][]} image
 * @param {number} sr
 * @param {number} sc
 * @param {number} color
 * @return {number[][]}
 */
function floodFill(image, sr, sc, color) {
  // Your code here (BFS or DFS)
};`
    }
  },
  {
    number: 35,
    title: "Longest Substring Without Repeating Characters (Easy version)",
    slug: "longest-substring-no-repeat",
    difficulty: "Easy",
    tags: ["Hash Table", "String", "Sliding Window"],
    description: `Given a string \`s\`, find the length of the longest substring without repeating characters.

**Example 1:**
\`\`\`
Input: s = "abcabcbb"
Output: 3
Explanation: The answer is "abc", with the length of 3.
\`\`\`

**Example 2:**
\`\`\`
Input: s = "bbbbb"
Output: 1
\`\`\`

**Example 3:**
\`\`\`
Input: s = "pwwkew"
Output: 3
\`\`\``,
    testCases: [
      { input: '["abcabcbb"]', expected: "3" },
      { input: '["bbbbb"]', expected: "1" },
      { input: '["pwwkew"]', expected: "3" },
      { input: '[""]', expected: "0" },
      { input: '["dvdf"]', expected: "3" }
    ],
    codeTemplates: {
      javascript: `/**
 * @param {string} s
 * @return {number}
 */
function lengthOfLongestSubstring(s) {
  // Your code here (sliding window!)
};`
    }
  },
  {
    number: 36,
    title: "Maximum Subarray",
    slug: "maximum-subarray",
    difficulty: "Easy",
    tags: ["Array", "Dynamic Programming", "Divide and Conquer"],
    description: `Given an integer array \`nums\`, find the subarray with the largest sum, and return its sum.

**Example 1:**
\`\`\`
Input: nums = [-2,1,-3,4,-1,2,1,-5,4]
Output: 6
Explanation: The subarray [4,-1,2,1] has the largest sum 6.
\`\`\`

**Example 2:**
\`\`\`
Input: nums = [1]
Output: 1
\`\`\``,
    testCases: [
      { input: "[[-2,1,-3,4,-1,2,1,-5,4]]", expected: "6" },
      { input: "[[1]]", expected: "1" },
      { input: "[[5,4,-1,7,8]]", expected: "23" },
      { input: "[[-1,-2,-3]]", expected: "-1" },
      { input: "[[0,0,0]]", expected: "0" }
    ],
    codeTemplates: {
      javascript: `/**
 * @param {number[]} nums
 * @return {number}
 */
function maxSubArray(nums) {
  // Kadane's algorithm!
};`
    }
  },
  {
    number: 37,
    title: "Majority Element",
    slug: "majority-element",
    difficulty: "Easy",
    tags: ["Array", "Hash Table", "Divide and Conquer", "Counting"],
    description: `Given an array \`nums\` of size \`n\`, return the majority element. The majority element is the element that appears more than \`⌊n / 2⌋\` times. You may assume that the majority element always exists in the array.

**Example 1:**
\`\`\`
Input: nums = [3,2,3]
Output: 3
\`\`\`

**Example 2:**
\`\`\`
Input: nums = [2,2,1,1,1,2,2]
Output: 2
\`\`\``,
    testCases: [
      { input: "[[3,2,3]]", expected: "3" },
      { input: "[[2,2,1,1,1,2,2]]", expected: "2" },
      { input: "[[1]]", expected: "1" },
      { input: "[[1,1,2]]", expected: "1" },
      { input: "[[6,5,5]]", expected: "5" }
    ],
    codeTemplates: {
      javascript: `/**
 * @param {number[]} nums
 * @return {number}
 */
function majorityElement(nums) {
  // Try Boyer-Moore Voting Algorithm!
};`
    }
  },
  {
    number: 38,
    title: "Fibonacci Number",
    slug: "fibonacci-number",
    difficulty: "Easy",
    tags: ["Math", "Dynamic Programming", "Recursion", "Memoization"],
    description: `The **Fibonacci numbers**, commonly denoted \`F(n)\` form a sequence, called the **Fibonacci sequence**, such that each number is the sum of the two preceding ones, starting from \`0\` and \`1\`.

F(0) = 0, F(1) = 1, F(n) = F(n - 1) + F(n - 2), for n > 1.

Given \`n\`, calculate \`F(n)\`.

**Example 1:**
\`\`\`
Input: n = 2
Output: 1
\`\`\`

**Example 2:**
\`\`\`
Input: n = 10
Output: 55
\`\`\``,
    testCases: [
      { input: "[2]", expected: "1" },
      { input: "[3]", expected: "2" },
      { input: "[10]", expected: "55" },
      { input: "[0]", expected: "0" },
      { input: "[1]", expected: "1" }
    ],
    codeTemplates: {
      javascript: `/**
 * @param {number} n
 * @return {number}
 */
function fib(n) {
  // Your code here
};`
    }
  },
  {
    number: 39,
    title: "N-th Tribonacci Number",
    slug: "n-th-tribonacci-number",
    difficulty: "Easy",
    tags: ["Math", "Dynamic Programming", "Memoization"],
    description: `The Tribonacci sequence T(n) is defined as follows: T(0) = 0, T(1) = 1, T(2) = 1, and T(n+3) = T(n) + T(n+1) + T(n+2) for n >= 0.

Given \`n\`, return the value of T(n).

**Example 1:**
\`\`\`
Input: n = 4
Output: 4
\`\`\`

**Example 2:**
\`\`\`
Input: n = 25
Output: 1389537
\`\`\``,
    testCases: [
      { input: "[4]", expected: "4" },
      { input: "[25]", expected: "1389537" },
      { input: "[0]", expected: "0" },
      { input: "[1]", expected: "1" },
      { input: "[2]", expected: "1" }
    ],
    codeTemplates: {
      javascript: `/**
 * @param {number} n
 * @return {number}
 */
function tribonacci(n) {
  // Your code here
};`
    }
  },
  {
    number: 40,
    title: "Count Odd Numbers in an Interval Range",
    slug: "count-odd-numbers-in-an-interval-range",
    difficulty: "Easy",
    tags: ["Math"],
    description: `Given two non-negative integers \`low\` and \`high\`. Return the count of odd numbers between \`low\` and \`high\` (inclusive).

**Example 1:**
\`\`\`
Input: low = 3, high = 7
Output: 3
Explanation: The odd numbers between 3 and 7 are [3,5,7].
\`\`\`

**Example 2:**
\`\`\`
Input: low = 8, high = 10
Output: 1
\`\`\``,
    testCases: [
      { input: "[3, 7]", expected: "3" },
      { input: "[8, 10]", expected: "1" },
      { input: "[0, 0]", expected: "0" },
      { input: "[1, 1]", expected: "1" },
      { input: "[0, 100]", expected: "50" }
    ],
    codeTemplates: {
      javascript: `/**
 * @param {number} low
 * @param {number} high
 * @return {number}
 */
function countOdds(low, high) {
  // Your code here
};`
    }
  },
  {
    number: 41,
    title: "Average Salary Excluding the Minimum and Maximum Salary",
    slug: "average-salary-excluding-min-max",
    difficulty: "Easy",
    tags: ["Array", "Sorting"],
    description: `You are given an array of unique integers \`salary\` where \`salary[i]\` is the salary of the \`ith\` employee.

Return the average salary of employees excluding the minimum and maximum salary. Answers within \`10^-5\` of the actual answer will be accepted.

**Example 1:**
\`\`\`
Input: salary = [4000,3000,1000,2000]
Output: 2500.00000
\`\`\``,
    testCases: [
      { input: "[[4000,3000,1000,2000]]", expected: "2500" },
      { input: "[[1000,2000,3000]]", expected: "2000" },
      { input: "[[6000,5000,4000,3000,2000,1000]]", expected: "3500" },
      { input: "[[8000,9000,2000,3000]]", expected: "5500" },
      { input: "[[48000,59000,99000,13000,78000]]", expected: "61666.66666666667" }
    ],
    codeTemplates: {
      javascript: `/**
 * @param {number[]} salary
 * @return {number}
 */
function average(salary) {
  // Your code here
};`
    }
  },
  {
    number: 42,
    title: "Richest Customer Wealth",
    slug: "richest-customer-wealth",
    difficulty: "Easy",
    tags: ["Array", "Matrix"],
    description: `You are given an \`m x n\` integer grid \`accounts\` where \`accounts[i][j]\` is the amount of money the \`ith\` customer has in the \`jth\` bank. Return the wealth that the richest customer has.

A customer's **wealth** is the sum of money they have in all their bank accounts. The richest customer is the customer that has the maximum wealth.

**Example 1:**
\`\`\`
Input: accounts = [[1,2,3],[3,2,1]]
Output: 6
\`\`\`

**Example 2:**
\`\`\`
Input: accounts = [[1,5],[7,3],[3,5]]
Output: 10
\`\`\``,
    testCases: [
      { input: "[[[1,2,3],[3,2,1]]]", expected: "6" },
      { input: "[[[1,5],[7,3],[3,5]]]", expected: "10" },
      { input: "[[[2,8,7],[7,1,3],[1,9,5]]]", expected: "17" },
      { input: "[[[1]]]", expected: "1" },
      { input: "[[[10,100],[200,30]]]", expected: "230" }
    ],
    codeTemplates: {
      javascript: `/**
 * @param {number[][]} accounts
 * @return {number}
 */
function maximumWealth(accounts) {
  // Your code here
};`
    }
  },
  {
    number: 43,
    title: "Number of Steps to Reduce a Number to Zero",
    slug: "number-of-steps-to-reduce-a-number-to-zero",
    difficulty: "Easy",
    tags: ["Math", "Bit Manipulation"],
    description: `Given an integer \`num\`, return the number of steps to reduce it to zero. In one step, if the current number is even, you have to divide it by \`2\`, otherwise, you have to subtract \`1\` from it.

**Example 1:**
\`\`\`
Input: num = 14
Output: 6
Explanation: Step 1) 14 is even; divide by 2 and obtain 7.
Step 2) 7 is odd; subtract 1 and obtain 6.
...
\`\`\``,
    testCases: [
      { input: "[14]", expected: "6" },
      { input: "[8]", expected: "4" },
      { input: "[123]", expected: "12" },
      { input: "[0]", expected: "0" },
      { input: "[1]", expected: "1" }
    ],
    codeTemplates: {
      javascript: `/**
 * @param {number} num
 * @return {number}
 */
function numberOfSteps(num) {
  // Your code here
};`
    }
  },
  {
    number: 44,
    title: "Kids With the Greatest Number of Candies",
    slug: "kids-with-the-greatest-number-of-candies",
    difficulty: "Easy",
    tags: ["Array"],
    description: `There are \`n\` kids with candies. You are given an integer array \`candies\`, where each \`candies[i]\` represents the number of candies the \`ith\` kid has, and an integer \`extraCandies\`, denoting the number of extra candies that you have.

Return a boolean array \`result\` of length \`n\`, where \`result[i]\` is \`true\` if, after giving the \`ith\` kid all the \`extraCandies\`, they will have the **greatest** number of candies among all the kids, or \`false\` otherwise.

**Example 1:**
\`\`\`
Input: candies = [2,3,5,1,3], extraCandies = 3
Output: [true,true,true,false,true]
\`\`\``,
    testCases: [
      { input: "[[2,3,5,1,3], 3]", expected: "[true,true,true,false,true]" },
      { input: "[[4,2,1,1,2], 1]", expected: "[true,false,false,false,false]" },
      { input: "[[12,1,12], 10]", expected: "[true,false,true]" },
      { input: "[[1], 5]", expected: "[true]" },
      { input: "[[1,2], 1]", expected: "[true,true]" }
    ],
    codeTemplates: {
      javascript: `/**
 * @param {number[]} candies
 * @param {number} extraCandies
 * @return {boolean[]}
 */
function kidsWithCandies(candies, extraCandies) {
  // Your code here
};`
    }
  },
  {
    number: 45,
    title: "Shuffle the Array",
    slug: "shuffle-the-array",
    difficulty: "Easy",
    tags: ["Array"],
    description: `Given the array \`nums\` consisting of \`2n\` elements in the form \`[x1,x2,...,xn,y1,y2,...,yn]\`, return the array in the form \`[x1,y1,x2,y2,...,xn,yn]\`.

**Example 1:**
\`\`\`
Input: nums = [2,5,1,3,4,7], n = 3
Output: [2,3,5,4,1,7]
\`\`\`

**Example 2:**
\`\`\`
Input: nums = [1,2,3,4,4,3,2,1], n = 4
Output: [1,4,2,3,3,2,4,1]
\`\`\``,
    testCases: [
      { input: "[[2,5,1,3,4,7], 3]", expected: "[2,3,5,4,1,7]" },
      { input: "[[1,2,3,4,4,3,2,1], 4]", expected: "[1,4,2,3,3,2,4,1]" },
      { input: "[[1,1,2,2], 2]", expected: "[1,2,1,2]" },
      { input: "[[1,2], 1]", expected: "[1,2]" },
      { input: "[[1,4,2,3,3,2,4,1], 4]", expected: "[1,3,4,2,2,4,3,1]" }
    ],
    codeTemplates: {
      javascript: `/**
 * @param {number[]} nums
 * @param {number} n
 * @return {number[]}
 */
function shuffle(nums, n) {
  // Your code here
};`
    }
  },
  {
    number: 46,
    title: "Count Items Matching a Rule",
    slug: "count-items-matching-a-rule",
    difficulty: "Easy",
    tags: ["Array", "String"],
    description: `You are given an array \`items\`, where each \`items[i] = [type_i, color_i, name_i]\` describes the type, color, and name of the \`ith\` item. You are also given a rule represented by two strings, \`ruleKey\` and \`ruleValue\`.

Return the number of items that match the given rule.

**Example 1:**
\`\`\`
Input: items = [["phone","blue","pixel"],["computer","silver","lenovo"],["phone","gold","iphone"]], ruleKey = "color", ruleValue = "silver"
Output: 1
\`\`\``,
    testCases: [
      { input: '[[["phone","blue","pixel"],["computer","silver","lenovo"],["phone","gold","iphone"]], "color", "silver"]', expected: "1" },
      { input: '[[["phone","blue","pixel"],["computer","silver","phone"],["phone","gold","iphone"]], "type", "phone"]', expected: "2" },
      { input: '[[["a","b","c"]], "type", "a"]', expected: "1" },
      { input: '[[["a","b","c"],["d","e","f"]], "name", "z"]', expected: "0" },
      { input: '[[["phone","blue","pixel"],["phone","blue","pixel"]], "color", "blue"]', expected: "2" }
    ],
    codeTemplates: {
      javascript: `/**
 * @param {string[][]} items
 * @param {string} ruleKey
 * @param {string} ruleValue
 * @return {number}
 */
function countMatches(items, ruleKey, ruleValue) {
  // ruleKey is "type", "color", or "name" -> index 0, 1, 2
  // Your code here
};`
    }
  },
  {
    number: 47,
    title: "Find the Difference",
    slug: "find-the-difference",
    difficulty: "Easy",
    tags: ["Hash Table", "String", "Bit Manipulation", "Sorting"],
    description: `You are given two strings \`s\` and \`t\`. String \`t\` is generated by random shuffling string \`s\` and then add one more letter at a random position. Return the letter that was added to \`t\`.

**Example 1:**
\`\`\`
Input: s = "abcd", t = "abcde"
Output: "e"
\`\`\`

**Example 2:**
\`\`\`
Input: s = "", t = "y"
Output: "y"
\`\`\``,
    testCases: [
      { input: '["abcd", "abcde"]', expected: '"e"' },
      { input: '["", "y"]', expected: '"y"' },
      { input: '["a", "aa"]', expected: '"a"' },
      { input: '["ae", "aea"]', expected: '"a"' },
      { input: '["xyz", "xyza"]', expected: '"a"' }
    ],
    codeTemplates: {
      javascript: `/**
 * @param {string} s
 * @param {string} t
 * @return {character}
 */
function findTheDifference(s, t) {
  // Your code here
};`
    }
  },
  {
    number: 48,
    title: "Is Subsequence",
    slug: "is-subsequence",
    difficulty: "Easy",
    tags: ["Two Pointers", "String", "Dynamic Programming"],
    description: `Given two strings \`s\` and \`t\`, return \`true\` if \`s\` is a **subsequence** of \`t\`, or \`false\` otherwise.

A **subsequence** of a string is a new string that is formed from the original string by deleting some (can be none) of the characters without disturbing the relative positions.

**Example 1:**
\`\`\`
Input: s = "abc", t = "ahbgdc"
Output: true
\`\`\`

**Example 2:**
\`\`\`
Input: s = "axc", t = "ahbgdc"
Output: false
\`\`\``,
    testCases: [
      { input: '["abc", "ahbgdc"]', expected: "true" },
      { input: '["axc", "ahbgdc"]', expected: "false" },
      { input: '["", "ahbgdc"]', expected: "true" },
      { input: '["b", "abc"]', expected: "true" },
      { input: '["ace", "abcde"]', expected: "true" }
    ],
    codeTemplates: {
      javascript: `/**
 * @param {string} s
 * @param {string} t
 * @return {boolean}
 */
function isSubsequence(s, t) {
  // Your code here
};`
    }
  },
  {
    number: 49,
    title: "Count the Number of Consistent Strings",
    slug: "count-the-number-of-consistent-strings",
    difficulty: "Easy",
    tags: ["Array", "Hash Table", "String", "Bit Manipulation", "Counting"],
    description: `You are given a string \`allowed\` consisting of distinct characters and an array of strings \`words\`. A string is **consistent** if all characters in the string appear in the string \`allowed\`.

Return the number of consistent strings in the array \`words\`.

**Example 1:**
\`\`\`
Input: allowed = "ab", words = ["ad","bd","aaab","baa","dadab"]
Output: 2
\`\`\`

**Example 2:**
\`\`\`
Input: allowed = "abc", words = ["a","b","c","ab","ac","bc","abc"]
Output: 7
\`\`\``,
    testCases: [
      { input: '["ab", ["ad","bd","aaab","baa","dadab"]]', expected: "2" },
      { input: '["abc", ["a","b","c","ab","ac","bc","abc"]]', expected: "7" },
      { input: '["cad", ["cc","acd","b","ba","bac","bad","ac","d"]]', expected: "4" },
      { input: '["a", ["a","b","c"]]', expected: "1" },
      { input: '["xyz", ["x","y","z","xyz","w"]]', expected: "4" }
    ],
    codeTemplates: {
      javascript: `/**
 * @param {string} allowed
 * @param {string[]} words
 * @return {number}
 */
function countConsistentStrings(allowed, words) {
  // Your code here
};`
    }
  },
  {
    number: 50,
    title: "Check if Two String Arrays are Equivalent",
    slug: "check-if-two-string-arrays-are-equivalent",
    difficulty: "Easy",
    tags: ["Array", "String"],
    description: `Given two string arrays \`word1\` and \`word2\`, return \`true\` if the two arrays represent the same string, and \`false\` otherwise.

A string is **represented** by an array if the array elements concatenated in order forms the string.

**Example 1:**
\`\`\`
Input: word1 = ["ab", "c"], word2 = ["a", "bc"]
Output: true
Explanation: word1 represents string "ab" + "c" -> "abc"
             word2 represents string "a" + "bc" -> "abc"
\`\`\`

**Example 2:**
\`\`\`
Input: word1 = ["a", "cb"], word2 = ["ab", "c"]
Output: false
\`\`\``,
    testCases: [
      { input: '[["ab","c"],["a","bc"]]', expected: "true" },
      { input: '[["a","cb"],["ab","c"]]', expected: "false" },
      { input: '[["abc","d","defg"],["abcddefg"]]', expected: "true" },
      { input: '[["a"],["a"]]', expected: "true" },
      { input: '[["hello","world"],["helloworld"]]', expected: "true" }
    ],
    codeTemplates: {
      javascript: `/**
 * @param {string[]} word1
 * @param {string[]} word2
 * @return {boolean}
 */
function arrayStringsAreEqual(word1, word2) {
  // Your code here
};`
    }
  }
];

async function seed() {
  try {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/leetcode_platform');
    console.log('✅ Connected to MongoDB');

    await Problem.deleteMany({});
    console.log('🗑️  Cleared existing problems');

    const inserted = await Problem.insertMany(problems);
    console.log(`✅ Inserted ${inserted.length} problems`);

    mongoose.disconnect();
    console.log('🎉 Seed complete!');
  } catch (err) {
    console.error('❌ Seed error:', err);
    process.exit(1);
  }
}

seed();
