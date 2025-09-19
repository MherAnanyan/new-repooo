import { Box } from "@mui/material";
import Grid from "@mui/material/Grid2";

import { useMemo } from "react";
import AddEditSectionWrapper from "shared/components/StyledSection";
import {
  requiredRules,
  onlyPositiveNumbersWithDot,
  requiredCharacterLength,
} from "shared/helpers/validators";
import ButtonLoader from "shared/ui/ButtonLoader";
import BasicCheck from "shared/ui/Checkbox";
import BasicRadioGroup from "shared/ui/RadioGroup";
import BasicSelect from "shared/ui/Select";
import InputField from "shared/ui/TextInput";
import { EDiscountType, ECouponType } from "store/enums";
import { couponTypeOptions } from "../data/constants";
import { useFormContext } from "react-hook-form";
import { useSelector } from "react-redux";
import { selectCurrencies } from "store/slices/currency";
import useTranslation from "shared/hooks/useTranslation";
import { BasicTypography } from "shared/ui/Typography";

interface IProps {
  addMode: boolean;
  watchDiscountType: EDiscountType;
  generateCoupon: () => Promise<void>;
  isGenerateButtonLoading: boolean;
  watchCouponCodes: string[];
  setModalOpen: (value: boolean) => void;
}

const CouponInfoComponent = (props: IProps) => {
  const {
    addMode,
    watchDiscountType,
    generateCoupon,
    isGenerateButtonLoading,
    watchCouponCodes,
    setModalOpen,
  } = props;
  const { t } = useTranslation();
  const methods = useFormContext();
  const { watch, setValue, clearErrors } = methods;

  const watchTotalUsageLimit = watch("isTotalUsageLimited");
  const watchPrefix = watch("prefix");
  const watchCouponCount = watch("coupon_count");
  const watchCouponType = Number(watch("coupon_type"));
  const watchCurrency = watch("currency");
  const isCouponTypePercentage = watchCouponType === ECouponType.Percentage;

  const currencies = useSelector(selectCurrencies);
  const validateCouponCount = (value) => {
    if (!addMode) {
      if (Number(value) < Number(watch("coupon_old_count"))) {
        return "New Coupon counts must be greater than the old one";
      }
    }
    return true;
  };

  const validatePercentageField = useMemo(() => {
    if (isCouponTypePercentage) {
      return { value: 100, message: "maximum percent is 100%" };
    } else return;
  }, [isCouponTypePercentage]);

  const onRadioChange = () => {
    setValue("amount", "");
    clearErrors("amount");
  };

  const discountValueEndAdornment = useMemo(() => {
    if (isCouponTypePercentage) {
      return <div>%</div>;
    } else {
      const currency = currencies.find((c) => c.code === watchCurrency);
      return <div>{currency?.code}</div>;
    }
  }, [isCouponTypePercentage, currencies, watchCurrency]);

  const generateButtonDisabled = useMemo(() => {
    if (watchDiscountType === EDiscountType.Loyalty) {
      return !!watchPrefix && !!watchCouponCount;
    }
  }, [watchCouponCount, watchDiscountType, watchPrefix]);

  return (
    <AddEditSectionWrapper title="Coupon info">
      <Box
        sx={{ display: "flex", flexDirection: { xs: "column", lg: "row" } }}
        gap={4}
      >
        <Box flex={1}>
          {watchDiscountType === EDiscountType.Manual && (
            <Grid container spacing={2} mb={2}>
              <Grid size={{ xs: 7, sm: 6, lg: 8 }}>
                <InputField
                  name={"coupon_code"}
                  label={"Coupon code"}
                  rules={{ ...requiredRules, ...requiredCharacterLength }}
                  disabled={!addMode}
                />
              </Grid>
              <Grid size={2}>
                <ButtonLoader
                  isLoading={isGenerateButtonLoading}
                  onClick={generateCoupon}
                  disabled={!addMode}
                >
                  <BasicTypography title="Generate" />
                </ButtonLoader>
              </Grid>
            </Grid>
          )}
          {watchDiscountType === EDiscountType.Loyalty && (
            <Box display={"flex"} sx={{ position: "relative" }} gap={2} mb={2}>
              <InputField
                sx={{ flex: 2 }}
                name={"prefix"}
                label={"Coupon prefix"}
                rules={{
                  ...requiredRules,
                  maxLength: {
                    value: 2,
                    message: `Coupon prefix must be maximum 2 characters long`,
                  },
                }}
                disabled={!addMode}
              />
              <InputField
                sx={{ flex: 2 }}
                name={"coupon_count"}
                label={"Coupon count"}
                type="number"
                rules={{
                  ...requiredRules,
                  ...requiredCharacterLength,
                  min: { value: 1, message: `Coupon count must be minimum 1` },
                  validate: { validateCouponCount },
                }}
                customValidate={validateCouponCount}
              />
              <Box sx={{ flex: 1 }}>
                <ButtonLoader
                  isLoading={isGenerateButtonLoading}
                  onClick={generateCoupon}
                  disabled={!generateButtonDisabled}
                >
                  <BasicTypography title="Generate" />
                </ButtonLoader>
              </Box>
              <Box sx={{ flex: 1 }}>
                <ButtonLoader
                  onClick={() => setModalOpen(true)}
                  disabled={!watchCouponCodes?.length}
                >
                  <BasicTypography title="Show" />
                </ButtonLoader>
              </Box>
            </Box>
          )}

          <Box>
            <BasicCheck
              name={`isTotalUsageLimited`}
              label={`${t("Usage Limits")} ${t("optional")}`}
              disabled={!addMode}
            />
            {watchTotalUsageLimit && (
              <InputField
                sx={{ my: 1 }}
                type="number"
                name={"total_usage"}
                label={"Total usage"}
                disabled={!addMode}
                rules={{
                  ...requiredRules,
                  ...requiredCharacterLength,

                  min: {
                    value: 1,
                    message: `Total usage count must be minimum 1`,
                  },
                }}
              />
            )}
            <Box>
              <BasicCheck
                name={`is_one_usage_per_customer`}
                label="Limit to one use per customer"
                disabled={!addMode}
              />
            </Box>
          </Box>
        </Box>
        <Box flex={1}>
          <BasicRadioGroup
            name={"coupon_type"}
            label="Coupon type"
            options={couponTypeOptions}
            disabled={!addMode}
            onChangeCB={onRadioChange}
          />
          <Box
            sx={{
              display: "flex",
              gap: 2,
              mt: "30px",
              flexDirection: { xs: "column", lg: "column", xl: "row" },
            }}
          >
            <Grid
              container
              spacing={2}
              size={12}
              sx={{ display: "flex", width: "100%" }}
            >
              <Grid size={6}>
                <InputField
                  sx={{ flex: 3, flexGrow: 3 }}
                  name={"amount"}
                  label={"Discount value"}
                  disabled={!addMode}
                  type="number"
                  rules={{
                    ...requiredRules,
                    ...requiredCharacterLength,
                    min: {
                      value: 1,
                      message: `Discount amount count must be minimum 1`,
                    },
                    pattern: {
                      value: onlyPositiveNumbersWithDot,
                      message: "Please enter only positive numbers with dot",
                    },

                    max: validatePercentageField,
                  }}
                  endAdornment={discountValueEndAdornment}
                />
              </Grid>
              {watchCouponType === ECouponType.Fixed && (
                <Grid size={6}>
                  <BasicSelect
                    name={"currency"}
                    valueProp={"code"}
                    label={"Currency"}
                    labelProp="code"
                    rules={requiredRules}
                    options={currencies}
                    // disabled={!addMode}
                    disabled
                  />
                </Grid>
              )}
            </Grid>
          </Box>
        </Box>
      </Box>
    </AddEditSectionWrapper>
  );
};

export default CouponInfoComponent;
