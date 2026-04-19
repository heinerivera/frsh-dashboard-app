import type { RequestHandler } from "express";

// Phase 12 implements real auth. This stub marks the extension point so
// routes can be annotated today (`router.use(requireAuth)`) without adding
// behavior yet. In Phase 10 every /api route is public.
export const requireAuth: RequestHandler = (_req, _res, next) => next();

export const requireRole =
  (_role: "admin" | "viewer"): RequestHandler =>
  (_req, _res, next) =>
    next();
