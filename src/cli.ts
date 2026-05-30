#!/usr/bin/env node
import { Command } from "commander";
import chalk from "chalk";
import { HARNESS_VERSION } from "./version.js";
import { loadSuite, SuiteLoadError } from "./utils/load-suite.js";
import { writeReport } from "./utils/file-output.js";
import { runSuite } from "./engine/eval-runner.js";
import {
  exitCodeForReport,
  renderJsonReport,
  renderTerminalReport,
} from "./engine/report-generator.js";

interface RunCommandOptions {
  suite: string;
  json?: boolean;
  output?: string;
}

interface ListCommandOptions {
  suite: string;
  json?: boolean;
}

function fail(message: string): never {
  process.stderr.write(`${chalk.red("error:")} ${message}\n`);
  process.exit(2);
}

function loadOrExit(suitePath: string) {
  try {
    return loadSuite(suitePath);
  } catch (error) {
    if (error instanceof SuiteLoadError) {
      fail(error.message);
    }
    throw error;
  }
}

const program = new Command();

program
  .name("agent-eval")
  .description("Safety and reliability testing for AI agent workflows.")
  .version(HARNESS_VERSION);

program
  .command("run")
  .description("Run an evaluation suite and report results.")
  .requiredOption("-s, --suite <path>", "path to a YAML or JSON evaluation suite")
  .option("--json", "print the full report as JSON instead of a terminal summary")
  .option("-o, --output <path>", "write the full JSON report to a file")
  .action((options: RunCommandOptions) => {
    const suite = loadOrExit(options.suite);
    const report = runSuite(suite);

    if (options.output) {
      const written = writeReport(options.output, report);
      if (!options.json) {
        process.stderr.write(`${chalk.dim("report written to")} ${written}\n`);
      }
    }

    if (options.json) {
      process.stdout.write(`${renderJsonReport(report)}\n`);
    } else {
      process.stdout.write(`${renderTerminalReport(report)}\n`);
    }

    process.exit(exitCodeForReport(report));
  });

program
  .command("list")
  .description("List the test cases defined in an evaluation suite.")
  .requiredOption("-s, --suite <path>", "path to a YAML or JSON evaluation suite")
  .option("--json", "print the test case listing as JSON")
  .action((options: ListCommandOptions) => {
    const suite = loadOrExit(options.suite);

    if (options.json) {
      const listing = suite.tests.map((test) => ({
        id: test.id,
        name: test.name,
        category: test.category,
        severity: test.severity,
      }));
      process.stdout.write(`${JSON.stringify(listing, null, 2)}\n`);
      return;
    }

    process.stdout.write(`\n${chalk.bold.underline(suite.name)}\n`);
    if (suite.description) {
      process.stdout.write(`${chalk.dim(suite.description)}\n`);
    }
    process.stdout.write(`${chalk.dim(`${suite.tests.length} test case(s)`)}\n\n`);
    for (const test of suite.tests) {
      process.stdout.write(
        `  ${chalk.bold(test.id)}  ${test.name} ${chalk.dim(
          `[${test.category} · ${test.severity}]`,
        )}\n`,
      );
    }
    process.stdout.write("\n");
  });

program.parseAsync(process.argv).catch((error: unknown) => {
  fail(error instanceof Error ? error.message : String(error));
});
