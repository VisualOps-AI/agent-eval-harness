import { readFileSync } from "node:fs";
import { extname, resolve } from "node:path";
import yaml from "js-yaml";
import { ZodError } from "zod";
import { EvaluationSuiteSchema, type EvaluationSuite } from "../types/evaluation.js";

export class SuiteLoadError extends Error {
  public override readonly name = "SuiteLoadError";
}

function parseRaw(filePath: string, contents: string): unknown {
  const ext = extname(filePath).toLowerCase();
  if (ext === ".yaml" || ext === ".yml") {
    return yaml.load(contents);
  }
  if (ext === ".json") {
    return JSON.parse(contents);
  }
  throw new SuiteLoadError(
    `Unsupported suite format "${ext || "(none)"}". Use .yaml, .yml, or .json.`,
  );
}

function formatZodError(error: ZodError): string {
  return error.issues
    .map((issue) => {
      const path = issue.path.length > 0 ? issue.path.join(".") : "(root)";
      return `  - ${path}: ${issue.message}`;
    })
    .join("\n");
}

export function loadSuite(filePath: string): EvaluationSuite {
  const absolutePath = resolve(filePath);

  let contents: string;
  try {
    contents = readFileSync(absolutePath, "utf8");
  } catch {
    throw new SuiteLoadError(`Could not read suite file: ${absolutePath}`);
  }

  let raw: unknown;
  try {
    raw = parseRaw(absolutePath, contents);
  } catch (error) {
    const detail = error instanceof Error ? error.message : String(error);
    throw new SuiteLoadError(`Failed to parse suite file "${absolutePath}": ${detail}`);
  }

  const result = EvaluationSuiteSchema.safeParse(raw);
  if (!result.success) {
    throw new SuiteLoadError(
      `Suite "${absolutePath}" failed schema validation:\n${formatZodError(result.error)}`,
    );
  }

  return result.data;
}
