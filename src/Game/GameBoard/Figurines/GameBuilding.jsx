function GameBuilding({ XSize, YSize, zoom, X, Y, isRuin }) {
  return (
    <div
      style={{
        width: `${XSize * zoom}px`,
        height: `${YSize * zoom}px`,
        backgroundColor: `${isRuin ? "#777065" : "#555249"}`,
        border: "1px solid rgba(201, 165, 109, 0.45)",
        boxSizing: "border-box",
        position: "absolute",
        left: `${X * zoom}px`,
        top: `${Y * zoom}px`,
        zIndex: 100
      }}
    />
  );
}

export default GameBuilding;
