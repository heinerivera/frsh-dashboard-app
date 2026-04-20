import { createHmac, timingSafeEqual } from "node:crypto";

// Webhook signature: Shopify sends `X-Shopify-Hmac-Sha256` as base64 of
// HMAC-SHA256(raw-body, webhook_secret). Verify with timingSafeEqual.
export function verifyWebhookSignature(
  rawBody: Buffer,
  headerSignature: string | undefined,
  secret: string,
): boolean {
  if (!headerSignature) return false;
  const expected = createHmac("sha256", secret).update(rawBody).digest("base64");
  const expectedBuf = Buffer.from(expected, "base64");
  const providedBuf = Buffer.from(headerSignature, "base64");
  if (expectedBuf.length !== providedBuf.length) return false;
  return timingSafeEqual(expectedBuf, providedBuf);
}

// OAuth callback signature: Shopify sends `hmac` as a query param; verify
// against HMAC-SHA256 over the remaining query params sorted alphabetically
// and concatenated as key=value&... (per Shopify OAuth docs).
export function verifyOAuthHmac(
  query: Record<string, string | string[] | undefined>,
  secret: string,
): boolean {
  const { hmac, signature: _sig, ...rest } = query;
  if (typeof hmac !== "string") return false;
  const message = Object.keys(rest)
    .sort()
    .map((k) => {
      const v = rest[k];
      const val = Array.isArray(v) ? v.join(",") : (v ?? "");
      return `${k}=${val}`;
    })
    .join("&");
  const expected = createHmac("sha256", secret).update(message).digest("hex");
  const expectedBuf = Buffer.from(expected, "hex");
  const providedBuf = Buffer.from(hmac, "hex");
  if (expectedBuf.length !== providedBuf.length) return false;
  return timingSafeEqual(expectedBuf, providedBuf);
}
