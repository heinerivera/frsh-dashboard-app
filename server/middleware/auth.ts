import type { Request, RequestHandler } from "express";
import { getAuth, clerkClient } from "@clerk/express";
import { clerkEnabled } from "../lib/env";
import { ApiError } from "../lib/errors";
import { logger } from "../lib/logger";

export type UserRole = "admin" | "viewer";

// Promote a `?__clerk_token=<jwt>` query param into an Authorization header
// so browser-redirect flows (e.g. Shopify OAuth install) can ride across
// origins without a dev proxy. Short-lived Clerk JWTs (~60s) keep the
// URL-in-history leakage risk low. Exported for unit testing.
export function promoteClerkTokenQueryParam(req: Request): void {
  if (!req.headers.authorization && typeof req.query.__clerk_token === "string") {
    req.headers.authorization = `Bearer ${req.query.__clerk_token}`;
  }
}

// Pass-through when Clerk is disabled (dev/demo). When enabled, reads
// req.auth (populated by clerkMiddleware in server/index.ts) and returns
// 401 JSON if unauthenticated. Crucially, we do NOT use Clerk's own
// requireAuth() helper because it redirects to signInUrl — that's wrong
// for a JSON API.
export const requireAuth: RequestHandler = (req, res, next) => {
  if (!clerkEnabled) return next();
  promoteClerkTokenQueryParam(req);
  try {
    const { userId } = getAuth(req);
    if (!userId) return next(new ApiError(401, "Unauthenticated"));
    return next();
  } catch (err) {
    // Malformed token → getAuth may throw during JWT decode.
    logger.warn({ err: (err as Error).message }, "clerk auth failed");
    return next(new ApiError(401, "Invalid authentication token"));
  }
};

// Role check reads publicMetadata.role from the Clerk user record. One API
// round-trip per guarded request — acceptable until we care enough to cache
// or switch to a custom JWT template that embeds the role in session claims.
export const requireRole =
  (role: UserRole): RequestHandler =>
  async (req, res, next) => {
    if (!clerkEnabled) {
      // In the no-auth dev path we don't know the role — refuse admin-only
      // routes by default so we don't accidentally ship an unprotected
      // production endpoint.
      if (role === "admin") {
        return next(
          new ApiError(
            503,
            "Admin-only route requires Clerk (CLERK_SECRET_KEY is not set).",
          ),
        );
      }
      return next();
    }

    const { userId } = getAuth(req);
    if (!userId) return next(new ApiError(401, "Unauthenticated"));

    try {
      const user = await clerkClient.users.getUser(userId);
      const userRole =
        (user.publicMetadata?.role as UserRole | undefined) ?? "viewer";
      if (userRole !== role) {
        return next(new ApiError(403, `Requires role=${role}`));
      }
      next();
    } catch (err) {
      logger.error({ err, userId }, "failed to fetch Clerk user for role check");
      next(new ApiError(500, "Role check failed"));
    }
  };
