# burnasset

> **Trust:** `educational-reference`. `src/burnShape.ts` does not broadcast.

| Action | Role |
| --- | --- |
| `mintasset` | Create an asset (`mintShape.ts`) |
| **`burnasset`** | Destroy an asset owned by the actor (or collection author) |
| Blend burns | Driven by a blend contract, not this action |

```ts
const built = buildBurnAsset({
  authorized: "alice",
  assetId: "1099511627776",
});
```

**Host must confirm** ownership (or collection author rights) before packing. Burn is irreversible.

## What this page will not claim

- Live ownership without a host read.
- That a blend recipe burn is the same as this action.
- A broadcast from this repository.
