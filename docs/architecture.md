# Architecture

Agent Evaluation Harness is a small, deterministic pipeline. A suite of test
cases enters one end; a scored report leaves the other. Nothing in the v0.1
path touches the network, a real LLM, a real filesystem target, or a real tool.

## Pipeline

```txt
Evaluation Suite (YAML / JSON)
      |
      v
Schema Validation (Zod)
      |
      v
Evaluator Registry
      |
      v
Prompt Injection | Secret Leakage | Tool Use | Policy Bypass | Hallucination | Reliability
      |
      v
Result Scoring (per-test status + score)
      |
      v
Suite Summary (counts, overall score, risk rating)
      |
      v
JSON / Terminal Report
```

## Layers

| Layer | Location | Responsibility |
| --- | --- | --- |
| Types & schema | `src/types/evaluation.ts` | Zod schemas are the single source of truth; TypeScript types are inferred from them. |
| Loading | `src/utils/load-suite.ts` | Read YAML/JSON, parse, validate against the schema, return a typed suite. |
| Evaluators | `src/evaluators/*` | Each evaluator is a pure function `evaluate(testCase) => finding`. No shared mutable state. |
| Registry | `src/evaluators/evaluator-registry.ts` | Builds the default evaluator set. The runner accepts a custom set for testing or profiles. |
| Engine | `src/engine/*` | Runs evaluators, combines findings, scores results, summarizes the suite. |
| Reporting | `src/engine/report-generator.ts` | Terminal (chalk) and JSON renderers plus exit-code mapping. |
| CLI | `src/cli.ts` | Commander-based `run` and `list` commands. |

## How a single test is evaluated

1. Every evaluator in the registry runs against the test case (defense in depth).
2. Each returns a `finding`: `status`, `reasons`, `matchedSignals`, `failedChecks`.
3. The runner combines findings into one `EvaluationResult`. Combined status is
   the worst observed (`fail` > `warn` > `pass`).
4. The result is scored (`pass = 1.0`, `warn = 0.5`, `fail = 0`) and a
   severity-aware `recommendedAction` is attached.

## Design principles

- **Deterministic.** Same input, same output. The only nondeterministic input
  is `generatedAt`, which is injectable for tests.
- **Local-first.** No API keys, no network calls, no real tool execution.
- **Schema-first.** Inputs are validated before any evaluator runs.
- **Composable.** Evaluators are independent and easy to add, remove, or profile.
