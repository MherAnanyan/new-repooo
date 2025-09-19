import { Stack } from "@mui/material";
import { useCallback, useEffect } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { useSelector } from "react-redux";
import {
  nameValidationPattern,
  requiredCharacterLength,
  requiredRules,
} from "shared/helpers/validators";
import { useAsyncDispatch } from "shared/hooks/useAsyncDispatch";
import InputField from "shared/ui/TextInput";
import { ERequestStatus } from "store/enums";
import { IGridRequest } from "store/interface";
import { ICity, IUpdateCity } from "store/interface/city";
import {
  selectButtonLoadingState,
  setButtonLoading,
} from "store/slices/common";
import { addCity, updateCity } from "store/slices/city";
import {
  getCountriesListBySearch,
  selectCountries,
} from "store/slices/country";
import BasicAutocomplete from "shared/ui/AutoComplete";
import { ICountry } from "store/interface/country";
import { AddEditActions } from "shared/components/addEditActions";
import useToast from "shared/hooks/useToast";

interface IProps {
  updateData: ICity | null;
  setUpdateData: (data: ICity | null) => void;
  setModalOpen: (val: boolean) => void;
  fetchData: (otherParams?: IGridRequest) => Promise<void>;
}

interface IFormValues {
  name: string;
  country: ICountry | null;
}

const AddEditCustomerGroup = ({
  updateData,
  setUpdateData,
  setModalOpen,
  fetchData,
}: IProps) => {
  const { toastSuccess } = useToast();
  const dispatch = useAsyncDispatch();
  const isLoading = useSelector(selectButtonLoadingState);
  const countries = useSelector(selectCountries);
  const methods = useForm<IFormValues>({
    defaultValues: {
      name: "",
      country: null,
    },
  });
  const { handleSubmit, reset } = methods;
  const isEdit = !!updateData;

  const onSubmit = async (formData: IFormValues) => {
    dispatch(setButtonLoading(true));
    if (updateData) {
      const requestData: IUpdateCity = {
        name: formData.name,
        id: updateData.id,
        countryId: Number(formData.country?.id),
      };
      const { meta } = await dispatch(updateCity(requestData));
      if (meta.requestStatus !== ERequestStatus.FULFILLED) {
        dispatch(setButtonLoading(false));
        return;
      }
    } else {
      const { meta } = await dispatch(
        addCity({
          name: formData.name,
          countryId: Number(formData.country?.id),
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

  const fetchCountry = useCallback(
    async (query) => {
      await dispatch(getCountriesListBySearch(query));
    },
    [dispatch]
  );

  const handleClose = () => {
    setUpdateData(null);
    setModalOpen(false);
  };

  useEffect(() => {
    if (isEdit) {
      reset({
        name: updateData?.name,
        country: updateData?.c_code || null,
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
            isNaming
            rules={{
              ...requiredRules,
              ...nameValidationPattern,
              ...requiredCharacterLength,
            }}
          />
          <BasicAutocomplete<ICountry>
            name={`country`}
            defaultValue={[]}
            inputLabel={"Countries"}
            optionLabel="name"
            options={countries || []}
            size="small"
            rules={{ ...requiredRules, ...requiredCharacterLength }}
            async
            fetchFn={fetchCountry}
          />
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

export default AddEditCustomerGroup;
