import {
  InputAdornment,
  SxProps,
  TextField,
  TextFieldVariants,
  Theme,
} from "@mui/material";
import { Fragment, useCallback, Ref, useState, JSX } from "react";
import {
  Controller,
  ControllerRenderProps,
  FieldErrors,
  FieldValues,
  RegisterOptions,
  useFormContext,
} from "react-hook-form";
import CrossIcon from "@mui/icons-material/Close";
import VisibilityIcon from "@mui/icons-material/Visibility";
import VisibilityOffIcon from "@mui/icons-material/VisibilityOff";
import { formatNameWithIndex } from "shared/helpers";
import {
  emailRegex,
  invalidChars,
  sqlRegex,
  tagsRegex,
  wildCardsRegex,
} from "shared/helpers/validators";
import useTranslation from "shared/hooks/useTranslation";

interface IInputProps {
  size?: "small" | "medium";
  name: string;
  multiline?: boolean;
  label: string;
  placeholder?: string;
  isSecure?: boolean;
  type?: string;
  clearable?: boolean;
  onBlur?: () => void;
  rules?: Omit<
    RegisterOptions,
    "disabled" | "valueAsNumber" | "valueAsDate" | "setValueAs"
  >;
  onClear?: () => void;
  disabled?: boolean;
  inputRef?: Ref<HTMLInputElement>;
  listenToWatch?: boolean;
  variant?: TextFieldVariants;
  defaultValue?: string | number;
  requireFormatValidation?: boolean;
  sx?: SxProps<Theme>;
  onChangeCB?: (value: string) => void;
  customValidate?: (value: string) => boolean | string;
  endAdornment?: JSX.Element;
  isNaming?: boolean;
  startWithZero?: boolean;
  minRows?: number;
  hasCustomShrinkCheck?: boolean;
}

