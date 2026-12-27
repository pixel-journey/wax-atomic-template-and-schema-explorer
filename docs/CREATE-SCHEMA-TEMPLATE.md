# createschema and createtemplate

> **Trust:** `educational-reference`. `src/createSchemaTemplate.ts` does not broadcast.

Order on a new collection is usually:

1. Collection exists (collection config lab)
2. **`createschema`** — format array with a `name`/`string` line
3. **`createtemplate`** — supply + transferable/burnable + immutable data
4. **`mintasset`** — [MINT-SHAPE.md](../MINT-SHAPE.md)

| Rule | Result |
| --- | --- |
| Empty format / no `name` field | **Refused** |
| `transferable: false` and `burnable: false` | **Refused** |
| `max_supply` | Integer ≥ 0; **0** means infinite |
| `executed` | Always **false** here |

Authorized creator must be collection author or on the authorized list — this lab does not fetch that table.

## Host submit

```ts
import { buildCreateSchemaAction, buildCreateTemplateAction } from "../src/createSchemaTemplate";
import { buildMintAction } from "../src/mintShape";

const schema = buildCreateSchemaAction({ /* … */ });
const template = buildCreateTemplateAction({ /* … */ });
// after template_id is known from chain / API:
const mint = buildMintAction({ /* … */ });
// session.transact({ actions: […] })
```

Official: [WAX AtomicAssets tutorials](https://docs.wax.io/build/tutorials/howto_atomicassets).

## What this page will not claim

- Live `template_id` assignment before inclusion.
- That immutable data matched the schema without `serialize` helpers.
- A broadcast from this repository.
