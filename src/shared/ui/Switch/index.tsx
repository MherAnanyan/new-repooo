import { FormControlLabel, Switch } from "@mui/material";
import { Controller, RegisterOptions, useFormContext } from "react-hook-form";

interface ISwitchProps {
  name: string;
  label: string;
  rules?: Omit<
    RegisterOptions,
    "disabled" | "valueAsNumber" | "valueAsDate" | "setValueAs"
  >;
  onChangeCb?: () => void;
  readOnly?: boolean;
  defaultChecked?: boolean;
}

const SharedSwitch = (props: ISwitchProps) => {
  const { name, rules, label, onChangeCb, readOnly = false } = props;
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
      name={name}
      rules={rules}
      control={control}
      render={({ field }) => {
        return (
          <FormControlLabel
            checked={field.value}
            onChange={(e, checked) => {
              handleChange(e, checked, field.onChange);
            }}
            control={
              <Switch name={name} disabled={readOnly} checked={field.value} />
            }
            label={label}
          />
        );
      }}
    />
  );
};

export default SharedSwitch;
