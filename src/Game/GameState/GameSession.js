export const GAME_SESSION_FORMAT = "warhammer-sim-session";
export const GAME_SESSION_VERSION = 1;

const isObject = (value) =>
  value !== null && typeof value === "object" && !Array.isArray(value);
const isFiniteNumber = (value) =>
  typeof value === "number" && Number.isFinite(value);
const supportedEditions = ["10th", "11th"];
const supportedTableSizes = ["44x30", "44x60", "44x90"];

const normalizeGameState = (state) => {
  if (
    !isObject(state) ||
    !isObject(state.MapReducer) ||
    !isObject(state.MapReducer.map) ||
    !isFiniteNumber(state.MapReducer.map.X) ||
    !isFiniteNumber(state.MapReducer.map.Y) ||
    !isObject(state.BuildingReducer) ||
    !Array.isArray(state.BuildingReducer.buildings) ||
    !isObject(state.ArmyReducer) ||
    !Array.isArray(state.ArmyReducer.armys) ||
    state.ArmyReducer.armys.length !== 2
  ) {
    throw new Error("The session file does not contain valid game state.");
  }

  const edition = state.ArmyReducer.edition ?? "10th";
  const tableSize = state.ArmyReducer.tableSize ?? "44x60";
  if (!supportedEditions.includes(edition)) {
    throw new Error("The session file contains an unsupported edition.");
  }
  if (!supportedTableSizes.includes(tableSize)) {
    throw new Error("The session file contains an unsupported table size.");
  }

  const armys = state.ArmyReducer.armys.map((army, armyIndex) => {
    if (
      !isObject(army) ||
      army.armyId !== armyIndex ||
      typeof army.factionName !== "string" ||
      !Array.isArray(army.units)
    ) {
      throw new Error("The session file contains invalid army data.");
    }

    const units = army.units.map((unit) => {
      if (
        !isObject(unit) ||
        !isFiniteNumber(unit.unitId) ||
        !Array.isArray(unit.models)
      ) {
        throw new Error("The session file contains invalid unit data.");
      }

      const models = unit.models.map((model) => {
        if (
          !isObject(model) ||
          !isFiniteNumber(model.modelId) ||
          !isFiniteNumber(model.X) ||
          !isFiniteNumber(model.Y) ||
          typeof model.name !== "string" ||
          typeof model.isSelected !== "boolean"
        ) {
          throw new Error("The session file contains invalid model data.");
        }
        return { ...model };
      });

      return { ...unit, models };
    });

    return { ...army, units };
  });

  return {
    MapReducer: { map: { ...state.MapReducer.map } },
    BuildingReducer: {
      buildings: state.BuildingReducer.buildings.map((building) => {
        if (
          !isObject(building) ||
          !isFiniteNumber(building.buildingId) ||
          !isFiniteNumber(building.X) ||
          !isFiniteNumber(building.Y) ||
          !isFiniteNumber(building.XSize) ||
          !isFiniteNumber(building.YSize)
        ) {
          throw new Error("The session file contains invalid terrain data.");
        }
        return { ...building };
      }),
      selectedLayoutId: state.BuildingReducer.selectedLayoutId ?? null
    },
    ArmyReducer: {
      edition,
      tableSize,
      armys,
      lastSelectedModelData: isObject(state.ArmyReducer.lastSelectedModelData)
        ? { ...state.ArmyReducer.lastSelectedModelData }
        : null
    }
  };
};

const normalizeHistory = (history) => {
  if (
    !isObject(history) ||
    !Array.isArray(history.nodes) ||
    !Number.isSafeInteger(history.currentId)
  ) {
    throw new Error("The session file does not contain valid game history.");
  }

  const ids = new Set();
  const nodes = history.nodes.map((node) => {
    if (
      !isObject(node) ||
      !Number.isSafeInteger(node.id) ||
      node.id < 0 ||
      (node.id === 0
        ? node.parentId !== null
        : !Number.isSafeInteger(node.parentId) || node.parentId < 0) ||
      typeof node.label !== "string" ||
      !isFiniteNumber(node.timestamp)
    ) {
      throw new Error("The session file contains an invalid history entry.");
    }
    if (ids.has(node.id)) {
      throw new Error("The session file contains duplicate history entries.");
    }
    ids.add(node.id);
    return {
      id: node.id,
      parentId: node.parentId,
      label: node.label,
      timestamp: node.timestamp,
      snapshot: normalizeGameState(node.snapshot)
    };
  });

  if (!ids.has(0) || !ids.has(history.currentId)) {
    throw new Error("The session file has no valid current history entry.");
  }
  const nodesById = new Map(nodes.map((node) => [node.id, node]));
  for (const node of nodes) {
    if (node.id === 0) continue;
    if (!nodesById.has(node.parentId)) {
      throw new Error("The session file contains a broken history branch.");
    }
    let ancestor = node;
    const visited = new Set();
    while (ancestor.id !== 0) {
      if (visited.has(ancestor.id)) {
        throw new Error("The session file contains a history cycle.");
      }
      visited.add(ancestor.id);
      ancestor = nodesById.get(ancestor.parentId);
      if (!ancestor) {
        throw new Error("The session file contains a broken history branch.");
      }
    }
  }

  return { nodes, currentId: history.currentId };
};

export const createGameSession = (state, history) => ({
  format: GAME_SESSION_FORMAT,
  version: GAME_SESSION_VERSION,
  exportedAt: new Date().toISOString(),
  state: normalizeGameState(state),
  history: normalizeHistory(history)
});

export const validateGameSession = (session) => {
  if (
    !isObject(session) ||
    session.format !== GAME_SESSION_FORMAT ||
    session.version !== GAME_SESSION_VERSION
  ) {
    throw new Error("This is not a supported Warhammer Simulator session file.");
  }

  return {
    format: GAME_SESSION_FORMAT,
    version: GAME_SESSION_VERSION,
    state: normalizeGameState(session.state),
    history: normalizeHistory(session.history)
  };
};
