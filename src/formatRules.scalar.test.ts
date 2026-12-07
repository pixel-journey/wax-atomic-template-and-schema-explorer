import { describe, expect, it } from "vitest";
import { scalarFieldCount, vectorFieldCount } from "./formatRules";

describe("scalarFieldCount", () => {
  it("counts non-vector lines", () => {
    const lines = [
      { name: "name", type: "string" },
      { name: "tags", type: "string[]" },
      { name: "img", type: "image" },
    ];
    expect(vectorFieldCount(lines)).toBe(1);
    expect(scalarFieldCount(lines)).toBe(2);
  });
});
