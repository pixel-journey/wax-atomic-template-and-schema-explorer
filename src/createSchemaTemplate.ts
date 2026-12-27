/**
 * Educational atomicassets::createschema / createtemplate shapes.
 * Does not broadcast. Does not prove authorized_creator membership.
 */

const NAME = /^(?!.*\.\.)(?!\.)(?!.*\.$)[a-z1-5.]{1,12}$/;
const SCHEMA = /^[a-z1-5.]{1,12}$/;

export type Auth = { actor: string; permission: string };

export type ChainAction = {
  account: string;
  name: string;
  authorization: Auth[];
  data: Record<string, unknown>;
};

export type SchemaFormatLine = { name: string; type: string };

function fail(reason: string): { ok: false; reason: string } {
  return { ok: false, reason };
}

/** At least one line; Atomic clients expect a `name` string field in practice. */
export function schemaFormatLooksSane(format: SchemaFormatLine[]): boolean {
  if (!format.length) return false;
  const names = new Set<string>();
  for (const line of format) {
    if (!line.name || !line.type) return false;
    if (names.has(line.name)) return false;
    names.add(line.name);
  }
  return names.has("name");
}

export function buildCreateSchemaAction(input: {
  authorizedCreator: string;
  collectionName: string;
  schemaName: string;
  format: SchemaFormatLine[];
  permission?: string;
}): { ok: false; reason: string } | { ok: true; action: ChainAction; executed: false } {
  if (!NAME.test(input.authorizedCreator) || !NAME.test(input.collectionName)) {
    return fail("creator and collection must be Antelope names");
  }
  if (!SCHEMA.test(input.schemaName)) return fail("schema_name must be an Antelope name");
  if (!schemaFormatLooksSane(input.format)) {
    return fail("format needs unique name/type lines and a name field");
  }
  return {
    ok: true,
    executed: false,
    action: {
      account: "atomicassets",
      name: "createschema",
      authorization: [
        { actor: input.authorizedCreator, permission: input.permission ?? "active" },
      ],
      data: {
        authorized_creator: input.authorizedCreator,
        collection_name: input.collectionName,
        schema_name: input.schemaName,
        schema_format: input.format,
      },
    },
  };
}

export function buildCreateTemplateAction(input: {
  authorizedCreator: string;
  collectionName: string;
  schemaName: string;
  transferable: boolean;
  burnable: boolean;
  maxSupply: number;
  /** Immutable data serialized off-chain */
  immutableData?: readonly unknown[];
  permission?: string;
}): { ok: false; reason: string } | { ok: true; action: ChainAction; executed: false } {
  if (!NAME.test(input.authorizedCreator) || !NAME.test(input.collectionName)) {
    return fail("creator and collection must be Antelope names");
  }
  if (!SCHEMA.test(input.schemaName)) return fail("schema_name must be an Antelope name");
  if (!input.transferable && !input.burnable) {
    return fail("template cannot be both non-transferable and non-burnable");
  }
  if (!Number.isInteger(input.maxSupply) || input.maxSupply < 0) {
    return fail("max_supply must be an integer ≥ 0 (0 = infinite)");
  }
  return {
    ok: true,
    executed: false,
    action: {
      account: "atomicassets",
      name: "createtemplate",
      authorization: [
        { actor: input.authorizedCreator, permission: input.permission ?? "active" },
      ],
      data: {
        authorized_creator: input.authorizedCreator,
        collection_name: input.collectionName,
        schema_name: input.schemaName,
        transferable: input.transferable,
        burnable: input.burnable,
        max_supply: input.maxSupply,
        immutable_data: input.immutableData ?? [],
      },
    },
  };
}

/** Host must still be on the collection authorized list. */
export function createRequiresCollectionAuth(): true {
  return true;
}
