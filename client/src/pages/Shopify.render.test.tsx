// @vitest-environment jsdom
//
// Render tests for the Shopify page against 0, 1, and 2 connected shops.
// The page does a lot beyond the Connected Stores section (tabs, digest,
// orders, analytics), so the tests mock the data hooks + FilterContext to
// isolate the shop-list behavior. The /api/shopify/oauth/status response
// drives whether shops render — we control it via a fetch stub.

import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";

// ─── Module mocks (hoisted by vitest above all imports) ───────────────

vi.mock("@/contexts/FilterContext", () => ({
  useFilters: () => ({
    from: new Date("2026-03-24T00:00:00.000Z"),
    to: new Date("2026-04-23T00:00:00.000Z"),
    season: null,
    collection: null,
    setRange: vi.fn(),
    setSeason: vi.fn(),
    setCollection: vi.fn(),
  }),
}));

vi.mock("@/data/hooks", () => ({
  useProducts: () => ({
    data: [],
    provenance: undefined,
    loading: false,
    error: null,
    snapshot: null,
  }),
  useShopifyOrders: () => ({
    data: [],
    provenance: undefined,
    loading: false,
    error: null,
    snapshot: null,
  }),
}));

vi.mock("sonner", () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
    info: vi.fn(),
  },
}));

import Shopify from "./Shopify";

// ─── Fetch stub — resolved per test before rendering. ─────────────────

type ShopRow = {
  shop_domain: string;
  installed_at: string;
  last_poll_at: string | null;
};

function stubStatus(data: ShopRow[]) {
  const fetchMock = vi.fn().mockImplementation((url: unknown) => {
    const u = String(url);
    if (u.includes("/api/shopify/oauth/status")) {
      return Promise.resolve({
        ok: true,
        json: async () => ({ enabled: true, data }),
      });
    }
    return Promise.reject(new Error(`unexpected fetch: ${u}`));
  });
  globalThis.fetch = fetchMock as unknown as typeof fetch;
  return fetchMock;
}

describe("Shopify page — multi-store render", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    cleanup();
  });

  it("renders the empty state and add-first-store form with 0 shops", async () => {
    stubStatus([]);
    render(<Shopify />);

    // The status fetch is async; findByText waits for the state update.
    expect(
      await screen.findByText(/Connected Stores \(0\)/i),
    ).not.toBeNull();
    expect(
      screen.getByText(/No Shopify stores connected yet\./i),
    ).not.toBeNull();
    expect(
      screen.getByText(/Connect your first Shopify store/i),
    ).not.toBeNull();

    // Tabs are gated on at least one connected shop.
    expect(screen.queryByText(/Daily Digest/i)).toBeNull();
    // Webhook tip is also gated on connected.
    expect(screen.queryByText(/Webhook endpoint/i)).toBeNull();
  });

  it("renders one card + 'Add another store' form with 1 shop", async () => {
    stubStatus([
      {
        shop_domain: "frsh-dev.myshopify.com",
        installed_at: "2026-04-01T10:00:00.000Z",
        last_poll_at: "2026-04-23T09:30:00.000Z",
      },
    ]);
    render(<Shopify />);

    expect(
      await screen.findByText(/Connected Stores \(1\)/i),
    ).not.toBeNull();
    expect(screen.getByText("frsh-dev.myshopify.com")).not.toBeNull();
    expect(screen.getByText(/Add another store/i)).not.toBeNull();

    // Tabs + webhook tip appear once any shop is connected. "Daily Digest"
    // appears twice — once in the tab button and once in the digest panel's
    // own header — so we use getAllByText rather than getByText.
    expect(screen.getAllByText(/Daily Digest/i).length).toBeGreaterThan(0);
    expect(screen.getByText(/Webhook endpoint/i)).not.toBeNull();

    // The zero-state empty card is no longer shown.
    expect(
      screen.queryByText(/No Shopify stores connected yet\./i),
    ).toBeNull();
  });

  it("renders two cards with distinct domains and per-shop poll labels", async () => {
    stubStatus([
      {
        shop_domain: "frsh-dev.myshopify.com",
        installed_at: "2026-04-01T10:00:00.000Z",
        last_poll_at: "2026-04-23T09:30:00.000Z",
      },
      {
        shop_domain: "frsh-company.myshopify.com",
        installed_at: "2026-04-22T12:00:00.000Z",
        last_poll_at: null,
      },
    ]);
    render(<Shopify />);

    expect(
      await screen.findByText(/Connected Stores \(2\)/i),
    ).not.toBeNull();
    expect(screen.getByText("frsh-dev.myshopify.com")).not.toBeNull();
    expect(screen.getByText("frsh-company.myshopify.com")).not.toBeNull();

    // The never-polled shop shows "Awaiting first poll"; both cards expose
    // "Token stored" regardless of poll state.
    expect(screen.getByText(/Awaiting first poll/i)).not.toBeNull();
    // "Token stored" appears on every card — there should be exactly 2.
    expect(screen.getAllByText(/Token stored/i)).toHaveLength(2);

    // Header badge pluralizes correctly.
    expect(screen.getByText(/2 connected/i)).not.toBeNull();
  });
});
