import * as React from "react";
import Box from "@mui/material/Box";
import Slider from "@mui/material/Slider";
import { Controller, RegisterOptions, useFormContext } from "react-hook-form";
import { FormControl } from "@mui/material";
import { BasicTypography } from "../Typography";

interface IRangeSlider {
  isValueText?: boolean;
  name: string;
  rules?: Omit<
    RegisterOptions,
    "disabled" | "valueAsNumber" | "valueAsDate" | "setValueAs"
  >;
  min: number;
  max: number;
}

export const BasicRangeSlider: React.FC<IRangeSlider> = ({
  name,
  rules,
  min,
  max,
}) => {
  const { control } = useFormContext();

  return (
    <Box sx={{ mt: 2, mx: 1 }}>
      <BasicTypography title="Average Rating" />
      <Controller
        control={control}
        name={name}
        rules={rules}
        render={({ field }) => {
          return (
            <FormControl fullWidth variant="outlined">
              <Slider
                {...field}
                min={min}
                max={max}
                valueLabelDisplay="auto"
                disableSwap
                defaultValue={[min, max]}
              />
            </FormControl>
          );
        }}
      />
    </Box>
  );
};
