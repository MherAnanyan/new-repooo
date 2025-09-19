import Grid from "@mui/material/Grid2";
import { propertyTypes } from "pages/main/booking/unitCategory/data/constants";
import { useMemo } from "react";
import StyledSection from "shared/components/StyledSection";
import {
  requiredCharacterLength,
  requiredRules,
} from "shared/helpers/validators";
import BasicSelect from "shared/ui/Select";
import InputField from "shared/ui/TextInput";

const PropertyInfoComponent = ({ mode }) => {
  const isAddMode = mode === "add";

  const PropertyInfo = useMemo(() => {
    return (
      <StyledSection title={"Info"}>
        <Grid
          container
          spacing={2}
          sx={{ display: "flex", flexDirection: { xs: "column", md: "row" } }}
        >
          <Grid size={{ xs: 12, md: 8, lg: 6, xl: 4 }}>
            <InputField
              name={"phone"}
              label={"Phone"}
              type="number"
              listenToWatch
              rules={{
                ...requiredRules,
                ...requiredCharacterLength,
                min: {
                  value: 1,
                  message: "Phone must contain only positive numbers",
                },
              }}
            />
          </Grid>
          <Grid size={{ xs: 12, md: 8, lg: 6, xl: 4 }}>
            <InputField
              name={"email"}
              listenToWatch
              label={"Email"}
              type="email"
              rules={{ ...requiredRules, ...requiredCharacterLength }}
            />
          </Grid>
          {!isAddMode && (
            <Grid size={{ xs: 12, md: 8, lg: 6, xl: 4 }}>
              <BasicSelect
                label="Property Category"
                options={propertyTypes}
                name="property_category"
              />
            </Grid>
          )}
        </Grid>
      </StyledSection>
    );
  }, [isAddMode]);

  return { PropertyInfo };
};

export default PropertyInfoComponent;
