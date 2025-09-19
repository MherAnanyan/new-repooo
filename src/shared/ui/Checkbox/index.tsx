import { FormControlLabel } from "@mui/material";
import Checkbox from "@mui/material/Checkbox";
import { Controller, useFormContext } from "react-hook-form";
import { BasicTypography } from "../Typography";

interface IProps {
  name: string;
  label: string;
  onChangeCb?: () => void;
  customValue?: boolean;
  disabled?: boolean;
}

const BasicCheck = ({
  name,
  label,
  onChangeCb,
  customValue,
  disabled = false,
}: IProps) => {
  const { control } = useFormContext();

  const handleChange = (
    _,
    checked: boolean,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    onChange: (...event: any[]) => void
  ) => {
    onChange(checked);
    onChangeCb?.();
  };

  return (
    <Controller
      control={control}
      name={name}
      defaultValue={false}
      render={({ field: { value, ...field } }) => (
        <FormControlLabel
          control={
            <Checkbox
              {...field}
              checked={customValue ? customValue : !!value}
              onChange={(e, checked) => {
                handleChange(e, checked, field.onChange);
              }}
              disabled={disabled}
            />
          }
          label={
            <BasicTypography
              title={label}
              variant="body2"
              color="textSecondary"
            />
          }
        />
      )}
    />
  );
};

export default BasicCheck;
