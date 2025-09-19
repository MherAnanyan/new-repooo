import { Box, Chip } from "@mui/material";
import React from "react";
import { ETicketState } from "store/enums";

interface IStateValue {
  state: number;
}
export const TicketState: React.FC<IStateValue> = ({ state }) => {
  const stateTitle = ETicketState[state];
  let stateColor;
  switch (state) {
    case ETicketState.Used:
      stateColor = "var(--mui-palette-success-500)";
      break;
    case ETicketState.Canceled:
      stateColor = "var(--mui-palette-error-500)";
      break;
    case ETicketState.Paid:
      stateColor = "var(--mui-palette-success-main)";
      break;
    case ETicketState.Expired:
      stateColor = "var(--mui-palette-neutral-500)";
      break;
    case ETicketState.Refunded:
      stateColor = "var(--mui-palette-primary-500)";
      break;
    default:
      stateColor = "var(--mui-palette-primary-500)";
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
