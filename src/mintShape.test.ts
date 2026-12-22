import { describe, expect, it } from "vitest";
import { buildMintAction, mintRequiresCollectionAuth, templatelessMintId } from "./mintShape";

describe("mint shape", () => {
  it("builds mintasset and refuses native backing", () => {
    const ok = buildMintAction({
      authorizedMinter: "author",
      collectionName: "pixeljourney",
      schemaName: "pixal",
      templateId: 1,
      newAssetOwner: "alice",
      schemaExists: true,
      template: { schema: "pixal", issuedSupply: 0, maxSupply: 100 },
    });
    expect(ok.ok).toBe(true);
    if (ok.ok) {
      expect(ok.action.name).toBe("mintasset");
      expect(ok.action.data.tokens_to_back).toEqual([]);
      expect(ok.nextIssued).toBe(1);
    }

    expect(
      buildMintAction({
        authorizedMinter: "author",
        collectionName: "pixeljourney",
        schemaName: "pixal",
        templateId: 1,
        newAssetOwner: "alice",
        schemaExists: true,
        template: { schema: "pixal", issuedSupply: 100, maxSupply: 100 },
      }).ok
    ).toBe(false);

    expect(
      buildMintAction({
        authorizedMinter: "author",
        collectionName: "pixeljourney",
        schemaName: "pixal",
        templateId: templatelessMintId(),
        newAssetOwner: "alice",
        schemaExists: true,
        template: null,
        tokensToBack: [{ quantity: "1.00000000 WAX" }],
      }).ok
    ).toBe(false);

    expect(mintRequiresCollectionAuth()).toBe(true);
  });
});
