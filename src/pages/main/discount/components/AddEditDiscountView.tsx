import { Add, CloudDownload, DeleteForever } from "@mui/icons-material";
import { Box, useMediaQuery, useTheme } from "@mui/material";
import Grid from "@mui/material/Grid2";
import { addMinutes, addYears } from "date-fns";
import { paymentMethodList } from "pages/main/order/data/constants";
import { useCallback, useMemo, useState } from "react";
import { useFieldArray, useFormContext, useWatch } from "react-hook-form";
import { useSelector } from "react-redux";
import AddEditSectionWrapper from "shared/components/StyledSection";
import { exportToExcel } from "shared/helpers";
import {
  requiredCharacterLength,
  requiredRules,
} from "shared/helpers/validators";
import { useAsyncDispatch } from "shared/hooks/useAsyncDispatch";
import useToast from "shared/hooks/useToast";
import BasicAutocomplete from "shared/ui/AutoComplete";
import ButtonLoader from "shared/ui/ButtonLoader";
import BasicCheck from "shared/ui/Checkbox";
import BasicDateTimePicker from "shared/ui/DateTimePicker";
import SharedDialog from "shared/ui/Dialog";
import BasicSelect from "shared/ui/Select";
import InputField from "shared/ui/TextInput";
import BasicToggleButtonGroup from "shared/ui/ToggleButtonGroup";
import { BasicTypography } from "shared/ui/Typography";
import {
  EConditionType,
  EDiscountConditionType,
  EDiscountType,
  EPaymentMethod,
  ERequestStatus,
} from "store/enums";
import { ICustomerGroup } from "store/interface/customerGroup";
import { IEventOrganization } from "store/interface/event";
import { selectButtonLoadingState } from "store/slices/common";
import { selectCustomerGroups } from "store/slices/customerGroup";
import { generateCouponCodes } from "store/slices/discount";
import { selectEventOrganizations } from "store/slices/event";
import {
  conditionMatchOptions,
  conditionOptions,
  discountPartnerTypes,
  discountTypesList,
  operatorOptions,
} from "../data/constants";
import CouponInfoComponent from "./CouponInfoComponent";
import EventLocationsInputs from "pages/main/ticket-section/performance/components/EventLocationsInputs";

interface IProps {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  onSubmit: any;
  addMode: boolean;
}

