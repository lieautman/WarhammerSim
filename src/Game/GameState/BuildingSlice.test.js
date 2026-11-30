import { describe, expect, it } from "vitest";
import BuildingReducer, {
  addBuilding,
  loadBuildingLayout,
  removeBuilding
} from "./BuildingSlice";

describe("building layouts", () => {
  it("replaces current terrain and assigns stable building IDs", () => {
    let state = BuildingReducer(undefined, { type: "initialize" });
    state = BuildingReducer(
      state,
      addBuilding({ X: 1, Y: 2, XSize: 3, YSize: 4, isRuin: false })
    );

    state = BuildingReducer(
      state,
      loadBuildingLayout({
        id: "TH-TH-A",
        terrain: [
          { X: 10, Y: 20, XSize: 30, YSize: 40, isRuin: true },
          { X: 50, Y: 60, XSize: 70, YSize: 80, isRuin: true }
        ]
      })
    );

    expect(state.selectedLayoutId).toBe("TH-TH-A");
    expect(state.buildings).toEqual([
      { X: 10, Y: 20, XSize: 30, YSize: 40, isRuin: true, buildingId: 0 },
      { X: 50, Y: 60, XSize: 70, YSize: 80, isRuin: true, buildingId: 1 }
    ]);

    state = BuildingReducer(
      state,
      addBuilding({ X: 90, Y: 100, XSize: 10, YSize: 10, isRuin: false })
    );
    expect(state.selectedLayoutId).toBeNull();
    expect(state.buildings.map((building) => building.buildingId)).toEqual([
      0, 1, 2
    ]);
  });

  it("clears the selected layout when terrain is removed", () => {
    let state = BuildingReducer(
      undefined,
      loadBuildingLayout({
        id: "TH-TH-A",
        terrain: [{ X: 10, Y: 20, XSize: 30, YSize: 40, isRuin: true }]
      })
    );

    state = BuildingReducer(state, removeBuilding(0));

    expect(state.buildings).toEqual([]);
    expect(state.selectedLayoutId).toBeNull();
  });
});
