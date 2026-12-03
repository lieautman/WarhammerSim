import { describe, expect, it, vi } from "vitest";
import ArmyReducer, {
  addUnitToArmy,
  loadModelData,
  loadUnitSizeData,
  moveSelectedModels,
  removeModelFromUnit,
  resizeUnit,
  selectUnit,
  setTableSize
} from "./ArmySlice";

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

  describe("unit model management", () => {
    const loadBoyz = () => {
      let state = ArmyReducer(undefined, { type: "initialize" });
      state = ArmyReducer(
        state,
        loadModelData([{ name: "Boyz", base_size: "32mm", M: 6 }])
      );
      return ArmyReducer(state, loadUnitSizeData({ Boyz: 20 }));
    };

    it("adds the requested model count but enforces the New Recruit maximum", () => {
      let state = ArmyReducer(
        loadBoyz(),
        addUnitToArmy({
          armyId: 0,
          newUnit: createUnit("Boyz"),
          modelCount: 21
        })
      );

      expect(state.armys[0].units[0].models).toHaveLength(20);
      expect(state.armys[0].units[0].maxModels).toBe(20);
    });

    it("keeps added unit models within the selected table dimensions", () => {
      let state = ArmyReducer(loadBoyz(), setTableSize("44x30"));
      state = ArmyReducer(
        state,
        addUnitToArmy({
          armyId: 0,
          newUnit: createUnit("Boyz"),
          modelCount: 20
        })
      );

      const models = state.armys[0].units[0].models;
      expect(models).toHaveLength(20);
      expect(
        models.every(
          (model) =>
            model.X + model.baseWidth * 10 <= 44 * 10 &&
            model.Y + model.baseHeight * 10 <= 30 * 10
        )
      ).toBe(true);
    });

    it("places new models inward when the space to the right is occupied", () => {
      let state = ArmyReducer(
        loadBoyz(),
        addUnitToArmy({
          armyId: 0,
          newUnit: createUnit("Boyz")
        })
      );
      state = ArmyReducer(
        state,
        addUnitToArmy({
          armyId: 0,
          newUnit: createUnit("Boyz")
        })
      );
      state = ArmyReducer(
        state,
        resizeUnit({ armyId: 0, unitId: 0, modelCount: 2 })
      );

      expect(state.armys[0].units[0].models[1].X).toBe(5);
      expect(state.armys[0].units[0].models[1].Y).toBeGreaterThan(5);
    });

    it("moves all selected unit models together and removes a model", () => {
      let state = ArmyReducer(
        loadBoyz(),
        addUnitToArmy({
          armyId: 0,
          newUnit: createUnit("Boyz"),
          modelCount: 2
        })
      );
      const originalModels = state.armys[0].units[0].models;
      state = ArmyReducer(state, selectUnit({ armyId: 0, unitId: 0 }));
      state = ArmyReducer(
        state,
        moveSelectedModels({ deltaX: 10, deltaY: 15 })
      );

      expect(state.armys[0].units[0].models).toEqual(
        originalModels.map((model) => ({
          ...model,
          X: model.X + 10,
          Y: model.Y + 15,
          isSelected: true
        }))
      );

      state = ArmyReducer(
        state,
        removeModelFromUnit({ armyId: 0, unitId: 0, modelId: 1 })
      );
      expect(state.armys[0].units[0].models).toHaveLength(1);
      state = ArmyReducer(
        state,
        removeModelFromUnit({ armyId: 0, unitId: 0, modelId: 2 })
      );
      expect(state.armys[0].units).toHaveLength(0);
    });

    it("keeps an already-selected single-model unit selected when starting a move", () => {
      let state = ArmyReducer(
        loadBoyz(),
        addUnitToArmy({
          armyId: 0,
          newUnit: createUnit("Boyz")
        })
      );
      state = ArmyReducer(state, selectUnit({ armyId: 0, unitId: 0 }));
      state = ArmyReducer(
        state,
        selectUnit({ armyId: 0, unitId: 0, selected: true })
      );

      expect(state.armys[0].units[0].models[0].isSelected).toBe(true);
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
