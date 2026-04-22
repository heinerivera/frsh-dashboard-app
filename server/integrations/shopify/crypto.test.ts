import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { randomBytes } from "node:crypto";
import { encryptToken, decryptToken } from "./crypto";

describe("shopify/crypto", () => {
  const originalKey = process.env.SHOPIFY_ENCRYPTION_KEY;

  beforeAll(() => {
    // A deterministic 32-byte hex key for the duration of this suite.
    process.env.SHOPIFY_ENCRYPTION_KEY = randomBytes(32).toString("hex");
  });

  afterAll(() => {
    if (originalKey === undefined) delete process.env.SHOPIFY_ENCRYPTION_KEY;
    else process.env.SHOPIFY_ENCRYPTION_KEY = originalKey;
  });

  it("roundtrips a token through encrypt+decrypt", () => {
    const token = "shpat_1234567890abcdef_super_secret";
    const encrypted = encryptToken(token);
    expect(encrypted).not.toContain(token);
    expect(decryptToken(encrypted)).toBe(token);
  });

  it("rejects a ciphertext with a flipped byte (auth-tag catches tampering)", () => {
    const encrypted = encryptToken("shpat_abc");
    const buf = Buffer.from(encrypted, "base64");
    // Flip a middle byte so auth tag verification fails.
    buf[15] = buf[15] ^ 0x01;
    const tampered = buf.toString("base64");
    expect(() => decryptToken(tampered)).toThrow();
  });

  it("rejects decryption with a different key", () => {
    const encrypted = encryptToken("shpat_xyz");
    process.env.SHOPIFY_ENCRYPTION_KEY = randomBytes(32).toString("hex");
    expect(() => decryptToken(encrypted)).toThrow();
  });

  it("refuses to run without a properly formatted key", () => {
    process.env.SHOPIFY_ENCRYPTION_KEY = "too-short";
    expect(() => encryptToken("whatever")).toThrow(/32 bytes hex/);
  });
});
