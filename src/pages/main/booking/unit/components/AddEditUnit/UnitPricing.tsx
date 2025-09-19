import { Box, Paper, Tooltip } from "@mui/material";
import Grid from "@mui/material/Grid2";
import { Fragment, useMemo, useState } from "react";
import { useFieldArray, useFormContext, useWatch } from "react-hook-form";
import { useSelector } from "react-redux";
import {
  requiredCharacterLength,
  requiredRules,
} from "shared/helpers/validators";
import ButtonLoader from "shared/ui/ButtonLoader";
import BasicSelect from "shared/ui/Select";
import InputField from "shared/ui/TextInput";
import { selectCurrencies } from "store/slices/currency";
import { monthList } from "../../helpers";
import SharedDialog from "shared/ui/Dialog";
import BasicDatePicker from "shared/ui/BasicDatePicker";
import { CalendarIcon } from "@mui/x-date-pickers";
import { format, isEqual } from "date-fns";
import {
  CalendarMonth,
  DateRange,
  DeleteForever,
  HorizontalRule,
} from "@mui/icons-material";
import { EAddEditUnitDatePriority } from "../../constants";
import StyledSection from "shared/components/StyledSection";
import { BasicTypography } from "shared/ui/Typography";
import useTranslation from "shared/hooks/useTranslation";
import useToast from "shared/hooks/useToast";

