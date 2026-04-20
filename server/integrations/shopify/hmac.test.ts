import { describe, it, expect } from "vitest";
import { createHmac } from "node:crypto";
import { verifyWebhookSignature, verifyOAuthHmac } from "./hmac";

const SECRET = "test_shopify_webhook_secret";

function signBody(body: string): string {
  return createHmac("sha256", SECRET).update(body).digest("base64");
}

describe("shopify/hmac — webhook signature", () => {
  const body = Buffer.from(JSON.stringify({ id: 12345, line_items: [] }));
  const goodSig = signBody(body.toString("utf8"));

  it("accepts a valid signature", () => {
    expect(verifyWebhookSignature(body, goodSig, SECRET)).toBe(true);
  });

  it("rejects a missing signature header", () => {
    expect(verifyWebhookSignature(body, undefined, SECRET)).toBe(false);
  });

  it("rejects a signature computed with the wrong secret", () => {
    const bad = createHmac("sha256", "wrong_secret").update(body).digest("base64");
    expect(verifyWebhookSignature(body, bad, SECRET)).toBe(false);
  });

  it("rejects a signature for a tampered body", () => {
    const tampered = Buffer.concat([body, Buffer.from("!")]);
    expect(verifyWebhookSignature(tampered, goodSig, SECRET)).toBe(false);
  });

  it("rejects a length-mismatched signature without throwing", () => {
    expect(verifyWebhookSignature(body, "abc", SECRET)).toBe(false);
  });
});

describe("shopify/hmac — OAuth callback signature", () => {
  function signOAuth(params: Record<string, string>): string {
    const message = Object.keys(params)
      .sort()
      .map((k) => `${k}=${params[k]}`)
      .join("&");
    return createHmac("sha256", SECRET).update(message).digest("hex");
  }

  it("accepts a valid callback HMAC", () => {
    const params = {
      shop: "my-shop.myshopify.com",
      code: "abc123",
      state: "nonce_xyz",
      timestamp: "1718000000",
    };
    const hmac = signOAuth(params);
    expect(verifyOAuthHmac({ ...params, hmac }, SECRET)).toBe(true);
  });

  it("rejects a callback missing the hmac param", () => {
    expect(
      verifyOAuthHmac(
        { shop: "x.myshopify.com", code: "c", state: "s" },
        SECRET,
      ),
    ).toBe(false);
  });

  it("rejects a callback whose hmac was computed over different params", () => {
    const params = {
      shop: "my-shop.myshopify.com",
      code: "abc123",
      state: "nonce_xyz",
    };
    const hmac = signOAuth(params);
    // An attacker swaps `shop` but keeps the old hmac.
    expect(
      verifyOAuthHmac(
        { ...params, shop: "attacker.myshopify.com", hmac },
        SECRET,
      ),
    ).toBe(false);
  });
});
