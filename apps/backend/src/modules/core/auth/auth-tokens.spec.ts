import { describe, expect, it } from "vitest";

import { createPlainToken, hashPassword, hashToken, verifyPassword } from "./auth-tokens.js";

describe("auth token utilities", () => {
  it("hashes and verifies passwords", async () => {
    const hash = await hashPassword("lifty-pass-123");

    await expect(verifyPassword("lifty-pass-123", hash)).resolves.toBe(true);
    await expect(verifyPassword("wrong-pass", hash)).resolves.toBe(false);
  });

  it("creates opaque tokens and stable token hashes", async () => {
    const token = createPlainToken();

    expect(token.length).toBeGreaterThan(40);
    await expect(hashToken(token)).resolves.toBe(await hashToken(token));
  });
});
