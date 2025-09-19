import {
  Controller,
  FieldErrors,
  FieldValues,
  RegisterOptions,
  useFormContext,
} from "react-hook-form";
import { Box, SxProps } from "@mui/material";
import { Theme } from "@mui/system";
import { DatePicker } from "@mui/x-date-pickers";
import { useCallback } from "react";

export interface IDateTimePickerProps {
  name: string;
  defaultValue?: Date;
  minDate?: Date;
  maxDate?: Date;
  shouldDisableMonth?: (month: Date) => boolean;
  fixedMonth?: boolean;
  view?: "day" | "month" | "year";
  sx?: SxProps<Theme> | undefined;
  timezone?: string;
  rules?: Omit<
    RegisterOptions,
    "disabled" | "valueAsNumber" | "valueAsDate" | "setValueAs"
  >;
  label: string;
  disablePast?: boolean;
  width?: string;
  shouldDisableDate?: (date: Date) => boolean;
  onChangeCb?: (value: Date) => void;
}

const BasicDatePicker = ({
  name,
  defaultValue,
  timezone = "Asia/Yerevan",
  rules,
  minDate,
  maxDate,
  view = "day",
  fixedMonth = false,
  shouldDisableMonth,
  sx,
  label,
  disablePast = false,
  width = "auto",
  shouldDisableDate,
  onChangeCb,
}: IDateTimePickerProps) => {
  const {
    control,
    formState: { errors },
  } = useFormContext();

  const onChange = (value, onChange) => {
    onChange(value);
    onChangeCb?.(value);
  };

  const errorInfo = useCallback(() => {
    if (rules && Object.keys(rules).length) {
      const errorData = errors as FieldErrors<FieldValues>;
      if (errorData && Object.keys(errorData).length) {
        if (name.includes(".")) {
          const [start, end] = name.split(".");

          return errorData?.[start]?.[end];
        } else {
          return errors?.[name];
        }
      }
    }
  }, [errors, name, rules]);

  return (
    <Controller
      control={control}
      name={name}
      rules={rules}
      defaultValue={defaultValue || new Date()}
      render={({ field }) => {
        return (
          <DatePicker
            disablePast={disablePast}
            shouldDisableDate={shouldDisableDate}
            {...field}
            value={new Date(field.value)}
            onChange={(value) => {
              onChange(value, field.onChange);
            }}
            label={label}
            shouldDisableMonth={shouldDisableMonth}
            minDate={minDate}
            maxDate={maxDate}
            views={[view]}
            slots={
              fixedMonth
                ? {
                    calendarHeader: () => <Box my={2} />,
                  }
                : undefined
            }
            timezone={timezone}
            slotProps={{
              textField: {
                error: !!errorInfo(),
                helperText: errorInfo() ? errorInfo()?.message?.toString() : "",
              },
            }}
            format={view === "year" ? "yyyy" : "dd/MM/yyyy"}
            sx={{
              ...sx,
              maxWidth: "100%",
              "& input": {
                padding: "9px 14px",
                width,
              },
            }}
          />
        );
      }}
    />
  );
};

export default BasicDatePicker;
