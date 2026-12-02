import { combineReducers, configureStore } from "@reduxjs/toolkit";
import MapReducer from "./MapSlice";
import BuildingReducer from "./BuildingSlice";
import ArmyReducer from "./ArmySlice";
import {
  createGameHistory,
  createGameHistoryMiddleware,
  RESTART_GAME,
  RESTORE_GAME_STATE
} from "./GameHistory";

const combinedReducer = combineReducers({
  MapReducer,
  BuildingReducer,
  ArmyReducer
});

const rootReducer = (state, action) => {
  if (action.type === RESTORE_GAME_STATE) {
    const restoredState = action.payload.snapshot;
    return {
      ...restoredState,
      ArmyReducer: {
        ...restoredState.ArmyReducer,
        factionData: state.ArmyReducer.factionData,
        modelData: state.ArmyReducer.modelData,
        unitMaxSizes: state.ArmyReducer.unitMaxSizes,
        unitSizeDataStatus: state.ArmyReducer.unitSizeDataStatus,
        unitSizeDataError: state.ArmyReducer.unitSizeDataError
      }
    };
  }

  if (action.type === RESTART_GAME && state) {
    const initialState = combinedReducer(undefined, { type: "game/restartInitial" });
    return {
      ...initialState,
      ArmyReducer: {
        ...initialState.ArmyReducer,
        factionData: state.ArmyReducer.factionData,
        modelData: state.ArmyReducer.modelData,
        unitMaxSizes: state.ArmyReducer.unitMaxSizes,
        unitSizeDataStatus: state.ArmyReducer.unitSizeDataStatus,
        unitSizeDataError: state.ArmyReducer.unitSizeDataError
      }
    };
  }

  return combinedReducer(state, action);
};

const history = createGameHistory(rootReducer(undefined, { type: "init" }));

export const store = configureStore({
  reducer: rootReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(createGameHistoryMiddleware(history))
});

export const gameHistory = history;
