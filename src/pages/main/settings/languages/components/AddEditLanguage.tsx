import { Stack } from "@mui/material";
import { useEffect } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { useSelector } from "react-redux";
import { AddEditActions } from "shared/components/addEditActions";
import {
  requiredCharacterLength,
  requiredRules,
} from "shared/helpers/validators";
import { useAsyncDispatch } from "shared/hooks/useAsyncDispatch";
import useToast from "shared/hooks/useToast";
import InputField from "shared/ui/TextInput";
import { ERequestStatus } from "store/enums";
import { IGridRequest } from "store/interface";
import { ILanguage } from "store/interface/common";
import {
  addLanguage,
  selectButtonLoadingState,
  setButtonLoading,
  updateLanguage,
} from "store/slices/common";

interface IProps {
  updateData: ILanguage | null;
  setUpdateData: (data: ILanguage | null) => void;
  setModalOpen: (val: boolean) => void;
  fetchData: (otherParams?: IGridRequest) => Promise<void>;
}

interface IFormValues {
  name: string;
  code: string;
}

const AddEditLanguage = ({
  updateData,
  setUpdateData,
  setModalOpen,
  fetchData,
}: IProps) => {
  const { toastSuccess } = useToast();
  const dispatch = useAsyncDispatch();
  const isLoading = useSelector(selectButtonLoadingState);
  const methods = useForm<IFormValues>({
    defaultValues: {
      name: "",
      code: "",
    },
  });
  const { handleSubmit, reset } = methods;
  const isEdit = !!updateData;

  const onSubmit = async (formData: IFormValues) => {
    dispatch(setButtonLoading(true));
    if (updateData) {
      const requestData = {
        ...formData,
        id: updateData.id,
      };
      const { meta } = await dispatch(updateLanguage(requestData));
      if (meta.requestStatus !== ERequestStatus.FULFILLED) {
        dispatch(setButtonLoading(false));
        return;
      }
    } else {
      const { meta } = await dispatch(addLanguage(formData));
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

  useEffect(() => {
    if (isEdit) {
      reset({
        name: updateData?.name,
        code: updateData?.code,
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
          <InputField
            name={"code"}
            label={"Code"}
            rules={{ ...requiredRules, ...requiredCharacterLength }}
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

export default AddEditLanguage;
