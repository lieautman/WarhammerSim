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
    expect(state.buildings[0].walls).toEqual([
      "north",
      "east",
      "south",
      "west"
    ]);

    state = BuildingReducer(
      state,
      loadBuildingLayout({
        id: "TH-TH-A",
        terrain: [
          {
            X: 10,
            Y: 120,
            XSize: 30,
            YSize: 40,
            isRuin: true,
            walls: ["north", "west"]
          },
          { X: 50, Y: 160, XSize: 70, YSize: 80, isRuin: true }
        ]
      })
    );

    expect(state.selectedLayoutId).toBe("TH-TH-A");
    expect(state.buildings).toEqual([
      {
        X: 10,
        Y: 70,
        XSize: 30,
        YSize: 40,
        isRuin: true,
        walls: ["north", "west"],
        buildingId: 0
      },
      {
        X: 50,
        Y: 110,
        XSize: 70,
        YSize: 80,
        isRuin: true,
        walls: ["north", "east", "south", "west"],
        buildingId: 1
      }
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

    expect(state.buildings[0].Y).toBe(-30);
    state = BuildingReducer(state, removeBuilding(0));

    expect(state.buildings).toEqual([]);
    expect(state.selectedLayoutId).toBeNull();
  });
});
