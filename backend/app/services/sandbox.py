"""Sandboxed multi-language code execution engine (Python, Java, C, C++, SQL).

In local development, executes inside an isolated temporary directory via subprocess with
strict wall-clock timeouts and capped output. Production deployments should set
CODE_SANDBOX_DRIVER=piston or docker (see docs/DEPLOYMENT.md).
"""

from __future__ import annotations

import json
import os
import shutil
import sqlite3
import subprocess
import sys
import tempfile
import time
from pathlib import Path
from typing import Any

from app.config import settings

BLOCKED_PYTHON_TOKENS = (
    "import subprocess",
    "import shutil",
    "os.system",
    "os.popen",
    "os.remove",
    "os.unlink",
    "__import__('os')",
    '__import__("os")',
)


def _safe_env() -> dict[str, str]:
    env = {
        "PATH": os.environ.get("PATH", ""),
        "SYSTEMROOT": os.environ.get("SYSTEMROOT", ""),
        "TEMP": os.environ.get("TEMP", ""),
        "TMP": os.environ.get("TMP", ""),
        "PYTHONIOENCODING": "utf-8",
    }
    return {k: v for k, v in env.items() if v}


def _run_subprocess(cmd: list[str], cwd: Path, timeout: int) -> tuple[int, str, str, float, bool]:
    t0 = time.perf_counter()
    try:
        proc = subprocess.run(
            cmd,
            cwd=str(cwd),
            env=_safe_env(),
            capture_output=True,
            text=True,
            timeout=timeout,
        )
        elapsed_ms = round((time.perf_counter() - t0) * 1000.0, 2)
        return proc.returncode, proc.stdout[:16000], proc.stderr[:16000], elapsed_ms, False
    except subprocess.TimeoutExpired:
        elapsed_ms = round((time.perf_counter() - t0) * 1000.0, 2)
        return -1, "", f"Execution timed out after {timeout}s.", elapsed_ms, True


