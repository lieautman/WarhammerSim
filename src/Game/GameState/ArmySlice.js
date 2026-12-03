import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  edition: "10th",
  tableSize: "44x60",
  factionData: [],
  modelData: [],
  unitMaxSizes: {},
  unitSizeDataStatus: "loading",
  catalogDataStatus: "loading",
  catalogDataError: null,
  lastSelectedModelData: {
    X: 0,
    Y: 0,
    baseHeight: 0,
    baseWidth: 0,
    movement: 0
  },
  armys: [
    {
      armyId: 0,
      factionId: null,
      factionName: "",
      units: []
    },
    {
      armyId: 1,
      factionId: null,
      factionName: "",
      units: []
    }
  ]
};
export const EDITIONS = [
  { id: "10th", label: "10th Edition" },
  { id: "11th", label: "11th Edition" }
];
export const TABLE_SIZES = [
  {
    id: "44x30",
    label: "44 × 30 in — Combat Patrol / Incursion",
    width: 44,
    height: 30
  },
  { id: "44x60", label: "44 × 60 in — Strike Force", width: 44, height: 60 },
  { id: "44x90", label: "44 × 90 in — Onslaught", width: 44, height: 90 }
];

export const getTableDimensions = (tableSize) => {
  const selectedSize =
    TABLE_SIZES.find((size) => size.id === tableSize) || TABLE_SIZES[1];
  return { width: selectedSize.width, height: selectedSize.height };
};

const parseBaseSize = (baseSize) => {
  const dimensions = baseSize?.match(
    /^\s*(\d+(?:\.\d+)?)\s*(?:[x×]\s*(\d+(?:\.\d+)?)\s*)?mm\b/i
  );
  if (!dimensions) return null;

  const width = Number(dimensions[1]) / 25.4;
  const height = Number(dimensions[2] || dimensions[1]) / 25.4;
  if (width <= 0 || height <= 0) return null;

  return { width, height };
};

const modelGap = 5;

const getNextModelId = (models) =>
  models.reduce((nextId, model) => Math.max(nextId, model.modelId + 1), 1);

const hasModelCollision = (candidate, occupiedModels) =>
  occupiedModels.some(
    (model) =>
      candidate.X < model.X + model.baseWidth * 10 &&
      candidate.X + candidate.baseWidth * 10 > model.X &&
      candidate.Y < model.Y + model.baseHeight * 10 &&
      candidate.Y + candidate.baseHeight * 10 > model.Y
  );

const findModelPosition = ({
  anchor,
  baseWidth,
  baseHeight,
  armyId,
  occupiedModels,
  boardWidth,
  boardHeight,
  fallbackX = anchor.X
}) => {
  const width = baseWidth * 10;
  const height = baseHeight * 10;
  const direction = armyId === 0 ? 1 : -1;
  const fits = (X, Y) =>
    X >= 0 &&
    Y >= 0 &&
    X + width <= boardWidth &&
    Y + height <= boardHeight &&
    !hasModelCollision({ X, Y, baseWidth, baseHeight }, occupiedModels);

  const rightX = anchor.X + width + modelGap;
  if (fits(rightX, anchor.Y)) {
    return { X: rightX, Y: anchor.Y };
  }

  for (
    let Y = anchor.Y + direction * (height + modelGap);
    Y >= 0 && Y + height <= boardHeight;
    Y += direction * (height + modelGap)
  ) {
    if (fits(fallbackX, Y)) {
      return { X: fallbackX, Y };
    }
  }

  for (let Y = armyId === 0 ? 5 : boardHeight - height - 5; Y >= 0 && Y + height <= boardHeight; Y += direction * (height + modelGap)) {
    for (let X = 5; X + width <= boardWidth; X += width + modelGap) {
      if (fits(X, Y)) {
        return { X, Y };
      }
    }
  }

  return { X: anchor.X, Y: anchor.Y };
};

const createModel = (name, modelId, baseWidth, baseHeight, movement, position) => ({
  modelId,
  X: position.X,
  Y: position.Y,
  isSelected: false,
  name,
  baseWidth,
  baseHeight,
  movement
});

