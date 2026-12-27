import { useState } from "react";
import GameSetup from "../Game/GameSetup";
import GamePlay from "../Game/GamePlay";

function LeftOptionsContainer({
  width,
  collapsed,
  onToggle,
  is3D,
  onIs3DChange
}) {
  const [phase, setPhase] = useState("setup");

  return (
    <div
      className={`side-panel left-options-panel${collapsed ? " collapsed" : ""}`}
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
      {!collapsed && (
        <>
          <nav className="game-phase-navigation" aria-label="Game phase">
            <button
              type="button"
              aria-pressed={phase === "setup"}
              onClick={() => setPhase("setup")}
            >
              Setup
            </button>
            <button
              type="button"
              aria-pressed={phase === "play"}
              onClick={() => setPhase("play")}
            >
              Play
            </button>
          </nav>
          <div className="panel-content">
            {phase === "setup" ? (
              <GameSetup />
            ) : (
              <GamePlay is3D={is3D} onIs3DChange={onIs3DChange} />
            )}
          </div>
        </>
      )}
    </div>
  );
}

export default LeftOptionsContainer;
