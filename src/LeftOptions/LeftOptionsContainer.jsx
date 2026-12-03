import BuildingSOptions from "./BuildingsOptions/BuildingsOptions";
import FactionPickerArmy1 from "./FactionPicker/FactionPickerArmy1";
import FactionPickerArmy2 from "./FactionPicker/FactionPickerArmy2";
import GameSettings from "./GameSettings";

function LeftOptionsContainer({ width, collapsed, onToggle }) {
  return (
    <div
      className={`side-panel ${collapsed ? "collapsed" : ""}`}
      style={{ width: collapsed ? 40 : width }}
    >
      <div className="panel-toolbar">
        <button
          type="button"
          onClick={onToggle}
          aria-label={`${collapsed ? "Expand" : "Collapse"} left panel`}
          title={`${collapsed ? "Expand" : "Collapse"} left panel`}
        >
          {collapsed ? "›" : "‹"}
        </button>
      </div>
      <div className="panel-content" hidden={collapsed}>
        <GameSettings />
        <BuildingSOptions />
        <FactionPickerArmy1 />
        <FactionPickerArmy2 />
      </div>
    </div>
  );
}

export default LeftOptionsContainer;
