import { describe, it, expect, vi, beforeEach } from "vitest";
import type { Request, Response, NextFunction } from "express";

// IMPORTANT: vi.mock calls are hoisted by vitest above imports, so these
// mocks apply even though the handlers are imported below.

vi.mock("./poll", () => ({
  pollShop: vi.fn(),
  startShopifyPoll: vi.fn(),
  stopShopifyPoll: vi.fn(),
}));

const mockDb = {
  select: vi.fn(),
  update: vi.fn(),
};
vi.mock("../../db", () => ({
  getDb: () => mockDb,
  // The handlers reference schema.shopify_shops.* as column markers passed
  // into drizzle's eq() — any truthy values are fine since eq() is also
  // exercised by the mocked query builder below.
  schema: {
    shopify_shops: {
      shop_domain: "col:shop_domain",
      uninstalled_at: "col:uninstalled_at",
    },
  },
}));

// requireRole is attached to the route but the exported handlers bypass
// the middleware stack — we test the handlers themselves. No mock needed.

import { syncHandler, disconnectHandler } from "./shops";
import { pollShop } from "./poll";

function mockReq(overrides: Partial<Request> = {}): Request {
  return {
    headers: {},
    body: {},
    params: {},
    query: {},
    ...overrides,
  } as unknown as Request;
}

function mockRes(): Response {
  const res: Record<string, unknown> = {};
  res.status = vi.fn().mockReturnValue(res);
  res.json = vi.fn().mockReturnValue(res);
  return res as unknown as Response;
}

// Returns a select-chain that resolves `.limit()` to `rows`.
function stubSelect(rows: unknown[]) {
  const chain = {
    from: vi.fn().mockReturnThis(),
    where: vi.fn().mockReturnThis(),
    limit: vi.fn().mockResolvedValue(rows),
  };
  mockDb.select.mockReturnValue(chain);
  return chain;
}

// Returns an update-chain. `.where()` is the terminal awaited call.
function stubUpdate() {
  const chain = {
    set: vi.fn().mockReturnThis(),
    where: vi.fn().mockResolvedValue(undefined),
  };
  mockDb.update.mockReturnValue(chain);
  return chain;
}

describe("syncHandler (POST /api/shopify/sync)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("calls pollShop with the requested shop_domain and returns counts", async () => {
    stubSelect([{ uninstalled_at: null }]);
    const pollAt = new Date("2026-04-23T12:00:00.000Z");
    vi.mocked(pollShop).mockResolvedValue({
      orders_synced: 3,
      last_poll_at: pollAt,
    });

    const req = mockReq({ body: { shop_domain: "frsh-dev.myshopify.com" } });
    const res = mockRes();
    const next = vi.fn() as unknown as NextFunction;

    await syncHandler(req, res, next);

    expect(pollShop).toHaveBeenCalledTimes(1);
    expect(pollShop).toHaveBeenCalledWith("frsh-dev.myshopify.com");
    expect(next).not.toHaveBeenCalled();
    expect(res.json).toHaveBeenCalledWith({
      success: true,
      shop_domain: "frsh-dev.myshopify.com",
      last_poll_at: pollAt.toISOString(),
      orders_synced: 3,
    });
  });

  it("returns 404 via next(err) when the shop row doesn't exist", async () => {
    stubSelect([]);

    const req = mockReq({ body: { shop_domain: "missing.myshopify.com" } });
    const res = mockRes();
    const next = vi.fn() as unknown as NextFunction;

    await syncHandler(req, res, next);

    expect(pollShop).not.toHaveBeenCalled();
    expect(next).toHaveBeenCalledTimes(1);
    const err = (next as ReturnType<typeof vi.fn>).mock.calls[0][0];
    expect(err.status).toBe(404);
  });

  it("returns 409 when the shop is soft-deleted (uninstalled_at set)", async () => {
    stubSelect([{ uninstalled_at: new Date() }]);

    const req = mockReq({ body: { shop_domain: "old.myshopify.com" } });
    const res = mockRes();
    const next = vi.fn() as unknown as NextFunction;

    await syncHandler(req, res, next);

    expect(pollShop).not.toHaveBeenCalled();
    const err = (next as ReturnType<typeof vi.fn>).mock.calls[0][0];
    expect(err.status).toBe(409);
  });
});

describe("disconnectHandler (DELETE /api/shopify/shops/:shop_domain)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("sets uninstalled_at on the shop row and echoes the timestamp", async () => {
    stubSelect([{ uninstalled_at: null }]);
    const updateChain = stubUpdate();

    const req = mockReq({
      params: { shop_domain: "frsh-dev.myshopify.com" },
    });
    const res = mockRes();
    const next = vi.fn() as unknown as NextFunction;

    await disconnectHandler(req, res, next);

    expect(updateChain.set).toHaveBeenCalledTimes(1);
    const setArg = updateChain.set.mock.calls[0][0];
    expect(setArg).toHaveProperty("uninstalled_at");
    expect(setArg.uninstalled_at).toBeInstanceOf(Date);

    expect(next).not.toHaveBeenCalled();
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({
        success: true,
        shop_domain: "frsh-dev.myshopify.com",
        uninstalled_at: expect.any(String),
      }),
    );
  });

  it("returns 404 when the shop row doesn't exist", async () => {
    stubSelect([]);

    const req = mockReq({ params: { shop_domain: "missing.myshopify.com" } });
    const res = mockRes();
    const next = vi.fn() as unknown as NextFunction;

    await disconnectHandler(req, res, next);

    const err = (next as ReturnType<typeof vi.fn>).mock.calls[0][0];
    expect(err.status).toBe(404);
    expect(mockDb.update).not.toHaveBeenCalled();
  });

  it("returns 404 when the shop is already soft-deleted", async () => {
    stubSelect([{ uninstalled_at: new Date() }]);

    const req = mockReq({ params: { shop_domain: "old.myshopify.com" } });
    const res = mockRes();
    const next = vi.fn() as unknown as NextFunction;

    await disconnectHandler(req, res, next);

    const err = (next as ReturnType<typeof vi.fn>).mock.calls[0][0];
    expect(err.status).toBe(404);
    expect(mockDb.update).not.toHaveBeenCalled();
  });

  it("rejects malformed shop_domain in the path with a 400", async () => {
    const req = mockReq({ params: { shop_domain: "not-a-shop" } });
    const res = mockRes();
    const next = vi.fn() as unknown as NextFunction;

    await disconnectHandler(req, res, next);

    const err = (next as ReturnType<typeof vi.fn>).mock.calls[0][0];
    expect(err.status).toBe(400);
    expect(mockDb.select).not.toHaveBeenCalled();
  });
});
