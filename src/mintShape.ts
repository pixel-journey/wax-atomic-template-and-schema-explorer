/**
 * Unsigned atomicassets::mintasset shape.
 * Supply / schema / tokens_to_back rules stay in mintRules.ts.
 * Collection authorization is not proven here — only named.
 * Does not broadcast.
 */

import { previewMint, type MintTemplate } from "./mintRules";

const NAME = /^(?!.*\.\.)(?!\.)(?!.*\.$)[a-z1-5.]{1,12}$/;

export type Auth = { actor: string; permission: string };

export type ChainAction = {
  account: string;
  name: string;
  authorization: Auth[];
  data: Record<string, unknown>;
};

/**
 * Who may mint: collection **author** or an account in the collection **authorized** list.
 * This lab does not fetch that list.
 */
export function mintRequiresCollectionAuth(): true {
  return true;
}

export function buildMintAction(input: {
  authorizedMinter: string;
  collectionName: string;
  schemaName: string;
  templateId: number;
  newAssetOwner: string;
  /** Immutable data already serialized off-chain; empty array is valid for schema-only. */
  immutableData?: readonly unknown[];
  mutableData?: readonly unknown[];
  /** Always empty on AtomicAssets v2. */
  tokensToBack?: readonly unknown[];
  schemaExists: boolean;
  template: MintTemplate | null;
  permission?: string;
}): { ok: false; reason: string } | { ok: true; action: ChainAction; nextIssued: number | null } {
  if (!NAME.test(input.authorizedMinter) || !NAME.test(input.collectionName)) {
    return { ok: false, reason: "minter and collection must be Antelope names" };
  }
  if (!NAME.test(input.schemaName) || !NAME.test(input.newAssetOwner)) {
    return { ok: false, reason: "schema and new_asset_owner must be Antelope names" };
  }
  if (input.tokensToBack && input.tokensToBack.length > 0) {
    return { ok: false, reason: "Native backing has been deprecated on the AtomicAssets Contract" };
  }
  const preview = previewMint({
    schemaExists: input.schemaExists,
    schemaName: input.schemaName,
    templateId: input.templateId,
    template: input.template,
    tokensToBack: 0,
  });
  if (!preview.ok) return preview;

  return {
    ok: true,
    nextIssued: preview.nextIssued,
    action: {
      account: "atomicassets",
      name: "mintasset",
      authorization: [
        { actor: input.authorizedMinter, permission: input.permission ?? "active" },
      ],
      data: {
        authorized_minter: input.authorizedMinter,
        collection_name: input.collectionName,
        schema_name: input.schemaName,
        template_id: input.templateId,
        new_asset_owner: input.newAssetOwner,
        immutable_data: input.immutableData ?? [],
        mutable_data: input.mutableData ?? [],
        tokens_to_back: [],
      },
    },
  };
}

/** template_id -1 mints without a template; still needs a valid schema. */
export function templatelessMintId(): -1 {
  return -1;
}
