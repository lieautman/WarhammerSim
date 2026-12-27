import { combineReducers, configureStore } from "@reduxjs/toolkit";
import MapReducer from "./MapSlice";
import BuildingReducer from "./BuildingSlice";
import ArmyReducer from "./ArmySlice";
import {
  createGameHistory,
  createGameHistoryMiddleware,
  IMPORT_GAME_SESSION,
  RESTART_GAME,
  RESTORE_GAME_STATE
} from "./GameHistory";
import {
  createGameSession,
  validateGameSession
} from "./GameSession";

const GAME_SESSION_STORAGE_KEY = "warhammerSim.currentSession";

const combinedReducer = combineReducers({
  MapReducer,
  BuildingReducer,
  ArmyReducer
});

const rootReducer = (state, action) => {
  if (action.type === IMPORT_GAME_SESSION) {
    const importedState = action.payload.state;
    return {
      ...state,
      ...importedState,
      ArmyReducer: {
        ...state.ArmyReducer,
        ...importedState.ArmyReducer
      }
    };
  }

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
        unitSizeDataError: state.ArmyReducer.unitSizeDataError,
        catalogDataStatus: state.ArmyReducer.catalogDataStatus,
        catalogDataError: state.ArmyReducer.catalogDataError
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
        unitSizeDataError: state.ArmyReducer.unitSizeDataError,
        catalogDataStatus: state.ArmyReducer.catalogDataStatus,
        catalogDataError: state.ArmyReducer.catalogDataError
      }
    };
  }

  return combinedReducer(state, action);
};

const loadSavedSession = () => {
  try {
    const savedSession = localStorage.getItem(GAME_SESSION_STORAGE_KEY);
    return savedSession ? validateGameSession(JSON.parse(savedSession)) : null;
  } catch (error) {
    console.error("Could not load the saved game session.", error);
    return null;
  }
};

const savedSession = loadSavedSession();
const initialState = rootReducer(undefined, { type: "init" });
const preloadedState = savedSession
  ? {
      ...initialState,
      ...savedSession.state,
      ArmyReducer: {
        ...initialState.ArmyReducer,
        ...savedSession.state.ArmyReducer
      }
    }
  : initialState;
const history = createGameHistory(preloadedState);
if (savedSession) history.replace(savedSession.history);

const persistSession = (state, historySnapshot) => {
  try {
    localStorage.setItem(
      GAME_SESSION_STORAGE_KEY,
      JSON.stringify(createGameSession(state, historySnapshot))
    );
  } catch (error) {
    console.error("Could not save the game session in browser storage.", error);
  }
};

export const store = configureStore({
  reducer: rootReducer,
  preloadedState,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(createGameHistoryMiddleware(history))
});

let persistedState = store.getState();
let persistedHistory = history.getSnapshot();
const saveIfChanged = () => {
  const currentState = store.getState();
  const currentHistory = history.getSnapshot();
  if (currentState === persistedState && currentHistory === persistedHistory) {
    return;
  }
  persistedState = currentState;
  persistedHistory = currentHistory;
  persistSession(currentState, currentHistory);
};
store.subscribe(saveIfChanged);
history.subscribe(saveIfChanged);

export const gameHistory = history;
