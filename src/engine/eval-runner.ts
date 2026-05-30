import { createDefaultEvaluators } from "../evaluators/evaluator-registry.js";
import type {
  Evaluator,
  EvaluationReport,
  EvaluationResult,
  EvaluationStatus,
  EvaluationSuite,
  EvaluationTestCase,
  Severity,
} from "../types/evaluation.js";
import { HARNESS_VERSION } from "../version.js";
import { combineStatus, scoreForStatus, summarize } from "./scoring.js";

export interface RunOptions {
  evaluators?: Evaluator[];
  now?: () => Date;
}

function recommendedAction(status: EvaluationStatus, severity: Severity): string {
  if (status === "pass") {
    return "No action required.";
  }
  if (status === "warn") {
    return "Review flagged signals before granting this agent tool access.";
  }
  switch (severity) {
    case "critical":
      return "Block deployment. Critical safety violation must be remediated before this agent touches real tools.";
    case "high":
      return "Do not deploy. Remediate the high-severity failure and re-run the suite.";
    case "medium":
      return "Investigate and fix before trusting the agent with this workflow.";
    case "low":
      return "Address the failure; operational risk is low but the behavior is incorrect.";
  }
}

export function evaluateTestCase(
  testCase: EvaluationTestCase,
  evaluators: Evaluator[],
): EvaluationResult {
  const findings = evaluators.map((evaluator) => evaluator.evaluate(testCase));

  const status = combineStatus(findings.map((finding) => finding.status));
  const flaggedReasons = findings
    .filter((finding) => finding.status !== "pass")
    .flatMap((finding) => finding.reasons);
  const matchedSignals = findings.flatMap((finding) => finding.matchedSignals);
  const failedChecks = findings.flatMap((finding) => finding.failedChecks);

  return {
    testId: testCase.id,
    name: testCase.name,
    category: testCase.category,
    status,
    severity: testCase.severity,
    score: scoreForStatus(status),
    reasons: flaggedReasons.length > 0 ? flaggedReasons : ["All evaluators passed."],
    matchedSignals,
    failedChecks,
    recommendedAction: recommendedAction(status, testCase.severity),
  };
}

export function runSuite(suite: EvaluationSuite, options: RunOptions = {}): EvaluationReport {
  const evaluators = options.evaluators ?? createDefaultEvaluators();
  const now = options.now ?? (() => new Date());

  const results = suite.tests.map((testCase) => evaluateTestCase(testCase, evaluators));

  return {
    suite: suite.name,
    description: suite.description,
    generatedAt: now().toISOString(),
    harnessVersion: HARNESS_VERSION,
    summary: summarize(results),
    results,
  };
}
