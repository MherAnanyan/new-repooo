import { Box, Stack } from "@mui/material";
import { useCallback, useEffect } from "react";
import { FormProvider, useForm, useWatch } from "react-hook-form";
import { useSelector } from "react-redux";
import {
  onlyDecimalNumbers,
  requiredCharacterLength,
  requiredRules,
} from "shared/helpers/validators";
import { useAsyncDispatch } from "shared/hooks/useAsyncDispatch";
import InputField from "shared/ui/TextInput";
import { ERequestStatus } from "store/enums";
import { IGridRequest } from "store/interface";
import { ISight, IUpdateSight } from "store/interface/sight";
import {
  selectButtonLoadingState,
  setButtonLoading,
} from "store/slices/common";
import { addSight, updateSight } from "store/slices/sight";
import BasicAutocomplete from "shared/ui/AutoComplete";
import { ICity } from "store/interface/city";
import { getCityBySearch, selectCities } from "store/slices/city";
import SimpleMap from "shared/components/GoogleMap";
import { AddEditActions } from "shared/components/addEditActions";
import useToast from "shared/hooks/useToast";

interface IProps {
  updateData: ISight | null;
  setUpdateData: (data: ISight | null) => void;
  setModalOpen: (val: boolean) => void;
  fetchData: (otherParams?: IGridRequest) => Promise<void>;
}

interface IFormValues {
  name: string;
  description: string;
  lat: string;
  lng: string;
  city: ICity | null;
}

const AddEditSight = ({
  updateData,
  setUpdateData,
  setModalOpen,
  fetchData,
}: IProps) => {
  const { toastSuccess } = useToast();
  const dispatch = useAsyncDispatch();
  const isLoading = useSelector(selectButtonLoadingState);
  const cities = useSelector(selectCities);
  const methods = useForm<IFormValues>({
    defaultValues: {
      name: "",
      lat: "",
      lng: "",
      description: "",
      city: null,
    },
  });
  const { handleSubmit, reset, setValue, control } = methods;

  const lat = useWatch({
    control,
    name: "lat",
  });

  const lng = useWatch({
    control,
    name: "lng",
  });
  const isEdit = !!updateData;

  const onSubmit = async (formData: IFormValues) => {
    dispatch(setButtonLoading(true));
    if (updateData) {
      const requestData: IUpdateSight = {
        name: formData.name,
        id: updateData.id,
        lat: String(formData.lat),
        lng: String(formData.lng),
        description: formData.description,
        city: Number(formData.city?.id),
      };
      const { meta } = await dispatch(updateSight(requestData));
      if (meta.requestStatus !== ERequestStatus.FULFILLED) {
        dispatch(setButtonLoading(false));
        return;
      }
    } else {
      const { meta } = await dispatch(
        addSight({
          name: formData.name,
          lat: String(formData.lat),
          lng: String(formData.lng),
          description: formData.description,
          city: Number(formData.city?.id),
        })
      );
      if (meta.requestStatus !== ERequestStatus.FULFILLED) {
        dispatch(setButtonLoading(false));
        return;
      }
    }
    toastSuccess("Success");
    dispatch(setButtonLoading(false));
    fetchData();
    setUpdateData(null);
    setModalOpen(false);
  };

  const handleClose = () => {
    setUpdateData(null);
    setModalOpen(false);
  };

  const mapClickCb = ({ lat, lng }) => {
    setValue("lat", lat);
    setValue("lng", lng);
  };

  const fetchCities = useCallback(
    async (query) => {
      await dispatch(getCityBySearch({ search: query }));
    },
    [dispatch]
  );

  useEffect(() => {
    if (isEdit) {
      reset({
        name: updateData?.name,
        description: updateData?.description,
        lat: updateData?.lat,
        lng: updateData?.lng,
        city: updateData?.city || null,
      });
    }
  }, [isEdit, reset, updateData]);

  return (
    <FormProvider {...methods}>
      <form onSubmit={handleSubmit(onSubmit)}>
        <Stack spacing={2} mb={2}>
          <InputField
            name={"name"}
            label={"Name"}
            rules={{ ...requiredRules, ...requiredCharacterLength }}
          />
          <InputField name={"description"} label={"Description"} />

          <BasicAutocomplete<ICity>
            size="small"
            name="city"
            inputLabel="City"
            optionLabel="name"
            options={cities || []}
            defaultValue=""
            async
            fetchFn={fetchCities}
          />
          <InputField
            name={"lat"}
            label={"Latitude"}
            rules={{
              ...requiredRules,
              ...requiredCharacterLength,

              pattern: {
                value: onlyDecimalNumbers,
                message: "Please enter decimal numbers",
              },
            }}
          />
          <InputField
            name={"lng"}
            label={"Longitude"}
            rules={{
              ...requiredRules,
              ...requiredCharacterLength,
              pattern: {
                value: onlyDecimalNumbers,
                message: "Please enter decimal numbers",
              },
            }}
          />

          <Box mb={2}>
            <SimpleMap
              mapClickCb={mapClickCb}
              lat={Number(lat)}
              lng={Number(lng)}
            />
          </Box>
        </Stack>
        <AddEditActions
          handleClose={handleClose}
          handleSubmit={handleSubmit(onSubmit)}
          isLoading={isLoading}
        />
      </form>
    </FormProvider>
  );
};

export default AddEditSight;
