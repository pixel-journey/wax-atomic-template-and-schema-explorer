# deltemplate (empty edition only)

> **Trust:** `educational-reference`. `src/delTemplateAction.ts` does not broadcast.

| Situation | Action |
| --- | --- |
| `issued_supply === 0` | `deltemplate` may be built |
| `issued_supply > 0` | **Refused** — use [TEMPLATE-SUPPLY-ACTIONS.md](TEMPLATE-SUPPLY-ACTIONS.md) `locktemplate` |

```ts
const built = buildDeleteTemplateAction({
  authorizedEditor: "alice",
  templateId: 3,
  issuedSupply: 0, // from live read
});
```

## What this page will not claim

- That deleting a template removes already-minted assets (it does not; delete is blocked when issued > 0).
- A broadcast from this repository.
