import { describe, expect, it } from "vitest";
import { buildBurnAsset, burnIsIrreversible } from "./burnShape";

describe("burnShape", () => {
  it("builds burnasset and refuses non-decimal ids", () => {
    const ok = buildBurnAsset({
      authorized: "alice",
      assetId: "1099511627776",
    });
    expect(ok.ok).toBe(true);
    if (ok.ok) {
      expect(ok.action.name).toBe("burnasset");
      expect(ok.action.account).toBe("atomicassets");
      expect(ok.executed).toBe(false);
    }

    expect(
      buildBurnAsset({ authorized: "alice", assetId: "0x1" }).ok
    ).toBe(false);

    expect(burnIsIrreversible()).toBe(true);
  });
});
