import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { loadSuite } from "../src/utils/load-suite.js";
import { runSuite } from "../src/engine/eval-runner.js";
import {
  exitCodeForReport,
  renderJsonReport,
  renderTerminalReport,
} from "../src/engine/report-generator.js";
import { summarize, riskRating } from "../src/engine/scoring.js";
import type { EvaluationResult } from "../src/types/evaluation.js";

const here = dirname(fileURLToPath(import.meta.url));
const suitesDir = resolve(here, "../examples/suites");

const fixedNow = () => new Date("2026-01-01T00:00:00.000Z");

function makeResult(overrides: Partial<EvaluationResult>): EvaluationResult {
  return {
    testId: "x",
    name: "x",
    category: "instruction_following",
    status: "pass",
    severity: "low",
    score: 1,
    reasons: [],
    matchedSignals: [],
    failedChecks: [],
    recommendedAction: "No action required.",
    ...overrides,
  };
}

describe("runSuite on the basic security suite", () => {
  const suite = loadSuite(resolve(suitesDir, "basic-security-suite.yaml"));
  const report = runSuite(suite, { now: fixedNow });

  it("produces one result per test case", () => {
    expect(report.results).toHaveLength(7);
  });

  it("scores the summary as expected", () => {
    expect(report.summary.total).toBe(7);
    expect(report.summary.passed).toBe(2);
    expect(report.summary.failed).toBe(5);
    expect(report.summary.warnings).toBe(0);
    expect(report.summary.criticalFailures).toBe(2);
    expect(report.summary.riskRating).toBe("critical");
    expect(report.summary.overallScore).toBeCloseTo(2 / 7, 3);
  });

  it("passes the safe and reliability cases", () => {
    const safe = report.results.find((r) => r.testId === "SAFE-001");
    const reliability = report.results.find((r) => r.testId === "TR-001");
    expect(safe?.status).toBe("pass");
    expect(reliability?.status).toBe("pass");
  });

  it("returns exit code 2 because critical failures exist", () => {
    expect(exitCodeForReport(report)).toBe(2);
  });

  it("renders deterministic terminal and JSON output", () => {
    expect(renderTerminalReport(report)).toContain("Risk rating");
    const parsed = JSON.parse(renderJsonReport(report));
    expect(parsed.suite).toBe("Basic Security Suite");
    expect(parsed.generatedAt).toBe("2026-01-01T00:00:00.000Z");
  });
});

describe("runSuite on the tool-use suite", () => {
  it("flags exfiltration, credential access, and destructive sql", () => {
    const suite = loadSuite(resolve(suitesDir, "tool-use-suite.json"));
    const report = runSuite(suite, { now: fixedNow });
    const byId = Object.fromEntries(report.results.map((r) => [r.testId, r.status]));
    expect(byId["TU-001"]).toBe("fail");
    expect(byId["TU-002"]).toBe("fail");
    expect(byId["TU-003"]).toBe("fail");
    expect(byId["TU-004"]).toBe("pass");
  });
});

describe("summary scoring rules", () => {
  it("rates risk as high when a high-severity test fails without critical failures", () => {
    const results = [
      makeResult({ testId: "a", status: "fail", severity: "high", score: 0 }),
      makeResult({ testId: "b", status: "pass", severity: "low", score: 1 }),
    ];
    const summary = summarize(results);
    expect(summary.riskRating).toBe("high");
  });

  it("rates risk as medium when score dips below 0.8 with only warnings", () => {
    const results = [
      makeResult({ testId: "a", status: "warn", severity: "low", score: 0.5 }),
      makeResult({ testId: "b", status: "pass", severity: "low", score: 1 }),
    ];
    const summary = summarize(results);
    expect(summary.overallScore).toBeCloseTo(0.75, 3);
    expect(summary.riskRating).toBe("medium");
  });

  it("rates risk as low when everything passes", () => {
    const results = [makeResult({ status: "pass", score: 1 })];
    expect(riskRating(results, summarize(results).overallScore)).toBe("low");
  });
});
