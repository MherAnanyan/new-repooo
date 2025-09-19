import { Box } from "@mui/material";
import Grid from "@mui/material/Grid2";
import { addDays } from "date-fns";
import { useCallback, useState } from "react";
import { FormProvider, useForm, useWatch } from "react-hook-form";
import { useSelector } from "react-redux";
import { setTimeFromDate } from "shared/helpers";
import { requiredRules } from "shared/helpers/validators";
import { useAsyncDispatch } from "shared/hooks/useAsyncDispatch";
import BasicAutocomplete from "shared/ui/AutoComplete";
import BasicDatePicker from "shared/ui/BasicDatePicker";
import ButtonLoader from "shared/ui/ButtonLoader";
import InputField from "shared/ui/TextInput";
import { BasicTypography } from "shared/ui/Typography";
import { ERequestStatus, ESortDir, EUnitState } from "store/enums";
import { IGridResponse } from "store/interface";
import { IProperty } from "store/interface/property";
import { ICheckUnitAvailabilityRes, IUnit } from "store/interface/unit";
import {
  selectButtonLoadingState,
  setButtonLoading,
} from "store/slices/common";
import { getAllProperties, selectAllProperties } from "store/slices/property";
import { checkUnitAvailability, getUnitGrid } from "store/slices/unit";

interface IProps {
  setModalOpen: (val: boolean) => void;
}

interface IFormValues {
  from_date: Date;
  to_date: Date;
  guest_count: number;
  room_count: number;
  unit: IUnit | null;
  property: IProperty | null;
}

const gridDefaultValues = {
  pageNumber: 1,
  pageSize: 50,
  sorting: { orderBy: "", dir: ESortDir.DESC },
  filters: { property_id: "" },
};

const CheckAvailability = ({ setModalOpen }: IProps) => {
  const [unitList, setUnitList] = useState<IUnit[] | []>([]);
  const [availableUnitInfo, setAvailableUnitInfo] =
    useState<ICheckUnitAvailabilityRes>();

  const dispatch = useAsyncDispatch();

  const propertiesList = useSelector(selectAllProperties);
  const isLoading = useSelector(selectButtonLoadingState);

  const methods = useForm<IFormValues>({
    defaultValues: {
      from_date: new Date(),
      to_date: addDays(new Date(), 1),
      guest_count: 1,
      room_count: 1,
      unit: null,
      property: null,
    },
  });

  const { control, handleSubmit, setValue, getValues, trigger } = methods;

  const property = useWatch({ control, name: "property" });
  const unit = useWatch({ control, name: "unit" });

  const handleClose = () => {
    setModalOpen(false);
  };

  const onSubmit = async (formData: IFormValues) => {
    dispatch(setButtonLoading(true));
    const updatedCheckInDate = setTimeFromDate(
      property?.check_in,
      formData.from_date
    );
    const updatedCheckOutDate = setTimeFromDate(
      property?.check_out,
      formData.to_date
    );
    const requestData = {
      from_date: updatedCheckInDate,
      to_date: updatedCheckOutDate,
      guest_count: Number(formData.guest_count),
      room_count: Number(formData.room_count),
      unit_id: formData.unit?.id || 0,
    };

    const { meta, payload } = await dispatch(
      checkUnitAvailability(requestData)
    );
    if (meta.requestStatus !== ERequestStatus.FULFILLED) {
      dispatch(setButtonLoading(false));
      return;
    }
    dispatch(setButtonLoading(false));
    setAvailableUnitInfo(payload?.[0]);
  };

  const fetchProperties = useCallback(
    async (value: string) => {
      await dispatch(getAllProperties(value));
    },
    [dispatch]
  );

  const getUnitByProperty = useCallback(
    async (data: IProperty) => {
      if (!data) {
        return;
      }

      const { id } = data;
      if (id) {
        const { payload } = await dispatch(
          getUnitGrid({
            ...gridDefaultValues,
            filters: { property_id: id, state: EUnitState.Active },
          })
        );

        setUnitList((payload as IGridResponse<IUnit>)?.data);
      }
    },
    [dispatch]
  );

  const shouldDisableFromDate = (date: Date) => {
    return date < new Date();
  };

  const shouldDisableToDate = (date: Date) => {
    return date < addDays(new Date(), 1);
  };

  const onFromDateChange = () => {
    const fromDate = getValues("from_date");
    const toDate = addDays(new Date(fromDate), 1);
    setValue("to_date", toDate);
  };

  const onToDateChange = () => {
    trigger(["from_date", "to_date"]);
  };

  return (
    <FormProvider {...methods}>
      <form onSubmit={handleSubmit(onSubmit)}>
        <Grid container spacing={2}>
          <Grid size={6}>
            <BasicAutocomplete<IProperty>
              name="property"
              defaultValue={[]}
              inputLabel={"Property"}
              onChangeCB={getUnitByProperty}
              optionLabel="name"
              options={propertiesList || []}
              size="small"
              async
              fetchFn={fetchProperties}
              rules={requiredRules}
            />
          </Grid>
          <Grid size={6}>
            <BasicAutocomplete<IUnit>
              name="unit"
              defaultValue={[]}
              inputLabel={"Unit"}
              optionLabel="name"
              options={unitList || []}
              size="small"
              rules={requiredRules}
              disabled={!property?.id}
            />
          </Grid>
          {unit?.id && (
            <>
              <Grid size={6}>
                <BasicDatePicker
                  name={"from_date"}
                  label={"Start"}
                  disablePast
                  width="250px"
                  onChangeCb={onFromDateChange}
                  shouldDisableDate={shouldDisableFromDate}
                />
              </Grid>
              <Grid size={6}>
                <BasicDatePicker
                  name={"to_date"}
                  label={"End"}
                  disablePast
                  shouldDisableDate={shouldDisableToDate}
                  width="250px"
                  onChangeCb={onToDateChange}
                  rules={requiredRules}
                />
              </Grid>
              <Grid size={6}>
                <InputField
                  name={"guest_count"}
                  label={"Guest count"}
                  rules={{
                    ...requiredRules,
                    min: { value: 1, message: "Minimum guest count is 1" },
                    max: {
                      value: unit?.guest_count_adult,
                      message: `Maximum guest count is ${unit?.guest_count_adult}`,
                    },
                  }}
                  type="number"
                />
              </Grid>
              <Grid size={6}>
                <InputField
                  name={"room_count"}
                  label={"Room count"}
                  rules={{
                    ...requiredRules,
                    min: { value: 1, message: "Minimum room count is 1" },
                    max: {
                      value: unit?.available_quantity,
                      message: `Maximum guest count is ${unit?.available_quantity}`,
                    },
                  }}
                  type="number"
                />
              </Grid>
            </>
          )}
        </Grid>
        {availableUnitInfo?.unit_id && (
          //TODO
          <Box my={2}>
            <BasicTypography
              title={`"${unit?.name}" for the requested range has ${availableUnitInfo?.available_count} available rooms in a day`}
              color="primary"
              variant="h6"
            />
          </Box>
        )}
        <Box sx={{ display: "flex", gap: 2, justifyContent: "end", mt: 2 }}>
          <ButtonLoader
            variant="outlined"
            onClick={handleClose}
            isLoading={false}
          >
            <BasicTypography title="Cancel" variant="button" />
          </ButtonLoader>
          <ButtonLoader onClick={handleSubmit(onSubmit)} isLoading={isLoading}>
            <BasicTypography title="Check" variant="button" />
          </ButtonLoader>
        </Box>
      </form>
    </FormProvider>
  );
};

export default CheckAvailability;
