import { describe, expect, it } from "vitest";
import { addBuilding } from "./BuildingSlice";
import {
  loadFactionData,
  loadModelData,
  loadUnitSizeData
} from "./ArmySlice";
import { RESTART_GAME } from "./GameHistory";
import { gameHistory, store } from "./store";

describe("game store history", () => {
  it("restores snapshots, branches from them, and restarts without losing game data", () => {
    const factions = [{ name: "Test faction" }];
    const models = [{ name: "Test model" }];
    const unitSizes = { "Test unit": 3 };
    store.dispatch(loadFactionData(factions));
    store.dispatch(loadModelData(models));
    store.dispatch(loadUnitSizeData(unitSizes));

    store.dispatch(addBuilding({ X: 1, Y: 2, XSize: 3, YSize: 4 }));
    const firstBranchId = gameHistory.getSnapshot().currentId;
    store.dispatch(addBuilding({ X: 5, Y: 6, XSize: 7, YSize: 8 }));
    const secondBranchId = gameHistory.getSnapshot().currentId;

    expect(store.getState().BuildingReducer.buildings).toHaveLength(2);
    gameHistory.restore(firstBranchId, store.dispatch);
    expect(store.getState().BuildingReducer.buildings).toHaveLength(1);

    store.dispatch(addBuilding({ X: 9, Y: 10, XSize: 11, YSize: 12 }));
    expect(gameHistory.getSnapshot().nodes.at(-1).parentId).toBe(firstBranchId);
    expect(gameHistory.canDeleteBranch(secondBranchId)).toBe(true);

    store.dispatch({ type: RESTART_GAME });
    expect(store.getState().BuildingReducer.buildings).toEqual([]);
    expect(store.getState().ArmyReducer.factionData).toEqual(factions);
    expect(store.getState().ArmyReducer.modelData).toEqual(models);
    expect(store.getState().ArmyReducer.unitMaxSizes).toEqual(unitSizes);
  });
});
