import { describe, expect, it } from "vitest";
import { isIdentityWrite, isNoDrop, isPartialDrop } from "./schemaRules";

describe("isIdentityWrite", () => {
  it("is true when next is the full current set", () => {
    const current = ["name", "img", "rarity"];
    expect(isIdentityWrite(current, ["rarity", "name", "img"])).toEqual({
      ok: true,
      identity: true,
    });
    expect(isNoDrop(current, ["rarity", "name", "img"])).toEqual({
      ok: true,
      noDrop: true,
    });
    expect(isPartialDrop(current, ["name", "img"])).toEqual({
      ok: true,
      partial: true,
    });
  });
});
