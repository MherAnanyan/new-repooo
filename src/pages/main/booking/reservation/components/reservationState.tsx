import { Box, Chip } from "@mui/material";
import React from "react";
import { EReservationState } from "store/enums";

interface IStateValue {
  state: number;
}
export const ReservationState: React.FC<IStateValue> = ({ state }) => {
  const stateTitle = EReservationState[state];
  let stateColor;
  switch (state) {
    case EReservationState.Processing:
      stateColor = "var(--mui-palette-primary-500)";
      break;
    case EReservationState.Active:
      stateColor = "var(--mui-palette-success-500)";
      break;
    case EReservationState.NotActive:
      stateColor = "var(--mui-palette-neutral-500)";
      break;
    case EReservationState.Canceled:
      stateColor = "var(--mui-palette-error-500)";
      break;
    case EReservationState.Paid:
      stateColor = "var(--mui-palette-success-main)";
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
