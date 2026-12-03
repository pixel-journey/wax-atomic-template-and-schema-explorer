import { describe, expect, it } from "vitest";
import { isVectorType, previewSchemaFormat, vectorFieldCount } from "./formatRules";

describe("format rules", () => {
  it("requires a name:string line and accepts string[] once", () => {
    expect(
      previewSchemaFormat([
        { name: "name", type: "string" },
        { name: "tags", type: "string[]" },
      ]),
    ).toEqual({ ok: true, action: "check_format", lines: 2 });
    expect(isVectorType("string[]")).toBe(true);
    expect(isVectorType("string[][]")).toBe(false);
    expect(
      vectorFieldCount([
        { name: "name", type: "string" },
        { name: "tags", type: "string[]" },
      ]),
    ).toBe(1);
  });
});
