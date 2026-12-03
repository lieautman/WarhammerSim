import { describe, expect, it, vi } from "vitest";
import { createGameHistory } from "./GameHistory";
import { addBuilding } from "./BuildingSlice";
import { moveSelectedModels } from "./ArmySlice";

describe("game history", () => {
  it("groups model movement into one restorable history entry", () => {
    const history = createGameHistory({ position: 0 });

    history.record(moveSelectedModels({ deltaX: 1, deltaY: 0 }), { position: 1 });
    const moveId = history.getSnapshot().currentId;
    history.record(moveSelectedModels({ deltaX: 2, deltaY: 0 }), { position: 3 });

    expect(history.getSnapshot().nodes).toHaveLength(2);
    expect(history.getSnapshot().nodes[1].snapshot).toEqual({ position: 3 });

    history.finishMove();
    history.restore(moveId, vi.fn());
    expect(history.getSnapshot().currentId).toBe(moveId);
  });

  it("creates and deletes an alternate branch without deleting the active path", () => {
    const history = createGameHistory({ version: 0 });
    history.record(addBuilding({}), { version: 1 });
    const firstBranchId = history.getSnapshot().currentId;
    history.setCurrent(0);
    history.record(addBuilding({}), { version: 2 });
    const activeBranchId = history.getSnapshot().currentId;

    expect(history.canDeleteBranch(firstBranchId)).toBe(true);
    expect(history.canDeleteBranch(activeBranchId)).toBe(false);
    expect(history.deleteBranch(firstBranchId)).toBe(true);
    expect(history.getSnapshot().nodes.map((node) => node.id)).toEqual([
      0,
      activeBranchId
    ]);
  });

  it("replaces a session timeline and assigns later actions new ids", () => {
    const history = createGameHistory({ version: 0 });
    const importedHistory = {
      currentId: 4,
      nodes: [
        {
          id: 0,
          parentId: null,
          label: "Game started",
          timestamp: 1,
          snapshot: { version: 0 }
        },
        {
          id: 4,
          parentId: 0,
          label: "Imported action",
          timestamp: 2,
          snapshot: { version: 1 }
        }
      ]
    };

    history.replace(importedHistory);
    history.record(addBuilding({}), { version: 2 });

    expect(history.getSnapshot().currentId).toBe(5);
    expect(history.getSnapshot().nodes[1].label).toBe("Imported action");
  });
});
