import { Box, Chip } from "@mui/material";
import React from "react";

enum ETableState {
  Active = 1,
  Draft,
}

interface ITableState {
  state: number;
}
export const EventOrganizationState: React.FC<ITableState> = ({ state }) => {
  const stateTitle = ETableState[state];
  let stateColor;
  switch (state) {
    case ETableState.Draft:
      stateColor = "var(--mui-palette-error-500)";
      break;
    case ETableState.Active:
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
