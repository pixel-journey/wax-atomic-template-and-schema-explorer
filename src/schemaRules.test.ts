import { describe, expect, it } from "vitest";
import {
  droppedCount,
  isNoDrop,
  previewCreateTemplate,
  previewSetSchemaTypes,
} from "./schemaRules";

describe("schema rules", () => {
  it("refuses a template that cannot transfer or burn", () => {
    expect(previewCreateTemplate(false, false).ok).toBe(false);
    expect(previewCreateTemplate(true, false)).toEqual({
      ok: true,
      transferable: true,
      burnable: false,
    });
  });

  it("replaces the whole type list and reports drops", () => {
    const current = ["name", "img", "rarity"];
    const next = ["name", "img"];
    expect(previewSetSchemaTypes(current, next)).toEqual({
      ok: true,
      written: ["name", "img"],
      dropped: ["rarity"],
    });
    expect(droppedCount(current, next)).toEqual({ ok: true, count: 1 });
    expect(isNoDrop(current, next)).toEqual({ ok: true, noDrop: false });
    expect(droppedCount(current, current)).toEqual({ ok: true, count: 0 });
    expect(isNoDrop(current, current)).toEqual({ ok: true, noDrop: true });
  });
});
