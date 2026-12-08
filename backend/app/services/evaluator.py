"""Hybrid Evaluation Engine (MiniMind is NOT the numeric scorer).

Scores are computed deterministically:
1. Code correctness: sandboxed test pass rate + compile/runtime cleanliness.
2. Explanation analysis: deterministic rubric (concept coverage, correctness alignment, clarity).
3. Overall capability score: weighted combination returning {value, components[], explanation}.
"""

from __future__ import annotations

import re
from typing import Any


REASONING_MARKERS = (
    "because",
    "therefore",
    "then",
    "first",
    "next",
    "complexity",
    "o(n)",
    "o(1)",
    "edge",
    "empty",
    "if",
    "loop",
    "iterate",
    "check",
    "return",
)


def evaluate_code_score(test_run: dict[str, Any]) -> dict[str, Any]:
    total = max(1, int(test_run.get("total_tests", 0)))
    passed = int(test_run.get("passed_tests", 0))
    pass_rate = round((passed / total) * 100.0, 2) if test_run.get("total_tests", 0) > 0 else 0.0
    compile_error = test_run.get("compile_error")
    runtime_stability = 0.0 if compile_error else (100.0 if passed > 0 else 40.0)

    # 90% deterministic test pass rate + 10% clean compilation/execution
    value = round(0.90 * pass_rate + 0.10 * runtime_stability, 2)
    components = [
        {
            "name": "Automated Test Pass Rate",
            "weight": 0.90,
            "raw_score": pass_rate,
            "weighted_contribution": round(0.90 * pass_rate, 2),
            "detail": f"{passed} of {test_run.get('total_tests', 0)} sandboxed test cases passed.",
        },
        {
            "name": "Compilation & Runtime Stability",
            "weight": 0.10,
            "raw_score": runtime_stability,
            "weighted_contribution": round(0.10 * runtime_stability, 2),
            "detail": f"Compile error: {compile_error}" if compile_error else "Compiled and executed within sandbox limits.",
        },
    ]
    explanation = (
        f"Code scored {value:.1f}/100 deterministically from {passed}/{test_run.get('total_tests', 0)} "
        f"sandboxed test cases ({'compile failure detected' if compile_error else 'clean execution'})."
    )
    return {
        "value": value,
        "components": components,
        "explanation": explanation,
    }


