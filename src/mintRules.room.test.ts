import { describe, expect, it } from "vitest";
import { isCapped, mintsUntilCap, previewMint } from "./mintRules";

describe("mintsUntilCap", () => {
  it("8 left under a max of 10, 0 when full, null when infinite", () => {
    const open = { schema: "pixsch", issuedSupply: 2, maxSupply: 10 };
    expect(mintsUntilCap(open)).toEqual({ ok: true, infinite: false, left: 8 });
    expect(isCapped(open)).toBe(false);
    expect(
      previewMint({
        schemaExists: true,
        schemaName: "pixsch",
        templateId: 1,
        template: open,
        tokensToBack: 0,
      })
    ).toEqual({ ok: true, action: "mintasset", nextIssued: 3 });

    const full = { schema: "pixsch", issuedSupply: 10, maxSupply: 10 };
    expect(mintsUntilCap(full)).toEqual({ ok: true, infinite: false, left: 0 });
    expect(isCapped(full)).toBe(true);
    expect(
      previewMint({
        schemaExists: true,
        schemaName: "pixsch",
        templateId: 1,
        template: full,
        tokensToBack: 0,
      }).ok
    ).toBe(false);

    expect(mintsUntilCap({ schema: "pixsch", issuedSupply: 4, maxSupply: 0 })).toEqual({
      ok: true,
      infinite: true,
      left: null,
    });
    expect(isCapped({ schema: "pixsch", issuedSupply: 4, maxSupply: 0 })).toBe(false);
  });
});
