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
import useTranslation from "shared/hooks/useTranslation";
import InputField from "shared/ui/TextInput";
import { ERequestStatus } from "store/enums";
import { IGridRequest } from "store/interface";
import { ICustomerGroup } from "store/interface/customerGroup";
import {
  selectButtonLoadingState,
  setButtonLoading,
} from "store/slices/common";
import {
  addCustomerGroup,
  updateCustomerGroup,
} from "store/slices/customerGroup";

interface IProps {
  updateData: ICustomerGroup | null;
  setUpdateData: (data: ICustomerGroup | null) => void;
  setModalOpen: (val: boolean) => void;
  fetchData: (otherParams?: IGridRequest) => Promise<void>;
}

interface IFormValues {
  title: string;
}

const AddEditCustomerGroup = ({
  updateData,
  setUpdateData,
  setModalOpen,
  fetchData,
}: IProps) => {
  const { toastSuccess } = useToast();

  const { t } = useTranslation();
  const dispatch = useAsyncDispatch();
  const isLoading = useSelector(selectButtonLoadingState);
  const methods = useForm<IFormValues>({
    defaultValues: {
      title: "",
    },
  });
  const { handleSubmit } = methods;
  const isEdit = !!updateData;

  const onSubmit = async (formData: IFormValues) => {
    dispatch(setButtonLoading(true));
    if (updateData) {
      const requestData = {
        ...formData,
        id: updateData.id,
      };
      const { meta } = await dispatch(updateCustomerGroup(requestData));
      if (meta.requestStatus !== ERequestStatus.FULFILLED) {
        dispatch(setButtonLoading(false));
        return;
      }
    } else {
      const { meta } = await dispatch(addCustomerGroup(formData));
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
      methods.reset({
        title: updateData?.title,
      });
    }
  }, [isEdit, methods, updateData]);

  return (
    <FormProvider {...methods}>
      <form onSubmit={handleSubmit(onSubmit)}>
        <Stack spacing={2} mb={2}>
          <InputField
            name={"title"}
            label={t("Title")}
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

export default AddEditCustomerGroup;
