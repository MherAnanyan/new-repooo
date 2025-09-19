import { Box, Divider, useTheme, useMediaQuery } from "@mui/material";
import { useCallback, useMemo } from "react";
import { useFormContext, useWatch } from "react-hook-form";
import { useSelector } from "react-redux";
import { Fragment } from "react/jsx-runtime";
import StyledSection from "shared/components/StyledSection";
import { requiredRules } from "shared/helpers/validators";
import BasicTimePicker from "shared/ui/MobileTimePicker";
import BasicSelect from "shared/ui/Select";
import SharedSwitch from "shared/ui/Switch";
import InputField from "shared/ui/TextInput";
import { selectCurrencies } from "store/slices/currency";
import { selectAllSpecifications } from "store/slices/specification";
import { mealTypeList } from "../../data/constants";
import BasicCheck from "shared/ui/Checkbox";
import { IPropertyMeals } from "store/interface/property";
import { EMealType } from "../../enum";
import { BasicTypography } from "shared/ui/Typography";
import { JSX } from "react";

interface IProps {
  specificationComponent: (index: number) => JSX.Element;
}

const PropertySpecificationComponent = (props: IProps) => {
  const theme = useTheme();
  const isLessThenXl = useMediaQuery(theme.breakpoints.down("xl"));
  const typographyVariant = isLessThenXl ? "body2" : "body1";
  const { specificationComponent } = props;

  const currencies = useSelector(selectCurrencies);
  const specs = useSelector(selectAllSpecifications);

  const { control, setValue, getValues, watch, reset } = useFormContext();
  const watchMealServing = useWatch({
    control,
    name: "meal_serving",
  });

  const meal_type_list: IPropertyMeals[] = useWatch({
    control,
    name: "mealTypeList",
  });

  const specs_list = useWatch({
    control,
    name: "specs",
  });

  const disableTowTimeMeal = meal_type_list.find(
    (item) => item.type === EMealType.ALL_INCLUSIVE
  )?.included;

  const disableBreakfast = meal_type_list.find(
    (item) => item.type === EMealType.TWO_TIME
  )?.included;

  const changeMealTypeList = useCallback(() => {
    if (!getValues("mealTypeList")?.length) {
      setValue("mealTypeList", mealTypeList);
    }
  }, [setValue, getValues]);

  const changeCurrency = useCallback(
    (value) => {
      const updatedList = meal_type_list.map((item) => {
        return {
          ...item,
          currency: value,
        };
      });
      setValue("mealTypeList", updatedList);
    },
    [meal_type_list, setValue]
  );

  const changeAmountField = useCallback(
    (item) => {
      if (item.type === EMealType.ALL_INCLUSIVE && !item?.included) {
        const newMeal_type_list = meal_type_list.map((item) => {
          return { ...item, included: true, amount: "0" };
        });
        reset({ ...watch(), meal_type_list: newMeal_type_list });
      } else if (item.type === EMealType.ALL_INCLUSIVE && item?.included) {
        const newMeal_type_list = meal_type_list.map((item) => {
          return { ...item, included: false };
        });
        reset({ ...watch(), meal_type_list: newMeal_type_list });
      } else if (item?.type === EMealType.TWO_TIME) {
        setValue(`mealTypeList[0].included`, true);
        setValue(`mealTypeList[0].amount`, "0");
        setValue(`mealTypeList[1].amount`, "0");
      } else if (item?.type === EMealType.BREAKFAST) {
        setValue(`mealTypeList[0].amount`, "0");
      }
    },

    [meal_type_list, reset, setValue, watch]
  );
  const PropertySpecification = useMemo(() => {
    return (
      <Box
        sx={{
          display: "flex",
          flexDirection: { xs: "column", xl: "row" },
          gap: 4,
        }}
      >
        <StyledSection title={"House Rules"} sx={{ flex: 1 }}>
          <Box>
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                mt: { xs: 0, lg: 2 },
                mb: { xs: 1, lg: 2 },
              }}
            >
              <Box flex={2} sx={{ ml: 2 }}>
                <BasicTypography title="Check In" variant={typographyVariant} />
              </Box>
              <Box sx={{ flex: { xs: 2, xl: 5 } }}>
                <BasicTimePicker
                  name={`check_in`}
                  rules={{
                    required: {
                      value: true,
                      message: "Required",
                    },
                  }}
                  defaultValue={new Date()}
                />
              </Box>
            </Box>
            <Divider />

            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                mt: { xs: 1, lg: 2 },
                mb: { xs: 1, lg: 2 },
              }}
            >
              <Divider />

              <Box flex={2} sx={{ ml: 2 }}>
                <BasicTypography
                  title="Check Out"
                  variant={typographyVariant}
                />
              </Box>
              <Box sx={{ flex: { xs: 2, xl: 5 } }}>
                <BasicTimePicker
                  name={`check_out`}
                  rules={{
                    required: {
                      value: true,
                      message: "Required",
                    },
                  }}
                  defaultValue={new Date()}
                />
              </Box>
            </Box>

            {specs_list.map((field, index) => {
              const specName = specs[index].name;

              return (
                <Fragment key={field?.id}>
                  <Divider />
                  <Box
                    key={field.id}
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      mt: { xs: 1, lg: 2 },
                      mb: { xs: 1, lg: 2 },
                    }}
                  >
                    <Box flex={2} sx={{ ml: 2 }}>
                      <BasicTypography
                        title={specName}
                        variant={typographyVariant}
                      />
                    </Box>
                    <Box sx={{ flex: { xs: 2, xl: 5 } }}>
                      {specificationComponent(index)}
                    </Box>
                  </Box>
                </Fragment>
              );
            })}
          </Box>
        </StyledSection>
        <StyledSection title="Breakfast information" sx={{ flex: 1 }}>
          <Box sx={{ display: "flex", alignItems: "center" }} mt={2} mb={2}>
            <Box flex={1} sx={{ ml: { xs: 0, md: 2 } }}>
              <BasicTypography
                title="Do you serve meals"
                variant={typographyVariant}
              />
            </Box>
            <Box sx={{ flex: { xs: 0, md: 2 } }}>
              <SharedSwitch
                name={`meal_serving`}
                label={watchMealServing ? "Yes" : "No"}
                onChangeCb={changeMealTypeList}
              />
            </Box>
          </Box>
          {watchMealServing && (
            <>
              <>
                <Divider />
                {meal_type_list.map((i, index) => {
                  const name = mealTypeList.find(
                    (m) => i.type === m.type
                  )?.name;

                  const isMealTypeIncluded = meal_type_list?.[index]?.included;

                  const isBreakfastDisabled =
                    i.type === EMealType.BREAKFAST && !!disableBreakfast;

                  const isTwoTimeMealDisabled =
                    i.type === EMealType.TWO_TIME && !!disableTowTimeMeal;

                  return (
                    <Box
                      key={i.type}
                      sx={{
                        display: "flex",
                        flexDirection: { xs: "column", md: "row" },
                        gap: 2,
                        border: {
                          xs: "1px solid var(--mui-palette-divider)",
                          md: "none",
                        },
                        borderRadius: 2,
                        p: { xs: 1, md: 0 },
                        ml: { xs: 0, md: 2 },
                      }}
                      mt={2}
                      mb={2}
                    >
                      <Box
                        flex={1}
                        sx={{
                          display: "flex",
                          flexDirection: { xs: "column", md: "row" },
                        }}
                      >
                        <BasicTypography
                          title={name}
                          variant={typographyVariant}
                        />
                      </Box>
                      <Box flex={2}>
                        <InputField
                          name={`mealTypeList[${index}].amount`}
                          type="number"
                          label={"Amount"}
                          rules={{
                            ...(i.amount && {
                              min: {
                                value: i?.included ? 0 : 1,
                                message: "Amount must be grater than 1",
                              },
                            }),
                          }}
                          disabled={isMealTypeIncluded}
                        />
                      </Box>
                      <Box flex={2}>
                        <BasicCheck
                          name={`mealTypeList[${index}].included`}
                          label={"Included in base price"}
                          onChangeCb={() => changeAmountField(i)}
                          disabled={
                            isBreakfastDisabled || isTwoTimeMealDisabled
                          }
                        />
                      </Box>
                    </Box>
                  );
                })}
              </>
              <Divider />
              <Box
                sx={{ display: "flex", alignItems: "center", gap: 2 }}
                mt={2}
                mb={2}
                ml={2}
              >
                <Box flex={1}>
                  <BasicTypography
                    title="Currency"
                    variant={typographyVariant}
                  />
                </Box>
                <Box flex={2}>
                  <BasicSelect
                    name={"currency"}
                    valueProp={"code"}
                    label={"Currency"}
                    labelProp="code"
                    rules={requiredRules}
                    options={currencies}
                    onChangeCB={changeCurrency}
                  />
                </Box>
                <Box sx={{ flex: { xs: 0, md: 2 } }} />
              </Box>
            </>
          )}
        </StyledSection>
      </Box>
    );
  }, [
    typographyVariant,
    watchMealServing,
    changeMealTypeList,
    meal_type_list,
    currencies,
    changeCurrency,
    specs_list,
    disableBreakfast,
    disableTowTimeMeal,
    changeAmountField,
    specs,
    specificationComponent,
  ]);

  return { PropertySpecification };
};

export default PropertySpecificationComponent;
