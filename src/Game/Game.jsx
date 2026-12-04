import { useDispatch, useSelector } from "react-redux";
import GameBoard from "./GameBoard/GameBoard";
import {
  beginEditionCatalogLoad,
  failEditionCatalogLoad,
  loadEditionCatalogs,
  selectEdition
} from "./GameState/ArmySlice";
import { useEffect } from "react";

function Game({ is3D }) {
  const dispatch = useDispatch();
  const edition = useSelector(selectEdition);

  useEffect(() => {
    let isCurrentEdition = true;
    dispatch(beginEditionCatalogLoad());

    const fetchEditionData = async (fileName) => {
      const response = await fetch(`./${edition}/${fileName}.json`);
      if (!response.ok) {
        throw new Error(
          `Failed to load ${edition} ${fileName} data (HTTP ${response.status}).`
        );
      }
      return response.json();
    };

    Promise.all([
      fetchEditionData("factionData"),
      fetchEditionData("modelData"),
      fetchEditionData("unitSizeData")
    ])
      .then(([factions, models, unitSizes]) => {
        if (isCurrentEdition) {
          dispatch(loadEditionCatalogs({ factions, models, unitSizes }));
        }
      })
      .catch((error) => {
        if (!isCurrentEdition) return;
        console.error(`Failed to load ${edition} edition catalogs.`, error);
        dispatch(
          failEditionCatalogLoad(
            error instanceof Error ? error.message : "Unknown loading error"
          )
        );
      });

    return () => {
      isCurrentEdition = false;
    };
  }, [dispatch, edition]);

  return <GameBoard is3D={is3D} />;
}

export default Game;
