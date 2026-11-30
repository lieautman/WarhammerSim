import { describe, expect, it, vi } from "vitest";
import ArmyReducer, { addUnitToArmy, loadModelData } from "./ArmySlice";

const createUnit = (name) => ({
  models: [
    {
      modelId: 1,
      X: 0,
      Y: 0,
      isSelected: false,
      name
    }
  ]
});

describe("army model base sizes", () => {
  it("uses both dimensions for oval bases", () => {
    let state = ArmyReducer(undefined, { type: "initialize" });
    state = ArmyReducer(
      state,
      loadModelData([{ name: "Biker", base_size: "75 x 42mm", M: 12 }])
    );
    state = ArmyReducer(
      state,
      addUnitToArmy({ armyId: 0, newUnit: createUnit("Biker") })
    );

    expect(state.armys[0].units[0].models[0]).toMatchObject({
      baseWidth: 75 / 25.4,
      baseHeight: 42 / 25.4,
      movement: 12,
      X: 5,
      Y: 5
    });
  });

  it("keeps the army unit list intact when a model has no matching data", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    let state = ArmyReducer(undefined, { type: "initialize" });
    state = ArmyReducer(
      state,
      addUnitToArmy({ armyId: 0, newUnit: createUnit("Unknown") })
    );

    expect(state.armys[0].units).toEqual([]);
    expect(error).toHaveBeenCalledOnce();
    error.mockRestore();
  });
});
