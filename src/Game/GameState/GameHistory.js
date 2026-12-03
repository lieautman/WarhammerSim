import { useSyncExternalStore } from "react";
import {
  addModelToUnit,
  addUnitToArmy,
  importFromNewRecruit,
  moveSelectedModels,
  removeModelFromUnit,
  removeUnitFromArmy,
  resizeUnit,
  selectFaction,
  setEdition,
  setTableSize
} from "./ArmySlice";
import {
  addBuilding,
  loadBuildingLayout,
  removeBuilding
} from "./BuildingSlice";
import { resetMapCoordinates } from "./MapSlice";

export const RESTORE_GAME_STATE = "gameHistory/restore";
export const RESTART_GAME = "game/restart";
export const FINISH_MODEL_MOVE = "gameHistory/finishModelMove";
export const IMPORT_GAME_SESSION = "gameHistory/importSession";

const trackedActions = new Map([
  [setEdition.type, (payload) => `Choose ${payload} edition`],
  [setTableSize.type, (payload) => `Set table size to ${payload}`],
  [selectFaction.type, (payload) => `Choose faction for Army ${payload.armyId + 1}`],
  [importFromNewRecruit.type, (payload) => `Import army list for Army ${payload.armyId + 1}`],
  [addUnitToArmy.type, (payload) => `Add unit to Army ${payload.armyId + 1}`],
  [addModelToUnit.type, (payload) => `Add model to Unit ${payload.unitId + 1}`],
  [removeModelFromUnit.type, (payload) => `Remove model from Unit ${payload.unitId + 1}`],
  [removeUnitFromArmy.type, (payload) => `Remove unit from Army ${payload.armyId + 1}`],
  [resizeUnit.type, (payload) => `Resize Unit ${payload.unitId + 1}`],
  [moveSelectedModels.type, () => "Move selected models"],
  [addBuilding.type, () => "Add building"],
  [removeBuilding.type, () => "Remove building"],
  [loadBuildingLayout.type, (payload) => `Load terrain: ${payload.label || payload.id}`],
  [resetMapCoordinates.type, () => "Reset map position"],
  [RESTART_GAME, () => "Restart game"]
]);

export function createGameHistory(initialSnapshot) {
  let nextId = 1;
  let moveInProgress = false;
  const root = {
    id: 0,
    parentId: null,
    label: "Game started",
    timestamp: Date.now(),
    snapshot: initialSnapshot
  };
  let state = { nodes: [root], currentId: root.id };
  const listeners = new Set();

  const publish = () => {
    state = { ...state };
    listeners.forEach((listener) => listener());
  };

  const findNode = (nodeId) => state.nodes.find((node) => node.id === nodeId);
  const hasCurrentAncestor = (nodeId) => {
    let node = findNode(state.currentId);
    while (node) {
      if (node.id === nodeId) return true;
      node = findNode(node.parentId);
    }
    return false;
  };

  return {
    getSnapshot: () => state,
    subscribe: (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    record: (action, snapshot) => {
      const describe = trackedActions.get(action.type);
      if (!describe) return;

      if (action.type === moveSelectedModels.type && moveInProgress) {
        const nodes = state.nodes.map((node) =>
          node.id === state.currentId
            ? { ...node, snapshot, timestamp: Date.now() }
            : node
        );
        state = { ...state, nodes };
        publish();
        return;
      }

      moveInProgress = action.type === moveSelectedModels.type;
      const node = {
        id: nextId++,
        parentId: state.currentId,
        label: describe(action.payload || {}),
        timestamp: Date.now(),
        snapshot
      };
      state = {
        nodes: [...state.nodes, node],
        currentId: node.id
      };
      publish();
    },
    finishMove: () => {
      moveInProgress = false;
    },
    setCurrent: (nodeId) => {
      if (!findNode(nodeId)) return false;
      moveInProgress = false;
      state = { ...state, currentId: nodeId };
      publish();
      return true;
    },
    replace: (historySnapshot) => {
      moveInProgress = false;
      state = {
        nodes: historySnapshot.nodes,
        currentId: historySnapshot.currentId
      };
      nextId = state.nodes.reduce((maxId, node) => Math.max(maxId, node.id), 0) + 1;
      publish();
    },
    restore: (nodeId, dispatch) => {
      const node = findNode(nodeId);
      if (!node) return false;
      dispatch({
        type: RESTORE_GAME_STATE,
        payload: { nodeId, snapshot: node.snapshot }
      });
      return true;
    },
    canDeleteBranch: (nodeId) =>
      nodeId !== 0 && Boolean(findNode(nodeId)) && !hasCurrentAncestor(nodeId),
    deleteBranch: (nodeId) => {
      if (nodeId === 0 || !findNode(nodeId) || hasCurrentAncestor(nodeId)) {
        return false;
      }
      const removedIds = new Set([nodeId]);
      let foundDescendant = true;
      while (foundDescendant) {
        foundDescendant = false;
        state.nodes.forEach((node) => {
          if (removedIds.has(node.parentId) && !removedIds.has(node.id)) {
            removedIds.add(node.id);
            foundDescendant = true;
          }
        });
      }
      state = {
        ...state,
        nodes: state.nodes.filter((node) => !removedIds.has(node.id))
      };
      publish();
      return true;
    }
  };
}

export const createGameHistoryMiddleware = (history) => (store) => (next) => (
  action
) => {
  if (action.type === FINISH_MODEL_MOVE) {
    history.finishMove();
    return next(action);
  }
  if (action.type === IMPORT_GAME_SESSION) {
    const result = next(action);
    history.replace(action.payload.history);
    return result;
  }
  if (action.type === RESTORE_GAME_STATE) {
    const result = next(action);
    history.setCurrent(action.payload.nodeId);
    return result;
  }

  const previousState = store.getState();
  const result = next(action);
  if (store.getState() !== previousState) {
    history.record(action, store.getState());
  }
  return result;
};

export const useGameHistory = (history) =>
  useSyncExternalStore(history.subscribe, history.getSnapshot, history.getSnapshot);
