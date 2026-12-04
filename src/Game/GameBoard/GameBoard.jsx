import { useRef, useState } from "react";
import GameMap from "./GameMap";
import { useDispatch } from "react-redux";
import { useSelector } from "react-redux";
import {
  modifyMapCoordinates,
  resetMapCoordinates,
  selectMap
} from "../GameState/MapSlice";
import { FINISH_MODEL_MOVE } from "../GameState/GameHistory";
import { Button } from "@mui/material";

function GameBoard({ is3D }) {
  const [zoom, setZoom] = useState(1);
  const [isMovingMap, setIsMovingMap] = useState(false);
  const [isRotatingCamera, setIsRotatingCamera] = useState(false);
  const [camera, setCamera] = useState({ yaw: 0, tilt: 56 });
  const [startMouseOffset, setStartMouseOffset] = useState({ X: 0, Y: 0 });
  const [endMouseOffset, setEndMouseOffset] = useState({ X: 0, Y: 0 });
  const lastCameraPointer = useRef(null);
  const dispatch = useDispatch();
  const map = useSelector(selectMap);

  return (
    <div
      className="game-board-viewport"
      style={{
        width: "100%",
        flex: 1,
        minWidth: 0,
        height: "100vh",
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
      onMouseDown={(event) => {
        event.preventDefault();
        if (event.button === 2 && is3D) {
          setIsRotatingCamera(true);
          lastCameraPointer.current = { X: event.clientX, Y: event.clientY };
        } else if (event.button === 0) {
          setIsMovingMap(true);
          setStartMouseOffset({ X: event.clientX, Y: event.clientY });
        }
        event.stopPropagation();
      }}
      onMouseUp={(event) => {
        event.preventDefault();
        setIsMovingMap(false);
        setIsRotatingCamera(false);
        lastCameraPointer.current = null;
        setEndMouseOffset({ X: map.X, Y: map.Y });
        dispatch({ type: FINISH_MODEL_MOVE });
        event.stopPropagation();
      }}
      onMouseMove={(event) => {
        event.preventDefault();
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
        if (isMovingMap) {
          dispatch(
            modifyMapCoordinates({
              X: event.clientX - startMouseOffset.X + endMouseOffset.X,
              Y: event.clientY - startMouseOffset.Y + endMouseOffset.Y
            })
          );
        }
        event.stopPropagation();
      }}
      onMouseLeave={(event) => {
        event.preventDefault();
        setIsMovingMap(false);
        setIsRotatingCamera(false);
        lastCameraPointer.current = null;
        setEndMouseOffset({ X: map.X, Y: map.Y });
        dispatch({ type: FINISH_MODEL_MOVE });
        event.stopPropagation();
      }}
      onContextMenu={(event) => {
        if (is3D) event.preventDefault();
      }}
    >
      <Button
        variant="contained"
        style={{
          position: "absolute",
          left: "50vw",
          top: "50vh"
        }}
        onClick={() => {
          dispatch(resetMapCoordinates());
          setEndMouseOffset({ X: 0, Y: 0 });
        }}
      >
        Reset map
      </Button>
      <GameMap zoom={zoom} is3D={is3D} camera={camera} />
    </div>
  );
}

export default GameBoard;
