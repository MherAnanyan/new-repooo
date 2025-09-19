import Grid from "@mui/material/Grid2";
import { useFormContext } from "react-hook-form";
import StyledSection from "shared/components/StyledSection";
import {
  requiredCharacterLength,
  requiredRules,
} from "shared/helpers/validators";
import InputField from "shared/ui/TextInput";

const UnitInfo = () => {
  const { getValues, clearErrors } = useFormContext();

  const validateBathroom = () => {
    const bathRoomCount = getValues("bathroom_count");
    const roomCount = getValues("inner_room_count");

    if (bathRoomCount > roomCount) {
      return "Bathroom count should be less or equal than room count";
    }
    clearErrors(["bathroom_count", "inner_room_count"]);
    return true;
  };

  return (
    <StyledSection title="Unit Information">
      <Grid container spacing={2}>
        <Grid size={12}>
          <Grid container spacing={2}>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <InputField
                name={"available_quantity"}
                label={"Available quantity"}
                type="number"
                rules={{
                  ...requiredRules,
                  min: { value: 0, message: "Minimum quantity is 0" },
                  max: {
                    value: 20,
                    message: `Maximum available quantity is 20`,
                  },
                }}
              />
            </Grid>
          </Grid>
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <InputField
            name={"inner_room_count"}
            label={"Room count"}
            type="number"
            rules={{
              ...requiredRules,
              ...requiredCharacterLength,
              min: { value: 1, message: "Minimum room quantity is 1" },
            }}
            customValidate={validateBathroom}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <InputField
            name={"bathroom_count"}
            label={"Bathroom count"}
            type="number"
            rules={{
              ...requiredRules,
              ...requiredCharacterLength,
              min: { value: 1, message: "Minimum Bathroom count is 1" },
            }}
            customValidate={validateBathroom}
          />
        </Grid>

        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <InputField
            name={"unit_size"}
            label={"Unit Size"}
            type="number"
            rules={{
              ...requiredRules,
              ...requiredCharacterLength,
              min: { value: 1, message: "Minimum Unit Size is 1" },
            }}
          />
        </Grid>
      </Grid>
    </StyledSection>
  );
};

export default UnitInfo;
