import {
  Autocomplete,
  Checkbox,
  CircularProgress,
  FilterOptionsState,
  SxProps,
  TextField,
  Theme,
  createFilterOptions,
} from "@mui/material";
import CheckBoxOutlineBlankIcon from "@mui/icons-material/CheckBoxOutlineBlank";
import CheckBoxIcon from "@mui/icons-material/CheckBox";
import {
  Controller,
  FieldErrors,
  FieldValues,
  RegisterOptions,
  useFormContext,
} from "react-hook-form";
import { Fragment, useCallback, useState } from "react";
import { debounce } from "shared/helpers";
import useTranslation from "shared/hooks/useTranslation";

const icon = <CheckBoxOutlineBlankIcon fontSize="small" />;
const checkedIcon = <CheckBoxIcon fontSize="small" />;
const select_all = 0;

const selectAllOption = {
  id: select_all,
  name: "Select All",
  key: "Select All",
  value: "Select All",
};

interface IAutocompleteProps<OptionType> {
  optionLabel?: keyof OptionType;
  inputLabel: string;
  async?: boolean;
  disabled?: boolean;
  size?: "small" | "medium";
  onChangeCB?: (val) => void;
  fetchFn?: (search: string) => void;
  options: OptionType[];
  name: string;
  defaultValue: OptionType[] | "";
  multiple?: boolean;
  rules?: Omit<
    RegisterOptions,
    "disabled" | "valueAsNumber" | "valueAsDate" | "setValueAs"
  >;
  getOptionDisabled?: (option: OptionType) => boolean;
  groupBy?: (option: OptionType) => string;
  hasSelectAllOption?: boolean;
  isEqualByID?: boolean;
  isOptionEqualToValue?: (option: OptionType, value: OptionType) => boolean;
  sx?: SxProps<Theme>;
  onFocus?: () => void;
  debounceValueMinLength?: number;
  placeholder?: string;
}

const BasicAutocomplete = <T extends { id: number }>({
  optionLabel,
  disabled,
  async = false,
  fetchFn,
  onChangeCB,
  onFocus,
  getOptionDisabled,
  inputLabel,
  options,
  size,
  name,
  rules,
  multiple = false,
  defaultValue,
  groupBy = undefined,
  hasSelectAllOption = false,
  isOptionEqualToValue = undefined,
  sx,
  debounceValueMinLength = 2,
  placeholder = "",
}: IAutocompleteProps<T>) => {
  const { t } = useTranslation();
  const {
    control,
    setValue,
    watch,
    formState: { errors },
    trigger,
  } = useFormContext();
  const [loading, setLoading] = useState(false);
  const allSelected = options?.length === watch(name)?.length;
  const showCircularLoading = !options?.length && async && loading;
  const filter: (options: T[], state: FilterOptionsState<T>) => T[] =
    createFilterOptions();

  const handleSelectAll = (isSelected: boolean) => {
    setValue(name, !isSelected ? options : []);
  };

  const getOptionLabel = (option: T) => {
    return typeof option === "string"
      ? option
      : (option[optionLabel as keyof T] as string) || "";
  };

  const errorInfo = useCallback(() => {
    if (rules && Object.keys(rules).length) {
      const errorData = errors as FieldErrors<FieldValues>;

      if (errorData && Object.keys(errorData).length) {
        const [prefix, postFix] = name.split(".");
        if (prefix && postFix) {
          return errorData?.[prefix]?.[postFix];
        } else {
          return errorData?.[name];
        }
      }
    }
  }, [errors, name, rules]);

  const handleChange = (values, onChange) => {
    if (multiple) {
      const multipleValues = values as T[];
      const isSelectAll = multipleValues.some((i) => i.id === select_all);
      if (isSelectAll) {
        handleSelectAll(allSelected);
      } else {
        onChange(values);
        onChangeCB?.(multipleValues);
      }
    } else {
      const value = values as T;
      onChange(values);
      trigger(`${name}`);
      onChangeCB?.(value);
    }
  };

  const onInputClose = () => {
    setLoading(false);
  };

  return (
    <Controller
      name={name}
      control={control}
      rules={rules}
      defaultValue={defaultValue}
      render={({ field }) => {
        return (
          <Autocomplete
            {...field}
            disabled={disabled}
            size={size}
            sx={sx}
            onFocus={onFocus}
            multiple={multiple}
            onChange={(_: React.SyntheticEvent<Element, Event>, values) => {
              handleChange(values, field.onChange);
            }}
            groupBy={groupBy}
            limitTags={multiple ? 3 : undefined}
            options={options}
            onBlur={onInputClose}
            filterOptions={(options, params) => {
              const filtered = filter(options, params);

              if (async) {
                return options;
              }
              if (multiple && hasSelectAllOption && filtered.length) {
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                return [selectAllOption as any, ...filtered];
              }
              return filtered;
            }}
            disableCloseOnSelect={multiple}
            isOptionEqualToValue={(option, value) => {
              return isOptionEqualToValue
                ? isOptionEqualToValue(option, value)
                : JSON.stringify(option) === JSON.stringify(value);
            }}
            {...(async
              ? {
                  onInputChange: debounce(async (_, value, reason) => {
                    if (
                      value?.length > debounceValueMinLength &&
                      reason === "input"
                    ) {
                      setLoading(true);
                      await fetchFn?.(value);
                      setLoading(false);
                    }
                  }, 100),
                }
              : null)}
            getOptionLabel={getOptionLabel}
            getOptionDisabled={getOptionDisabled}
            loading={async && loading}
            renderOption={(props, option, { selected }) => {
              const selectAllProps =
                option.id === select_all ? { checked: allSelected } : {};
              return (
                <li {...props} key={option.id}>
                  {multiple ? (
                    <Checkbox
                      icon={icon}
                      checkedIcon={checkedIcon}
                      checked={selected}
                      {...selectAllProps}
                      key={option.id}
                    />
                  ) : null}
                  {getOptionLabel(option)}
                </li>
              );
            }}
            renderInput={(params) => (
              <TextField
                {...params}
                placeholder={placeholder}
                label={t(inputLabel)}
                error={!!errorInfo?.() && !disabled}
                helperText={
                  !disabled && !!errorInfo()
                    ? errorInfo()?.message?.toString()
                    : null
                }
                InputProps={{
                  ...params.InputProps,
                  endAdornment: (
                    <Fragment>
                      {showCircularLoading ? (
                        <CircularProgress color="inherit" size={20} />
                      ) : null}
                      {params.InputProps.endAdornment}
                    </Fragment>
                  ),
                }}
              />
            )}
          />
        );
      }}
    />
  );
};

export default BasicAutocomplete;
