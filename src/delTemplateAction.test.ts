import { describe, expect, it } from "vitest";
import {
  buildDeleteTemplateAction,
  preferLockWhenIssued,
} from "./delTemplateAction";

describe("delTemplateAction", () => {
  it("allows zero issued and refuses non-zero", () => {
    const ok = buildDeleteTemplateAction({
      authorizedEditor: "alice",
      templateId: 3,
      issuedSupply: 0,
    });
    expect(ok.ok).toBe(true);
    if (ok.ok) {
      expect(ok.actions[0].name).toBe("deltemplate");
      expect(ok.executed).toBe(false);
    }

    expect(
      buildDeleteTemplateAction({
        authorizedEditor: "alice",
        templateId: 3,
        issuedSupply: 1,
      }).ok
    ).toBe(false);

    expect(preferLockWhenIssued()).toBe(true);
  });
});
