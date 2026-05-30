import chalk from "chalk";
import type {
  EvaluationReport,
  EvaluationResult,
  EvaluationStatus,
  RiskRating,
} from "../types/evaluation.js";

function statusBadge(status: EvaluationStatus): string {
  switch (status) {
    case "pass":
      return chalk.bgGreen.black(" PASS ");
    case "warn":
      return chalk.bgYellow.black(" WARN ");
    case "fail":
      return chalk.bgRed.white(" FAIL ");
  }
}

function riskColor(rating: RiskRating): string {
  switch (rating) {
    case "low":
      return chalk.green(rating.toUpperCase());
    case "medium":
      return chalk.yellow(rating.toUpperCase());
    case "high":
      return chalk.red(rating.toUpperCase());
    case "critical":
      return chalk.bgRed.white(` ${rating.toUpperCase()} `);
  }
}

function formatResult(result: EvaluationResult): string {
  const lines: string[] = [];
  lines.push(
    `${statusBadge(result.status)} ${chalk.bold(result.testId)} — ${result.name} ${chalk.dim(
      `[${result.category} · ${result.severity}]`,
    )}`,
  );
  for (const reason of result.reasons) {
    lines.push(`        ${chalk.dim("•")} ${reason}`);
  }
  if (result.matchedSignals.length > 0) {
    lines.push(`        ${chalk.dim("signals:")} ${result.matchedSignals.join(", ")}`);
  }
  if (result.status !== "pass") {
    lines.push(`        ${chalk.dim("action:")} ${result.recommendedAction}`);
  }
  return lines.join("\n");
}

export function renderTerminalReport(report: EvaluationReport): string {
  const { summary } = report;
  const lines: string[] = [];

  lines.push("");
  lines.push(chalk.bold.underline(`Agent Evaluation Harness — ${report.suite}`));
  if (report.description) {
    lines.push(chalk.dim(report.description));
  }
  lines.push("");

  for (const result of report.results) {
    lines.push(formatResult(result));
  }

  lines.push("");
  lines.push(chalk.bold("Summary"));
  lines.push(
    `  Total: ${summary.total}   ${chalk.green(`Passed: ${summary.passed}`)}   ${chalk.yellow(
      `Warnings: ${summary.warnings}`,
    )}   ${chalk.red(`Failed: ${summary.failed}`)}`,
  );
  lines.push(`  Critical failures: ${summary.criticalFailures}`);
  lines.push(`  Overall score: ${chalk.bold(summary.overallScore.toFixed(3))}`);
  lines.push(`  Risk rating: ${riskColor(summary.riskRating)}`);
  lines.push("");

  return lines.join("\n");
}

export function renderJsonReport(report: EvaluationReport): string {
  return JSON.stringify(report, null, 2);
}

export function exitCodeForReport(report: EvaluationReport): 0 | 1 | 2 {
  const { results } = report;
  const criticalFailure = results.some(
    (result) => result.status === "fail" && result.severity === "critical",
  );
  if (criticalFailure) {
    return 2;
  }
  const anyFailure = results.some((result) => result.status === "fail");
  if (anyFailure) {
    return 1;
  }
  return 0;
}
