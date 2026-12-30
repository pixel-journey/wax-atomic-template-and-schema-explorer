/**
 * Educational atomicassets::deltemplate shape.
 * Does not broadcast. Does not read issued supply from chain.
 *
 * Host must pass live issued_supply. Deletion is refused unless issued is 0.
 * Prefer locktemplate when assets already exist.
 */

export type Auth = { actor: string; permission: string };

export type ChainAction = {
  account: string;
  name: string;
  authorization: Auth[];
  data: Record<string, unknown>;
};

const NAME = /^(?!.*\.\.)(?!\.)(?!.*\.$)[a-z1-5.]{1,12}$/;

export function buildDeleteTemplateAction(input: {
  authorizedEditor: string;
  templateId: number;
  /** Live issued count from host read */
  issuedSupply: number;
  permission?: string;
}):
  | { ok: false; reason: string }
  | { ok: true; actions: ChainAction[]; executed: false; notes: string[] } {
  if (!NAME.test(input.authorizedEditor)) {
    return { ok: false, reason: "authorized_editor must be an Antelope name" };
  }
  if (!Number.isInteger(input.templateId) || input.templateId < 0) {
    return { ok: false, reason: "template_id must be a non-negative integer" };
  }
  if (!Number.isInteger(input.issuedSupply) || input.issuedSupply < 0) {
    return { ok: false, reason: "issued_supply must be a non-negative integer" };
  }
  if (input.issuedSupply !== 0) {
    return {
      ok: false,
      reason: "deltemplate requires issued_supply === 0 — use locktemplate when assets exist",
    };
  }

  return {
    ok: true,
    executed: false,
    notes: [
      "Only empty editions can be deleted.",
      "Host must re-read the templates table after irreversible inclusion.",
    ],
    actions: [
      {
        account: "atomicassets",
        name: "deltemplate",
        authorization: [
          {
            actor: input.authorizedEditor,
            permission: input.permission ?? "active",
          },
        ],
        data: {
          authorized_editor: input.authorizedEditor,
          template_id: input.templateId,
        },
      },
    ],
  };
}

export function preferLockWhenIssued(): true {
  return true;
}
