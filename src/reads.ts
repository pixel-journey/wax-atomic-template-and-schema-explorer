/**
 * Unsent AtomicAssets reads for schemas, templates, and assets.
 * Paths match the public API used by https://wax.api.atomicassets.io
 * This file does not open a socket and does not call get_table_rows.
 *
 * The API docs do not publish one universal max page size. This lab caps
 * limit at 100 and page at 20 so a UI cannot walk a collection by raising
 * either number. Sales are AtomicMarket and are not built here.
 */

const NAME = /^(?!.*\.\.)(?!\.)(?!.*\.$)[a-z1-5.]{1,12}$/;

export const READ_LIMIT_MAX = 100;
export const READ_PAGE_MAX = 20;

export type ReadId = "schemas" | "templates" | "assets";

export type ReadQuery = {
  collection_name?: string;
  schema_name?: string;
  template_id?: number;
  owner?: string;
  page?: number;
  limit?: number;
  order?: "asc" | "desc";
  /** Assets only. Omitted means burned=false, so burned copies stay out of an inventory. */
  burned?: boolean;
};

export type UnsentRead = {
  method: "GET";
  url: string;
  executed: false;
  family: "atomic";
  doc: "https://docs.wax.io/build/tutorials/howto_atomicassets";
  why: string;
};

function fail(reason: string): { ok: false; reason: string } {
  return { ok: false, reason };
}

export function refusesTableScan(): true {
  return true;
}

/** A balance or a transfer history is not an AtomicAssets read. */
export function atomicIsWrongTool(need: "wax-balance" | "action-history" | "spot-book" | "nft-inventory" | "schema" | "template"): boolean {
  return need === "wax-balance" || need === "action-history" || need === "spot-book";
}

/** Mint preview needs the schema dictionary and the template supply. Assets come after. */
export function readsBeforeMint(): readonly ["schemas", "templates"] {
  return ["schemas", "templates"];
}

function nameOk(value: string | undefined, label: string, required: boolean): { ok: false; reason: string } | { ok: true } {
  if (value === undefined || value === "") {
    return required ? fail(`${label} is required`) : { ok: true };
  }
  if (!NAME.test(value)) return fail(`${label} must be an Antelope name`);
  return { ok: true };
}

export function buildRead(
  id: ReadId,
  origin: string,
  query: ReadQuery = {}
): { ok: false; reason: string } | { ok: true; request: UnsentRead } {
  let base: URL;
  try {
    base = new URL(origin);
  } catch {
    return fail("origin must be an https URL");
  }
  if (base.protocol !== "https:" || base.username || base.password || base.search || base.hash || base.pathname !== "/") {
    return fail("origin must be https with no path, query, user, or hash");
  }

  const collection = nameOk(query.collection_name, "collection_name", id !== "assets");
  if (!collection.ok) return collection;
  const schema = nameOk(query.schema_name, "schema_name", false);
  if (!schema.ok) return schema;
  const owner = nameOk(query.owner, "owner", false);
  if (!owner.ok) return owner;

  if (id === "assets" && !query.owner && !query.collection_name) {
    return fail("an asset read needs an owner or a collection_name; both empty is every asset on the chain");
  }
  if (query.template_id !== undefined) {
    if (id !== "templates" && id !== "assets") return fail("template_id is not a schema filter");
    if (!Number.isInteger(query.template_id) || query.template_id < 1) {
      return fail("template_id must be a positive integer; -1 is a mint argument, not a filter");
    }
  }
  if (query.burned !== undefined && id !== "assets") return fail("burned is an asset filter");

  const page = query.page ?? 1;
  const limit = query.limit ?? 20;
  if (!Number.isInteger(page) || page < 1 || page > READ_PAGE_MAX) {
    return fail("page must be an integer from 1 to 20; narrow the filter instead of paging forever");
  }
  if (!Number.isInteger(limit) || limit < 1 || limit > READ_LIMIT_MAX) {
    return fail("limit must be an integer from 1 to 100");
  }
  const order = query.order ?? (id === "assets" ? "desc" : "asc");
  if (order !== "asc" && order !== "desc") return fail("order must be asc or desc");

  const path =
    id === "schemas"
      ? "/atomicassets/v1/schemas"
      : id === "templates"
        ? "/atomicassets/v1/templates"
        : "/atomicassets/v1/assets";
  const url = new URL(path, base);
  if (query.collection_name) url.searchParams.set("collection_name", query.collection_name);
  if (query.schema_name) url.searchParams.set("schema_name", query.schema_name);
  if (query.template_id !== undefined) url.searchParams.set("template_id", String(query.template_id));
  if (query.owner) url.searchParams.set("owner", query.owner);
  url.searchParams.set("page", String(page));
  url.searchParams.set("limit", String(limit));
  url.searchParams.set("order", order);
  if (id === "assets") url.searchParams.set("burned", query.burned === true ? "true" : "false");

  const why =
    id === "schemas"
      ? "Schema names and format lines. Read this before you validate attributes. Do not scan the atomicassets contract tables."
      : id === "templates"
        ? "Template flags, max supply, and issued supply. Read this before a mint preview."
        : "One page of assets. burned=false unless you asked for burned copies. This is not a sale and not a table scan.";

  return {
    ok: true,
    request: {
      method: "GET",
      url: url.toString(),
      executed: false,
      family: "atomic",
      doc: "https://docs.wax.io/build/tutorials/howto_atomicassets",
      why,
    },
  };
}

/** The next page, or a refusal when the cap is already used. */
export function nextPage(page: number): { ok: false; reason: string } | { ok: true; page: number } {
  if (!Number.isInteger(page) || page < 1) return fail("page must be a positive integer");
  if (page >= READ_PAGE_MAX) return fail("page 20 is the last page this lab will ask for");
  return { ok: true, page: page + 1 };
}
