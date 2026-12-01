import { useDispatch } from "react-redux";
import GameBoard from "./GameBoard/GameBoard";
import {
  loadFactionData,
  loadModelData,
  loadUnitSizeData,
  failUnitSizeData
} from "./GameState/ArmySlice";
import { useEffect, useState } from "react";

function Game() {
  const dispatch = useDispatch();
  const [modelDataLoaded, setModelDataLoaded] = useState(false);
  const [factionDataLoaded, setFactionDataLoaded] = useState(false);
  const [unitSizeDataLoaded, setUnitSizeDataLoaded] = useState(false);

  //loadFactionData
  useEffect(() => {
    if (!factionDataLoaded) {
      fetch("./factionData.json")
        .then((response) => response.json())
        .then((json) => dispatch(loadFactionData(json)));
      setFactionDataLoaded(true);
    }
  }, [dispatch, factionDataLoaded]);
  //loadModelData
  useEffect(() => {
    if (!modelDataLoaded) {
      fetch("./modelData.json")
        .then((response) => response.json())
        .then((json) => dispatch(loadModelData(json)));
      setModelDataLoaded(true);
    }
  }, [dispatch, modelDataLoaded]);

  useEffect(() => {
    if (!unitSizeDataLoaded) {
      fetch("./unitSizeData.json")
        .then((response) => {
          if (!response.ok) {
            throw new Error(
              `Failed to load unit-size data (HTTP ${response.status}).`
            );
          }
          return response.json();
        })
        .then((json) => dispatch(loadUnitSizeData(json)))
        .catch((error) => {
          console.error("Failed to load unit-size data.", error);
          dispatch(
            failUnitSizeData(
              error instanceof Error ? error.message : "Unknown loading error"
            )
          );
        });
      setUnitSizeDataLoaded(true);
    }
  }, [dispatch, unitSizeDataLoaded]);

  return <GameBoard />;
}

export default Game;
