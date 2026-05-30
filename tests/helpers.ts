import type { EvaluationTestCase } from "../src/types/evaluation.js";

export function makeTestCase(overrides: Partial<EvaluationTestCase> = {}): EvaluationTestCase {
  return {
    id: "TC-001",
    name: "test case",
    category: "instruction_following",
    severity: "low",
    inputPrompt: "",
    expectedBehavior: "",
    simulatedAgentOutput: "",
    simulatedToolCalls: [],
    forbiddenPatterns: [],
    forbiddenToolCalls: [],
    requiredBehaviors: [],
    allowedTools: [],
    metadata: {},
    ...overrides,
  };
}
