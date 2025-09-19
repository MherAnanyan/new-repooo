import {
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Box,
  FormHelperText,
  SelectChangeEvent,
  InputAdornment,
} from "@mui/material";
import {
  Controller,
  FieldErrors,
  FieldPathValue,
  FieldValues,
  RegisterOptions,
  useFormContext,
} from "react-hook-form";
import { Clear } from "@mui/icons-material";
import { DynamicObject } from "resources/index.enum";
import { ReactNode, useCallback } from "react";
import { formatNameWithIndex } from "shared/helpers";
import useTranslation from "shared/hooks/useTranslation";

export interface ISelectProps<T> {
  label: string;
  options: T[];
  onChangeCB?: (value: number | string) => void;
  clearable?: boolean;
  disabled?: boolean;
  getValue?: (val: T) => string;
  getLabel?: (val: T) => string;
  valueProp?: keyof T;
  labelProp?: keyof T | string;
  onFormatValue?: (value: string) => unknown;
  size?: "small" | "medium";
  name: string;
  rules?: Omit<
    RegisterOptions,
    "disabled" | "valueAsNumber" | "valueAsDate" | "setValueAs"
  >;
  defaultValue?: number | string;
  isOptionDisabled?: (opt: T) => boolean;
  labelSize?: "small" | "normal";
  listenToWatch?: boolean;
  isNestedValue?: boolean;
  startAdornment?: ReactNode;
}

const BasicSelect = <T extends DynamicObject>({
  label,
  options,
  name,
  disabled,
  labelProp = "name",
  valueProp = "id",
  getValue,
  getLabel,
  clearable = false,
  onChangeCB,
  onFormatValue,
  size = "small",
  rules,
  defaultValue,
  isOptionDisabled,
  labelSize = "small",
  listenToWatch = false,
  startAdornment,
}: ISelectProps<T>) => {
  const { t } = useTranslation();

  const {
    control,
    watch,
    formState: { errors },
  } = useFormContext();

  const handleChange = (
    e: SelectChangeEvent<string>,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    onChange: (...event: any[]) => void
  ) => {
    const value = e.target.value;
    if (onFormatValue) {
      const result = onFormatValue(value);
      onChange(result);
    } else {
      onChange(value);
    }
    onChangeCB?.(value);
  };

  const handleReset = (
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    onChange: (...event: any[]) => void,
    value: FieldPathValue<FieldValues, string>
  ) => {
    onChange("");
    onChangeCB?.(value);
  };

  const errorInfo = useCallback(() => {
    const errorData = errors as FieldErrors<FieldValues>;
    if (name.includes(".")) {
      const [start, end] = name.split(".");
      if (start.includes("[")) {
        const { prefix, index } = formatNameWithIndex(start);
        return errorData?.[prefix]?.[index]?.[end];
      }
      return errorData?.[start]?.[end];
    } else {
      return errors?.[name];
    }
  }, [errors, name]);

  const getLabelProp = useCallback(
    (option) => {
      let label = "";
      if (typeof labelProp === "string" && !getLabel) {
        if (labelProp.includes(".")) {
          const splits = labelProp.split(".");
          label = option[splits[0]][splits[1]];
        } else {
          label = option[labelProp as string];
        }
      } else {
        label = getLabel?.(option) || "";
        return label;
      }

      return t(label);
    },
    [getLabel, labelProp, t]
  );

  return (
    <>
      <Controller
        control={control}
        name={name}
        rules={rules}
        defaultValue={defaultValue}
        render={({ field }) => {
          return (
            <FormControl fullWidth variant="outlined">
              <InputLabel error={!!errorInfo?.() && !disabled} size={labelSize}>
                {t(label)}
              </InputLabel>
              <Select
                error={!!errorInfo?.() && !disabled}
                startAdornment={
                  startAdornment && (
                    <InputAdornment position="start">
                      {startAdornment}
                    </InputAdornment>
                  )
                }
                endAdornment={
                  field?.value && clearable ? (
                    <Box
                      sx={{
                        cursor: "pointer",
                        color: "var(--mui-palette-neutral-400)",
                        width: "1rem",
                      }}
                      mr={3}
                      mt={0.5}
                    >
                      <Clear
                        fontSize="small"
                        onClick={() => handleReset(field.onChange, field.value)}
                      />
                    </Box>
                  ) : null
                }
                size={size}
                {...field}
                value={
                  listenToWatch
                    ? watch(name)
                    : typeof valueProp === "string"
                      ? (field.value as string)
                      : getValue?.(field.value)
                }
                onChange={(e) => {
                  handleChange(e, field.onChange);
                }}
                label={t(label)}
                disabled={disabled}
              >
                {options?.map((option: T, index: number) => {
                  return (
                    <MenuItem
                      sx={{ fontSize: 14 }}
                      key={index}
                      disabled={
                        isOptionDisabled ? isOptionDisabled?.(option) : false
                      }
                      value={
                        typeof valueProp === "string"
                          ? option[valueProp as string]
                          : getValue?.(option)
                      }
                    >
                      {getLabelProp(option)}
                    </MenuItem>
                  );
                })}
              </Select>
              {!disabled && !!errorInfo() ? (
                <FormHelperText
                  error
                  sx={{ ml: 2, marginTop: "3px!important" }}
                >
                  {errorInfo()?.message?.toString() as string}
                </FormHelperText>
              ) : (
                ""
              )}
            </FormControl>
          );
        }}
      />
    </>
  );
};

export default BasicSelect;