const InputField = ({
  size = "small",
  name,
  label,
  placeholder = "",
  type,
  multiline = false,
  clearable = false,
  rules,
  isSecure = false,
  onClear,
  onChangeCB,
  inputRef,
  disabled,
  variant = "outlined",
  defaultValue = "",
  listenToWatch = false,
  requireFormatValidation = true,
  sx,
  customValidate,
  endAdornment,
  isNaming = false,
  startWithZero = false,
  minRows = 1,
  onBlur,
  hasCustomShrinkCheck = false,
}: IInputProps) => {
  const { t } = useTranslation();
  const {
    control,
    watch,
    formState: { errors },
  } = useFormContext();
  const [invisible, setVisible] = useState(true);
  const textTransformValue = isNaming ? "capitalize" : "none";

  const validateWhiteSpaces = (value) => {
    if (typeof value === "string" && value.trim() !== value) {
      return t("No white space allowed");
    }

    if (!requireFormatValidation) {
      return true;
    }

    if (type === "email") {
      const regex = emailRegex;
      return regex.test(value.trim()) || "Please enter valid email";
    }
    if (!isSecure) {
      if (typeof value === "string" && value.trim() !== value) {
        return "No white space allowed";
      }
      if (!tagsRegex.test(value)) {
        return "Invalid input value";
      }

      if (!wildCardsRegex.test(value)) {
        return "Invalid input value";
      }

      if (!tagsRegex.test(value)) {
        return "Invalid tags statement";
      }
      if (!sqlRegex.test(value)) {
        return "Invalid input value";
      }
    }

    if (customValidate) {
      return customValidate?.(value);
    }
    return true;
  };

  const handleClearInput = (
    field: ControllerRenderProps<FieldValues, string>
  ) => {
    field.onChange(() => (field.value = ""));
    onClear?.();
  };

  const onChange = (value, onChange) => {
    const sanitizedValue = value.replace(/^-\d+/, "0");

    onChange(sanitizedValue);
    onChangeCB?.(sanitizedValue);
  };

  const toggleVisible = () => {
    setVisible(!invisible);
  };

  const onBlurFE = (event, f) => {
    f?.(event);
    onBlur?.();
  };

  const getEndAdornment = (
    field: ControllerRenderProps<FieldValues, string>
  ) => {
    if (clearable) {
      return (
        <InputAdornment
          position={"end"}
          onClick={() => handleClearInput(field)}
          sx={{ display: "flex", alignItems: "center", cursor: "pointer" }}
        >
          <CrossIcon />
        </InputAdornment>
      );
    } else if (isSecure) {
      return (
        <InputAdornment
          position={"end"}
          onClick={toggleVisible}
          sx={{ display: "flex", alignItems: "center", cursor: "pointer" }}
        >
          {invisible ? <VisibilityIcon /> : <VisibilityOffIcon />}
        </InputAdornment>
      );
    }
    if (endAdornment) {
      return (
        <InputAdornment
          position={"end"}
          sx={{ display: "flex", alignItems: "center" }}
        >
          {endAdornment}
        </InputAdornment>
      );
    }
  };

  const errorInfo = useCallback(() => {
    if ((rules && Object.keys(rules).length) || requireFormatValidation) {
      const errorData = errors as FieldErrors<FieldValues>;
      if (errorData && Object.keys(errorData).length) {
        if (name.includes(".")) {
          const [start, end, nested] = name.split(".");

          if (start.includes("[")) {
            const { prefix, index } = formatNameWithIndex(start);
            return errorData?.[prefix]?.[index]?.[end];
          }
          if (typeof errorData?.[start]?.[end] === "object" && nested) {
            return errorData?.[start]?.[end]?.[nested];
          } else {
            return errorData?.[start]?.[end];
          }
        } else {
          if (name.includes("[")) {
            const [start, end] = name.split("[");
            const index = end.replace("]", "");
            return errors?.[start]?.[index];
          }
          return errors?.[name];
        }
      }
    }
  }, [errors, name, requireFormatValidation, rules]);

  const handleKeyPress = (event, type, onChange) => {
    if (type !== "number") {
      return;
    }
    if (invalidChars.includes(event.key)) {
      event.preventDefault();
    }
    if (
      event?.target?.value.length === 0 &&
      event.key == "0" &&
      !startWithZero
    ) {
      event.preventDefault();
    }

    if (event?.target?.value === "0") {
      onChange?.(event.key);
      event.preventDefault();
    }
  };

  const handlePaste = (event) => {
    if (type !== "number") {
      return;
    }
    const paste = event.clipboardData?.getData("text");
    const sanitizedPaste = paste?.replace(/[^0-9]/g, "");
    if (paste !== sanitizedPaste) {
      event.preventDefault();
    }
  };

  return (
    <Fragment>
      <Controller
        name={name}
        control={control}
        defaultValue={defaultValue}
        rules={{
          validate: validateWhiteSpaces,
          ...rules,
        }}
        render={({ field }) => {
          return (
            <TextField
              sx={{ ...sx, "& input": { textTransform: textTransformValue } }}
              {...field}
              id={name}
              minRows={minRows}
              size={size}
              inputRef={inputRef}
              value={listenToWatch ? watch(name) : field.value}
              placeholder={t(placeholder)}
              error={!!errorInfo?.() && !disabled}
              helperText={
                !disabled && !!errorInfo()
                  ? t(errorInfo()?.message?.toString())
                  : null
              }
              fullWidth
              type={invisible && isSecure ? "password" : type || "text"}
              label={t(label)}
              multiline={multiline}
              variant={variant}
              disabled={disabled}
              onBlur={(e) => onBlurFE(e, field.onBlur)}
              onChange={(e) => {
                onChange(e.target.value, field.onChange);
              }}
              slotProps={{
                input: {
                  onKeyPress: (e) => handleKeyPress(e, type, field.onChange),
                  onPaste: handlePaste,
                },
                ...(hasCustomShrinkCheck
                  ? {
                      inputLabel: {
                        shrink: !!watch(name) || !!field?.value,
                      },
                    }
                  : {}),
                ...(getEndAdornment(field) && {
                  endAdornment: getEndAdornment(field),
                }),
              }}
            />
          );
        }}
      />
    </Fragment>
  );
};

export default InputField;
