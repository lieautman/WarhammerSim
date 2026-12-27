import { Checkbox, FormControlLabel } from "@mui/material";
import ArmyUnitPicker from "./ArmyUnitPicker";

function GamePlay({ is3D, onIs3DChange }) {
  return (
    <div className="game-phase-content" aria-label="Play phase">
      <section className="game-phase-section">
        <h2>Play</h2>
        <FormControlLabel
          control={
            <Checkbox
              checked={is3D}
              onChange={(event) => onIs3DChange(event.target.checked)}
            />
          }
          label="3D mode"
        />
      </section>
      <section className="game-phase-section" aria-label="Army units">
        <h2>Army units and models</h2>
        <ArmyUnitPicker armyId={0} />
        <ArmyUnitPicker armyId={1} />
      </section>
    </div>
  );
}

export default GamePlay;
