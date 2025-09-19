import type { Components } from "@mui/material/styles";

import type { Theme } from "../types";

export const MuiSlider = {
  styleOverrides: {
    root: {
      [`& .MuiSlider-thumb`]: {
        top: "50%",
        transform: "translate(-50%, -50%)",
      },
    },
  },
} satisfies Components<Theme>["MuiSlider"];
