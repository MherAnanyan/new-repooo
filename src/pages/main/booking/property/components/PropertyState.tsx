import { Chip } from "@mui/material";
import React from "react";
import { EPropertyState } from "../enum";

interface ITableState {
  state: number;
}
export const PropertyState: React.FC<ITableState> = ({ state }) => {
  const stateTitle = EPropertyState[state];
  let stateColor;
  switch (state) {
    case EPropertyState.Draft:
      stateColor = "var(--mui-palette-error-500)";
      break;
    case EPropertyState.Active:
      stateColor = "var(--mui-palette-success-500)";
      break;
    case EPropertyState.Pending:
      stateColor = "var(--mui-palette-info-500)";
      break;
    default:
      stateColor = "var(--mui-palette-neutral-500)";
      break;
  }
  return (
    <Chip
      label={stateTitle}
      sx={{ backgroundColor: stateColor, color: "white", fontWeight: 600 }}
    />
  );
};
