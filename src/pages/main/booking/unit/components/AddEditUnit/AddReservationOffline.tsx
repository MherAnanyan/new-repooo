import Grid from "@mui/material/Grid2";
import { addDays } from "date-fns";
import { useCallback, useEffect, useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { useSelector } from "react-redux";
import { AddEditActions } from "shared/components/addEditActions";
import { setTimeFromDate } from "shared/helpers";
import { requiredRules } from "shared/helpers/validators";
import { useAsyncDispatch } from "shared/hooks/useAsyncDispatch";
import useToast from "shared/hooks/useToast";
import BasicDatePicker from "shared/ui/BasicDatePicker";
import InputField from "shared/ui/TextInput";
import { ERequestStatus } from "store/enums";
import { IUnit } from "store/interface/unit";
import {
  selectButtonLoadingState,
  setButtonLoading,
} from "store/slices/common";
import { getPropertyById } from "store/slices/property";
import { addOfflineReservation } from "store/slices/reservation";
import { getUnitById } from "store/slices/unit";

interface IProps {
  setModalOpen: (val: boolean) => void;
  unitId: string;
  refetch: () => void;
}

interface IFormValues {
  from_date: Date;
  to_date: Date;
  guest_count: number;
  room_count: number;
}

const AddReservationOffline = ({ setModalOpen, unitId, refetch }: IProps) => {
  const { toastSuccess } = useToast();

  const dispatch = useAsyncDispatch();
  const [unitData, setUnitData] = useState<IUnit>();

  const isLoading = useSelector(selectButtonLoadingState);

  const methods = useForm<IFormValues>({
    defaultValues: {
      from_date: new Date(),
      to_date: addDays(new Date(), 1),
      guest_count: 1,
      room_count: 1,
    },
  });

  const { handleSubmit, setValue, getValues, trigger } = methods;

  const handleClose = () => {
    setModalOpen(false);
  };

  const onSubmit = async (formData: IFormValues) => {
    dispatch(setButtonLoading(true));
    const property = await dispatch(
      getPropertyById(unitData?.prop_id as number)
    );

    const updatedCheckInDate = setTimeFromDate(
      property?.payload?.check_in,
      formData.from_date
    );
    const updatedCheckOutDate = setTimeFromDate(
      property?.payload?.check_out,
      formData.to_date
    );
    const requestData = {
      from_date: updatedCheckInDate,
      to_date: updatedCheckOutDate,
      guest_count: Number(formData.guest_count),
      room_count: Number(formData.room_count),
      unit_id: Number(unitId),
    };

    const { meta } = await dispatch(addOfflineReservation(requestData));
    if (meta.requestStatus !== ERequestStatus.FULFILLED) {
      dispatch(setButtonLoading(false));
      return;
    }
    toastSuccess("Success");
    refetch();
    setModalOpen(false);
    dispatch(setButtonLoading(false));
  };

  const shouldDisableFromDate = (date: Date) => {
    return date < addDays(new Date(), 1);
  };

  const shouldDisableToDate = (date: Date) => {
    return date < addDays(new Date(), 2);
  };

  const onFromDateChange = () => {
    const fromDate = getValues("from_date");
    const toDate = addDays(new Date(fromDate), 1);
    setValue("to_date", toDate);
  };

  const onToDateChange = () => {
    trigger(["from_date", "to_date"]);
  };

  const getUnit = useCallback(async () => {
    const { meta, payload } = await dispatch(getUnitById(unitId));

    if (meta.requestStatus !== ERequestStatus.FULFILLED) {
      return;
    }

    setUnitData(payload);
  }, [dispatch, unitId]);

  useEffect(() => {
    getUnit();
  }, [getUnit]);

  return (
    <FormProvider {...methods}>
      <form onSubmit={handleSubmit(onSubmit)}>
        {unitData?.id && (
          <Grid container spacing={2}>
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
                    value: unitData?.guest_count_adult,
                    message: `Maximum guest count is ${unitData?.guest_count_adult}`,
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
                    value: unitData?.available_quantity,
                    message: `Maximum guest count is ${unitData?.available_quantity}`,
                  },
                }}
                type="number"
              />
            </Grid>
          </Grid>
        )}

        <AddEditActions
          handleClose={handleClose}
          handleSubmit={handleSubmit(onSubmit)}
          isLoading={isLoading}
        />
      </form>
    </FormProvider>
  );
};

export default AddReservationOffline;
