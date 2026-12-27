import Accordion from "@mui/material/Accordion";
import AccordionSummary from "@mui/material/AccordionSummary";
import AccordionDetails from "@mui/material/AccordionDetails";
import { ExpandMore } from "@mui/icons-material";
import {
  Alert,
  Button,
  Checkbox,
  FormControl,
  Grid2,
  InputLabel,
  MenuItem,
  Select,
  TextField,
  Typography
} from "@mui/material";
import ListOfBuildings from "./ListOfBuildings";
import { useDispatch, useSelector } from "react-redux";
import {
  BOARD_EXTENSION_OFFSET,
  addBuilding,
  loadBuildingLayout,
  selectBuildings,
  selectSelectedBuildingLayout
} from "../../Game/GameState/BuildingSlice";
import { useEffect, useState } from "react";
import {
  selectEdition,
  selectTableSize
} from "../../Game/GameState/ArmySlice";

function BuildingSOptions() {
  const dispatch = useDispatch();
  const selectedLayoutId = useSelector(selectSelectedBuildingLayout);
  const buildings = useSelector(selectBuildings);
  const edition = useSelector(selectEdition);
  const tableSize = useSelector(selectTableSize);
  const [buildingHeight, setBuildingHeight] = useState(10);
  const [buildingWidth, setBuildingWidth] = useState(10);
  const [buildingX, setBuildingX] = useState(50);
  const [buildingY, setBuildingY] = useState(50);
  const [buildingIsRuin, setBuildingIsRuin] = useState(false);
  const [tournamentLayouts, setTournamentLayouts] = useState([]);
  const [layoutLoadError, setLayoutLoadError] = useState(null);
  const [layoutLoading, setLayoutLoading] = useState(false);

  useEffect(() => {
    let isMounted = true;

    setTournamentLayouts([]);
    setLayoutLoadError(null);
    if (edition !== "11th") {
      setLayoutLoading(false);
      return () => {
        isMounted = false;
      };
    }

    setLayoutLoading(true);
    fetch(`./${edition}/tournamentLayouts.json`)
      .then((response) => {
        if (!response.ok)
          throw new Error(`Request failed with status ${response.status}`);
        return response.json();
      })
      .then((data) => {
        if (!Array.isArray(data.layouts))
          throw new Error("Tournament layout data is invalid");
        if (isMounted) setTournamentLayouts(data.layouts);
      })
      .catch((error) => {
        console.error("Failed to load tournament layouts:", error);
        if (isMounted) setLayoutLoadError(error.message);
      })
      .finally(() => {
        if (isMounted) setLayoutLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [edition]);

  useEffect(() => {
    if (!selectedLayoutId) return;
    const layout = tournamentLayouts.find(
      (item) => item.id === selectedLayoutId
    );
    if (
      !layout ||
      (layout.terrain.length === buildings.length &&
        layout.terrain.every((building, index) => {
          const currentBuilding = buildings[index];
          return (
            currentBuilding.X === building.X &&
            currentBuilding.Y === building.Y - BOARD_EXTENSION_OFFSET &&
            currentBuilding.XSize === building.XSize &&
            currentBuilding.YSize === building.YSize
          );
        }))
    ) {
      return;
    }

    dispatch(loadBuildingLayout(layout));
  }, [buildings, dispatch, selectedLayoutId, tournamentLayouts]);

  const layoutsMatchTableSize = tableSize === "44x60";

  return (
    <Accordion>
      <AccordionSummary
        expandIcon={<ExpandMore />}
        aria-controls="panel1-content"
        id="panel1-header"
      >
        Buildings Options
      </AccordionSummary>
      <AccordionDetails>
        <Typography variant="subtitle2" gutterBottom>
          Tournament terrain setup
        </Typography>
        <FormControl fullWidth size="small" sx={{ mb: 1 }}>
          <InputLabel id="tournament-layout-label">Layout</InputLabel>
          <Select
            labelId="tournament-layout-label"
            value={edition === "11th" ? selectedLayoutId || "" : ""}
            label="Layout"
            disabled={
              edition !== "11th" ||
              !layoutsMatchTableSize ||
              tournamentLayouts.length === 0
            }
            onChange={(event) => {
              const layout = tournamentLayouts.find(
                (item) => item.id === event.target.value
              );
              if (layout) dispatch(loadBuildingLayout(layout));
            }}
          >
            <MenuItem value="" disabled>
              {edition !== "11th"
                ? "No layouts available for this edition"
                : !layoutsMatchTableSize
                  ? "Layouts require a 44 × 60 in table"
                  : layoutLoading
                    ? "Loading layouts..."
                    : "Choose a layout"}
            </MenuItem>
            {tournamentLayouts.map((layout) => (
              <MenuItem key={layout.id} value={layout.id}>
                {layout.label}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
        {edition === "11th" && (
          <Typography variant="caption" component="p" sx={{ mt: 0, mb: 1 }}>
            11th-edition Event Companion v1.2 (August 2026), via{" "}
            <a
              href="https://rapidingress.com/40k-layout-reference"
              target="_blank"
              rel="noreferrer"
            >
              Rapid Ingress
            </a>
            . Footprints are shown as rectangles.
          </Typography>
        )}
        {edition !== "11th" && (
          <Typography variant="caption" component="p" sx={{ mt: 0, mb: 1 }}>
            No tournament layouts are available for this edition yet.
          </Typography>
        )}
        {layoutLoadError && (
          <Alert severity="error" sx={{ mb: 1 }}>
            Could not load tournament layouts: {layoutLoadError}
          </Alert>
        )}
        <Grid2 container spacing={1}>
          <Grid2 size={6}>Add new building</Grid2>
          <Grid2 size={6}>
            <Checkbox
              checked={buildingIsRuin}
              onChange={() => {
                setBuildingIsRuin(!buildingIsRuin);
              }}
            />
            Ruin
          </Grid2>
          <Grid2 size={6}>
            <TextField
              label={"Height"}
              type={"number"}
              defaultValue={1}
              onChange={(event) => setBuildingHeight(event.target.value * 10)}
              InputLabelProps={{ shrink: true }}
            />
          </Grid2>
          <Grid2 size={6}>
            <TextField
              label={"Width"}
              type={"number"}
              defaultValue={1}
              onChange={(event) => setBuildingWidth(event.target.value * 10)}
              InputLabelProps={{ shrink: true }}
            />
          </Grid2>
          <Grid2 size={6}>
            <TextField
              label={"X Coord"}
              type={"number"}
              defaultValue={5}
              onChange={(event) => setBuildingX(event.target.value * 10)}
              InputLabelProps={{ shrink: true }}
            />
          </Grid2>
          <Grid2 size={6}>
            <TextField
              label={"Y Coord"}
              type={"number"}
              defaultValue={5}
              onChange={(event) => setBuildingY(event.target.value * 10)}
              InputLabelProps={{ shrink: true }}
            />
          </Grid2>
          <Grid2 size={12}>
            <Button
              variant="contained"
              fullWidth
              onClick={() => {
                dispatch(
                  addBuilding({
                    XSize: buildingWidth,
                    YSize: buildingHeight,
                    X: buildingX,
                    Y: buildingY,
                    isRuin: buildingIsRuin,
                    walls: ["north", "east", "south", "west"]
                  })
                );
              }}
            >
              Add
            </Button>
          </Grid2>
        </Grid2>
        <ListOfBuildings />
      </AccordionDetails>
    </Accordion>
  );
}

export default BuildingSOptions;
