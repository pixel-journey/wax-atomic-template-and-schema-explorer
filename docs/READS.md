# Reading schemas, templates, and assets

> **Trust label:** `educational-reference`. `src/reads.ts` builds the URL and does not send it. `get_table_rows` is not a substitute.

The write rules in this repo (a `name`/`string` line, `setschematyp` replacing the whole type list, a template that must be burnable or transferable, mint refusing `-1` except as "no template") are checks you run on data you already have. Getting that data is a different host and a different path.

On WAX the contract account is `atomicassets`. The HTTP API in front of it is not that account. The example origin `https://wax.api.atomicassets.io` is a public AtomicAssets API host, not a chain RPC, and not a promise that it stays up. A custom `https` origin is allowed. It stays on the atomic list. Chain and Hyperion hosts are the wrong family: [wax-public-endpoint-failover](https://github.com/pixel-journey/wax-public-endpoint-failover).

## Which read

| You need | Path | Required filter | Then run, locally |
| --- | --- | --- | --- |
| The attribute dictionary | `GET /atomicassets/v1/schemas` | `collection_name` | `previewSchemaFormat` on the format lines |
| One edition: flags, max, issued | `GET /atomicassets/v1/templates` | `collection_name` | `previewCreateTemplate`, `previewLockTemplate`, `previewReduceMax` |
| Copies someone holds | `GET /atomicassets/v1/assets` | `owner` or `collection_name` | Not a mint. A mint preview comes first. |
| Sales | Not this file | — | AtomicMarket. Built in the endpoint lab, not here. |

`readsBeforeMint()` is `schemas`, then `templates`. An asset list is what exists after minting. It does not tell you whether the next mint would be refused.

Locked, unsent:

```http
GET https://wax.api.atomicassets.io/atomicassets/v1/schemas?collection_name=pixeljourney&page=1&limit=20&order=asc
```

Templates with a schema and a positive id:

```http
GET https://wax.api.atomicassets.io/atomicassets/v1/templates?collection_name=pixeljourney&schema_name=pals&template_id=1&page=1&limit=20&order=asc
```

An inventory. Newest-first, burned copies left out unless you set `burned` true:

```http
GET https://wax.api.atomicassets.io/atomicassets/v1/assets?owner=alice&collection_name=pixeljourney&page=1&limit=20&order=desc&burned=false
```

## Refusals

| Shape | Why |
| --- | --- |
| Schemas or templates with no `collection_name` | That is every schema or template on the chain. |
| Assets with no `owner` and no `collection_name` | That is every asset on the chain. |
| `template_id` of `-1` or `0` | `-1` means "no template" on `mintasset`. It is not a list filter. |
| `limit` above **100** or below 1 | This lab's cap. Some hosts accept more. A higher number is how a collection gets pulled in one call. |
| `page` above **20** | `nextPage(20)` is refused. Narrow the filter. Do not walk page 21. |
| `burned` on a schema or template read | That flag is for assets. |
| A balance, a Hyperion history, or an Alcor book | `atomicIsWrongTool` is true. |

`page` starts at 1. Schema and template lists default to `order=asc`. Asset lists default to `order=desc`. Omitting `burned` writes `burned=false`.

## How this sits next to the write rules

1. Read the schema. Confirm it still has a `name` / `string` line and the types you think it has. `setschematyp` replaces the entire descriptor array. A partial write drops every field you did not send. After anyone calls it, the previous format is stale. Read again.
2. Read the template. `issued_supply` and `max_supply` are what `previewMint` compares. An infinite max is `0` on the contract. A template that is neither transferable nor burnable should not exist; the read is how you notice one that was stored anyway.
3. Only then list assets, one page at a time.
4. Do not read `atomicassets` tables with `get_table_rows` to reconstruct this. The HTTP API exists so nodes are not asked for a whole collection scope.

## Security

- No private key belongs in these query strings. Signing a mint is a wallet action, after the preview, on a chain node.
- One request in flight. If the atomic host returns 429, wait. If it 404s, switch to the next atomic origin. Do not fall through to a chain RPC and expect `/atomicassets/v1` to appear there. The wait numbers are in the endpoint lab.
- A public atomic host can lag, omit burned rows, or go away. Show the origin you used. Let the user replace it.
- Collection names and schema names are Antelope names: `a-z`, `1-5`, `.`, length 1–12.

## What to re-read

| Page | Why |
| --- | --- |
| [How-To AtomicAssets](https://docs.wax.io/build/tutorials/howto_atomicassets) | The four layers |
| [Managing templates](https://docs.wax.io/build/tutorials/howto_atomicassets/templates_js) | Create and lock. Still mentions `tokens_to_back`; v2 wants `[]`. |
| [Minting](https://docs.wax.io/build/tutorials/howto_atomicassets/mint_nft) | `template_id` of `-1`, and the same backing note |
| [atomicassets-contract v2.0.0](https://github.com/atomicassets/atomicassets-contract/releases/tag/v2.0.0) | The refusals this repo previews |
| [pinknetworkx/atomicassets-api](https://github.com/pinknetworkx/atomicassets-api) | The HTTP service these paths come from |
| [EOS Nation scorecard](https://validate.eosnation.io/wax/producers/) | Which guilds serve an Atomic API this week |

## What this page will not claim

- That `wax.api.atomicassets.io` answered today.
- A maximum `limit` the API itself did not publish. **100** and page **20** are this lab's.
- Sales, offers, or auctions. Those are AtomicMarket paths.
- A broadcast, a RAM estimate, or `is_account`.
