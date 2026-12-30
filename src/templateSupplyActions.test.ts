import { describe, expect, it } from "vitest";
import {
  buildLockTemplateAction,
  buildReduceTemplateMaxAction,
  supplyActionsNeedLiveIssuedCount,
} from "./templateSupplyActions";

describe("templateSupplyActions", () => {
  it("locks and reduces with host-supplied issued counts", () => {
    const lock = buildLockTemplateAction({
      authorizedEditor: "alice",
      templateId: 7,
      issuedSupply: 10,
      maxSupply: 100,
    });
    expect(lock.ok).toBe(true);
    if (lock.ok) {
      expect(lock.actions[0].name).toBe("locktemplate");
      expect(lock.executed).toBe(false);
    }

    expect(
      buildLockTemplateAction({
        authorizedEditor: "alice",
        templateId: 7,
        issuedSupply: 10,
        maxSupply: 10,
      }).ok
    ).toBe(false);

    const red = buildReduceTemplateMaxAction({
      authorizedEditor: "alice",
      templateId: 7,
      newMaxSupply: 20,
      issuedSupply: 10,
      currentMaxSupply: 100,
    });
    expect(red.ok).toBe(true);
    if (red.ok) expect(red.actions[0].name).toBe("redtemplmax");

    expect(
      buildReduceTemplateMaxAction({
        authorizedEditor: "alice",
        templateId: 7,
        newMaxSupply: 5,
        issuedSupply: 10,
        currentMaxSupply: 100,
      }).ok
    ).toBe(false);

    expect(supplyActionsNeedLiveIssuedCount()).toBe(true);
  });
});
