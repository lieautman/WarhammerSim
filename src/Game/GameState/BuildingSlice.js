import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  buildings: [],
  selectedLayoutId: null
};

export const BuildingSlice = createSlice({
  name: "BuildingState",
  initialState,
  reducers: {
    addBuilding: (state, action) => {
      let newBuilding = { ...action.payload };
      newBuilding.buildingId =
        state.buildings.length === 0
          ? 0
          : Math.max(...state.buildings.map((building) => building.buildingId)) +
            1;
      state.buildings.push(newBuilding);
      state.selectedLayoutId = null;
    },
    removeBuilding: (state, action) => {
      state.buildings = state.buildings.filter(
        (building) => building.buildingId !== action.payload
      );
      state.selectedLayoutId = null;
    },
    loadBuildingLayout: (state, action) => {
      state.buildings = action.payload.terrain.map((building, index) => ({
        ...building,
        buildingId: index
      }));
      state.selectedLayoutId = action.payload.id;
    }
  }
});

export const { addBuilding, removeBuilding, loadBuildingLayout } =
  BuildingSlice.actions;

export const selectBuildings = (state) => state.BuildingReducer.buildings;
export const selectSelectedBuildingLayout = (state) =>
  state.BuildingReducer.selectedLayoutId;

export default BuildingSlice.reducer;
