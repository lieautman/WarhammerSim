import BuildingSOptions from "../LeftOptions/BuildingsOptions/BuildingsOptions";
import FactionPickerArmy1 from "../LeftOptions/FactionPicker/FactionPickerArmy1";
import FactionPickerArmy2 from "../LeftOptions/FactionPicker/FactionPickerArmy2";
import GameSettings from "../LeftOptions/GameSettings";
import ArmyListImporter from "./ArmyListImporter";

function GameSetup() {
  return (
    <div className="game-phase-content" aria-label="Setup phase">
      <GameSettings />
      <BuildingSOptions />
      <section className="game-phase-section" aria-label="Army setup">
        <h2>Armies</h2>
        <div className="army-setup">
          <div>
            <h3>Army 1</h3>
            <FactionPickerArmy1 />
            <ArmyListImporter armyId={0} />
          </div>
          <div>
            <h3>Army 2</h3>
            <FactionPickerArmy2 />
            <ArmyListImporter armyId={1} />
          </div>
        </div>
      </section>
    </div>
  );
}

export default GameSetup;
