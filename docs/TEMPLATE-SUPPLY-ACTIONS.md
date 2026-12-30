# Template supply actions

> **Trust:** `educational-reference`. `src/templateSupplyActions.ts` does not broadcast.

| Action | Effect |
| --- | --- |
| `locktemplate` | Sets `max_supply` to the live **issued** count (edition closed) |
| `redtemplmax` | **Lowers** `max_supply` only; never below issued |

Host must read `issued_supply` / `max_supply` from Atomic API or `get_table_rows` before packing. This lab does not invent those numbers.

```ts
const built = buildLockTemplateAction({
  authorizedEditor: "alice",
  templateId: 7,
  issuedSupply: 10, // from live read
  maxSupply: 100,
});
```

Pairs with pure rules in `src/templateSupply.ts` and mint refusals in `src/mintRules.ts`.

## What this page will not claim

- Today's issued count for any template on mainnet.
- That `locktemplate` is reversible without a new template.
- A broadcast from this repository.
