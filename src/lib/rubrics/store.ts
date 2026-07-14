import { promises as fs } from "fs";
import path from "path";
import { DEFAULT_RUBRIC } from "./defaults";
import {
  RubricConfigSchema,
  sortCriteria,
  type RubricConfig,
  type RubricConfigInput,
} from "./types";

const DATA_DIR = path.join(process.cwd(), "data");
const RUBRIC_FILE = path.join(DATA_DIR, "rubrics.json");

function isNotFoundError(err: unknown): boolean {
  return (
    typeof err === "object" &&
    err !== null &&
    "code" in err &&
    (err as { code?: string }).code === "ENOENT"
  );
}

/**
 * Returns the active rubric: a teacher-saved version if one exists on disk,
 * otherwise the built-in default seeded from the reference document.
 *
 * File-based storage keeps this dependency-free for a small-scale, self-hosted
 * deployment. If you deploy to a read-only/serverless filesystem, swap this
 * module's implementation for a real database or KV store — nothing outside
 * this file needs to change.
 */
export async function getRubricConfig(): Promise<RubricConfig> {
  try {
    const raw = await fs.readFile(RUBRIC_FILE, "utf-8");
    return RubricConfigSchema.parse(JSON.parse(raw));
  } catch (err) {
    if (isNotFoundError(err)) {
      return DEFAULT_RUBRIC;
    }
    throw err;
  }
}

export async function saveRubricConfig(input: RubricConfigInput): Promise<RubricConfig> {
  const current = await getRubricConfig();
  const next = RubricConfigSchema.parse({
    ...input,
    criteria: sortCriteria(input.criteria),
    version: current.version + 1,
    updatedAt: new Date().toISOString(),
    source: "custom",
  });
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(RUBRIC_FILE, JSON.stringify(next, null, 2), "utf-8");
  return next;
}

export async function resetRubricConfig(): Promise<RubricConfig> {
  await fs.rm(RUBRIC_FILE, { force: true });
  return DEFAULT_RUBRIC;
}

export async function isUsingCustomRubric(): Promise<boolean> {
  const config = await getRubricConfig();
  return config.source === "custom";
}
