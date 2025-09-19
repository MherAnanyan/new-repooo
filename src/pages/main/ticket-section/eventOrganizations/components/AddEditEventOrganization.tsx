import { Stack } from "@mui/material";
import { useEffect } from "react";
import { FormProvider, useForm, useWatch } from "react-hook-form";
import { useSelector } from "react-redux";
import { AddEditActions } from "shared/components/addEditActions";
import EntriesWrapper from "shared/components/EntriesWrapper";
import {
  requiredRules,
  nameValidationPattern,
  requiredCharacterLength,
} from "shared/helpers/validators";
import { useAsyncDispatch } from "shared/hooks/useAsyncDispatch";
import InputField from "shared/ui/TextInput";
import { ERequestStatus } from "store/enums";
import { ILanguage } from "store/interface/common";
import { selectLanguages, setButtonLoading } from "store/slices/common";
import {
  addEventOrganization,
  updateEventOrganization,
} from "store/slices/event";
import { flatToNested, nestedToFlat } from "./helpers";

interface IEventOrganizationFormValues {
  entries: Record<string, { name: string }> | null;
  lang: number | string;
  name: string;
  manager: string;
  bankAccountNumber: string;
}

export const AddEditEventOrganization = ({
  updateData,
  setUpdateData,
  setModalOpen,
  fetchData,
  isLoading,
}) => {
  const dispatch = useAsyncDispatch();
  const languages = useSelector(selectLanguages);
  const methods = useForm<IEventOrganizationFormValues>({
    defaultValues: {
      name: "",
      manager: "",
      bankAccountNumber: "",
      entries: null,
      lang: "1",
    },
  });
  const { reset, handleSubmit, control } = methods;
  const watchLang = useWatch({ control, name: "lang" });
  const isEdit = !!updateData;

  const onSubmit = async (formData: IEventOrganizationFormValues) => {
    dispatch(setButtonLoading(true));
    const name_json = nestedToFlat(formData.entries);
    const requestFormData = {
      name: formData?.name,
      manager: formData?.manager,
      bankAccountNumber: formData?.bankAccountNumber,
      name_json,
    };
    if (updateData) {
      const { meta } = await dispatch(
        updateEventOrganization({ body: requestFormData, id: updateData?.id })
      );
      if (meta.requestStatus !== ERequestStatus.FULFILLED) {
        dispatch(setButtonLoading(false));
        return;
      }
    } else {
      const { meta } = await dispatch(addEventOrganization(requestFormData));
      if (meta.requestStatus !== ERequestStatus.FULFILLED) {
        dispatch(setButtonLoading(false));
        return;
      }
    }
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
      const entries = flatToNested(updateData?.name_json);
      reset({
        name: updateData?.name,
        manager: updateData?.manager,
        bankAccountNumber: updateData?.bankAccountNumber,
        lang: "1",
        entries,
      });
    } else {
      const entries = {};
      languages?.forEach(({ id }: ILanguage) => {
        entries[id] = { name: "" };
      });
      reset({
        name: "",
        manager: "",
        bankAccountNumber: "",
        entries,
        lang: "1",
      });
    }
  }, [isEdit, languages, reset, updateData]);

  return (
    <FormProvider {...methods}>
      <Stack spacing={2} mb={2}>
        <InputField
          name={"name"}
          label={"Name"}
          rules={{
            ...requiredRules,
            ...nameValidationPattern,
            ...requiredCharacterLength,
          }}
        />

        <InputField
          name={"manager"}
          label={"Manager"}
          rules={{
            ...nameValidationPattern,
            ...requiredRules,
            ...requiredCharacterLength,
          }}
        />
        <InputField
          name={"bankAccountNumber"}
          label={"bank Account Number"}
          type="number"
          rules={{
            maxLength: {
              value: 20,
              message: "Maximum Length is 20 characters",
            },
          }}
        />
        <EntriesWrapper>
          <InputField
            name={`entries.${watchLang}.name`}
            label={"Name"}
            listenToWatch
            rules={requiredRules}
          />
        </EntriesWrapper>
      </Stack>
      <AddEditActions
        handleClose={handleClose}
        handleSubmit={handleSubmit(onSubmit)}
        isLoading={isLoading}
      />
    </FormProvider>
  );
};
