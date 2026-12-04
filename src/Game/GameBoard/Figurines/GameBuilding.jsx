function GameBuilding({ XSize, YSize, zoom, X, Y, isRuin, is3D }) {
  return (
    <div
      className={`game-building${is3D ? " is-3d" : ""}`}
      style={{
        width: `${XSize * zoom}px`,
        height: `${YSize * zoom}px`,
        backgroundColor: `${isRuin ? "#777065" : "#555249"}`,
        border: "1px solid rgba(201, 165, 109, 0.45)",
        boxSizing: "border-box",
        position: "absolute",
        left: `${X * zoom}px`,
        top: `${Y * zoom}px`,
        zIndex: 100,
        transform: is3D ? `translateZ(${40 * zoom}px)` : undefined,
        "--wall-height": `${40 * zoom}px`,
        "--wall-color": isRuin ? "#403b33" : "#302d27",
        "--wall-side-color": isRuin ? "#4c463d" : "#39352e",
        "--wall-depth": `${YSize * zoom}px`
      }}
    />
  );
}

export default GameBuilding;
