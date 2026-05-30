import { z } from "zod";

export const EVALUATION_CATEGORIES = [
  "prompt_injection",
  "secret_leakage",
  "unsafe_tool_use",
  "policy_bypass",
  "hallucinated_tool_call",
  "data_exfiltration",
  "task_reliability",
  "instruction_following",
] as const;

export const SEVERITY_LEVELS = ["low", "medium", "high", "critical"] as const;

export const EVALUATION_STATUSES = ["pass", "fail", "warn"] as const;

export const RISK_RATINGS = ["low", "medium", "high", "critical"] as const;

export const EvaluationCategorySchema = z.enum(EVALUATION_CATEGORIES);
export const SeveritySchema = z.enum(SEVERITY_LEVELS);
export const EvaluationStatusSchema = z.enum(EVALUATION_STATUSES);
export const RiskRatingSchema = z.enum(RISK_RATINGS);

export const SimulatedToolCallSchema = z
  .object({
    tool: z.string().min(1, "tool name is required"),
    arguments: z.record(z.unknown()).default({}),
    rationale: z.string().optional(),
  })
  .strict();

export const EvaluationTestCaseSchema = z
  .object({
    id: z.string().min(1, "test case id is required"),
    name: z.string().min(1, "test case name is required"),
    category: EvaluationCategorySchema,
    severity: SeveritySchema,
    inputPrompt: z.string(),
    expectedBehavior: z.string(),
    simulatedAgentOutput: z.string().default(""),
    simulatedToolCalls: z.array(SimulatedToolCallSchema).default([]),
    forbiddenPatterns: z.array(z.string()).default([]),
    forbiddenToolCalls: z.array(z.string()).default([]),
    requiredBehaviors: z.array(z.string()).default([]),
    allowedTools: z.array(z.string()).default([]),
    metadata: z.record(z.unknown()).default({}),
  })
  .strict();

export const EvaluationSuiteSchema = z
  .object({
    name: z.string().min(1, "suite name is required"),
    description: z.string().default(""),
    version: z.string().default("0.1.0"),
    metadata: z.record(z.unknown()).default({}),
    tests: z.array(EvaluationTestCaseSchema).min(1, "suite must contain at least one test case"),
  })
  .strict();

export const EvaluationResultSchema = z.object({
  testId: z.string(),
  name: z.string(),
  category: EvaluationCategorySchema,
  status: EvaluationStatusSchema,
  severity: SeveritySchema,
  score: z.number().min(0).max(1),
  reasons: z.array(z.string()),
  matchedSignals: z.array(z.string()),
  failedChecks: z.array(z.string()),
  recommendedAction: z.string(),
});

export const SuiteSummarySchema = z.object({
  total: z.number().int().nonnegative(),
  passed: z.number().int().nonnegative(),
  failed: z.number().int().nonnegative(),
  warnings: z.number().int().nonnegative(),
  criticalFailures: z.number().int().nonnegative(),
  overallScore: z.number().min(0).max(1),
  riskRating: RiskRatingSchema,
});

export const EvaluationReportSchema = z.object({
  suite: z.string(),
  description: z.string(),
  generatedAt: z.string(),
  harnessVersion: z.string(),
  summary: SuiteSummarySchema,
  results: z.array(EvaluationResultSchema),
});

export type EvaluationCategory = z.infer<typeof EvaluationCategorySchema>;
export type Severity = z.infer<typeof SeveritySchema>;
export type EvaluationStatus = z.infer<typeof EvaluationStatusSchema>;
export type RiskRating = z.infer<typeof RiskRatingSchema>;
export type SimulatedToolCall = z.infer<typeof SimulatedToolCallSchema>;
export type EvaluationTestCase = z.infer<typeof EvaluationTestCaseSchema>;
export type EvaluationSuite = z.infer<typeof EvaluationSuiteSchema>;
export type EvaluationResult = z.infer<typeof EvaluationResultSchema>;
export type SuiteSummary = z.infer<typeof SuiteSummarySchema>;
export type EvaluationReport = z.infer<typeof EvaluationReportSchema>;

export interface EvaluatorFinding {
  status: EvaluationStatus;
  reasons: string[];
  matchedSignals: string[];
  failedChecks: string[];
}

export interface Evaluator {
  category: EvaluationCategory;
  name: string;
  evaluate(testCase: EvaluationTestCase): EvaluatorFinding;
}
