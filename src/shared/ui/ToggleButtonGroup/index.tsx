import Stack from "@mui/material/Stack";
import ToggleButtonGroup from "@mui/material/ToggleButtonGroup";
import StyledToggleButton from "../ToggleButton";
import { Controller, useFormContext } from "react-hook-form";
import useTranslation from "shared/hooks/useTranslation";

interface IProps {
  options: { value: string; label: string }[];
  name: string;
  disabled?: boolean;
}

const BasicToggleButtonGroup = ({
  options,
  name,
  disabled = false,
}: IProps) => {
  const { t } = useTranslation();
  const { control } = useFormContext();

  return (
    <Controller
      name={name}
      control={control}
      render={({ field }) => {
        return (
          <Stack direction="row" spacing={4}>
            <ToggleButtonGroup {...field} exclusive aria-label="text alignment">
              {options.map((o) => {
                return (
                  <StyledToggleButton
                    size="small"
                    selected={o.value === field.value}
                    key={o.value}
                    value={o.value}
                    disabled={disabled}
                  >
                    {t(o.label)}
                  </StyledToggleButton>
                );
              })}
            </ToggleButtonGroup>
          </Stack>
        );
      }}
    />
  );
};

export default BasicToggleButtonGroup;
