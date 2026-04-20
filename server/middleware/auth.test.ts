import { describe, it, expect, vi } from "vitest";
import type { Request, Response } from "express";
import { promoteClerkTokenQueryParam, requireAuth, requireRole } from "./auth";

// Tests here cover the Clerk-disabled path and the token-promotion helper
// since those run without Clerk. The Clerk-enabled path (real JWT verify +
// role fetch) is covered by manual integration testing until a Clerk mock
// harness lands — noted in the Phase 12 remediation entry.

function mockReq(overrides: Partial<Request> = {}): Request {
  return {
    headers: {},
    query: {},
    ...overrides,
  } as unknown as Request;
}

function mockRes(): Response {
  const res = {
    status: vi.fn().mockReturnThis(),
    json: vi.fn().mockReturnThis(),
  } as unknown as Response;
  return res;
}

describe("promoteClerkTokenQueryParam", () => {
  it("copies ?__clerk_token=… into the Authorization header when absent", () => {
    const req = mockReq({ query: { __clerk_token: "eyJhbGci" } as Record<string, unknown> });
    promoteClerkTokenQueryParam(req);
    expect(req.headers.authorization).toBe("Bearer eyJhbGci");
  });

  it("leaves an existing Authorization header untouched", () => {
    const req = mockReq({
      headers: { authorization: "Bearer preset" },
      query: { __clerk_token: "new" } as Record<string, unknown>,
    });
    promoteClerkTokenQueryParam(req);
    expect(req.headers.authorization).toBe("Bearer preset");
  });

  it("does nothing when no query token is present", () => {
    const req = mockReq();
    promoteClerkTokenQueryParam(req);
    expect(req.headers.authorization).toBeUndefined();
  });
});

describe("requireAuth (Clerk disabled)", () => {
  // In the test env (vitest.config.ts), CLERK_SECRET_KEY is not set so
  // clerkEnabled=false at module load. The middleware should pass-through.
  it("calls next() with no args when Clerk is disabled", () => {
    const next = vi.fn();
    requireAuth(mockReq(), mockRes(), next);
    expect(next).toHaveBeenCalledTimes(1);
    expect(next).toHaveBeenCalledWith();
  });
});

describe("requireRole (Clerk disabled, fail-closed)", () => {
  it("allows viewer routes (pass-through)", () => {
    const next = vi.fn();
    const mw = requireRole("viewer");
    mw(mockReq(), mockRes(), next);
    expect(next).toHaveBeenCalledWith();
  });

  it("refuses admin routes with a 503 so nothing ships unprotected", () => {
    const next = vi.fn();
    const mw = requireRole("admin");
    mw(mockReq(), mockRes(), next);
    expect(next).toHaveBeenCalledTimes(1);
    const err = next.mock.calls[0][0] as Error & { status?: number };
    expect(err).toBeDefined();
    expect(err.status).toBe(503);
    expect(err.message).toMatch(/Admin-only/);
  });
});
