import { describe, expect, it } from "vitest";
import {
  createGameSession,
  validateGameSession
} from "./GameSession";

const gameState = {
  MapReducer: { map: { X: 12, Y: -4 } },
  BuildingReducer: {
    buildings: [{ buildingId: 0, X: 1, Y: 2, XSize: 3, YSize: 4 }],
    selectedLayoutId: "test-layout"
  },
  ArmyReducer: {
    factionData: [{ name: "Not persisted" }],
    modelData: [{ name: "Not persisted" }],
    unitMaxSizes: { "Not persisted": 1 },
    armys: [
      {
        armyId: 0,
        factionId: 1,
        factionName: "Faction One",
        units: [{
          unitId: 0,
          models: [{
            modelId: 0,
            X: 5,
            Y: 6,
            isSelected: false,
            name: "Test model"
          }]
        }]
      },
      { armyId: 1, factionId: null, factionName: "", units: [] }
    ],
    lastSelectedModelData: { X: 5, Y: 6 }
  }
};

const history = {
  currentId: 0,
  nodes: [{
    id: 0,
    parentId: null,
    label: "Game started",
    timestamp: 100,
    snapshot: gameState
  }]
};

describe("game sessions", () => {
  it("exports mutable game state and history without catalog data", () => {
    const session = createGameSession(gameState, history);
    const restored = validateGameSession(JSON.parse(JSON.stringify(session)));

    expect(restored.state.MapReducer).toEqual(gameState.MapReducer);
    expect(restored.state.ArmyReducer.edition).toBe("10th");
    expect(restored.state.ArmyReducer.tableSize).toBe("44x60");
    expect(restored.state.ArmyReducer.armys).toEqual(gameState.ArmyReducer.armys);
    expect(restored.state.ArmyReducer).not.toHaveProperty("factionData");
    expect(restored.state.ArmyReducer).not.toHaveProperty("modelData");
    expect(restored.history.currentId).toBe(0);
    expect(restored.history.nodes[0].snapshot.BuildingReducer)
      .toEqual(gameState.BuildingReducer);
  });

  it("rejects malformed or unsupported session files", () => {
    expect(() => validateGameSession({ format: "other", version: 1 }))
      .toThrow("not a supported");
    const invalidSession = createGameSession(gameState, history);
    invalidSession.history.currentId = 99;
    expect(() => validateGameSession(invalidSession))
      .toThrow("no valid current");

    const invalidTableSize = createGameSession(gameState, history);
    invalidTableSize.state.ArmyReducer.tableSize = "invalid";
    expect(() => validateGameSession(invalidTableSize))
      .toThrow("unsupported table size");
  });
});
