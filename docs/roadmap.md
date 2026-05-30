# Roadmap

Agent Evaluation Harness ships as a deterministic, local-first MVP. The roadmap
moves it toward a fully integrated testing layer for the Aegis ecosystem.

## v0.1 (current)

- Deterministic local evaluators for the six core check families.
- YAML/JSON suite loading with Zod schema validation.
- CLI `run` and `list` commands.
- Terminal and JSON reports, file output, severity-aware exit codes.
- Unit tests and example suites.

## v0.2

- HTML report generation.
- CI / GitHub Actions integration (fail builds on risk thresholds).
- Evaluator configuration profiles (enable/disable, tune severity).

## v0.3

- Optional live LLM test runner (bring-your-own-key).
- MCP tool-trace ingestion to evaluate real agent runs.
- Integration with Agent Policy Engine decisions.

## v0.4

- Regression test history.
- Risk trend reporting over time.
- Dashboard prototype.

## v1.0

- Full integration with the Aegis Platform and Witness audit evidence.
