import { Stack } from "@mui/material";
import { useEffect } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { useSelector } from "react-redux";
import { DynamicObject } from "resources/index.enum";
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
import {
  IAddEditTranslation,
  IEntry,
  ILanguage,
  ITranslation,
} from "store/interface/common";
import {
  addTranslation,
  selectButtonLoadingState,
  selectLanguages,
  setButtonLoading,
  updateTranslation,
} from "store/slices/common";

interface IProps {
  updateData: ITranslation | null;
  setUpdateData: (data: ITranslation | null) => void;
  setModalOpen: (val: boolean) => void;
  fetchData: (otherParams?: IGridRequest) => Promise<void>;
}

interface IFormValues {
  key: string;
  entries: DynamicObject;
}

const AddEditTranslation = ({
  updateData,
  setUpdateData,
  setModalOpen,
  fetchData,
}: IProps) => {
  const { toastSuccess } = useToast();
  const dispatch = useAsyncDispatch();
  const languages = useSelector(selectLanguages);
  const isLoading = useSelector(selectButtonLoadingState);
  const methods = useForm<IFormValues>({
    defaultValues: {
      key: "",
      entries: {},
    },
  });

  const { handleSubmit } = methods;
  const isEdit = !!updateData;

  const onSubmit = async (formData: IFormValues) => {
    dispatch(setButtonLoading(true));
    const entries = Object.keys(formData.entries);
    const entryValues: IEntry[] = [];
    entries.forEach((i) => {
      const id = languages.find((l: ILanguage) => l.code === i)?.id;
      if (formData.entries?.[i] && id) {
        entryValues.push({
          id,
          value: formData.entries?.[i],
        });
      }
    });

    const requestData: IAddEditTranslation = {
      key: formData.key,
      entries: entryValues,
    };
    const action = updateData ? updateTranslation : addTranslation;
    const { meta } = await dispatch(action(requestData));
    if (meta.requestStatus !== ERequestStatus.FULFILLED) {
      dispatch(setButtonLoading(false));
      return;
    }
    dispatch(setButtonLoading(false));
    toastSuccess("Success");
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
        key: updateData?.key,
        entries: updateData?.entries,
      });
    }
  }, [isEdit, methods, updateData]);

  return (
    <FormProvider {...methods}>
      <form onSubmit={handleSubmit(onSubmit)}>
        <Stack spacing={2} mb={2}>
          <InputField
            name={"key"}
            requireFormatValidation={false}
            label={"Key"}
            rules={{ ...requiredRules, ...requiredCharacterLength }}
          />
          {languages?.map((item: ILanguage) => {
            return (
              <InputField
                key={item.id}
                name={`entries.${item.code}`}
                label={item.name}
              />
            );
          })}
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

export default AddEditTranslation;
