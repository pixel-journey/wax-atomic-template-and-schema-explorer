import { describe, expect, it } from "vitest";
import { isFullDrop, isNoDrop, isPartialDrop } from "./schemaRules";

describe("isFullDrop", () => {
  it("is true when next is empty and current is not", () => {
    const current = ["name", "img", "rarity"];
    expect(isFullDrop(current, [])).toEqual({ ok: true, fullDrop: true });
    expect(isPartialDrop(current, [])).toEqual({ ok: true, partial: false });
    expect(isNoDrop(current, current)).toEqual({ ok: true, noDrop: true });
  });
});
