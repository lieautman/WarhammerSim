import { BUILDING_WALL_EDGES } from "../../GameState/BuildingSlice";

function GameBuilding({ XSize, YSize, zoom, X, Y, isRuin, is3D, walls }) {
  const wallEdges = Array.isArray(walls)
    ? walls.filter((edge) => BUILDING_WALL_EDGES.includes(edge))
    : BUILDING_WALL_EDGES;

  return (
    <div
      className={`game-building${is3D ? " is-3d" : ""}`}
      style={{
        width: `${XSize * zoom}px`,
        height: `${YSize * zoom}px`,
        backgroundColor: is3D ? "transparent" : isRuin ? "#777065" : "#555249",
        border: is3D ? "none" : "1px solid rgba(201, 165, 109, 0.45)",
        boxSizing: "border-box",
        position: "absolute",
        left: `${X * zoom}px`,
        top: `${Y * zoom}px`,
        zIndex: 100,
        transform: is3D ? "translateZ(0)" : undefined,
        "--wall-height": `${40 * zoom}px`,
        "--wall-color": isRuin ? "#403b33" : "#302d27",
        "--wall-side-color": isRuin ? "#4c463d" : "#39352e",
        "--wall-depth": `${YSize * zoom}px`
      }}
    >
      {is3D &&
        wallEdges.map((edge) => (
          <div
            key={edge}
            className={`game-building-wall game-building-wall-${edge}`}
          />
        ))}
    </div>
  );
}

export default GameBuilding;