const AddEditDiscountView = (props: IProps) => {
  const { toastSuccess, toastError } = useToast();

  const theme = useTheme();
  const isSm = useMediaQuery(theme.breakpoints.down(620));
  const isSxx = useMediaQuery(theme.breakpoints.down(600));

  const { onSubmit, addMode } = props;

  const dispatch = useAsyncDispatch();

  const [isModalOpen, setModalOpen] = useState(false);
  const [isGenerateButtonLoading, setGenerateButtonLoading] = useState(false);

  const submitButtonLoading = useSelector(selectButtonLoadingState);
  const customerGroups = useSelector(selectCustomerGroups);
  const organizations = useSelector(selectEventOrganizations);

  const actionTitle = addMode ? "Create Discount" : "Update Discount";

  const methods = useFormContext();
  const {
    handleSubmit,
    control,
    watch,
    getValues,
    setValue,
    clearErrors,
    reset,
    formState: { errors },
    trigger,
  } = methods;

  const { fields, append, remove } = useFieldArray({
    control,
    name: "conditions",
  });

  const watchCouponCodes = watch("coupon_codes");
  const watchDiscountType = watch("type");
  const isDiscountTypeAutomatic = watchDiscountType === EDiscountType.Automatic;
  const couponOldCount = watch("coupon_old_count");
  const couponCount = watch("coupon_count");
  const hasEndTime = watch("has_end_time");
  const watchConditions = useWatch({ control, name: "conditions" });

  const isButtonDisabled =
    Number(couponCount) > Number(couponOldCount) &&
    watchDiscountType !== EDiscountType.Automatic;

  const filteredPaymentMethodList = paymentMethodList?.filter(
    (item) => item.id !== EPaymentMethod.GIFT_CARD
  );
  const endDate = useWatch({ control, name: "to_date" });

  const selected_org_id = useWatch({ control, name: "organization" })?.id;

  const validateStartDate = (value) => {
    if (value < new Date() && addMode) {
      return "Start Date cant be past date";
    }
    if (endDate && value > endDate) {
      return "start Date cant be greater end date";
    }
  };

  const validateEndDate = (value) => {
    if (value < new Date()) {
      return "End Date cant be past date";
    }
    if (value > addYears(new Date(), 1)) {
      return "End Date cant be more then 1 year";
    }
  };
  const onEndDateSet = () => {
    const hasEndDate = getValues("has_end_time");
    const fromDate = getValues("from_date");

    if (!hasEndDate) {
      setValue("to_date", null);
    } else setValue("to_date", addMinutes(new Date(fromDate), 5));
  };

  const generateCoupon = async () => {
    if (
      watchDiscountType === EDiscountType.Loyalty &&
      Number(getValues("coupon_old_count")) > Number(getValues("coupon_count"))
    ) {
      toastError("Coupon count must be greater than coupon old count");
      return;
    }
    setGenerateButtonLoading(true);
    const { meta, payload } = await dispatch(
      generateCouponCodes({
        prefix: getValues("prefix"),
        count:
          Number(getValues("coupon_count")) -
          Number(getValues("coupon_old_count")),
      })
    );
    if (meta.requestStatus !== ERequestStatus.FULFILLED) {
      setGenerateButtonLoading(false);
      return;
    }
    setValue("coupon_old_count", getValues("coupon_count"));
    if (watchDiscountType === EDiscountType.Manual) {
      setValue("coupon_code", payload?.[0]);
      clearErrors("coupon_code");
    }
    if (watchDiscountType === EDiscountType.Loyalty) {
      toastSuccess("coupon_generated_success");

      setValue("coupon_codes", [...payload, ...watch("coupon_codes")]);
    }
    setGenerateButtonLoading(false);
  };

  const resetCouponValues = () => {
    reset({ ...getValues(), coupon_count: 1, prefix: "" });
  };

  const downloadExcel = () => {
    exportToExcel(watch("coupon_codes"), "Coupons");
  };

  const resetConditions = (index: number) => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    setValue(`conditions[${index}].operator` as any, "");
  };

  const newConditionButtonDisabled = useMemo(() => {
    const lastIndex = watchConditions?.length - 1;
    return (
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      !!(errors?.conditions as any)?.length ||
      (watchConditions?.[lastIndex] &&
        Object.values(watchConditions?.[lastIndex]).some((c) => !c))
    );
  }, [errors?.conditions, watchConditions]);

  const triggerConditionValue = useCallback(() => {
    trigger(`conditions`);
  }, [trigger]);

  const conditionValueComponent = useCallback(
    (index) => {
      if (
        watchConditions[index]?.condition ===
        EDiscountConditionType.PaymentMethod
      ) {
        return (
          <BasicSelect
            name={`conditions[${index}].value`}
            label={"Value"}
            labelProp="name"
            rules={requiredRules}
            options={filteredPaymentMethodList}
            disabled={!addMode}
          />
        );
      }
      return (
        <InputField
          type="number"
          name={`conditions[${index}].value`}
          label={"Value"}
          rules={{ ...requiredRules, ...requiredCharacterLength }}
          onChangeCB={triggerConditionValue}
          disabled={!addMode}
        />
      );
    },
    [watchConditions, triggerConditionValue, addMode, filteredPaymentMethodList]
  );

  const filteredOperatorOptions = useCallback(
    (index) => {
      if (
        watchConditions[index]?.condition ===
        EDiscountConditionType.PaymentMethod
      ) {
        return operatorOptions.filter((o) => o.id === EConditionType.IsEqual);
      }
      return operatorOptions;
    },
    [watchConditions]
  );

  return (
    <Box sx={{ position: "relative" }}>
      <form onSubmit={handleSubmit(onSubmit)}>
        <Box
          sx={{
            display: "flex",
            textAlign: "center",
            justifyContent: "space-between",
          }}
        >
          <BasicTypography
            title={actionTitle}
            fontWeight="bold"
            fontSize={24}
          />
        </Box>
        <AddEditSectionWrapper title="Discount type">
          <Grid container spacing={2}>
            <Grid size={{ xs: 12, sm: 6, xl: 4 }}>
              <BasicSelect
                label={"Type"}
                options={discountTypesList}
                name={"type"}
                size="small"
                disabled={!addMode}
                onChangeCB={resetCouponValues}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, xl: 4 }}>
              <BasicSelect
                label={"Product Type"}
                options={discountPartnerTypes}
                name={"product_type"}
                size="small"
                // disabled={!addMode}
                disabled
              />
            </Grid>
          </Grid>
        </AddEditSectionWrapper>
        <AddEditSectionWrapper title="Details">
          <Grid container spacing={2}>
            <Grid size={{ xs: 12, sm: 6, xl: 4 }}>
              <InputField
                name={"name"}
                label={"Name"}
                disabled={!addMode}
                rules={{ ...requiredRules, ...requiredCharacterLength }}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, xl: 4 }}>
              <InputField
                name={"description"}
                label={"Description"}
                disabled={!addMode}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, xl: 4 }}>
              <BasicAutocomplete<ICustomerGroup>
                name="customer_groups"
                defaultValue={[]}
                inputLabel={"Customer Groups"}
                optionLabel="title"
                options={customerGroups || []}
                size="small"
                multiple
                disabled={!addMode}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, xl: 4 }}>
              <BasicAutocomplete<IEventOrganization>
                name="organization"
                defaultValue={[]}
                inputLabel={"Organizations"}
                optionLabel="name"
                options={organizations || []}
                size="small"
                disabled={!addMode}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, xl: 4 }}>
              <EventLocationsInputs
                event_name="event"
                organization_id={selected_org_id}
                hasFilters
                disabled={!selected_org_id}
              />
            </Grid>
          </Grid>
        </AddEditSectionWrapper>
        <CouponInfoComponent
          addMode={addMode}
          watchDiscountType={watchDiscountType}
          generateCoupon={generateCoupon}
          isGenerateButtonLoading={isGenerateButtonLoading}
          watchCouponCodes={watchCouponCodes}
          setModalOpen={setModalOpen}
        />

        <AddEditSectionWrapper title="Active Dates">
          <>
            <Box>
              <BasicDateTimePicker
                name="from_date"
                label="Start"
                disabled={!addMode}
                disablePast
                rules={{ validate: validateStartDate }}
                disableTyping
              />
            </Box>
            <Box sx={{ my: 2 }}>
              <BasicCheck
                name={`has_end_time`}
                label="Set End Date"
                onChangeCb={onEndDateSet}
              />
            </Box>
            {hasEndTime && (
              <Box>
                <BasicDateTimePicker
                  name="to_date"
                  label="End"
                  disablePast
                  rules={{ validate: validateEndDate }}
                  disableTyping
                />
              </Box>
            )}
          </>
        </AddEditSectionWrapper>
        {isDiscountTypeAutomatic && (
          <Box mb={12}>
            <AddEditSectionWrapper title="Conditions">
              <>
                <Box
                  sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    mb: 4,
                  }}
                >
                  <BasicToggleButtonGroup
                    options={conditionMatchOptions}
                    name="condition_type"
                    disabled={!addMode}
                  />
                  {isSm ? (
                    <ButtonLoader
                      sx={{ ml: 1 }}
                      variant={"contained"}
                      disabled={newConditionButtonDisabled || !addMode}
                      onClick={() =>
                        append({ condition: "", operator: "", value: "" })
                      }
                    >
                      <Add />
                    </ButtonLoader>
                  ) : (
                    <ButtonLoader
                      variant={"text"}
                      startIcon={<Add />}
                      disabled={newConditionButtonDisabled || !addMode}
                      onClick={() =>
                        append({ condition: "", operator: "", value: "" })
                      }
                    >
                      <BasicTypography title="New condition" variant="button" />
                    </ButtonLoader>
                  )}
                </Box>
                <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
                  {fields.map((field, index) => {
                    return (
                      <Grid key={field.id} container spacing={2}>
                        <Grid size={{ xs: 12, sm: 4 }}>
                          <BasicSelect
                            name={`conditions[${index}].condition`}
                            label={"Condition"}
                            labelProp="name"
                            rules={requiredRules}
                            options={conditionOptions}
                            onChangeCB={() => resetConditions(index)}
                            disabled={!addMode}
                          />
                        </Grid>
                        <Grid size={{ xs: 12, sm: 4 }}>
                          {watchConditions[index]?.condition && (
                            <BasicSelect
                              name={`conditions[${index}].operator`}
                              label={"Operator"}
                              labelProp="name"
                              rules={requiredRules}
                              options={filteredOperatorOptions(index)}
                              disabled={!addMode}
                            />
                          )}
                        </Grid>
                        <Grid size={{ xs: 12, sm: 3 }}>
                          {watchConditions[index]?.operator && (
                            <>{conditionValueComponent(index)}</>
                          )}
                        </Grid>

                        <Grid
                          size={{ xs: 12, sm: 1 }}
                          sx={{ justifySelf: "end", textAlign: "end" }}
                        >
                          {isSxx ? (
                            <ButtonLoader
                              sx={{ minWidth: 20 }}
                              variant="contained"
                              size="small"
                              color="error"
                              onClick={() => remove(index)}
                              endIcon={<DeleteForever />}
                              isLoading={false}
                              disabled={!addMode}
                            >
                              <BasicTypography title="Remove" />
                            </ButtonLoader>
                          ) : (
                            <ButtonLoader
                              sx={{ minWidth: 20 }}
                              variant="text"
                              size="small"
                              onClick={() => remove(index)}
                              isLoading={false}
                              disabled={!addMode}
                            >
                              <DeleteForever
                                color={!addMode ? "disabled" : "error"}
                              />
                            </ButtonLoader>
                          )}
                        </Grid>
                      </Grid>
                    );
                  })}
                </Box>
              </>
            </AddEditSectionWrapper>
          </Box>
        )}
      </form>
      <Box
        sx={{
          display: "flex",
          gap: 2,
          justifyContent: "end",
          mt: 2,
          position: "fixed",
          bottom: 20,
          right: { xs: 30, lg: 30 },
        }}
      >
        <ButtonLoader
          isLoading={submitButtonLoading}
          onClick={handleSubmit(onSubmit)}
          disabled={isButtonDisabled}
        >
          <BasicTypography title="Save" variant="button" />
        </ButtonLoader>
      </Box>
      <SharedDialog
        open={isModalOpen}
        setOpen={setModalOpen}
        textConfig={{ title: "View coupons" }}
        hasActions={false}
      >
        <Grid container spacing={1}>
          {watchCouponCodes?.map((couponCode, index) => {
            return (
              <Grid size={4} key={index}>
                {/* TODO */}
                <BasicTypography key={couponCode}>
                  <b>{index + 1}</b> : {couponCode}
                </BasicTypography>
              </Grid>
            );
          })}
        </Grid>
        <Box sx={{ mt: 1, textAlign: "right" }}>
          <ButtonLoader startIcon={<CloudDownload />} onClick={downloadExcel}>
            <BasicTypography title="Download Excel" />
          </ButtonLoader>
        </Box>
      </SharedDialog>
    </Box>
  );
};

export default AddEditDiscountView;
