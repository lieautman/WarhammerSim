import {
  Alert,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Typography
} from "@mui/material";
import { useDispatch, useSelector } from "react-redux";
import {
  EDITIONS,
  TABLE_SIZES,
  selectCatalogDataError,
  selectCatalogDataStatus,
  selectEdition,
  selectTableSize,
  setEdition,
  setTableSize
} from "../Game/GameState/ArmySlice";

function GameSettings() {
  const dispatch = useDispatch();
  const edition = useSelector(selectEdition);
  const tableSize = useSelector(selectTableSize);
  const catalogStatus = useSelector(selectCatalogDataStatus);
  const catalogError = useSelector(selectCatalogDataError);

  return (
    <section className="game-settings" aria-label="Game settings">
      <Typography variant="subtitle1" component="h2">
        Game settings
      </Typography>
      <FormControl fullWidth size="small">
        <InputLabel id="edition-select-label">Edition</InputLabel>
        <Select
          labelId="edition-select-label"
          value={edition}
          label="Edition"
          onChange={(event) => dispatch(setEdition(event.target.value))}
        >
          {EDITIONS.map((option) => (
            <MenuItem key={option.id} value={option.id}>
              {option.label}
            </MenuItem>
          ))}
        </Select>
      </FormControl>
      <FormControl fullWidth size="small">
        <InputLabel id="table-size-select-label">Table size</InputLabel>
        <Select
          labelId="table-size-select-label"
          value={tableSize}
          label="Table size"
          onChange={(event) => dispatch(setTableSize(event.target.value))}
        >
          {TABLE_SIZES.map((option) => (
            <MenuItem key={option.id} value={option.id}>
              {option.label}
            </MenuItem>
          ))}
        </Select>
      </FormControl>
      {catalogStatus === "loading" && (
        <Typography variant="caption" role="status">
          Loading {edition} edition catalogs…
        </Typography>
      )}
      {catalogError && (
        <Alert severity="error">
          Could not load {edition} edition catalogs: {catalogError}
        </Alert>
      )}
    </section>
  );
}

export default GameSettings;