const AddUnitToUnitList = (newUnit, unitList, state, armyId, modelCount = 1) => {
  const boardDimensions = getTableDimensions(state.tableSize);
  const boardWidth = boardDimensions.width * 10;
  const boardHeight = boardDimensions.height * 10;
  const modelName = newUnit.models[0].name;
  const newUnitModelDataEntry = state.modelData.find(
    (model) => model.name.toUpperCase() === modelName.toUpperCase()
  );
  const baseDimensions = parseBaseSize(
    newUnitModelDataEntry && newUnitModelDataEntry.base_size
  );
  if (!modelName || !newUnitModelDataEntry || !baseDimensions) {
    console.error(
      `Model not supported! A valid base size was not found for "${modelName}".`
    );
    return unitList;
  }
  const maxModels = state.unitMaxSizes[modelName] ?? 1;
  const count = Math.max(1, Math.min(maxModels, modelCount));
  const nextUnitId = unitList.reduce(
    (nextId, unit) => Math.max(nextId, unit.unitId + 1),
    0
  );
  const occupiedModels = state.armys.flatMap((army) =>
    (army.armyId === armyId ? unitList : army.units).flatMap(
      (unit) => unit.models
    )
  );
  const lastModel = unitList.length
    ? unitList[unitList.length - 1].models.slice(-1)[0]
    : null;
  let anchor = lastModel
    ? { X: lastModel.X + lastModel.baseWidth * 10 + modelGap, Y: lastModel.Y }
    : {
        X: 5,
        Y:
          armyId === 0
            ? 5
            : boardHeight - baseDimensions.height * 10 - 5
      };

  if (anchor.X + baseDimensions.width * 10 > boardWidth) {
    anchor = {
      X: 5,
      Y:
        armyId === 0
          ? 5
          : boardHeight - baseDimensions.height * 10 - 5
    };
  }

  const unitModels = [];
  for (let index = 0; index < count; index += 1) {
    const position =
      index === 0
        ? findModelPosition({
            anchor: { X: anchor.X - baseDimensions.width * 10 - modelGap, Y: anchor.Y },
            baseWidth: baseDimensions.width,
            baseHeight: baseDimensions.height,
            armyId,
            occupiedModels,
            boardWidth,
            boardHeight,
            fallbackX: anchor.X
          })
        : findModelPosition({
            anchor: unitModels[index - 1],
            baseWidth: baseDimensions.width,
            baseHeight: baseDimensions.height,
            armyId,
            occupiedModels: [...occupiedModels, ...unitModels],
            boardWidth,
            boardHeight
          });
    const model = createModel(
      modelName,
      index + 1,
      baseDimensions.width,
      baseDimensions.height,
      newUnitModelDataEntry.M,
      position
    );
    unitModels.push(model);
  }

  unitList.push({
    ...newUnit,
    unitId: nextUnitId,
    maxModels,
    models: unitModels
  });
  return unitList;
};

const createAddedModel = (state, armyId, unit) => {
  const boardDimensions = getTableDimensions(state.tableSize);
  const lastModel = unit.models[unit.models.length - 1];
  const occupiedModels = state.armys.flatMap((army) =>
    army.units.flatMap((currentUnit) =>
      currentUnit.unitId === unit.unitId && army.armyId === armyId
        ? []
        : currentUnit.models
    )
  );
  const position = findModelPosition({
    anchor: lastModel,
    baseWidth: lastModel.baseWidth,
    baseHeight: lastModel.baseHeight,
    armyId,
    occupiedModels: [...occupiedModels, ...unit.models],
    boardWidth: boardDimensions.width * 10,
    boardHeight: boardDimensions.height * 10
  });
  return createModel(
    lastModel.name,
    getNextModelId(unit.models),
    lastModel.baseWidth,
    lastModel.baseHeight,
    lastModel.movement,
    position
  );
};

const setSelectedModels = (armys, armyId, unitId, selected) =>
  armys.map((army) => ({
    ...army,
    units: army.units.map((unit) => ({
      ...unit,
      models: unit.models.map((model) => ({
        ...model,
        isSelected:
          army.armyId === armyId &&
          unit.unitId === unitId &&
          selected
      }))
    }))
  }));

const getLastSelectedModelData = (model) => ({
  X: model.X,
  Y: model.Y,
  baseHeight: model.baseHeight,
  baseWidth: model.baseWidth,
  movement: model.movement
});

