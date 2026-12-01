import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import Accordion from "@mui/material/Accordion";
import AccordionDetails from "@mui/material/AccordionDetails";
import AccordionSummary from "@mui/material/AccordionSummary";
import { ExpandMore } from "@mui/icons-material";
import { Button, Grid2, TextField } from "@mui/material";
import {
  addUnitToArmy,
  removeUnitFromArmy,
  resizeUnit,
  selectArmys,
  selectModelData,
  selectUnitMaxSizes,
  selectUnitSizeDataError,
  selectUnitSizeDataStatus
} from "../../Game/GameState/ArmySlice";

function ArmyUnitPicker({ armyId }) {
  const modelData = useSelector(selectModelData);
  const armys = useSelector(selectArmys);
  const unitMaxSizes = useSelector(selectUnitMaxSizes);
  const unitSizeDataStatus = useSelector(selectUnitSizeDataStatus);
  const unitSizeDataError = useSelector(selectUnitSizeDataError);
  const [newUnitCounts, setNewUnitCounts] = useState({});
  const dispatch = useDispatch();
  const army = armys.find((currentArmy) => currentArmy.armyId === armyId);
  const canAddUnits = unitSizeDataStatus === "loaded";
  const availableUnits = modelData.filter(
    (model) => model.faction_id === army.factionId
  );
  const unitsWithoutSourcedLimit = availableUnits.filter(
    (model) => !Object.prototype.hasOwnProperty.call(unitMaxSizes, model.name)
  );

  const updateNewUnitCount = (name, value, maxModels) => {
    const count = Math.max(1, Math.min(maxModels, Number(value) || 1));
    setNewUnitCounts((counts) => ({ ...counts, [name]: count }));
  };

  return (
    <Accordion>
      <AccordionSummary
        expandIcon={<ExpandMore />}
        aria-controls={`army-${armyId}-units`}
        id={`army-${armyId}-units-header`}
      >
        {`Army ${armyId + 1} Units`}
      </AccordionSummary>
      <AccordionDetails style={{ maxHeight: "70vh", overflowY: "auto" }}>
        <div>
          <strong>On board</strong>
          {army.units.length === 0 && <div>No units added.</div>}
          {army.units.map((unit) => (
            <Grid2
              container
              key={unit.unitId}
              alignItems="center"
              spacing={0.5}
              style={{ margin: "4px 0" }}
            >
              <Grid2 size={12}>{unit.models[0].name}</Grid2>
              <Grid2 size="auto">
                <Button
                  aria-label={`Remove one model from ${unit.models[0].name}`}
                  disabled={unit.models.length <= 1}
                  onClick={() =>
                    dispatch(
                      resizeUnit({
                        armyId,
                        unitId: unit.unitId,
                        modelCount: unit.models.length - 1
                      })
                    )
                  }
                >
                  -
                </Button>
              </Grid2>
              <Grid2 size="auto">
                <TextField
                  size="small"
                  type="number"
                  label="Models"
                  value={unit.models.length}
                  inputProps={{
                    min: 1,
                    max: unit.maxModels,
                    "aria-label": `Model count for ${unit.models[0].name}`
                  }}
                  onChange={(event) => {
                    const count = Number(event.target.value);
                    if (Number.isInteger(count) && count >= 1) {
                      dispatch(
                        resizeUnit({ armyId, unitId: unit.unitId, modelCount: count })
                      );
                    }
                  }}
                />
              </Grid2>
              <Grid2 size="auto">
                <Button
                  aria-label={`Add one model to ${unit.models[0].name}`}
                  disabled={unit.models.length >= unit.maxModels}
                  onClick={() =>
                    dispatch(
                      resizeUnit({
                        armyId,
                        unitId: unit.unitId,
                        modelCount: unit.models.length + 1
                      })
                    )
                  }
                >
                  +
                </Button>
              </Grid2>
              <Grid2 size="auto">
                <Button
                  color="error"
                  onClick={() =>
                    dispatch(removeUnitFromArmy({ armyId, unitId: unit.unitId }))
                  }
                >
                  Remove unit
                </Button>
              </Grid2>
            </Grid2>
          ))}
        </div>
        <hr />
        <strong>Add units</strong>
        {!canAddUnits && (
          <div role="status">
            {unitSizeDataStatus === "error"
              ? `Unable to load unit-size limits: ${unitSizeDataError}`
              : "Loading New Recruit unit-size limits..."}
          </div>
        )}
        {canAddUnits && unitsWithoutSourcedLimit.length > 0 && (
          <div role="status">
            {`${unitsWithoutSourcedLimit.length} units have no sourced New Recruit limit and are capped at 1 model.`}
          </div>
        )}
        {availableUnits.map((model) => {
          const maxModels = unitMaxSizes[model.name] ?? 1;
          const count = newUnitCounts[model.name] || 1;
          return (
            <Grid2 container key={model.id} alignItems="center" spacing={1}>
              <Grid2 size={6}>{model.name}</Grid2>
              <Grid2 size={3}>
                <TextField
                  size="small"
                  type="number"
                  label="Models"
                  value={count}
                  disabled={!canAddUnits}
                  inputProps={{
                    min: 1,
                    max: maxModels,
                    "aria-label": `New ${model.name} model count`
                  }}
                  onChange={(event) =>
                    updateNewUnitCount(model.name, event.target.value, maxModels)
                  }
                />
              </Grid2>
              <Grid2 size={3}>
                <Button
                  disabled={!canAddUnits}
                  onClick={() =>
                    dispatch(
                      addUnitToArmy({
                        armyId,
                        modelCount: count,
                        newUnit: {
                          models: [
                            {
                              modelId: 1,
                              X: 0,
                              Y: 0,
                              isSelected: false,
                              name: model.name
                            }
                          ]
                        }
                      })
                    )
                  }
                >
                  Add
                </Button>
              </Grid2>
            </Grid2>
          );
        })}
      </AccordionDetails>
    </Accordion>
  );
}

export default ArmyUnitPicker;
