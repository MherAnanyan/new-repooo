import { Box, Chip } from "@mui/material";
import React from "react";
import useTranslation from "shared/hooks/useTranslation";
import { EEventState } from "store/enums";

interface ITableState {
  state: number;
}
export const EventState: React.FC<ITableState> = ({ state }) => {
  const { t } = useTranslation();
  const stateTitle = EEventState[state];
  let stateColor;
  switch (state) {
    case EEventState.Active:
      stateColor = "var(--mui-palette-success-500)";
      break;
    case EEventState.Draft:
      stateColor = "var(--mui-palette-neutral-300)";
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
