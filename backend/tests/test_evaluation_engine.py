"""Unit & integration tests for SKILLPROOF 2.0 Hybrid Evaluation Engine, Sandbox, BKT, and Gap Guardrails."""

from __future__ import annotations

import os
import sys
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

BACKEND_DIR = Path(__file__).resolve().parents[1]
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

# Use isolated test DB
TEST_DB = BACKEND_DIR / "test_skillproof.db"
os.environ["DATABASE_URL"] = f"sqlite:///{TEST_DB.as_posix()}"

from app.challenge_bank import VETTED_CHALLENGES, get_challenge_by_id  # noqa: E402
from app.main import app  # noqa: E402
from app.services.bkt import bkt_step  # noqa: E402
from app.services.evaluator import (  # noqa: E402
    evaluate_code_score,
    evaluate_explanation_rubric,
    evaluate_overall_assessment,
)
from app.services.sandbox import run_code_against_tests  # noqa: E402
from app.services.skill_intelligence import evaluate_gap_status  # noqa: E402


@pytest.fixture(scope="module")
def client():
    if TEST_DB.exists():
        TEST_DB.unlink()
    with TestClient(app) as c:
        yield c
    if TEST_DB.exists():
        TEST_DB.unlink()


def test_python_sandbox_execution():
    chl = get_challenge_by_id("chl-py-beg-1-ai")
    assert chl is not None
    good_code = (
        "def filter_readings(readings: list[int]) -> list[int]:\n"
        "    return [x for x in readings if x >= 0 and x % 2 == 0]\n"
    )
    run = run_code_against_tests("python", good_code, chl["tests"])
    assert run["passed_tests"] == 3
    assert run["pass_rate"] == 100.0

    bad_code = "def filter_readings(readings):\n    return readings\n"
    bad_run = run_code_against_tests("python", bad_code, chl["tests"])
    assert bad_run["passed_tests"] < 3


def test_sql_sandbox_execution():
    chl = get_challenge_by_id("chl-sql-int-1-ai")
    assert chl is not None
    sql = (
        "SELECT dept, ROUND(AVG(salary), 1) AS avg_sal "
        "FROM employees GROUP BY dept HAVING AVG(salary) > 80000 ORDER BY avg_sal DESC"
    )
    run = run_code_against_tests("sql", sql, chl["tests"])
    assert run["passed_tests"] == 1
    assert run["pass_rate"] == 100.0


def test_c_cpp_java_sandbox_execution():
    # C
    c_chl = get_challenge_by_id("chl-c-int-1-ai")
    c_code = (
        "int max_gain(const int *vals, int n) {\n"
        "    if (n < 2) return 0;\n"
        "    int min_v = vals[0], best = 0;\n"
        "    for (int i = 1; i < n; i++) {\n"
        "        if (vals[i] - min_v > best) best = vals[i] - min_v;\n"
        "        if (vals[i] < min_v) min_v = vals[i];\n"
        "    }\n"
        "    return best;\n"
        "}\n"
    )
    c_run = run_code_against_tests("c", c_code, c_chl["tests"])
    assert c_run["passed_tests"] == 2

    # C++
    cpp_chl = get_challenge_by_id("chl-cpp-int-1-ai")
    cpp_code = (
        "#include <vector>\n#include <unordered_set>\n"
        "int count_distinct_packets(const std::vector<int>& ids) {\n"
        "    std::unordered_set<int> s(ids.begin(), ids.end());\n"
        "    return (int)s.size();\n"
        "}\n"
    )
    cpp_run = run_code_against_tests("cpp", cpp_code, cpp_chl["tests"])
    assert cpp_run["passed_tests"] == 2

    # Java
    java_chl = get_challenge_by_id("chl-java-int-1-ai")
    java_code = (
        "public class Solution {\n"
        "    public static int countAbove(int[] levels, int threshold) {\n"
        "        int c = 0;\n"
        "        for (int x : levels) if (x > threshold) c++;\n"
        "        return c;\n"
        "    }\n"
        "}\n"
    )
    java_run = run_code_against_tests("java", java_code, java_chl["tests"])
    assert java_run["passed_tests"] == 2


