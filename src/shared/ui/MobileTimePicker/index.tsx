import { SxProps } from "@mui/material";
import { Theme } from "@mui/system";
import { MobileTimePicker } from "@mui/x-date-pickers";
import { Controller, RegisterOptions, useFormContext } from "react-hook-form";

export interface IDateTimePickerProps {
  name: string;
  defaultValue: Date;
  sx?: SxProps<Theme> | undefined;
  rules?: Omit<
    RegisterOptions,
    "disabled" | "valueAsNumber" | "valueAsDate" | "setValueAs"
  >;
}

const BasicTimePicker = ({
  name,
  defaultValue,
  rules,
  sx,
}: IDateTimePickerProps) => {
  const { control } = useFormContext();
  return (
    <Controller
      control={control}
      name={name}
      rules={rules}
      defaultValue={defaultValue}
      render={({ field }) => {
        return (
          <MobileTimePicker
            {...field}
            label="Select Time"
            // onChange={handleTimeChange}
            ampm={false}
            sx={{
              ...sx,
              "& input": {
                padding: "8.5px 14px",
              },
            }}
          />
        );
      }}
    />
  );
};

export default BasicTimePicker;
