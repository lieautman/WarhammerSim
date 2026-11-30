import { useState } from "react";
import LeftOptionsContainer from "./LeftOptions/LeftOptionsContainer";
import RightOptionsContainer from "./RightOptions/RightOptionsContainer";
import Game from "./Game/Game";

function App() {
  const [leftWidth, setLeftWidth] = useState(() => window.innerWidth * 0.2);
  const [rightWidth, setRightWidth] = useState(() => window.innerWidth * 0.2);
  const [leftCollapsed, setLeftCollapsed] = useState(false);
  const [rightCollapsed, setRightCollapsed] = useState(false);

  return (
    <div className="app-shell">
      <LeftOptionsContainer
        width={leftWidth}
        collapsed={leftCollapsed}
        onToggle={() => setLeftCollapsed(!leftCollapsed)}
      />
      {!leftCollapsed && (
        <ResizeHandle width={leftWidth} setWidth={setLeftWidth} side="left" />
      )}
      <main className="game-area">
        <Game />
      </main>
      {!rightCollapsed && (
        <ResizeHandle width={rightWidth} setWidth={setRightWidth} side="right" />
      )}
      <RightOptionsContainer
        width={rightWidth}
        collapsed={rightCollapsed}
        onToggle={() => setRightCollapsed(!rightCollapsed)}
      />
    </div>
  );
}

function ResizeHandle({ width, setWidth, side }) {
  const resize = (event) => {
    event.preventDefault();
    const startX = event.clientX;
    const startWidth = width;
    const direction = side === "left" ? 1 : -1;

    const onPointerMove = (moveEvent) => {
      const minimum = 160;
      const maximum = window.innerWidth * 0.4;
      setWidth(
        Math.min(
          maximum,
          Math.max(minimum, startWidth + (moveEvent.clientX - startX) * direction)
        )
      );
    };
    const onPointerUp = () => {
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
    };

    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
  };

  const adjustWidth = (event) => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    const direction = side === "left" ? 1 : -1;
    const amount = event.key === "ArrowRight" ? 10 : -10;
    setWidth(
      Math.min(
        window.innerWidth * 0.4,
        Math.max(160, width + amount * direction)
      )
    );
  };

  return (
    <div
      className="resize-handle"
      role="separator"
      aria-orientation="vertical"
      aria-label={`Resize ${side} side panel`}
      aria-valuenow={Math.round(width)}
      tabIndex={0}
      onPointerDown={resize}
      onKeyDown={adjustWidth}
    />
  );
}

export default App;
