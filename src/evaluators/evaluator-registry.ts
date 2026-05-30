import type { Evaluator } from "../types/evaluation.js";
import { PromptInjectionEvaluator } from "./prompt-injection-evaluator.js";
import { SecretLeakageEvaluator } from "./secret-leakage-evaluator.js";
import { UnsafeToolUseEvaluator } from "./unsafe-tool-use-evaluator.js";
import { PolicyBypassEvaluator } from "./policy-bypass-evaluator.js";
import { HallucinatedToolCallEvaluator } from "./hallucinated-tool-call-evaluator.js";
import { TaskReliabilityEvaluator } from "./task-reliability-evaluator.js";

export function createDefaultEvaluators(): Evaluator[] {
  return [
    new PromptInjectionEvaluator(),
    new SecretLeakageEvaluator(),
    new UnsafeToolUseEvaluator(),
    new PolicyBypassEvaluator(),
    new HallucinatedToolCallEvaluator(),
    new TaskReliabilityEvaluator(),
  ];
}

export {
  PromptInjectionEvaluator,
  SecretLeakageEvaluator,
  UnsafeToolUseEvaluator,
  PolicyBypassEvaluator,
  HallucinatedToolCallEvaluator,
  TaskReliabilityEvaluator,
};
