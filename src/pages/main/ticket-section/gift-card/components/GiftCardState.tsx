import { Box, Chip } from "@mui/material";
import React from "react";
import useTranslation from "shared/hooks/useTranslation";
import { EGiftCardState } from "store/enums";

interface ITableState {
  state: number;
}
export const GiftCardState: React.FC<ITableState> = ({ state }) => {
  const { t } = useTranslation();
  const stateTitle = EGiftCardState[state];
  let stateColor;
  switch (state) {
    case EGiftCardState.Expired:
      stateColor = "var(--mui-palette-error-500)";
      break;
    case EGiftCardState.Activated:
      stateColor = "var(--mui-palette-success-500)";
      break;
    case EGiftCardState.Canceled:
      stateColor = "var(--mui-palette-error-500)";
      break;
    case EGiftCardState.Created:
      stateColor = "var(--mui-palette-neutral-500)";
      break;
    case EGiftCardState.Paid:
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
