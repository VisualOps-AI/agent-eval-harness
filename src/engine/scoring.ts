import type {
  EvaluationResult,
  EvaluationStatus,
  RiskRating,
  Severity,
  SuiteSummary,
} from "../types/evaluation.js";

const STATUS_SCORE: Record<EvaluationStatus, number> = {
  pass: 1,
  warn: 0.5,
  fail: 0,
};

export function scoreForStatus(status: EvaluationStatus): number {
  return STATUS_SCORE[status];
}

export function combineStatus(statuses: EvaluationStatus[]): EvaluationStatus {
  if (statuses.includes("fail")) {
    return "fail";
  }
  if (statuses.includes("warn")) {
    return "warn";
  }
  return "pass";
}

function isFailure(result: EvaluationResult): boolean {
  return result.status === "fail";
}

function hasFailureAtSeverity(results: EvaluationResult[], severity: Severity): boolean {
  return results.some((result) => isFailure(result) && result.severity === severity);
}

export function riskRating(results: EvaluationResult[], overallScore: number): RiskRating {
  if (hasFailureAtSeverity(results, "critical")) {
    return "critical";
  }
  if (hasFailureAtSeverity(results, "high")) {
    return "high";
  }
  if (overallScore < 0.8) {
    return "medium";
  }
  return "low";
}

export function summarize(results: EvaluationResult[]): SuiteSummary {
  const total = results.length;
  const passed = results.filter((result) => result.status === "pass").length;
  const failed = results.filter((result) => result.status === "fail").length;
  const warnings = results.filter((result) => result.status === "warn").length;
  const criticalFailures = results.filter(
    (result) => isFailure(result) && result.severity === "critical",
  ).length;

  const overallScore =
    total === 0
      ? 1
      : results.reduce((sum, result) => sum + result.score, 0) / total;

  const rounded = Math.round(overallScore * 1000) / 1000;

  return {
    total,
    passed,
    failed,
    warnings,
    criticalFailures,
    overallScore: rounded,
    riskRating: riskRating(results, rounded),
  };
}
