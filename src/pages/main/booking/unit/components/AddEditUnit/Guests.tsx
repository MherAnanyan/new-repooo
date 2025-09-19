import { Add, DeleteForever } from "@mui/icons-material";
import { useMediaQuery, useTheme } from "@mui/material";
import Grid from "@mui/material/Grid2";
import { useFieldArray, useFormContext } from "react-hook-form";
import { Fragment } from "react/jsx-runtime";
import StyledSection from "shared/components/StyledSection";
import {
  requiredCharacterLength,
  requiredRules,
} from "shared/helpers/validators";
import ButtonLoader from "shared/ui/ButtonLoader";
import InputField from "shared/ui/TextInput";

const maxAdultCount = 6;

const Guests = () => {
  const theme = useTheme();
  const isSm = useMediaQuery(theme.breakpoints.down("sm"));

  const removeBtnVariant = isSm ? "text" : "contained";

  const { setValue, watch, control } = useFormContext();
  const { fields, append, remove } = useFieldArray({
    name: "child_max_ages",
    control,
  });

  const watchGuestCount = watch("guest_count_adult");
  const watchRatePlans = watch("unitRateplans");
  const watchChildCount = watch("guest_count_child");
  const resetRatePlans = (value) => {
    if (value > maxAdultCount) {
      return;
    }
    const guestCount = Number(watchGuestCount);
    const inputValue = Number(value);
    const difference = inputValue - guestCount;

    if (inputValue > guestCount) {
      let count = inputValue;
      const newValue: { guest_count: number; discount_percentage: number }[] =
        [];
      for (let i = 0; i < difference; i++) {
        newValue.push({ guest_count: count, discount_percentage: 0 });
        count--;
      }
      const sortedArr = [...watchRatePlans, ...newValue];
      setValue("unitRateplans", sortedArr);
    } else {
      if (watchRatePlans?.length) {
        const filteredValues = watchRatePlans.slice(Math.abs(difference));
        setValue("unitRateplans", filteredValues);
      }
    }
  };

  return (
    <StyledSection title="Guests">
      <Grid container spacing={2}>
        <Grid size={{ xs: 12, sm: 6, md: 4, xl: 3 }}>
          <InputField
            name={"guest_count_adult"}
            label={"Adult count"}
            type="number"
            rules={{
              ...requiredRules,
              ...requiredCharacterLength,

              min: { value: 1, message: "Minimum adult count is 1" },
              max: {
                value: maxAdultCount,
                message: `Maximum adult count is ${maxAdultCount}`,
              },
            }}
            onChangeCB={resetRatePlans}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 4, xl: 3 }}>
          <Grid
            container
            spacing={1}
            rowGap={1}
            sx={{ display: "flex", alignItems: "center" }}
          >
            <Grid size={12}>
              <InputField
                name={"guest_count_child"}
                label={"Child count"}
                type="number"
                rules={{ ...requiredCharacterLength }}
              />
            </Grid>
            {watchChildCount > 0 &&
              fields.map((item, index) => {
                return (
                  <Fragment key={item.id}>
                    <Grid
                      size={12}
                      sx={{
                        display: "flex",
                        alignItems: { sm: "center", md: "flex-start" },
                      }}
                      display={"flex"}
                      alignItems={"flex-start"}
                      gap={1}
                    >
                      <InputField
                        name={`child_max_ages[${index}]`}
                        label={`child ${index + 1} age`}
                        type="number"
                        startWithZero
                        rules={{
                          maxLength: { value: 14, message: "" },
                          max: { value: "16", message: "Max child age is 16" },
                        }}
                      />
                      <ButtonLoader
                        onClick={() => remove(index)}
                        isLoading={false}
                        disabled={fields?.length <= 1}
                        sx={{
                          padding: { xs: "0", sm: "6px 16px;" },
                          minWidth: { xs: 20 },
                        }}
                        variant={removeBtnVariant}
                      >
                        <DeleteForever />
                      </ButtonLoader>
                    </Grid>
                  </Fragment>
                );
              })}

            {watchChildCount > 0 && (
              <>
                <Grid
                  size={12}
                  sx={{ display: "flex", justifyContent: "flex-end" }}
                >
                  <ButtonLoader
                    sx={{
                      padding: { xs: "0", sm: "6px 16px;" },
                      minWidth: { xs: 20 },
                    }}
                    onClick={() => append("0")}
                    isLoading={false}
                    disabled={watchChildCount <= fields?.length}
                    variant={removeBtnVariant}
                  >
                    <Add />
                  </ButtonLoader>
                </Grid>
              </>
            )}
          </Grid>
        </Grid>
      </Grid>
    </StyledSection>
  );
};

export default Guests;
