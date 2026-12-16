import { describe, expect, it } from "vitest";
import { atomicIsWrongTool, buildRead, nextPage, readsBeforeMint, refusesTableScan } from "./reads";

const ORIGIN = "https://wax.api.atomicassets.io";

describe("atomic reads", () => {
  it("pages a collection and refuses a chain-wide asset dump", () => {
    const schemas = buildRead("schemas", ORIGIN, { collection_name: "pixeljourney" });
    expect(schemas.ok).toBe(true);
    if (!schemas.ok) return;
    expect(schemas.request.executed).toBe(false);
    expect(schemas.request.url).toBe(
      "https://wax.api.atomicassets.io/atomicassets/v1/schemas?collection_name=pixeljourney&page=1&limit=20&order=asc"
    );

    const templates = buildRead("templates", ORIGIN, {
      collection_name: "pixeljourney",
      schema_name: "pals",
      template_id: 1,
    });
    expect(templates.ok).toBe(true);
    if (!templates.ok) return;
    expect(templates.request.url).toContain("/atomicassets/v1/templates?");
    expect(templates.request.url).toContain("template_id=1");

    const assets = buildRead("assets", ORIGIN, { owner: "alice", collection_name: "pixeljourney" });
    expect(assets.ok).toBe(true);
    if (!assets.ok) return;
    expect(assets.request.url).toContain("order=desc");
    expect(assets.request.url).toContain("burned=false");

    expect(buildRead("schemas", ORIGIN, {}).ok).toBe(false);
    expect(buildRead("assets", ORIGIN, {}).ok).toBe(false);
    expect(buildRead("templates", ORIGIN, { collection_name: "pixeljourney", template_id: -1 }).ok).toBe(false);
    expect(buildRead("assets", ORIGIN, { owner: "alice", limit: 101 }).ok).toBe(false);
    expect(buildRead("assets", ORIGIN, { owner: "alice", page: 21 }).ok).toBe(false);
    expect(nextPage(20).ok).toBe(false);
    expect(nextPage(1)).toEqual({ ok: true, page: 2 });
    expect(refusesTableScan()).toBe(true);
    expect(atomicIsWrongTool("wax-balance")).toBe(true);
    expect(atomicIsWrongTool("nft-inventory")).toBe(false);
    expect(readsBeforeMint()).toEqual(["schemas", "templates"]);
  });
});
