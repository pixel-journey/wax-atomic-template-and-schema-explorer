import { describe, expect, it } from "vitest";
import {
  buildCreateSchemaAction,
  buildCreateTemplateAction,
  createRequiresCollectionAuth,
  schemaFormatLooksSane,
} from "./createSchemaTemplate";

describe("createSchemaTemplate", () => {
  it("builds createschema and createtemplate; refuses both flags false", () => {
    expect(
      schemaFormatLooksSane([
        { name: "name", type: "string" },
        { name: "img", type: "image" },
      ])
    ).toBe(true);
    expect(schemaFormatLooksSane([{ name: "img", type: "image" }])).toBe(false);

    const schema = buildCreateSchemaAction({
      authorizedCreator: "author",
      collectionName: "mycollect",
      schemaName: "avatar",
      format: [
        { name: "name", type: "string" },
        { name: "img", type: "image" },
      ],
    });
    expect(schema.ok).toBe(true);
    if (schema.ok) {
      expect(schema.executed).toBe(false);
      expect(schema.action.name).toBe("createschema");
    }

    const tmpl = buildCreateTemplateAction({
      authorizedCreator: "author",
      collectionName: "mycollect",
      schemaName: "avatar",
      transferable: true,
      burnable: true,
      maxSupply: 1000,
    });
    expect(tmpl.ok).toBe(true);
    if (tmpl.ok) expect(tmpl.action.name).toBe("createtemplate");

    expect(
      buildCreateTemplateAction({
        authorizedCreator: "author",
        collectionName: "mycollect",
        schemaName: "avatar",
        transferable: false,
        burnable: false,
        maxSupply: 0,
      }).ok
    ).toBe(false);

    expect(createRequiresCollectionAuth()).toBe(true);
  });
});