export const ArmySlice = createSlice({
  name: "ArmyState",
  initialState,
  reducers: {
    setEdition: (state, action) => {
      state.edition = action.payload;
    },
    setTableSize: (state, action) => {
      state.tableSize = action.payload;
    },
    beginEditionCatalogLoad: (state) => {
      state.factionData = [];
      state.modelData = [];
      state.unitMaxSizes = {};
      state.unitSizeDataStatus = "loading";
      state.unitSizeDataError = null;
      state.catalogDataStatus = "loading";
      state.catalogDataError = null;
    },
    loadEditionCatalogs: (state, action) => {
      state.factionData = action.payload.factions;
      state.modelData = action.payload.models;
      state.unitMaxSizes = action.payload.unitSizes;
      state.unitSizeDataStatus = "loaded";
      state.unitSizeDataError = null;
      state.catalogDataStatus = "loaded";
      state.catalogDataError = null;
    },
    failEditionCatalogLoad: (state, action) => {
      state.factionData = [];
      state.modelData = [];
      state.unitMaxSizes = {};
      state.unitSizeDataStatus = "error";
      state.unitSizeDataError = action.payload;
      state.catalogDataStatus = "error";
      state.catalogDataError = action.payload;
    },
    loadFactionData: (state, action) => {
      return { ...state, factionData: action.payload };
    },
    loadModelData: (state, action) => {
      return { ...state, modelData: action.payload };
    },
    loadUnitSizeData: (state, action) => {
      return {
        ...state,
        unitMaxSizes: action.payload,
        unitSizeDataStatus: "loaded"
      };
    },
    failUnitSizeData: (state, action) => {
      return {
        ...state,
        unitSizeDataStatus: "error",
        unitSizeDataError: action.payload
      };
    },
    importFromNewRecruit: (state, actions) => {
      const { factionName, units, armyId } = actions.payload;
      const factionNameShort = factionName.split(" - ")[1];
      const faction = state.factionData.find(
        (faction) => faction.name === factionNameShort
      );

      let currentUnits = [
        ...state.armys.find((army) => army.armyId === armyId).units
      ];

      units.forEach((unitName) => {
        let newUnit = {
          models: [
            {
              modelId: 1,
              X: 0,
              Y: 0,
              isSelected: false,
              name: unitName
            }
          ]
        };

        currentUnits = AddUnitToUnitList(
          newUnit,
          currentUnits,
          state,
          armyId
        );
      });

      return {
        ...state,
        armys: state.armys.map((army) => {
          if (army.armyId === armyId) {
            return {
              ...army,
              factionId: faction.id,
              factionName: faction.name,
              units: currentUnits
            };
          } else {
            return { ...army };
          }
        })
      };
    },
    selectFaction: (state, action) => {
      const { armyId, factionId, factionName } = action.payload;
      return {
        ...state,
        armys: state.armys.map((army) => {
          if (army.armyId === armyId) {
            return { ...army, factionId, factionName, units: [] };
          } else {
            return { ...army };
          }
        })
      };
    },
    addUnitToArmy: (state, action) => {
      let currentUnits = [
        ...state.armys.find((army) => army.armyId === action.payload.armyId)
          .units
      ];
      let newUnit = { ...action.payload.newUnit };

      currentUnits = AddUnitToUnitList(
        newUnit,
        currentUnits,
        state,
        action.payload.armyId,
        action.payload.modelCount
      );

      return {
        ...state,
        armys: state.armys.map((army) => {
          if (army.armyId === action.payload.armyId) {
            return { ...army, units: currentUnits };
          } else {
            return { ...army };
          }
        })
      };
    },
    addModelToUnit: (state, action) => {
      const { armyId, unitId } = action.payload;
      const army = state.armys.find((currentArmy) => currentArmy.armyId === armyId);
      const unit = army && army.units.find((currentUnit) => currentUnit.unitId === unitId);
      if (!unit || unit.models.length >= unit.maxModels) return;
      unit.models.push(createAddedModel(state, armyId, unit));
    },
    removeModelFromUnit: (state, action) => {
      const { armyId, unitId, modelId } = action.payload;
      const army = state.armys.find((currentArmy) => currentArmy.armyId === armyId);
      const unit = army && army.units.find((currentUnit) => currentUnit.unitId === unitId);
      if (!unit) return;
      unit.models = unit.models.filter((model) => model.modelId !== modelId);
      if (unit.models.length === 0) {
        army.units = army.units.filter((currentUnit) => currentUnit.unitId !== unitId);
      }
    },
    removeUnitFromArmy: (state, action) => {
      const { armyId, unitId } = action.payload;
      const army = state.armys.find((currentArmy) => currentArmy.armyId === armyId);
      if (army) {
        army.units = army.units.filter((unit) => unit.unitId !== unitId);
      }
    },
    resizeUnit: (state, action) => {
      const { armyId, unitId, modelCount } = action.payload;
      const army = state.armys.find((currentArmy) => currentArmy.armyId === armyId);
      const unit = army && army.units.find((currentUnit) => currentUnit.unitId === unitId);
      if (!unit) return;
      const count = Math.max(1, Math.min(unit.maxModels, modelCount));
      while (unit.models.length < count) {
        unit.models.push(createAddedModel(state, armyId, unit));
      }
      unit.models = unit.models.slice(0, count);
    },
    selectModel: (state, action) => {
      const { armyId, unitId, modelId } = action.payload;
      let selectedModel;
      let returnObj = {
        ...state,
        armys: state.armys.map((army) => {
          // Find the target army
          if (army.armyId === armyId) {
            return {
              ...army,
              units: army.units.map((unit) => {
                // Find the target unit
                if (unit.unitId === unitId) {
                  return {
                    ...unit,
                    models: unit.models.map((model) => {
                      // Find the target model and toggle its isSelected property
                      if (model.modelId === modelId) {
                        selectedModel = model;
                        return {
                          ...model,
                          isSelected: !model.isSelected
                        };
                      } else {
                        return {
                          ...model,
                          isSelected: false
                        };
                      }
                    })
                  };
                } else {
                  return {
                    ...unit,
                    models: unit.models.map((model) => {
                      return {
                        ...model,
                        isSelected: false
                      };
                    })
                  };
                }
              })
            };
          } else {
            return {
              ...army,
              units: army.units.map((unit) => {
                return {
                  ...unit,
                  models: unit.models.map((model) => {
                    return {
                      ...model,
                      isSelected: false
                    };
                  })
                };
              })
            };
          }
        })
      };
      if (selectedModel) {
        returnObj.lastSelectedModelData = getLastSelectedModelData(selectedModel);
      }
      return returnObj;
    },
    selectUnit: (state, action) => {
      const { armyId, unitId } = action.payload;
      const unit = state.armys
        .find((army) => army.armyId === armyId)
        ?.units.find((currentUnit) => currentUnit.unitId === unitId);
      if (!unit) return;
      const selected =
        action.payload.selected ??
        !unit.models.every((model) => model.isSelected);
      state.armys = setSelectedModels(state.armys, armyId, unitId, selected);
      if (selected && unit.models[0]) {
        state.lastSelectedModelData = getLastSelectedModelData(unit.models[0]);
      }
    },
    moveSelectedModels: (state, action) => {
      const { deltaX, deltaY } = action.payload;
      state.armys.forEach((army) =>
        army.units.forEach((unit) =>
          unit.models.forEach((model) => {
            if (model.isSelected) {
              model.X += deltaX;
              model.Y += deltaY;
            }
          })
        )
      );
    }
  }
});

