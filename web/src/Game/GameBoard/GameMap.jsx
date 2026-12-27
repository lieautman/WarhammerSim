import GameModel from "./Figurines/GameModel";
import GameBuilding from "./Figurines/GameBuilding";
import { useDispatch, useSelector } from "react-redux";
import {
  BOARD_EXTENSION_OFFSET,
  selectBuildings
} from "../GameState/BuildingSlice";
import { selectMap } from "../GameState/MapSlice";
import {
  selectArmys,
  moveSelectedModels,
  removeModelFromUnit,
  getTableDimensions,
  selectTableSize
} from "../GameState/ArmySlice";
import { useEffect, useRef, useState } from "react";

function GameMap({ zoom, is3D, camera }) {
  const armys = useSelector(selectArmys);
  const tableSize = useSelector(selectTableSize);
  const buildings = useSelector(selectBuildings);
  const map = useSelector(selectMap);
  const tableDimensions = getTableDimensions(tableSize);
  const boardExtensionSize = BOARD_EXTENSION_OFFSET * zoom;
  //model movement
  const [isMovingModels, setIsMovingModels] = useState(false);
  const [currentMouseCoords, setCurrentMouseCoords] = useState({ X: 0, Y: 0 }); //can add model width to both numbers to draw line from center
  const [moveAnchor, setMoveAnchor] = useState(null);
  const [hoveredModel, setHoveredModel] = useState(null);
  const dragStart = useRef(null);
  const dispatch = useDispatch();

  useEffect(() => {
    const handleDelete = (event) => {
      const target = event.target;
      if (
        event.key !== "Delete" ||
        !hoveredModel ||
        target instanceof HTMLInputElement ||
        target instanceof HTMLTextAreaElement ||
        target instanceof HTMLSelectElement ||
        target.isContentEditable
      ) {
        return;
      }

      event.preventDefault();
      dispatch(removeModelFromUnit(hoveredModel));
      setHoveredModel(null);
      setIsMovingModels(false);
    };

    window.addEventListener("keydown", handleDelete);
    return () => window.removeEventListener("keydown", handleDelete);
  }, [dispatch, hoveredModel]);

  const startModelMove = (event, anchorModel) => {
    dragStart.current = {
      clientX: event.clientX,
      clientY: event.clientY,
      lastDeltaX: 0,
      lastDeltaY: 0,
      snapOnStart: event.ctrlKey,
      axis: null,
      anchorX: anchorModel.X,
      anchorY: anchorModel.Y
    };
    setMoveAnchor(anchorModel);
    setCurrentMouseCoords({ X: anchorModel.X, Y: anchorModel.Y });
    setIsMovingModels(true);
  };

  const finishModelMove = () => {
    dragStart.current = null;
    setIsMovingModels(false);
  };

  return (
    <div
      className={`game-map${is3D ? " is-3d" : ""}`}
      style={{
        width: `${tableDimensions.width * 10 * zoom}px`,
        height: `${tableDimensions.height * 10 * zoom}px`,
        position: "relative",
        left: `${map.X}px`,
        top: `${map.Y}px`,
        background:
          "linear-gradient(#252321 0, #252321 var(--board-extension-size), #41413a var(--board-extension-size), #41413a calc(100% - var(--board-extension-size)), #252321 calc(100% - var(--board-extension-size)), #252321 100%)",
        transformStyle: "preserve-3d",
        transformOrigin: "center center",
        transform: is3D
          ? `rotateX(${camera.tilt}deg) rotateZ(${camera.yaw}deg)`
          : undefined,
        "--board-thickness": `${20 * zoom}px`,
        "--board-extension-size": `${boardExtensionSize}px`
      }}
      onPointerMove={(event) => {
        const start = dragStart.current;
        if (start && isMovingModels) {
          event.preventDefault();
          const screenX = (event.clientX - start.clientX) / zoom;
          const screenY = (event.clientY - start.clientY) / zoom;
          const yaw = is3D ? (camera.yaw * Math.PI) / 180 : 0;
          const tilt = is3D ? (camera.tilt * Math.PI) / 180 : 0;
          const rotatedY = screenY / Math.max(Math.cos(tilt), 0.17);
          const movementX = Math.cos(yaw) * screenX + Math.sin(yaw) * rotatedY;
          const movementY = -Math.sin(yaw) * screenX + Math.cos(yaw) * rotatedY;
          if (event.ctrlKey) start.snapOnStart = true;
          const shouldSnap = start.snapOnStart;
          let targetDeltaX = movementX;
          let targetDeltaY = movementY;
          if (shouldSnap) {
            if (
              !start.axis &&
              Math.hypot(movementX, movementY) >= 1
            ) {
              start.axis =
                Math.abs(movementX) >= Math.abs(movementY) ? "x" : "y";
            }

            if (start.axis === "x") {
              targetDeltaX =
                Math.round(start.anchorX + movementX) - start.anchorX;
              targetDeltaY = 0;
            } else if (start.axis === "y") {
              targetDeltaX = 0;
              targetDeltaY =
                Math.round(start.anchorY + movementY) - start.anchorY;
            } else {
              targetDeltaX = 0;
              targetDeltaY = 0;
            }
          }
          const deltaX = targetDeltaX - start.lastDeltaX;
          const deltaY = targetDeltaY - start.lastDeltaY;
          if (deltaX !== 0 || deltaY !== 0) {
            dispatch(moveSelectedModels({ deltaX, deltaY }));
          }
          start.lastDeltaX = targetDeltaX;
          start.lastDeltaY = targetDeltaY;
          setCurrentMouseCoords({
            X: targetDeltaX + start.anchorX,
            Y: targetDeltaY + start.anchorY
          });
          event.stopPropagation();
        }
      }}
      onPointerUp={finishModelMove}
      onPointerCancel={finishModelMove}
    >
      {is3D && (
        <>
          <div className="game-board-side game-board-side-back" />
          <div className="game-board-side game-board-side-front" />
          <div className="game-board-side game-board-side-left" />
          <div className="game-board-side game-board-side-right" />
        </>
      )}
      {armys[0].units.map((unit) =>
        unit.models.map((model) => (
          <GameModel
            key={unit.unitId + "_" + model.modelId}
            modelId={model.modelId}
            unitId={unit.unitId}
            armyId={armys[0].armyId}
            zoom={zoom}
            movement={model.movement}
            baseWidth={model.baseWidth}
            baseHeight={model.baseHeight}
            X={model.X}
            Y={model.Y}
            isSelected={model.isSelected}
            name={model.name}
            setIsMovingModels={setIsMovingModels}
            startModelMove={startModelMove}
            unitAnchor={unit.models[0]}
            setHoveredModel={setHoveredModel}
            color={"rgb(211, 39, 0)"}
            selectedColor={"rgb(211, 139, 100)"}
            is3D={is3D}
          />
        ))
      )}
      {armys[1].units.map((unit) =>
        unit.models.map((model) => (
          <GameModel
            key={unit.unitId + "_" + model.modelId}
            modelId={model.modelId}
            unitId={unit.unitId}
            armyId={armys[1].armyId}
            zoom={zoom}
            movement={model.movement}
            baseWidth={model.baseWidth}
            baseHeight={model.baseHeight}
            X={model.X}
            Y={model.Y}
            isSelected={model.isSelected}
            name={model.name}
            setIsMovingModels={setIsMovingModels}
            startModelMove={startModelMove}
            unitAnchor={unit.models[0]}
            setHoveredModel={setHoveredModel}
            color={"rgb(0, 60, 211)"}
            selectedColor={"rgb(100, 160, 211)"}
            is3D={is3D}
          />
        ))
      )}
      {buildings.map((building) => (
        <GameBuilding
          key={building.buildingId}
          XSize={building.XSize}
          YSize={building.YSize}
          zoom={zoom}
          X={building.X}
          Y={building.Y}
          walls={building.walls}
          isRuin={building.isRuin}
          is3D={is3D}
        />
      ))}
      <svg
        style={{
          position: "absolute",
          zIndex: 2,
          pointerEvents: "none"
        }}
        width={`${tableDimensions.width * 10 * zoom}px`}
        height={`${tableDimensions.height * 10 * zoom}px`}
      >
        <text
          style={{
            fill: "#e7a18d",
            display: !isMovingModels ? "none" : "block"
          }}
          x={`${currentMouseCoords.X * zoom}px`}
          y={`${currentMouseCoords.Y * zoom}px`}
        >
          {Math.sqrt(
            Math.pow(currentMouseCoords.X - (moveAnchor?.X ?? 0), 2) +
              Math.pow(currentMouseCoords.Y - (moveAnchor?.Y ?? 0), 2)
          ) / 10}
          '
        </text>
        <line
          style={{ display: !isMovingModels ? "none" : "block" }}
          x1={`${
            ((moveAnchor?.X ?? 0) +
              ((moveAnchor?.baseWidth ?? 0) / 2) * 10) *
            zoom
          }px`}
          y1={`${
            ((moveAnchor?.Y ?? 0) +
              ((moveAnchor?.baseHeight ?? 0) / 2) * 10) *
            zoom
          }px`}
          x2={`${
            (currentMouseCoords.X +
              ((moveAnchor?.baseWidth ?? 0) / 2) * 10) *
            zoom
          }px`}
          y2={`${
            (currentMouseCoords.Y +
              ((moveAnchor?.baseHeight ?? 0) / 2) * 10) *
            zoom
          }px`}
          stroke={
            (moveAnchor?.movement ?? 0) >
            Math.sqrt(
              Math.pow(currentMouseCoords.X - (moveAnchor?.X ?? 0), 2) +
                Math.pow(currentMouseCoords.Y - (moveAnchor?.Y ?? 0), 2)
            ) /
              10
              ? "#d1ab69"
              : "#cb735e"
          }
          strokeWidth="4"
        />
      </svg>
    </div>
  );
}

export default GameMap;
