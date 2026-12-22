# mintasset shape

> **Trust:** `educational-reference`. `src/mintShape.ts` does not broadcast.

| Field | Rule |
| --- | --- |
| `authorized_minter` | Collection **author** or an **authorized** account |
| `collection_name` / `schema_name` | Antelope names |
| `template_id` | Existing id, or **-1** for templateless |
| `new_asset_owner` | Receives the new asset |
| `tokens_to_back` | **Must be empty** on AtomicAssets v2 |
| Supply | `issuedSupply < maxSupply` when max is finite; max `0` is infinite |

Supply and schema checks: `src/mintRules.ts`. Attribute serialization: `src/serialize.ts`. RAM payer moves are separate — [wax-atomicassets-v2-action-previews](https://github.com/pixel-journey/wax-atomicassets-v2-action-previews).

Official: [WAX mint tutorial](https://docs.wax.io/build/tutorials/howto_atomicassets/mint_nft) (note: guides may still mention `tokens_to_back`; v2 refuses a non-empty list).

## What this page will not claim

- Live collection `authorized` table membership.
- That immutable/mutable data matched the schema without running serialize helpers.
- A broadcast.
