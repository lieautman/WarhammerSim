import ListUploaderArmy1 from "./ListUploader/ListUploaderArmy1";
import UnitlPickerArmy1 from "./UnitPicker/UnitlPickerArmy1";
import UnitlPickerArmy2 from "./UnitPicker/UnitlPickerArmy2";

function RightOptionsContainer({ width, collapsed, onToggle }) {
  return (
    <div
      className={`side-panel ${collapsed ? "collapsed" : ""}`}
      style={{ width: collapsed ? 40 : width }}
    >
      <div className="panel-toolbar">
        <button
          type="button"
          onClick={onToggle}
          aria-label={`${collapsed ? "Expand" : "Collapse"} right panel`}
          title={`${collapsed ? "Expand" : "Collapse"} right panel`}
        >
          {collapsed ? "‹" : "›"}
        </button>
      </div>
      <div className="panel-content" hidden={collapsed}>
        <UnitlPickerArmy1 />
        <UnitlPickerArmy2 />
        <ListUploaderArmy1 />
      </div>
    </div>
  );
}

export default RightOptionsContainer;
