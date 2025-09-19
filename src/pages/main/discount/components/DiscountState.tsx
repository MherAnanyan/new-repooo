import { Box, Chip } from "@mui/material";
import React from "react";
import useTranslation from "shared/hooks/useTranslation";
import { EDiscountState } from "store/enums";

interface ITableState {
  state: number;
}
export const DiscountState: React.FC<ITableState> = ({ state }) => {
  const { t } = useTranslation();
  const stateTitle = EDiscountState[state];
  let stateColor;
  switch (state) {
    case EDiscountState.Active:
      stateColor = "var(--mui-palette-success-500)";
      break;
    case EDiscountState.Draft:
      stateColor = "var(--mui-palette-warning-500)";
      break;
    case EDiscountState.Terminated:
      stateColor = "var(--mui-palette-error-500)";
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
