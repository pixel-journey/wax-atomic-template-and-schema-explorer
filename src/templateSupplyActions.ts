/**
 * Educational atomicassets template supply control shapes.
 * Does not broadcast. Does not read issued counts from chain.
 *
 * Host must pass live issued / max_supply from a table or Atomic API read.
 * Rules (also taught in templateSupply.ts):
 *   - locktemplate sets max_supply to issued (edition closed)
 *   - redtemplmax only lowers max_supply; never below issued
 */

export type Auth = { actor: string; permission: string };

export type ChainAction = {
  account: string;
  name: string;
  authorization: Auth[];
  data: Record<string, unknown>;
};

const NAME = /^(?!.*\.\.)(?!\.)(?!.*\.$)[a-z1-5.]{1,12}$/;

export function buildLockTemplateAction(input: {
  authorizedEditor: string;
  templateId: number;
  /** Live issued count from host read */
  issuedSupply: number;
  /** Current max; -1 means unlimited */
  maxSupply: number;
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
  if (input.maxSupply !== -1 && input.maxSupply === input.issuedSupply) {
    return { ok: false, reason: "template is already locked at issued supply" };
  }
  if (input.issuedSupply === 0 && input.maxSupply === 0) {
    return { ok: false, reason: "nothing to lock on a zero-supply template" };
  }

  return {
    ok: true,
    executed: false,
    notes: [
      "locktemplate sets max_supply = issued_supply on chain.",
      "Host must re-read the template row after irreversible inclusion.",
    ],
    actions: [
      {
        account: "atomicassets",
        name: "locktemplate",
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

export function buildReduceTemplateMaxAction(input: {
  authorizedEditor: string;
  templateId: number;
  newMaxSupply: number;
  issuedSupply: number;
  currentMaxSupply: number;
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
  if (!Number.isInteger(input.newMaxSupply) || input.newMaxSupply < 0) {
    return { ok: false, reason: "new_max_supply must be a non-negative integer" };
  }
  if (!Number.isInteger(input.issuedSupply) || input.issuedSupply < 0) {
    return { ok: false, reason: "issued_supply must be a non-negative integer" };
  }
  if (input.newMaxSupply < input.issuedSupply) {
    return {
      ok: false,
      reason: "new max_supply cannot be below issued_supply",
    };
  }
  if (
    input.currentMaxSupply !== -1 &&
    input.newMaxSupply >= input.currentMaxSupply
  ) {
    return {
      ok: false,
      reason: "redtemplmax only lowers max_supply (or closes unlimited toward a finite cap below current intent)",
    };
  }
  // Allow reducing from unlimited (-1) to a finite value >= issued
  if (input.currentMaxSupply === -1 && input.newMaxSupply >= 0) {
    // ok path continues
  } else if (input.currentMaxSupply !== -1 && input.newMaxSupply >= input.currentMaxSupply) {
    return { ok: false, reason: "new max must be strictly lower than current max" };
  }

  return {
    ok: true,
    executed: false,
    notes: [
      "redtemplmax only lowers max_supply; it never raises it.",
      "Use locktemplate when the goal is max = issued exactly.",
    ],
    actions: [
      {
        account: "atomicassets",
        name: "redtemplmax",
        authorization: [
          {
            actor: input.authorizedEditor,
            permission: input.permission ?? "active",
          },
        ],
        data: {
          authorized_editor: input.authorizedEditor,
          template_id: input.templateId,
          new_max_supply: input.newMaxSupply,
        },
      },
    ],
  };
}

export function supplyActionsNeedLiveIssuedCount(): true {
  return true;
}
