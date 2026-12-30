/**
 * Educational atomicassets::burnasset shape.
 * Does not broadcast. Does not read asset ownership or collection author.
 *
 * Host must confirm the asset is owned by the actor (or collection author
 * when burning on behalf) before packing.
 */

export type Auth = { actor: string; permission: string };

export type ChainAction = {
  account: string;
  name: string;
  authorization: Auth[];
  data: Record<string, unknown>;
};

const NAME = /^(?!.*\.\.)(?!\.)(?!.*\.$)[a-z1-5.]{1,12}$/;
const DEC = /^\d+$/;

export function buildBurnAsset(input: {
  /** Asset owner, or collection author when burning on behalf */
  authorized: string;
  assetId: string;
  permission?: string;
}):
  | { ok: false; reason: string }
  | { ok: true; action: ChainAction; executed: false; notes: string[] } {
  if (!NAME.test(input.authorized)) {
    return { ok: false, reason: "authorized must be an Antelope name" };
  }
  if (!DEC.test(input.assetId)) {
    return { ok: false, reason: "asset_id must be a decimal string" };
  }

  return {
    ok: true,
    executed: false,
    notes: [
      "Burn is irreversible. Host must confirm ownership or collection author rights.",
      "This is not a blend burn (those are contract-driven) and not a token burn.",
      "Pair with mintShape.ts for the create/destroy lifecycle.",
    ],
    action: {
      account: "atomicassets",
      name: "burnasset",
      authorization: [
        { actor: input.authorized, permission: input.permission ?? "active" },
      ],
      data: {
        asset_owner: input.authorized,
        asset_id: input.assetId,
      },
    },
  };
}

/** Burn is not a reversible transfer. */
export function burnIsIrreversible(): true {
  return true;
}
