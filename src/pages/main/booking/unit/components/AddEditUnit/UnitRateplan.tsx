import { Clear, Person } from "@mui/icons-material";
import { Box, Typography } from "@mui/material";
import Grid from "@mui/material/Grid2";
import { useMemo } from "react";
import { useFormContext } from "react-hook-form";
import { Fragment } from "react/jsx-runtime";
import StyledSection from "shared/components/StyledSection";
import ButtonLoader from "shared/ui/ButtonLoader";
import InputField from "shared/ui/TextInput";
import { BasicTypography } from "shared/ui/Typography";

const UnitRateplan = () => {
  const { register, setValue, watch, getValues } = useFormContext();

  const watchRatePlans = watch("unitRateplans");

  const handlePrefillDiscount = () => {
    getValues("unitRateplans").forEach((_, index) => {
      setValue(`unitRateplans[${index}].discount_percentage`, index * 5);
    });
  };

  const ratePlans = useMemo(() => {
    return watchRatePlans.sort((a, b) => b.guest_count - a.guest_count);
  }, [watchRatePlans]);

  return (
    <StyledSection title="Rate plans">
      <Box sx={{ display: "flex", alignItems: "center", gap: 2, mb: 4 }}>
        <BasicTypography
          title="Specify discount percentage by group size"
          fontSize={15}
        />
        <ButtonLoader onClick={handlePrefillDiscount}>
          <BasicTypography title="Suggest Discounts" />
        </ButtonLoader>
      </Box>
      <Grid container spacing={2}>
        {ratePlans.map((item, currentIndex) => {
          const index = watch("unitRateplans").findIndex(
            (u) => u.guest_count === item.guest_count
          );
          return (
            <Fragment key={currentIndex}>
              <Grid size={{ xs: 6, sm: 2 }}>
                <Box sx={{ display: "flex", alignItems: "center" }}>
                  <Person fontSize="large" />
                  <Clear fontSize="medium" />
                  <Box ml={1}>
                    <Typography
                      {...register(`unitRateplans[${index}].guest_count`, {
                        value: item.guest_count,
                      })}
                      variant="h5"
                    >
                      {watch(`unitRateplans[${index}].guest_count`)}
                    </Typography>
                  </Box>
                </Box>
              </Grid>
              <Grid size={{ xs: 3, sm: 3 }}>
                <InputField
                  name={`unitRateplans[${index}].discount_percentage`}
                  defaultValue="0"
                  type="number"
                  label={"Percentage"}
                  listenToWatch
                  rules={{
                    max: {
                      value: 99,
                      message: "Maximum discount percentage is 99",
                    },
                  }}
                />
              </Grid>
              <Grid size={7} />
            </Fragment>
          );
        })}
      </Grid>
    </StyledSection>
  );
};

export default UnitRateplan;
