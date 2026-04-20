import { describe, it, expect } from "vitest";
import { ShopifyOrderPayload } from "./mapper";

// Mapper idempotency is enforced by DB constraints; that's covered by
// the live smoke test in scripts/smoke-test-shopify.ts. These unit tests
// cover the validation boundary — a malformed Shopify payload must fail
// parsing before we attempt any DB writes.

describe("ShopifyOrderPayload parser", () => {
  const validPayload = {
    // Order IDs as strings because JSON-parsed numbers > Number.MAX_SAFE_INTEGER
    // lose precision. Real Shopify IDs (~13 digits) fit, but using strings
    // sidesteps the hazard entirely.
    id: "5800000000001",
    name: "#1001",
    created_at: "2026-04-19T14:30:00Z",
    currency: "USD",
    total_price: "183.97",
    financial_status: "paid",
    fulfillment_status: null,
    location_id: null,
    customer: { first_name: "Ada", last_name: "Lovelace", email: "ada@example.com" },
    line_items: [
      { id: 111, sku: "FRSH-001-NVY", quantity: 2, price: "69.98" },
      { id: 222, sku: null, quantity: 1, price: "113.99" },
    ],
  };

  it("parses a well-formed payload and coerces numeric strings", () => {
    const parsed = ShopifyOrderPayload.parse(validPayload);
    expect(parsed.id).toBe("5800000000001");
    expect(parsed.total_price).toBe(183.97);
    expect(parsed.line_items[0].price).toBe(69.98);
    expect(parsed.line_items[1].sku).toBeNull();
  });

  it("rejects a payload with no line items", () => {
    expect(() =>
      ShopifyOrderPayload.parse({ ...validPayload, line_items: [] }),
    ).toThrow();
  });

  it("rejects a line item with zero quantity", () => {
    expect(() =>
      ShopifyOrderPayload.parse({
        ...validPayload,
        line_items: [{ id: 1, sku: "x", quantity: 0, price: "1.00" }],
      }),
    ).toThrow();
  });

  it("rejects a missing currency", () => {
    const { currency: _c, ...rest } = validPayload;
    expect(() => ShopifyOrderPayload.parse(rest)).toThrow();
  });

  it("accepts numeric customer-less orders (guest checkout)", () => {
    const { customer: _c, ...rest } = validPayload;
    const parsed = ShopifyOrderPayload.parse(rest);
    expect(parsed.customer).toBeUndefined();
  });
});
