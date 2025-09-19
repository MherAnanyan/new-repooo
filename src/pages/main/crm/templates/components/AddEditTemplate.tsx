import { Stack } from "@mui/material";
import { useEffect } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { useSelector } from "react-redux";
import { AddEditActions } from "shared/components/addEditActions";
import { useAsyncDispatch } from "shared/hooks/useAsyncDispatch";
import useToast from "shared/hooks/useToast";
import BasicSelect from "shared/ui/Select";
import InputField from "shared/ui/TextInput";
import { ERequestStatus } from "store/enums";
import { IGridRequest } from "store/interface";
import {
  IAddUpdateTemplate,
  IDynamicTemplateDto,
  ITemplate,
} from "store/interface/template";
import {
  selectButtonLoadingState,
  setButtonLoading,
} from "store/slices/common";
import {
  addTemplate,
  selectAllDynamicTemplates,
  updateTemplate,
} from "store/slices/template";

interface IProps {
  updateData: ITemplate | null;
  setUpdateData: (data: ITemplate | null) => void;
  setModalOpen: (val: boolean) => void;
  fetchData: (otherParams?: IGridRequest) => Promise<void>;
}

const AddEditTemplate = ({
  updateData,
  setUpdateData,
  setModalOpen,
  fetchData,
}: IProps) => {
  const { toastSuccess } = useToast();
  const dispatch = useAsyncDispatch();

  const dynamicTemplateOptions = useSelector(selectAllDynamicTemplates);
  const isLoading = useSelector(selectButtonLoadingState);

  const methods = useForm<IAddUpdateTemplate>({
    defaultValues: {
      template_id: "",
      title: "",
      content: "",
    },
  });

  const isEdit = !!updateData;

  const { reset, handleSubmit } = methods;

  const onSubmit = async (formData: IAddUpdateTemplate) => {
    dispatch(setButtonLoading(true));
    if (updateData) {
      const { meta } = await dispatch(
        updateTemplate({ payload: formData, id: updateData?.id })
      );
      if (meta.requestStatus !== ERequestStatus.FULFILLED) {
        dispatch(setButtonLoading(false));
        return;
      }
    } else {
      const { meta } = await dispatch(addTemplate(formData));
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
        template_id: updateData?.template_id,
        title: updateData?.title,
        content: updateData?.content,
      });
    }
  }, [isEdit, reset, updateData]);

  return (
    <FormProvider {...methods}>
      <Stack spacing={2} mb={2}>
        <BasicSelect<IDynamicTemplateDto>
          name="template_id"
          label={"Template"}
          options={dynamicTemplateOptions?.templates}
          labelProp="name"
          valueProp="id"
        />
        <InputField label="Title" name="title" />
        <InputField label="Content" name="content" multiline />
      </Stack>
      <AddEditActions
        handleClose={handleClose}
        handleSubmit={handleSubmit(onSubmit)}
        isLoading={isLoading}
      />
    </FormProvider>
  );
};

export default AddEditTemplate;