def evaluate_explanation_rubric(
    explanation_text: str,
    rubric_concepts: list[str],
    code_pass_rate: float | None = None,
) -> dict[str, Any]:
    text = (explanation_text or "").strip()
    lower = text.lower()
    words = re.findall(r"[a-zA-Z0-9_()+/\-]+", lower)
    word_count = len(words)

    if word_count == 0:
        empty_score = {
            "value": 0.0,
            "components": [
                {"name": "Concept Coverage", "weight": 0.50, "raw_score": 0.0, "weighted_contribution": 0.0, "detail": "No explanation provided."},
                {"name": "Correctness Alignment", "weight": 0.30, "raw_score": 0.0, "weighted_contribution": 0.0, "detail": "No reasoning provided."},
                {"name": "Clarity & Structure", "weight": 0.20, "raw_score": 0.0, "weighted_contribution": 0.0, "detail": "0 words."},
            ],
            "explanation": "No explanation was submitted (0/100 on deterministic rubric).",
        }
        return {
            "score": empty_score,
            "concept_coverage": 0.0,
            "correctness": 0.0,
            "clarity": 0.0,
            "covered_concepts": [],
            "missing_concepts": list(rubric_concepts),
            "follow_up_questions": [
                "Walk through the time complexity and core data structure of your approach.",
                "How does your solution handle empty or boundary inputs?",
            ],
        }

    concepts = rubric_concepts or ["loop", "condition", "O(n)", "edge case"]
    covered: list[str] = []
    missing: list[str] = []
    for concept in concepts:
        c_low = concept.lower()
        tokens = [t for t in re.split(r"[\s/_-]+", c_low) if len(t) > 1]
        if c_low in lower or (tokens and all(tok in lower for tok in tokens)):
            covered.append(concept)
        else:
            missing.append(concept)

    concept_cov = round((len(covered) / len(concepts)) * 100.0, 2)

    # Correctness alignment: rewards explicit complexity/boundary reasoning & penalizes overclaiming when code failed
    marker_hits = sum(1 for m in REASONING_MARKERS if m in lower)
    base_correctness = min(100.0, 35.0 + marker_hits * 11.0)
    if code_pass_rate is not None and code_pass_rate < 40.0 and ("all cases" in lower or "100%" in lower):
        base_correctness = max(20.0, base_correctness - 25.0)
    if code_pass_rate is not None:
        correctness = round(0.65 * base_correctness + 0.35 * code_pass_rate, 2)
    else:
        correctness = round(base_correctness, 2)

    # Clarity: rewards concise structured prose (20–120 words, multi-sentence or bullet markers)
    sentence_count = max(1, len([s for s in re.split(r"[.!?;\n]+", text) if s.strip()]))
    length_score = 100.0 if 20 <= word_count <= 140 else (word_count / 20.0 * 75.0 if word_count < 20 else 85.0)
    structure_bonus = 15.0 if sentence_count >= 2 else 0.0
    clarity = round(min(100.0, 0.85 * length_score + structure_bonus), 2)

    overall_val = round(0.50 * concept_cov + 0.30 * correctness + 0.20 * clarity, 2)
    score_obj = {
        "value": overall_val,
        "components": [
            {
                "name": "Concept Coverage",
                "weight": 0.50,
                "raw_score": concept_cov,
                "weighted_contribution": round(0.50 * concept_cov, 2),
                "detail": f"Matched {len(covered)}/{len(concepts)} rubric concepts ({', '.join(covered) if covered else 'none'}).",
            },
            {
                "name": "Correctness Alignment",
                "weight": 0.30,
                "raw_score": correctness,
                "weighted_contribution": round(0.30 * correctness, 2),
                "detail": f"Detected {marker_hits} causal/complexity reasoning markers.",
            },
            {
                "name": "Clarity & Structure",
                "weight": 0.20,
                "raw_score": clarity,
                "weighted_contribution": round(0.20 * clarity, 2),
                "detail": f"{word_count} words across {sentence_count} statement(s).",
            },
        ],
        "explanation": (
            f"Deterministic rubric scored explanation at {overall_val:.1f}/100: "
            f"covered {len(covered)}/{len(concepts)} expected concepts; "
            f"{'missing: ' + ', '.join(missing[:3]) if missing else 'all key concepts addressed'}."
        ),
    }

    follow_ups = []
    if missing:
        follow_ups.append(f"How does your solution incorporate '{missing[0]}'?")
    if len(missing) > 1:
        follow_ups.append(f"Can you explain the role of '{missing[1]}' and any boundary conditions?")
    if not follow_ups:
        follow_ups.append("What alternative trade-off would change time vs. space complexity here?")

    return {
        "score": score_obj,
        "concept_coverage": concept_cov,
        "correctness": correctness,
        "clarity": clarity,
        "covered_concepts": covered,
        "missing_concepts": missing,
        "follow_up_questions": follow_ups,
    }


def evaluate_overall_assessment(
    code_score_obj: dict[str, Any],
    explanation_score_obj: dict[str, Any],
) -> dict[str, Any]:
    c_val = float(code_score_obj["value"])
    e_val = float(explanation_score_obj["value"])
    overall_val = round(0.65 * c_val + 0.35 * e_val, 2)
    return {
        "value": overall_val,
        "components": [
            {
                "name": "Sandboxed Code Correctness",
                "weight": 0.65,
                "raw_score": c_val,
                "weighted_contribution": round(0.65 * c_val, 2),
                "detail": code_score_obj["explanation"],
            },
            {
                "name": "Deterministic Explanation Rubric",
                "weight": 0.35,
                "raw_score": e_val,
                "weighted_contribution": round(0.35 * e_val, 2),
                "detail": explanation_score_obj["explanation"],
            },
        ],
        "explanation": (
            f"Hybrid score {overall_val:.1f}/100 combines 65% automated test execution ({c_val:.1f}) "
            f"and 35% deterministic concept explanation rubric ({e_val:.1f}). MiniMind does not assign numeric scores."
        ),
    }
