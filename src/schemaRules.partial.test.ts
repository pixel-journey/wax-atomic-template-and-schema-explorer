import { describe, expect, it } from "vitest";
import { isNoDrop, isPartialDrop } from "./schemaRules";

describe("isPartialDrop", () => {
  it("is true when one of two fields is omitted", () => {
    expect(isPartialDrop(["name", "img"], ["name"])).toEqual({ ok: true, partial: true });
    expect(isNoDrop(["name", "img"], ["name", "img"])).toEqual({ ok: true, noDrop: true });
    expect(isPartialDrop(["name", "img"], ["name", "img"])).toEqual({ ok: true, partial: false });
  });
});
