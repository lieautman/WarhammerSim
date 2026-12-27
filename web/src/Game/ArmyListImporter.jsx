import { Button, TextField } from "@mui/material";
import { useState } from "react";
import { useDispatch } from "react-redux";
import { importFromNewRecruit } from "./GameState/ArmySlice";

function ArmyListImporter({ armyId }) {
  const [armyJson, setArmyJson] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const dispatch = useDispatch();

  const importArmy = () => {
    try {
      const data = JSON.parse(armyJson);
      const force = data?.roster?.forces?.[0];
      if (
        typeof force?.catalogueName !== "string" ||
        !Array.isArray(force.selections)
      ) {
        throw new Error("This is not a valid New Recruit army list.");
      }

      const names = force.selections
        .slice(3)
        .filter((item) => typeof item?.name === "string")
        .map((item) => item.name);
      if (names.length === 0) {
        throw new Error("No units were found in this army list.");
      }

      dispatch(
        importFromNewRecruit({
          factionName: force.catalogueName,
          units: names,
          armyId
        })
      );
      setErrorMessage("");
    } catch (error) {
      console.error(`Could not import Army ${armyId + 1}.`, error);
      setErrorMessage(
        error instanceof Error ? error.message : "Could not import this army."
      );
    }
  };

  return (
    <section className="army-list-importer" aria-label={`Import Army ${armyId + 1}`}>
      <h4>Import New Recruit list</h4>
      <div className="army-list-importer-controls">
        <TextField
          size="small"
          fullWidth
          multiline
          minRows={3}
          label="Paste New Recruit JSON"
          value={armyJson}
          onChange={(event) => setArmyJson(event.target.value)}
        />
        <Button variant="contained" onClick={importArmy}>
          Import
        </Button>
      </div>
      {errorMessage && (
        <p className="army-list-importer-error" role="alert">
          {errorMessage}
        </p>
      )}
    </section>
  );
}

export default ArmyListImporter;
