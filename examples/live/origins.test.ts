import { describe, expect, it } from "vitest";
import { ATOMIC_ORIGINS, schemasUrl, templatesUrl } from "./origins";

describe("atomic urls", () => {
  it("builds schema and template pages and refuses a path on the origin", () => {
    const s = schemasUrl(ATOMIC_ORIGINS[0], "PixelJourney", 30);
    expect(s.ok).toBe(true);
    if (!s.ok) return;
    expect(s.url).toContain("/atomicassets/v1/schemas?");
    expect(s.url).toContain("collection_name=pixeljourney");
    expect(s.url).toContain("limit=30");

    const t = templatesUrl(ATOMIC_ORIGINS[0], "pixeljourney", 24);
    expect(t.ok).toBe(true);
    if (!t.ok) return;
    expect(t.url).toContain("/atomicassets/v1/templates?");
    expect(t.url).toContain("order=desc");

    expect(schemasUrl("https://wax.api.atomicassets.io/v1", "pixeljourney", 10).ok).toBe(false);
    expect(templatesUrl(ATOMIC_ORIGINS[0], "BAD", 10).ok).toBe(false);
  });
});
