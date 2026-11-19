import { Router } from "express";
import {
  findDuplicateComponents,
  applyDedupPlan,
  listUndoHistory,
  performUndo,
  performRedo,
  type DuplicateGroup,
} from "../services/batchOpsService.js";
import { HttpError } from "../middleware/error.js";

/**
 * Batch operations router — mounted at /api/projects/:id/batch.
 * mergeParams is required so the parent's :id is visible here.
 */
const batchRouter = Router({ mergeParams: true });

function projectIdOf(params: Record<string, string>): string {
  const id = params.id;
  if (!id) throw new HttpError(400, "missing project id");
  return id;
}

/** GET /duplicates?threshold=0.9 — find exact and near-duplicate components. */
batchRouter.get("/duplicates", (req, res) => {
  const projectId = projectIdOf(req.params as Record<string, string>);
  const raw = Number(req.query.threshold);
  const nearThreshold = Number.isFinite(raw) && raw > 0 && raw <= 1 ? raw : undefined;
  const groups = findDuplicateComponents(projectId, { nearThreshold });
  res.json({ projectId, groups });
});

/**
 * POST /dedup — apply a dedup plan.
 * Body: { groups?: DuplicateGroup[], kind?: "exact" | "all" }.
 * Without groups, duplicates are detected first; by default only exact
 * duplicates are removed.
 */
batchRouter.post("/dedup", (req, res) => {
  const projectId = projectIdOf(req.params as Record<string, string>);
  const body = (req.body ?? {}) as { groups?: DuplicateGroup[]; kind?: "exact" | "all" };
  let groups = Array.isArray(body.groups) ? body.groups : findDuplicateComponents(projectId);
  if (!Array.isArray(body.groups) && body.kind !== "all") {
    groups = groups.filter((g) => g.kind === "exact");
  }
  const result = applyDedupPlan(projectId, groups);
  res.json({ projectId, ...result });
});

/** GET /history — batch undo history for the project. */
batchRouter.get("/history", (req, res) => {
  const projectId = projectIdOf(req.params as Record<string, string>);
  res.json({ projectId, history: listUndoHistory(projectId) });
});

/** POST /undo — undo the most recent batch operation. */
batchRouter.post("/undo", (req, res) => {
  const projectId = projectIdOf(req.params as Record<string, string>);
  const result = performUndo(projectId);
  if (!result) {
    res.status(409).json({ error: "nothing to undo" });
    return;
  }
  res.json({ projectId, ...result });
});

/** POST /redo — redo the most recently undone batch operation. */
batchRouter.post("/redo", (req, res) => {
  const projectId = projectIdOf(req.params as Record<string, string>);
  const result = performRedo(projectId);
  if (!result) {
    res.status(409).json({ error: "nothing to redo" });
    return;
  }
  res.json({ projectId, ...result });
});

export default batchRouter;
