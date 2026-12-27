import { useRef, useState } from "react";
import GameMap from "./GameMap";
import { useDispatch } from "react-redux";
import { useSelector } from "react-redux";
import {
  modifyMapCoordinates,
  resetMapCoordinates,
  selectMap
} from "../GameState/MapSlice";
import {
  removeModelFromUnit,
  selectArmys
} from "../GameState/ArmySlice";
import { FINISH_MODEL_MOVE } from "../GameState/GameHistory";

function GameBoard({ is3D }) {
  const [zoom, setZoom] = useState(1);
  const [isMovingMap, setIsMovingMap] = useState(false);
  const [isRotatingCamera, setIsRotatingCamera] = useState(false);
  const [camera, setCamera] = useState({ yaw: 0, tilt: 56 });
  const [startMouseOffset, setStartMouseOffset] = useState({ X: 0, Y: 0 });
  const [endMouseOffset, setEndMouseOffset] = useState({ X: 0, Y: 0 });
  const lastCameraPointer = useRef(null);
  const activePointers = useRef(new Map());
  const pinchStart = useRef(null);
  const dispatch = useDispatch();
  const map = useSelector(selectMap);
  const armys = useSelector(selectArmys);
  const selectedModel = armys
    .flatMap((army) =>
      army.units.flatMap((unit) =>
        unit.models
          .filter((model) => model.isSelected)
          .map((model) => ({
            armyId: army.armyId,
            unitId: unit.unitId,
            modelId: model.modelId
          }))
      )
    )[0];

  const handlePointerDown = (event) => {
    if (event.pointerType === "touch") {
      activePointers.current.set(event.pointerId, {
        X: event.clientX,
        Y: event.clientY
      });
      if (activePointers.current.size === 2) {
        const [first, second] = Array.from(activePointers.current.values());
        pinchStart.current = {
          distance: Math.hypot(first.X - second.X, first.Y - second.Y),
          zoom
        };
        setIsMovingMap(false);
        return;
      }
    }

    if (
      event.target.closest(".game-model-base") ||
      event.target.closest("button")
    ) {
      return;
    }

    event.preventDefault();
    if (event.button === 2 && is3D) {
      setIsRotatingCamera(true);
      lastCameraPointer.current = { X: event.clientX, Y: event.clientY };
      event.currentTarget.setPointerCapture(event.pointerId);
    } else if (event.button === 0 && activePointers.current.size < 2) {
      setIsMovingMap(true);
      setStartMouseOffset({ X: event.clientX, Y: event.clientY });
      event.currentTarget.setPointerCapture(event.pointerId);
    }
    event.stopPropagation();
  };

  const handlePointerMove = (event) => {
    if (event.pointerType === "touch" && activePointers.current.has(event.pointerId)) {
      activePointers.current.set(event.pointerId, {
        X: event.clientX,
        Y: event.clientY
      });
      if (activePointers.current.size === 2 && pinchStart.current) {
        const [first, second] = Array.from(activePointers.current.values());
        const distance = Math.hypot(
          first.X - second.X,
          first.Y - second.Y
        );
        if (pinchStart.current.distance > 0) {
          setZoom(
            Math.max(
              0.25,
              Math.min(
                6,
                pinchStart.current.zoom *
                  (distance / pinchStart.current.distance)
              )
            )
          );
        }
        return;
      }
    }

    if (isRotatingCamera && lastCameraPointer.current) {
      const deltaX = event.clientX - lastCameraPointer.current.X;
      const deltaY = event.clientY - lastCameraPointer.current.Y;
      setCamera((currentCamera) => ({
        yaw: currentCamera.yaw + deltaX * 0.5,
        tilt: Math.max(25, Math.min(80, currentCamera.tilt - deltaY * 0.4))
      }));
      lastCameraPointer.current = { X: event.clientX, Y: event.clientY };
      event.stopPropagation();
      return;
    }
    if (isMovingMap && activePointers.current.size < 2) {
      dispatch(
        modifyMapCoordinates({
          X: event.clientX - startMouseOffset.X + endMouseOffset.X,
          Y: event.clientY - startMouseOffset.Y + endMouseOffset.Y
        })
      );
    }
  };

  const handlePointerUp = (event) => {
    activePointers.current.delete(event.pointerId);
    if (activePointers.current.size < 2) {
      pinchStart.current = null;
    }
    if (activePointers.current.size === 1) {
      const remainingPointer = Array.from(activePointers.current.values())[0];
      setStartMouseOffset(remainingPointer);
      setEndMouseOffset({ X: map.X, Y: map.Y });
      setIsMovingMap(true);
    } else {
      setIsMovingMap(false);
      setEndMouseOffset({ X: map.X, Y: map.Y });
    }
    setIsRotatingCamera(false);
    lastCameraPointer.current = null;
    dispatch({ type: FINISH_MODEL_MOVE });
  };

  return (
    <div
      className="game-board-viewport"
      style={{
        width: "100%",
        flex: 1,
        minWidth: 0,
        height: "100%",
        backgroundColor: "#101214",
        overflow: "hidden",
        position: "relative",
        perspective: is3D ? "1400px" : undefined,
        perspectiveOrigin: "50% 50%"
      }}
      onWheel={(event) => {
        setZoom((currentZoom) =>
          Math.max(
            0.25,
            Math.min(6, currentZoom + (event.deltaY > 0 ? -0.1 : 0.1))
          )
        );
        event.stopPropagation();
      }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onContextMenu={(event) => {
        if (is3D) event.preventDefault();
      }}
    >
      <div
        className="game-board-controls"
        role="group"
        aria-label="Board controls"
      >
        <button
          type="button"
          aria-label="Zoom in"
          onClick={() =>
            setZoom((currentZoom) => Math.min(6, currentZoom + 0.2))
          }
        >
          +
        </button>
        <button
          type="button"
          aria-label="Zoom out"
          onClick={() =>
            setZoom((currentZoom) => Math.max(0.25, currentZoom - 0.2))
          }
        >
          −
        </button>
        <button
          type="button"
          onClick={() => {
            dispatch(resetMapCoordinates());
            setEndMouseOffset({ X: 0, Y: 0 });
          }}
        >
          Reset map
        </button>
        {selectedModel && (
          <button
            className="game-board-remove"
            type="button"
            onClick={() => dispatch(removeModelFromUnit(selectedModel))}
          >
            Remove model
          </button>
        )}
      </div>
      <GameMap zoom={zoom} is3D={is3D} camera={camera} />
    </div>
  );
}

export default GameBoard;
