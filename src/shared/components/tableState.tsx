import { Box, Chip } from "@mui/material";
import React from "react";
import useTranslation from "shared/hooks/useTranslation";

enum ETableState {
  Active = 1,
  Draft,
  Pending,
  Deleted,
  NotActive,
  Blocked,
}

interface ITableState {
  state: number;
}
export const TableState: React.FC<ITableState> = ({ state }) => {
  const { t } = useTranslation();
  const stateTitle = ETableState[state];
  let stateColor;
  switch (state) {
    case ETableState.Draft:
      stateColor = "var(--mui-palette-error-500)";
      break;
    case ETableState.Active:
      stateColor = "var(--mui-palette-success-500)";
      break;
    case ETableState.Deleted:
      stateColor = "var(--mui-palette-error-500)";
      break;
    case ETableState.NotActive:
      stateColor = "var(--mui-palette-neutral-500)";
      break;
    case ETableState.Blocked:
      stateColor = "var(--mui-palette-neutral-950)";
      break;
    case ETableState.Pending:
      stateColor = "var(--mui-palette-primary-500)";
      break;
    default:
      stateColor = "var(--mui-palette-neutral-500)";
      break;
  }
  return (
    <Box>
      <Chip
        label={t(stateTitle)}
        sx={{ backgroundColor: stateColor, color: "white", fontWeight: 600 }}
      />
    </Box>
  );
};
