"""Vetted multi-language challenge bank with comparable-but-different matched pairs.

Every pair_group_id contains an 'ai_assisted' and an 'independent' challenge sharing the exact
same skill_tags, language, and difficulty while differing in surface domain, identifiers, and test data.
"""

from __future__ import annotations

from typing import Any

VETTED_CHALLENGES: list[dict[str, Any]] = [
    # =========================================================================
    # PYTHON - BEGINNER PAIR 1 (lists, loops, conditionals)
    # =========================================================================
    {
        "id": "chl-py-beg-1-ai",
        "title": "Valid Sensor Readings Filter",
        "language": "python",
        "difficulty": "beginner",
        "pair_group_id": "pair-py-beg-1",
        "variant_role": "ai_assisted",
        "statement": (
            "Write a function `filter_readings(readings)` that takes a list of integer sensor readings "
            "and returns a new list containing only non-negative even numbers, preserving their original order."
        ),
        "constraints": [
            "0 <= len(readings) <= 1000",
            "-10^5 <= readings[i] <= 10^5",
            "Do not mutate the input list in place; return a new list.",
        ],
        "starter_code": (
            "def filter_readings(readings: list[int]) -> list[int]:\n"
            "    # Return non-negative even integers in original order\n"
            "    return []\n"
        ),
        "tests": [
            {
                "id": "t1",
                "name": "mixed_values",
                "input_display": "[-4, -2, 0, 3, 4, 7, 8]",
                "expected_display": "[0, 4, 8]",
                "call": "filter_readings([-4, -2, 0, 3, 4, 7, 8])",
                "expected": [0, 4, 8],
            },
            {
                "id": "t2",
                "name": "empty_list",
                "input_display": "[]",
                "expected_display": "[]",
                "call": "filter_readings([])",
                "expected": [],
            },
            {
                "id": "t3",
                "name": "all_odd_or_negative",
                "input_display": "[-10, -1, 1, 5, 9]",
                "expected_display": "[]",
                "call": "filter_readings([-10, -1, 1, 5, 9])",
                "expected": [],
            },
        ],
        "rubric_concepts": [
            "iterate",
            "non-negative",
            "even",
            "modulo",
            "new list",
            "O(n)",
            "order",
        ],
        "skill_tags": ["lists", "loops", "conditionals"],
        "source_mode": "vetted_bank",
    },
    {
        "id": "chl-py-beg-1-ind",
        "title": "Qualifying Bonus Scores Extractor",
        "language": "python",
        "difficulty": "beginner",
        "pair_group_id": "pair-py-beg-1",
        "variant_role": "independent",
        "statement": (
            "Write a function `extract_qualifying(scores)` that takes a list of integer quiz scores "
            "and returns a new list of positive scores divisible by 5 (strictly > 0 and % 5 == 0), preserving order."
        ),
        "constraints": [
            "0 <= len(scores) <= 1000",
            "-10^4 <= scores[i] <= 10^4",
            "Zero and negative numbers must be excluded.",
        ],
        "starter_code": (
            "def extract_qualifying(scores: list[int]) -> list[int]:\n"
            "    # Return strictly positive scores divisible by 5\n"
            "    return []\n"
        ),
        "tests": [
            {
                "id": "t1",
                "name": "standard_mix",
                "input_display": "[-5, 0, 5, 12, 15, 22, 30]",
                "expected_display": "[5, 15, 30]",
                "call": "extract_qualifying([-5, 0, 5, 12, 15, 22, 30])",
                "expected": [5, 15, 30],
            },
            {
                "id": "t2",
                "name": "empty_scores",
                "input_display": "[]",
                "expected_display": "[]",
                "call": "extract_qualifying([])",
                "expected": [],
            },
            {
                "id": "t3",
                "name": "boundary_zero_and_negatives",
                "input_display": "[0, -10, -25, 3, 25]",
                "expected_display": "[25]",
                "call": "extract_qualifying([0, -10, -25, 3, 25])",
                "expected": [25],
            },
        ],
        "rubric_concepts": [
            "iterate",
            "positive",
            "divisible",
            "modulo",
            "new list",
            "O(n)",
            "order",
        ],
        "skill_tags": ["lists", "loops", "conditionals"],
        "source_mode": "vetted_bank",
    },

    # =========================================================================
    # PYTHON - INTERMEDIATE PAIR 1 (hash_maps, arrays, complexity)
    # =========================================================================
    {
        "id": "chl-py-int-1-ai",
        "title": "Pair Target Budget Matcher",
        "language": "python",
        "difficulty": "intermediate",
        "pair_group_id": "pair-py-int-1",
        "variant_role": "ai_assisted",
        "statement": (
            "Given a list of integer item prices `prices` and an integer `budget`, write `find_pair_indices(prices, budget)` "
            "returning the `[i, j]` index pair (`i < j`) of the first two items whose prices sum to `budget`. "
            "Return `[]` if no valid pair exists."
        ),
        "constraints": [
            "0 <= len(prices) <= 10^5",
            "Target O(n) average time using a dictionary/hash map.",
            "Do not reuse the same index twice.",
        ],
        "starter_code": (
            "def find_pair_indices(prices: list[int], budget: int) -> list[int]:\n"
            "    # Return [i, j] with i < j where prices[i] + prices[j] == budget\n"
            "    return []\n"
        ),
        "tests": [
            {
                "id": "t1",
                "name": "basic_pair",
                "input_display": "([10, 25, 15, 30], 40)",
                "expected_display": "[0, 3]",
                "call": "find_pair_indices([10, 25, 15, 30], 40)",
                "expected": [0, 3],
            },
            {
                "id": "t2",
                "name": "duplicate_values",
                "input_display": "([7, 3, 7], 14)",
                "expected_display": "[0, 2]",
                "call": "find_pair_indices([7, 3, 7], 14)",
                "expected": [0, 2],
            },
            {
                "id": "t3",
                "name": "no_match_or_single",
                "input_display": "([5], 10)",
                "expected_display": "[]",
                "call": "find_pair_indices([5], 10)",
                "expected": [],
            },
        ],
        "rubric_concepts": [
            "dictionary",
            "hash map",
            "complement",
            "O(n)",
            "index",
            "duplicate",
            "space",
        ],
        "skill_tags": ["hash_maps", "arrays", "time_complexity"],
        "source_mode": "vetted_bank",
    },
    {
        "id": "chl-py-int-1-ind",
        "title": "First Repeated Telemetry Code",
        "language": "python",
        "difficulty": "intermediate",
        "pair_group_id": "pair-py-int-1",
        "variant_role": "independent",
        "statement": (
            "Write `first_duplicate_pair(codes, target_diff)` that given integer `codes` and integer `target_diff`, "
            "finds the earliest `[i, j]` (`i < j`) where `codes[j] - codes[i] == target_diff` (or equivalently `codes[i] == codes[j] - target_diff`). "
            "Return `[]` if none exists."
        ),
        "constraints": [
            "0 <= len(codes) <= 10^5",
            "Aim for O(n) average time with a hash map storing earliest seen index.",
            "Return the pair with the smallest second index j.",
        ],
        "starter_code": (
            "def first_duplicate_pair(codes: list[int], target_diff: int) -> list[int]:\n"
            "    # Return earliest [i, j] with i < j where codes[j] - codes[i] == target_diff\n"
            "    return []\n"
        ),
        "tests": [
            {
                "id": "t1",
                "name": "standard_diff",
                "input_display": "([4, 9, 2, 14], 5)",
                "expected_display": "[0, 1]",
                "call": "first_duplicate_pair([4, 9, 2, 14], 5)",
                "expected": [0, 1],
            },
            {
                "id": "t2",
                "name": "zero_diff_repeat",
                "input_display": "([8, 3, 5, 3], 0)",
                "expected_display": "[1, 3]",
                "call": "first_duplicate_pair([8, 3, 5, 3], 0)",
                "expected": [1, 3],
            },
            {
                "id": "t3",
                "name": "empty_or_missing",
                "input_display": "([1, 2, 3], 10)",
                "expected_display": "[]",
                "call": "first_duplicate_pair([1, 2, 3], 10)",
                "expected": [],
            },
        ],
        "rubric_concepts": [
            "hash map",
            "dictionary",
            "lookup",
            "O(n)",
            "earliest index",
            "difference",
            "edge case",
        ],
        "skill_tags": ["hash_maps", "arrays", "time_complexity"],
        "source_mode": "vetted_bank",
    },

    # =========================================================================
    # PYTHON - ADVANCED PAIR 1 (sliding_window, algorithms)
    # =========================================================================
    {
        "id": "chl-py-adv-1-ai",
        "title": "Longest Unique Bandwidth Window",
        "language": "python",
        "difficulty": "advanced",
        "pair_group_id": "pair-py-adv-1",
        "variant_role": "ai_assisted",
        "statement": (
            "Write `longest_unique_window(stream)` that returns the length of the longest contiguous sublist "
            "in `stream` containing only distinct integer channel IDs."
        ),
        "constraints": [
            "0 <= len(stream) <= 10^5",
            "O(n) time complexity using sliding window and last-seen index map.",
        ],
        "starter_code": (
            "def longest_unique_window(stream: list[int]) -> int:\n"
            "    return 0\n"
        ),
        "tests": [
            {
                "id": "t1",
                "name": "overlapping_repeats",
                "input_display": "[1, 2, 3, 2, 4, 5, 1]",
                "expected_display": "5",
                "call": "longest_unique_window([1, 2, 3, 2, 4, 5, 1])",
                "expected": 5,
            },
            {
                "id": "t2",
                "name": "all_identical",
                "input_display": "[9, 9, 9]",
                "expected_display": "1",
                "call": "longest_unique_window([9, 9, 9])",
                "expected": 1,
            },
            {
                "id": "t3",
                "name": "empty_stream",
                "input_display": "[]",
                "expected_display": "0",
                "call": "longest_unique_window([])",
                "expected": 0,
            },
        ],
        "rubric_concepts": [
            "sliding window",
            "two pointers",
            "last seen",
            "hash map",
            "O(n)",
            "left boundary",
        ],
        "skill_tags": ["sliding_window", "hash_maps", "time_complexity"],
        "source_mode": "vetted_bank",
    },
    {
        "id": "chl-py-adv-1-ind",
        "title": "Max Distinct Packet Run",
        "language": "python",
        "difficulty": "advanced",
        "pair_group_id": "pair-py-adv-1",
        "variant_role": "independent",
        "statement": (
            "Write `max_distinct_run(packets)` that takes a string `packets` of characters and returns "
            "the length of the longest contiguous substring with no repeated characters."
        ),
        "constraints": [
            "0 <= len(packets) <= 10^5",
            "Must handle empty strings and non-decreasing left pointer updates.",
        ],
        "starter_code": (
            "def max_distinct_run(packets: str) -> int:\n"
            "    return 0\n"
        ),
        "tests": [
            {
                "id": "t1",
                "name": "mixed_chars",
                "input_display": "'abcbdeaf'",
                "expected_display": "6",
                "call": "max_distinct_run('abcbdeaf')",
                "expected": 6,
            },
            {
                "id": "t2",
                "name": "single_repeated",
                "input_display": "'zzzz'",
                "expected_display": "1",
                "call": "max_distinct_run('zzzz')",
                "expected": 1,
            },
            {
                "id": "t3",
                "name": "empty_string",
                "input_display": "''",
                "expected_display": "0",
                "call": "max_distinct_run('')",
                "expected": 0,
            },
        ],
        "rubric_concepts": [
            "sliding window",
            "two pointers",
            "dictionary",
            "O(n)",
            "max",
            "left pointer",
        ],
        "skill_tags": ["sliding_window", "hash_maps", "time_complexity"],
        "source_mode": "vetted_bank",
    },

    # =========================================================================
    # JAVA - INTERMEDIATE PAIR 1 (arrays, loops, conditionals)
    # =========================================================================
    {
        "id": "chl-java-int-1-ai",
        "title": "Warehouse Stock Threshold Counter (Java)",
        "language": "java",
        "difficulty": "intermediate",
        "pair_group_id": "pair-java-int-1",
        "variant_role": "ai_assisted",
        "statement": (
            "Implement `public static int countAbove(int[] levels, int threshold)` inside `public class Solution` "
            "to return how many elements in `levels` are strictly greater than `threshold`."
        ),
        "constraints": [
            "levels may be empty (length 0)",
            "O(n) time, O(1) extra space",
        ],
        "starter_code": (
            "public class Solution {\n"
            "    public static int countAbove(int[] levels, int threshold) {\n"
            "        // Write your solution here\n"
            "        return 0;\n"
            "    }\n"
            "}\n"
        ),
        "tests": [
            {
                "id": "t1",
                "name": "standard_levels",
                "input_display": "{2, 8, 5, 10}, threshold=5",
                "expected_display": "2",
                "driver_call": "System.out.println(Solution.countAbove(new int[]{2, 8, 5, 10}, 5));",
                "expected": "2",
            },
            {
                "id": "t2",
                "name": "empty_array",
                "input_display": "{}, threshold=0",
                "expected_display": "0",
                "driver_call": "System.out.println(Solution.countAbove(new int[]{}, 0));",
                "expected": "0",
            },
        ],
        "rubric_concepts": ["loop", "strictly greater", "counter", "O(n)", "O(1) space"],
        "skill_tags": ["arrays", "loops", "conditionals"],
        "source_mode": "vetted_bank",
    },
    {
        "id": "chl-java-int-1-ind",
        "title": "Library Seat Occupancy Filter (Java)",
        "language": "java",
        "difficulty": "intermediate",
        "pair_group_id": "pair-java-int-1",
        "variant_role": "independent",
        "statement": (
            "Implement `public static int sumBelow(int[] durations, int cap)` inside `public class Solution` "
            "to return the sum of all durations strictly less than `cap`."
        ),
        "constraints": [
            "durations may be empty",
            "O(n) time, O(1) extra space",
        ],
        "starter_code": (
            "public class Solution {\n"
            "    public static int sumBelow(int[] durations, int cap) {\n"
            "        // Write your solution here\n"
            "        return 0;\n"
            "    }\n"
            "}\n"
        ),
        "tests": [
            {
                "id": "t1",
                "name": "mixed_durations",
                "input_display": "{15, 45, 20, 60}, cap=30",
                "expected_display": "35",
                "driver_call": "System.out.println(Solution.sumBelow(new int[]{15, 45, 20, 60}, 30));",
                "expected": "35",
            },
            {
                "id": "t2",
                "name": "none_below",
                "input_display": "{50, 70}, cap=50",
                "expected_display": "0",
                "driver_call": "System.out.println(Solution.sumBelow(new int[]{50, 70}, 50));",
                "expected": "0",
            },
        ],
        "rubric_concepts": ["accumulator", "loop", "strictly less", "O(n)", "O(1)"],
        "skill_tags": ["arrays", "loops", "conditionals"],
        "source_mode": "vetted_bank",
    },

    # =========================================================================
    # C - INTERMEDIATE PAIR 1 (arrays, greedy / state tracking)
    # =========================================================================
    {
        "id": "chl-c-int-1-ai",
        "title": "Peak Energy Gain (C)",
        "language": "c",
        "difficulty": "intermediate",
        "pair_group_id": "pair-c-int-1",
        "variant_role": "ai_assisted",
        "statement": (
            "Implement `int max_gain(const int *vals, int n)` returning the maximum `vals[j] - vals[i]` "
            "for `0 <= i < j < n`. If no positive gain exists or `n < 2`, return `0`."
        ),
        "constraints": ["0 <= n <= 10^5", "Must run in O(n) single pass."],
        "starter_code": (
            "int max_gain(const int *vals, int n) {\n"
            "    // Track running minimum and best gain\n"
            "    return 0;\n"
            "}\n"
        ),
        "tests": [
            {
                "id": "t1",
                "name": "increasing_peak",
                "input_display": "{7, 1, 5, 3, 6, 4}",
                "expected_display": "5",
                "c_main_body": "int a[] = {7, 1, 5, 3, 6, 4}; printf(\"%d\", max_gain(a, 6));",
                "expected": "5",
            },
            {
                "id": "t2",
                "name": "monotone_down",
                "input_display": "{9, 5, 2}",
                "expected_display": "0",
                "c_main_body": "int a[] = {9, 5, 2}; printf(\"%d\", max_gain(a, 3));",
                "expected": "0",
            },
        ],
        "rubric_concepts": ["running minimum", "single pass", "O(n)", "boundary", "n < 2"],
        "skill_tags": ["arrays", "greedy", "time_complexity"],
        "source_mode": "vetted_bank",
    },
    {
        "id": "chl-c-int-1-ind",
        "title": "Signal Maximum Drop (C)",
        "language": "c",
        "difficulty": "intermediate",
        "pair_group_id": "pair-c-int-1",
        "variant_role": "independent",
        "statement": (
            "Implement `int max_drop(const int *signal, int n)` returning the largest drop `signal[i] - signal[j]` "
            "for `0 <= i < j < n`. Return `0` if `n < 2` or the signal never drops."
        ),
        "constraints": ["0 <= n <= 10^5", "Single-pass O(n) time, O(1) space."],
        "starter_code": (
            "int max_drop(const int *signal, int n) {\n"
            "    // Track running maximum seen so far\n"
            "    return 0;\n"
            "}\n"
        ),
        "tests": [
            {
                "id": "t1",
                "name": "peak_then_dip",
                "input_display": "{2, 10, 4, 8, 1}",
                "expected_display": "9",
                "c_main_body": "int s[] = {2, 10, 4, 8, 1}; printf(\"%d\", max_drop(s, 5));",
                "expected": "9",
            },
            {
                "id": "t2",
                "name": "monotone_up",
                "input_display": "{1, 3, 6}",
                "expected_display": "0",
                "c_main_body": "int s[] = {1, 3, 6}; printf(\"%d\", max_drop(s, 3));",
                "expected": "0",
            },
        ],
        "rubric_concepts": ["running maximum", "single pass", "O(n)", "O(1) space", "n < 2"],
        "skill_tags": ["arrays", "greedy", "time_complexity"],
        "source_mode": "vetted_bank",
    },

    # =========================================================================
    # C++ - INTERMEDIATE PAIR 1 (arrays, hash_maps / sets)
    # =========================================================================
    {
        "id": "chl-cpp-int-1-ai",
        "title": "Distinct Packet Count (C++)",
        "language": "cpp",
        "difficulty": "intermediate",
        "pair_group_id": "pair-cpp-int-1",
        "variant_role": "ai_assisted",
        "statement": (
            "Write `int count_distinct_packets(const std::vector<int>& ids)` returning the count of unique packet IDs."
        ),
        "constraints": ["0 <= ids.size() <= 10^5", "Use std::unordered_set for O(n) expected time."],
        "starter_code": (
            "#include <vector>\n"
            "#include <unordered_set>\n\n"
            "int count_distinct_packets(const std::vector<int>& ids) {\n"
            "    return 0;\n"
            "}\n"
        ),
        "tests": [
            {
                "id": "t1",
                "name": "with_duplicates",
                "input_display": "{4, 2, 4, 7, 2, 9}",
                "expected_display": "4",
                "cpp_main_body": "std::cout << count_distinct_packets({4, 2, 4, 7, 2, 9});",
                "expected": "4",
            },
            {
                "id": "t2",
                "name": "empty_vec",
                "input_display": "{}",
                "expected_display": "0",
                "cpp_main_body": "std::cout << count_distinct_packets({});",
                "expected": "0",
            },
        ],
        "rubric_concepts": ["unordered_set", "hash", "unique", "O(n)", "size"],
        "skill_tags": ["hash_maps", "arrays", "time_complexity"],
        "source_mode": "vetted_bank",
    },
    {
        "id": "chl-cpp-int-1-ind",
        "title": "Majority Threshold Element Check (C++)",
        "language": "cpp",
        "difficulty": "intermediate",
        "pair_group_id": "pair-cpp-int-1",
        "variant_role": "independent",
        "statement": (
            "Write `int most_frequent_count(const std::vector<int>& events)` returning the highest occurrence count "
            "of any single event ID in `events` (0 if empty)."
        ),
        "constraints": ["0 <= events.size() <= 10^5", "Use std::unordered_map for O(n) expected time."],
        "starter_code": (
            "#include <vector>\n"
            "#include <unordered_map>\n\n"
            "int most_frequent_count(const std::vector<int>& events) {\n"
            "    return 0;\n"
            "}\n"
        ),
        "tests": [
            {
                "id": "t1",
                "name": "repeated_event",
                "input_display": "{3, 1, 3, 2, 3, 1}",
                "expected_display": "3",
                "cpp_main_body": "std::cout << most_frequent_count({3, 1, 3, 2, 3, 1});",
                "expected": "3",
            },
            {
                "id": "t2",
                "name": "empty_events",
                "input_display": "{}",
                "expected_display": "0",
                "cpp_main_body": "std::cout << most_frequent_count({});",
                "expected": "0",
            },
        ],
        "rubric_concepts": ["unordered_map", "frequency", "maximum", "O(n)", "empty"],
        "skill_tags": ["hash_maps", "arrays", "time_complexity"],
        "source_mode": "vetted_bank",
    },

    # =========================================================================
    # SQL - INTERMEDIATE PAIR 1 (aggregation, group_by, filtering)
    # =========================================================================
    {
        "id": "chl-sql-int-1-ai",
        "title": "High-Spend Engineering Departments (SQL)",
        "language": "sql",
        "difficulty": "intermediate",
        "pair_group_id": "pair-sql-int-1",
        "variant_role": "ai_assisted",
        "statement": (
            "Given table `employees(id INT, dept TEXT, salary INT)`, write a SQL query returning "
            "`dept` and `ROUND(AVG(salary), 1) AS avg_sal` for departments whose average salary is > 80000, "
            "ordered by `avg_sal` DESC."
        ),
        "constraints": ["Return columns: dept, avg_sal", "Use GROUP BY and HAVING"],
        "starter_code": (
            "SELECT dept, ROUND(AVG(salary), 1) AS avg_sal\n"
            "FROM employees\n"
            "-- Filter groups with HAVING and sort DESC\n"
        ),
        "tests": [
            {
                "id": "t1",
                "name": "dept_aggregation",
                "input_display": "employees(5 rows across ML, Core, Support)",
                "expected_display": "[['ML', 95000.0], ['Core', 85000.0]]",
                "setup_sql": (
                    "CREATE TABLE employees (id INT, dept TEXT, salary INT);"
                    "INSERT INTO employees VALUES "
                    "(1,'ML',90000),(2,'ML',100000),(3,'Core',85000),(4,'Support',60000),(5,'Support',62000);"
                ),
                "expected": [["ML", 95000.0], ["Core", 85000.0]],
            }
        ],
        "rubric_concepts": ["GROUP BY", "HAVING", "AVG", "ORDER BY", "aggregation"],
        "skill_tags": ["sql_aggregation", "filtering", "joins_grouping"],
        "source_mode": "vetted_bank",
    },
    {
        "id": "chl-sql-int-1-ind",
        "title": "Active High-Volume Course Categories (SQL)",
        "language": "sql",
        "difficulty": "intermediate",
        "pair_group_id": "pair-sql-int-1",
        "variant_role": "independent",
        "statement": (
            "Given table `enrollments(id INT, category TEXT, score INT)`, write a SQL query returning "
            "`category` and `COUNT(*) AS total_students` for categories with at least 2 students having `score >= 70`, "
            "ordered by `total_students` DESC, `category` ASC."
        ),
        "constraints": ["Filter rows before grouping using WHERE score >= 70", "Use GROUP BY and HAVING COUNT(*) >= 2"],
        "starter_code": (
            "SELECT category, COUNT(*) AS total_students\n"
            "FROM enrollments\n"
            "-- Filter passing scores, group by category, apply HAVING\n"
        ),
        "tests": [
            {
                "id": "t1",
                "name": "category_counts",
                "input_display": "enrollments(6 rows across Systems, AI, Web)",
                "expected_display": "[['AI', 3], ['Systems', 2]]",
                "setup_sql": (
                    "CREATE TABLE enrollments (id INT, category TEXT, score INT);"
                    "INSERT INTO enrollments VALUES "
                    "(1,'AI',82),(2,'AI',91),(3,'AI',75),(4,'Systems',88),(5,'Systems',70),(6,'Web',95);"
                ),
                "expected": [["AI", 3], ["Systems", 2]],
            }
        ],
        "rubric_concepts": ["WHERE", "GROUP BY", "HAVING", "COUNT", "ORDER BY"],
        "skill_tags": ["sql_aggregation", "filtering", "joins_grouping"],
        "source_mode": "vetted_bank",
    },
]


def get_challenge_by_id(challenge_id: str) -> dict[str, Any] | None:
    for c in VETTED_CHALLENGES:
        if c["id"] == challenge_id:
            return c
    return None


def find_comparable_challenge(
    language: str,
    difficulty: str,
    variant_role: str,
    pair_group_id: str | None = None,
) -> dict[str, Any]:
    if pair_group_id:
        for c in VETTED_CHALLENGES:
            if c["pair_group_id"] == pair_group_id and c["variant_role"] == variant_role:
                return c

    for c in VETTED_CHALLENGES:
        if c["language"] == language and c["difficulty"] == difficulty and c["variant_role"] == variant_role:
            return c

    for c in VETTED_CHALLENGES:
        if c["language"] == language and c["variant_role"] == variant_role:
            return c

    for c in VETTED_CHALLENGES:
        if c["variant_role"] == variant_role:
            return c

    return VETTED_CHALLENGES[0]