def run_code_against_tests(
    language: str,
    code: str,
    tests: list[dict[str, Any]],
) -> dict[str, Any]:
    lang = language.lower()
    timeout = settings.CODE_EXEC_TIMEOUT_SECONDS
    results: list[dict[str, Any]] = []

    if lang == "python":
        for tok in BLOCKED_PYTHON_TOKENS:
            if tok in code:
                return {
                    "language": lang,
                    "sandbox_driver": settings.CODE_SANDBOX_DRIVER,
                    "total_tests": len(tests),
                    "passed_tests": 0,
                    "pass_rate": 0.0,
                    "compile_error": f"Blocked restricted operation in sandbox: {tok}",
                    "tests": [
                        {
                            "test_id": t["id"],
                            "name": t["name"],
                            "passed": False,
                            "expected": t.get("expected_display", str(t.get("expected"))),
                            "actual": "Blocked by sandbox policy",
                            "stderr": f"Blocked token: {tok}",
                            "duration_ms": 0.0,
                        }
                        for t in tests
                    ],
                }

        with tempfile.TemporaryDirectory(prefix="sp_py_") as tmp:
            tmp_dir = Path(tmp)
            harness = (
                "import json, sys\n"
                + code
                + "\n\n"
                "def __sp_run():\n"
                "    expr = sys.argv[1]\n"
                "    val = eval(expr, globals())\n"
                "    print(json.dumps({'ok': True, 'result': val}))\n"
                "if __name__ == '__main__':\n"
                "    __sp_run()\n"
            )
            script = tmp_dir / "solution.py"
            script.write_text(harness, encoding="utf-8")

            for t in tests:
                call_expr = t.get("call", "")
                rc, stdout, stderr, dur, timed_out = _run_subprocess(
                    [sys.executable, str(script), call_expr], tmp_dir, timeout
                )
                expected = t.get("expected")
                actual: Any = None
                passed = False
                if not timed_out and rc == 0 and stdout.strip():
                    try:
                        parsed = json.loads(stdout.strip().splitlines()[-1])
                        actual = parsed.get("result")
                        passed = actual == expected
                    except json.JSONDecodeError:
                        actual = stdout.strip()
                else:
                    actual = stderr.strip() or f"Process exited with code {rc}"

                results.append(
                    {
                        "test_id": t["id"],
                        "name": t["name"],
                        "input_display": t.get("input_display", call_expr),
                        "passed": bool(passed),
                        "expected": t.get("expected_display", json.dumps(expected)),
                        "actual": json.dumps(actual) if not isinstance(actual, str) else actual,
                        "stderr": stderr.strip(),
                        "duration_ms": dur,
                    }
                )

    elif lang == "sql":
        for t in tests:
            t0 = time.perf_counter()
            setup_sql = t.get("setup_sql", "")
            expected = t.get("expected")
            passed = False
            actual: Any = None
            err = ""
            try:
                lowered = code.strip().lower()
                if any(kw in lowered for kw in ("drop ", "delete ", "insert ", "update ", "alter ", "attach ")):
                    raise ValueError("Only read-only SELECT queries are permitted in SQL challenges.")
                conn = sqlite3.connect(":memory:")
                conn.executescript(setup_sql)
                cur = conn.execute(code)
                rows = [list(r) for r in cur.fetchall()]
                conn.close()
                actual = rows
                passed = rows == expected
            except Exception as exc:
                err = str(exc)
                actual = f"SQL Error: {exc}"
            dur = round((time.perf_counter() - t0) * 1000.0, 2)
            results.append(
                {
                    "test_id": t["id"],
                    "name": t["name"],
                    "input_display": t.get("input_display", "SQL dataset"),
                    "passed": bool(passed),
                    "expected": t.get("expected_display", json.dumps(expected)),
                    "actual": json.dumps(actual) if not isinstance(actual, str) else actual,
                    "stderr": err,
                    "duration_ms": dur,
                }
            )

    elif lang == "java":
        javac_bin = shutil.which("javac")
        java_bin = shutil.which("java")
        if not javac_bin or not java_bin:
            return _missing_compiler_result(lang, tests, "javac/java JDK not found in PATH.")

        with tempfile.TemporaryDirectory(prefix="sp_java_") as tmp:
            tmp_dir = Path(tmp)
            (tmp_dir / "Solution.java").write_text(code, encoding="utf-8")
            # Compile Solution first to isolate user syntax errors
            rc_sol, _, err_sol, dur_sol, _ = _run_subprocess([javac_bin, "Solution.java"], tmp_dir, timeout + 5)
            if rc_sol != 0:
                return _compile_error_result(lang, tests, err_sol or "Java compilation failed.", dur_sol)

            for t in tests:
                driver_call = t.get("driver_call", "")
                main_src = (
                    "public class Main {\n"
                    "    public static void main(String[] args) {\n"
                    f"        {driver_call}\n"
                    "    }\n"
                    "}\n"
                )
                (tmp_dir / "Main.java").write_text(main_src, encoding="utf-8")
                rc_m, _, err_m, _, _ = _run_subprocess([javac_bin, "Main.java"], tmp_dir, timeout + 5)
                if rc_m != 0:
                    results.append(
                        {
                            "test_id": t["id"],
                            "name": t["name"],
                            "input_display": t.get("input_display", ""),
                            "passed": False,
                            "expected": str(t.get("expected")),
                            "actual": "Harness compile error",
                            "stderr": err_m,
                            "duration_ms": 0.0,
                        }
                    )
                    continue

                rc, stdout, stderr, dur, timed_out = _run_subprocess(
                    [java_bin, "-Xmx128m", "Main"], tmp_dir, timeout
                )
                actual_str = stdout.strip()
                expected_str = str(t.get("expected")).strip()
                passed = (not timed_out) and rc == 0 and actual_str == expected_str
                results.append(
                    {
                        "test_id": t["id"],
                        "name": t["name"],
                        "input_display": t.get("input_display", ""),
                        "passed": bool(passed),
                        "expected": expected_str,
                        "actual": actual_str if rc == 0 else (stderr.strip() or f"Exit {rc}"),
                        "stderr": stderr.strip(),
                        "duration_ms": dur,
                    }
                )

    elif lang in ("c", "cpp"):
        compiler_name = "gcc" if lang == "c" else "g++"
        compiler_bin = shutil.which(compiler_name)
        if not compiler_bin:
            return _missing_compiler_result(lang, tests, f"{compiler_name} compiler not found in PATH.")

        ext = "c" if lang == "c" else "cpp"
        body_key = "c_main_body" if lang == "c" else "cpp_main_body"
        header = "#include <stdio.h>\n" if lang == "c" else "#include <iostream>\n"

        with tempfile.TemporaryDirectory(prefix=f"sp_{lang}_") as tmp:
            tmp_dir = Path(tmp)
            for idx, t in enumerate(tests):
                main_body = t.get(body_key, "")
                src_file = tmp_dir / f"runner_{idx}.{ext}"
                exe_file = tmp_dir / f"runner_{idx}.exe"
                full_src = f"{header}\n{code}\n\nint main() {{\n    {main_body}\n    return 0;\n}}\n"
                src_file.write_text(full_src, encoding="utf-8")

                rc_c, _, err_c, dur_c, _ = _run_subprocess(
                    [compiler_bin, str(src_file), "-O2", "-o", str(exe_file)], tmp_dir, timeout + 5
                )
                if rc_c != 0:
                    return _compile_error_result(lang, tests, err_c or f"{compiler_name} compilation failed.", dur_c)

                rc, stdout, stderr, dur, timed_out = _run_subprocess([str(exe_file)], tmp_dir, timeout)
                actual_str = stdout.strip()
                expected_str = str(t.get("expected")).strip()
                passed = (not timed_out) and rc == 0 and actual_str == expected_str
                results.append(
                    {
                        "test_id": t["id"],
                        "name": t["name"],
                        "input_display": t.get("input_display", ""),
                        "passed": bool(passed),
                        "expected": expected_str,
                        "actual": actual_str if rc == 0 else (stderr.strip() or f"Exit {rc}"),
                        "stderr": stderr.strip(),
                        "duration_ms": dur,
                    }
                )
    else:
        return _missing_compiler_result(lang, tests, f"Unsupported language: {lang}")

    passed_count = sum(1 for r in results if r["passed"])
    total_count = len(results)
    pass_rate = round((passed_count / total_count) * 100.0, 2) if total_count else 0.0
    return {
        "language": lang,
        "sandbox_driver": settings.CODE_SANDBOX_DRIVER,
        "total_tests": total_count,
        "passed_tests": passed_count,
        "pass_rate": pass_rate,
        "compile_error": None,
        "tests": results,
    }


def _compile_error_result(lang: str, tests: list[dict[str, Any]], err: str, dur: float) -> dict[str, Any]:
    return {
        "language": lang,
        "sandbox_driver": settings.CODE_SANDBOX_DRIVER,
        "total_tests": len(tests),
        "passed_tests": 0,
        "pass_rate": 0.0,
        "compile_error": err,
        "tests": [
            {
                "test_id": t["id"],
                "name": t["name"],
                "input_display": t.get("input_display", ""),
                "passed": False,
                "expected": str(t.get("expected_display", t.get("expected"))),
                "actual": "Compile Error",
                "stderr": err,
                "duration_ms": dur,
            }
            for t in tests
        ],
    }


def _missing_compiler_result(lang: str, tests: list[dict[str, Any]], reason: str) -> dict[str, Any]:
    return _compile_error_result(lang, tests, reason, 0.0)
