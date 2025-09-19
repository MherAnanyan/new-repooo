import Radio from "@mui/material/Radio";
import RadioGroup from "@mui/material/RadioGroup";
import FormControlLabel from "@mui/material/FormControlLabel";
import FormControl from "@mui/material/FormControl";
import FormLabel from "@mui/material/FormLabel";
import { Controller, useFormContext } from "react-hook-form";
import useTranslation from "shared/hooks/useTranslation";
import { BasicTypography } from "../Typography";

interface IProps {
  name: string;
  label: string;
  options: { value: number; label: string }[];
  disabled?: boolean;
  onChangeCB?: (value: string) => void;
}
const BasicRadioGroup = ({
  name,
  label,
  options,
  disabled = false,
  onChangeCB,
}: IProps) => {
  const { t } = useTranslation();
  const { control } = useFormContext();

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement>,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    onChange: (...event: any[]) => void
  ) => {
    const value = e.target.value;

    onChange(value);
    onChangeCB?.(value);
  };

  return (
    <Controller
      name={name}
      control={control}
      render={({ field }) => {
        return (
          <FormControl>
            <FormLabel id="demo-radio-buttons-group-label">
              <BasicTypography title={label} />
            </FormLabel>
            <RadioGroup
              aria-labelledby="demo-radio-buttons-group-label"
              defaultValue="female"
              {...field}
            >
              {options.map((option) => {
                return (
                  <FormControlLabel
                    key={option.value}
                    disabled={disabled}
                    value={option.value}
                    control={
                      <Radio
                        onChange={(e) => {
                          handleChange(e, field.onChange);
                        }}
                      />
                    }
                    label={t(option.label)}
                  />
                );
              })}
            </RadioGroup>
          </FormControl>
        );
      }}
    />
  );
};

export default BasicRadioGroup;