const UnitPricing = () => {
  const { t } = useTranslation();
  const { toastSuccess, toastError } = useToast();

  const { watch, control, setValue } = useFormContext();
  const currencyList = useSelector(selectCurrencies);

  const { append, remove } = useFieldArray({ control, name: "prices" });

  const [isSpecificDatesDialogOpen, setSpecificDatesDialogOpen] =
    useState(false);

  const currency = watch("currency");

  const prices = useWatch({ name: "prices", control });

  const basePrice = useWatch({ control, name: "base_price" });

  const dialogData = useWatch({ control, name: "dialog" });

  const closeDeleteModalCb = () => {
    setSpecificDatesDialogOpen(false);
  };

  const openDialog = () => {
    setSpecificDatesDialogOpen(true);
    setValue("dialog.amount", basePrice);
  };

  const handleChangeDialogDates = (value) => {
    const actualMonth = monthList.find((i) => i.id === value);
    const newFromDate = actualMonth?.from_date.setFullYear(
      dialogData.year?.getFullYear()
    );
    const newToDate = actualMonth?.to_date.setFullYear(
      dialogData.year?.getFullYear()
    );
    setValue("dialog.from_date", newFromDate);
    setValue("dialog.to_date", newToDate);
  };

  const handleChangeYear = (value) => {
    const actualYear = value.getFullYear();
    let from_date = new Date(dialogData.from_date).setFullYear(actualYear);

    let to_date = new Date(dialogData.from_date).setFullYear(actualYear);

    if (new Date(from_date) < new Date() || new Date(to_date) < new Date()) {
      from_date = Date.now();
      to_date = Date.now();
      setValue("dialog.month", new Date().getMonth());
    }

    setValue("dialog.from_date", from_date);
    setValue("dialog.to_date", to_date);
  };

  const handleSaveDialog = () => {
    const actualMonth = monthList.find((i) => i.id === dialogData.month);

    if (!actualMonth) {
      return;
    }

    const isSameFromDate = isEqual(actualMonth.from_date, dialogData.from_date);
    const isSameToDate = isEqual(actualMonth.to_date, dialogData.to_date);
    const priority =
      isSameFromDate && isSameToDate
        ? EAddEditUnitDatePriority.Month
        : EAddEditUnitDatePriority.Day;

    const existingItems = prices.filter(
      (i) => i.month === dialogData.month && i.priority === priority
    );

    if (priority === EAddEditUnitDatePriority.Month) {
      if (existingItems?.length) {
        toastError("existing_pricing_for_selected_range");
        return;
      }
    } else {
      const isRangeValid = existingItems?.length
        ? existingItems.some((item) => {
            if (
              item.from_date <= dialogData.to_date &&
              item.to_date >= dialogData.from_date
            ) {
              return false;
            }
            return true;
          })
        : true;

      if (!isRangeValid) {
        toastError("no_overlapping_pricing_same_day_month");
        return;
      }
    }
    //TODO
    toastSuccess(
      `Pricing Range for selected ${priority === EAddEditUnitDatePriority.Month ? "month" : "day/range"} is appended.`
    );
    append({ ...dialogData, priority });
  };

  const selectedCurrencyId = useMemo(() => {
    return currencyList.find((c) => c.code === currency)?.code || "";
  }, [currency, currencyList]);

  const pricesGroupedByMonth = useMemo(() => {
    const result: { month: number; year: number; dates: (typeof prices)[] }[] =
      [];

    prices?.forEach((item, index) => {
      const actualInResult = result.find(
        (i) => i.month === item.month && i.year === item.year.getFullYear()
      );

      if (actualInResult) {
        actualInResult.dates.push({ ...item, index });
      } else {
        result.push({
          month: item.month,
          year: item.year.getFullYear(),
          dates: [{ ...item, index }],
        });
      }
    });

    return result;
  }, [prices]);

  const handleMonthDisabled = (val) => {
    const year = dialogData.year?.getFullYear();
    if (year > new Date().getFullYear() || new Date().getMonth() <= val.id) {
      return false;
    }
    return true;
  };

  const handleChangeFromDate = (val) => {
    if (val > dialogData.to_date) {
      handleChangeToDate(val);
    }

    const date = new Date(val);
    date.setHours(0);
    date.setMinutes(0);
    date.setSeconds(0);
    setValue("dialog.from_date", date);
  };

  const handleChangeToDate = (val) => {
    const date = new Date(val);
    date.setHours(23);
    date.setMinutes(59);
    date.setSeconds(59);
    setValue("dialog.to_date", date);
  };

  return (
    <>
      <StyledSection title="Pricing">
        <Grid container spacing={2}>
          <Grid size={{ xs: 12, sm: 6, md: 3 }}>
            <Box>
              <InputField
                name={`base_price`}
                label={"Base Price"}
                type="number"
                requireFormatValidation={false}
                rules={{
                  ...requiredRules,
                  ...requiredCharacterLength,
                  min: { value: 1, message: "Minimum price is 1" },
                }}
              />
            </Box>
          </Grid>

          <Grid size={{ xs: 12, sm: 6, md: 3 }}>
            <BasicSelect
              label={"Currency"}
              valueProp={"code"}
              options={currencyList}
              name={`currency`}
              rules={requiredRules}
              labelProp="code"
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 3 }}>
            <ButtonLoader
              onClick={openDialog}
              isLoading={false}
              disabled={!basePrice}
            >
              <CalendarIcon />
            </ButtonLoader>
          </Grid>
        </Grid>
        {basePrice && (
          //TODO
          <BasicTypography
            title={`${t("Price with our commission calculated")} - 
            ${basePrice} ${selectedCurrencyId}`}
            sx={{ ml: 1, mt: 1, fontSize: 12, opacity: "50%" }}
          />
        )}
        <Box mt={2}>
          {pricesGroupedByMonth.map((wrapper_item, index) => {
            const actualMonth = monthList.find(
              (i) => i.id === wrapper_item.month
            );
            return (
              <Fragment key={index}>
                <Box>
                  <BasicTypography
                    title={`${actualMonth?.month} ${wrapper_item?.year}`}
                    variant="h6"
                    sx={{ ml: 2 }}
                  />
                </Box>
                <Grid mt={1} mb={4} container spacing={2}>
                  {wrapper_item?.dates?.map((item) => {
                    return (
                      <Grid key={item.index} size={{ xs: 12, md: 6, xl: 4 }}>
                        <Box
                          p={2}
                          elevation={12}
                          justifyContent={"space-between"}
                          display="flex"
                          alignItems={"center"}
                          component={Paper}
                        >
                          <Box display="flex" alignItems="center" gap={1}>
                            <Tooltip
                              title={
                                item.priority === EAddEditUnitDatePriority.Month
                                  ? "Month"
                                  : "Day Range"
                              }
                            >
                              {item.priority ===
                              EAddEditUnitDatePriority.Month ? (
                                <CalendarMonth />
                              ) : (
                                <DateRange />
                              )}
                            </Tooltip>
                            <BasicTypography
                              title={format(new Date(item.from_date), "MMM dd")}
                              variant="caption"
                            />
                            <HorizontalRule />
                            <BasicTypography
                              title={format(new Date(item.to_date), "MMM dd")}
                              variant="caption"
                            />
                          </Box>
                          <BasicTypography
                            title={`${item.amount} ${selectedCurrencyId}
`}
                            sx={{ ml: 1 }}
                            variant="body2"
                            fontWeight={"500"}
                          />
                          <ButtonLoader
                            sx={{ minWidth: 0 }}
                            variant="text"
                            size="small"
                            onClick={() => remove(item.index)}
                            isLoading={false}
                          >
                            <DeleteForever fontSize="small" />
                          </ButtonLoader>
                        </Box>
                      </Grid>
                    );
                  })}
                </Grid>
              </Fragment>
            );
          })}
        </Box>
      </StyledSection>
      <SharedDialog
        open={isSpecificDatesDialogOpen}
        setOpen={setSpecificDatesDialogOpen}
        closeAfterSuccess={false}
        handleCloseCb={closeDeleteModalCb}
        onSuccess={handleSaveDialog}
        textConfig={{ title: "Choose specific dates" }}
      >
        <Grid container spacing={2}>
          <Grid>
            <Grid container spacing={2}>
              <Grid size={6}>
                <BasicDatePicker
                  name={"dialog.year"}
                  label={"Year"}
                  disablePast
                  onChangeCb={handleChangeYear}
                  view="year"
                />
              </Grid>
              <Grid size={6}>
                <Box mr={1}>
                  <BasicSelect
                    label={"Month"}
                    options={monthList}
                    name={`dialog.month`}
                    rules={requiredRules}
                    onChangeCB={handleChangeDialogDates}
                    isOptionDisabled={handleMonthDisabled}
                    labelProp="month"
                  />
                </Box>
              </Grid>
              <Grid size={6}>
                <BasicDatePicker
                  name={"dialog.from_date"}
                  fixedMonth
                  label={"Start"}
                  onChangeCb={handleChangeFromDate}
                  disablePast
                />
              </Grid>
              <Grid size={6}>
                <BasicDatePicker
                  name={`dialog.to_date`}
                  fixedMonth
                  label={"End"}
                  onChangeCb={handleChangeToDate}
                  minDate={new Date(dialogData?.from_date)}
                  disablePast
                />
              </Grid>
            </Grid>
          </Grid>
          <Grid size={12}>
            <Box mr={1}>
              <InputField label="Price" name={`dialog.amount`} />
            </Box>
          </Grid>
        </Grid>
      </SharedDialog>
    </>
  );
};

export default UnitPricing;