export const {
  loadFactionData,
  loadModelData,
  loadUnitSizeData,
  failUnitSizeData,
  setEdition,
  setTableSize,
  beginEditionCatalogLoad,
  loadEditionCatalogs,
  failEditionCatalogLoad,
  importFromNewRecruit,
  selectFaction,
  addUnitToArmy,
  addModelToUnit,
  removeModelFromUnit,
  removeUnitFromArmy,
  selectModel,
  selectUnit,
  resizeUnit,
  moveSelectedModels
} = ArmySlice.actions;

export const selectFactionData = (state) => state.ArmyReducer.factionData;
export const selectEdition = (state) => state.ArmyReducer.edition;
export const selectTableSize = (state) => state.ArmyReducer.tableSize;
export const selectCatalogDataStatus = (state) =>
  state.ArmyReducer.catalogDataStatus;
export const selectCatalogDataError = (state) =>
  state.ArmyReducer.catalogDataError;
export const selectModelData = (state) => state.ArmyReducer.modelData;
export const selectUnitMaxSizes = (state) => state.ArmyReducer.unitMaxSizes;
export const selectUnitSizeDataStatus = (state) =>
  state.ArmyReducer.unitSizeDataStatus;
export const selectUnitSizeDataError = (state) =>
  state.ArmyReducer.unitSizeDataError;
export const selectArmys = (state) => state.ArmyReducer.armys;
export const selectLastSelectedModelData = (state) =>
  state.ArmyReducer.lastSelectedModelData;

export default ArmySlice.reducer;