def test_score_contract_and_deterministic_rubric():
    fake_run = {"total_tests": 3, "passed_tests": 2, "pass_rate": 66.67, "compile_error": None}
    code_score = evaluate_code_score(fake_run)
    assert set(code_score.keys()) == {"value", "components", "explanation"}
    assert len(code_score["components"]) >= 2

    expl = evaluate_explanation_rubric(
        "We iterate through the list in O(n) time, check non-negative and even via modulo, and append to a new list preserving order.",
        ["iterate", "non-negative", "even", "modulo", "new list", "O(n)", "order"],
        code_pass_rate=66.67,
    )
    assert set(expl["score"].keys()) == {"value", "components", "explanation"}
    assert expl["concept_coverage"] > 80.0

    overall = evaluate_overall_assessment(code_score, expl["score"])
    assert set(overall.keys()) == {"value", "components", "explanation"}
    assert 0.0 <= overall["value"] <= 100.0


def test_bkt_updates_monotonically():
    p0 = 0.30
    p_up = bkt_step(p0, observed_correct=True)
    p_down = bkt_step(p0, observed_correct=False)
    assert p_up > p0
    assert p_down < p_up


def test_ethical_gap_guardrail_requires_three_pairs():
    two_pairs = [{"gap": 35.0}, {"gap": 40.0}]
    res2 = evaluate_gap_status(two_pairs)
    assert res2["sufficient_evidence"] is False
    assert res2["status_label"] == "insufficient_data"

    three_pairs = [{"gap": 30.0}, {"gap": 25.0}, {"gap": 28.0}]
    res3 = evaluate_gap_status(three_pairs)
    assert res3["sufficient_evidence"] is True
    assert res3["status_label"] == "significant_gap_observed"
    assert "AI-dependent" not in res3["display_message"]


def test_end_to_end_api_demo_flow(client: TestClient):
    # 1. Login as seeded student (Aarav starts with 2 matched pairs)
    login = client.post("/api/auth/login", json={"email": "student@skillproof.dev", "password": "skillproof2026"})
    assert login.status_code == 200
    token = login.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    dash_before = client.get("/api/dashboard", headers=headers).json()
    assert dash_before["gap_summary"]["matched_pairs_count"] == 2
    assert dash_before["gap_summary"]["sufficient_evidence"] is False

    # 2. Generate Python beginner AI-assisted challenge (validates JSON or falls back safely)
    gen_ai = client.post(
        "/api/ai/generate-challenge",
        headers=headers,
        json={"language": "python", "difficulty": "beginner", "variant_role": "ai_assisted"},
    )
    assert gen_ai.status_code == 200
    ai_chl = gen_ai.json()["challenge"]
    assert ai_chl["pair_group_id"] == "pair-py-beg-1"

    # 3. Submit AI-assisted attempt
    sub_ai = client.post(
        "/api/assessments/submit",
        headers=headers,
        json={
            "challenge_id": ai_chl["id"],
            "mode": "ai_assisted",
            "submitted_code": "def filter_readings(readings):\n    return [x for x in readings if x >= 0 and x % 2 == 0]\n",
            "explanation_text": "Iterate the list in O(n), check non-negative and even with modulo, return a new list in order.",
            "hints_used": 1,
            "ai_assist_count": 2,
            "duration_sec": 180,
        },
    )
    assert sub_ai.status_code == 200
    comp = sub_ai.json()["comparable_independent_challenge"]
    assert comp["id"] == "chl-py-beg-1-ind"

    # 4. Submit comparable independent Python challenge
    sub_ind = client.post(
        "/api/assessments/submit",
        headers=headers,
        json={
            "challenge_id": comp["id"],
            "mode": "independent",
            "submitted_code": "def extract_qualifying(scores):\n    return [s for s in scores if s > 0 and s % 5 == 0]\n",
            "explanation_text": "Iterate scores in O(n) and filter strictly positive numbers divisible by 5 via modulo into a new list.",
            "hints_used": 0,
            "ai_assist_count": 0,
            "duration_sec": 240,
        },
    )
    assert sub_ind.status_code == 200

    # 5. Dashboard now shows 3 matched pairs & sufficient evidence!
    dash_after = client.get("/api/dashboard", headers=headers).json()
    assert dash_after["gap_summary"]["matched_pairs_count"] == 3
    assert dash_after["gap_summary"]["sufficient_evidence"] is True

    # 6. Skill Passport & ML Metrics & Model Lab status
    passport = client.get("/api/passport", headers=headers).json()["passport"]
    assert passport["matched_pairs_count"] == 3
    assert passport["verification_code"].startswith("SP2-")

    ml_metrics = client.get("/api/ml/metrics").json()
    assert ml_metrics["data_source_tag"] == "synthetic — not real-world accuracy"

    lab = client.get("/api/model-lab/status").json()
    assert lab["model_info"]["mode"] in ("CONNECTED", "SIMULATED", "UNAVAILABLE")
