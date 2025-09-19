import { Box, Chip } from "@mui/material";
import React from "react";
import { EUnitState } from "store/enums";

interface IUnitState {
  state: number;
}
export const UnitState: React.FC<IUnitState> = ({ state }) => {
  const stateTitle = EUnitState[state];
  let stateColor;
  switch (state) {
    case EUnitState.Draft:
      stateColor = "var(--mui-palette-error-500)";
      break;
    case EUnitState.Active:
      stateColor = "var(--mui-palette-success-500)";
      break;
    default:
      stateColor = "var(--mui-palette-neutral-500)";
      break;
  }
  return (
    <Box>
      <Chip
        label={stateTitle}
        sx={{ backgroundColor: stateColor, color: "white", fontWeight: 600 }}
      />
    </Box>
  );
};
