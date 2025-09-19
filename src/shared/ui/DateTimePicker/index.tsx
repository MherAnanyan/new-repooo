import { Controller, RegisterOptions, useFormContext } from "react-hook-form";
import { Box, SxProps } from "@mui/material";
import { Theme } from "@mui/system";
import { DateTimePicker } from "@mui/x-date-pickers";
import useTranslation from "shared/hooks/useTranslation";

export interface IDateTimePickerProps {
  name: string;
  defaultValue?: Date;
  minDate?: Date;
  maxDate?: Date;
  shouldDisableMonth?: (month: Date) => boolean;
  fixedMonth?: boolean;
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
  disabled?: boolean;
  customValidate?: (value: Date) => true | string | Promise<boolean | string>;
  disableTyping?: boolean;
}

const BasicDateTimePicker = ({
  name,
  defaultValue,
  timezone = "Asia/Yerevan",
  rules,
  minDate,
  maxDate,
  fixedMonth = false,
  shouldDisableMonth,
  sx,
  label,
  disablePast = false,
  width = "auto",
  shouldDisableDate,
  onChangeCb,
  disabled = false,
  customValidate,
  disableTyping,
}: IDateTimePickerProps) => {
  const { t } = useTranslation();
  const {
    control,
    formState: { errors },
  } = useFormContext();

  const onChange = (value, onChange) => {
    onChange(value);
    onChangeCb?.(value);
  };

  return (
    <Controller
      control={control}
      name={name}
      rules={{
        validate: customValidate,
        ...rules,
      }}
      defaultValue={defaultValue || new Date()}
      render={({ field }) => {
        return (
          <DateTimePicker
            disablePast={disablePast}
            disabled={disabled}
            shouldDisableDate={shouldDisableDate}
            {...field}
            value={new Date(field.value)}
            onChange={(value) => {
              onChange(value, field.onChange);
            }}
            label={t(label)}
            shouldDisableMonth={shouldDisableMonth}
            minDate={minDate}
            maxDate={maxDate}
            ampm={false}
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
                error: !!errors?.[name]?.message,
                helperText: errors?.[name]?.message as string,
                onKeyDown: (event) => {
                  if (disableTyping) {
                    event.preventDefault();
                  }
                  return;
                },
              },
            }}
            format={"dd/MM/yyyy HH:mm"}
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

export default BasicDateTimePicker;
