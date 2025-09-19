import { Box, Chip } from "@mui/material";
import React from "react";
import useTranslation from "shared/hooks/useTranslation";
import { EOrderState } from "store/enums";

interface ITableState {
  state: number;
}
export const OrderState: React.FC<ITableState> = ({ state }) => {
  const { t } = useTranslation();
  const stateTitle = EOrderState[state];
  let stateColor;
  switch (state) {
    case EOrderState.Canceled:
      stateColor = "var(--mui-palette-error-500)";
      break;
    case EOrderState.Completed:
      stateColor = "var(--mui-palette-success-500)";
      break;
    case EOrderState.Processing:
      stateColor = "var(--mui-palette-primary-500)";
      break;
    case EOrderState.Created:
      stateColor = "var(--mui-palette-neutral-300)";
      break;
    case EOrderState.Refunded:
      stateColor = "var(--mui-palette-warning-500)";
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
