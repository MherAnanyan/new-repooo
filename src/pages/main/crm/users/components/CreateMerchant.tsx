import { Box, Stack } from "@mui/material";
import { nestedToFlat } from "pages/main/ticket-section/eventOrganizations/components/helpers";
import { useEffect } from "react";
import { FormProvider, useForm, useWatch } from "react-hook-form";
import { useSelector } from "react-redux";
import EntriesWrapper from "shared/components/EntriesWrapper";
import {
  nameValidationPattern,
  requiredCharacterLength,
  requiredRules,
} from "shared/helpers/validators";
import { useAsyncDispatch } from "shared/hooks/useAsyncDispatch";
import useToast from "shared/hooks/useToast";
import ButtonLoader from "shared/ui/ButtonLoader";
import InputField from "shared/ui/TextInput";
import { BasicTypography } from "shared/ui/Typography";
import { ERequestStatus } from "store/enums";
import { IGridRequest } from "store/interface";
import { ILanguage } from "store/interface/common";
import {
  selectButtonLoadingState,
  selectLanguages,
  setButtonLoading,
} from "store/slices/common";
import { createEventMerchant } from "store/slices/user";

interface IProps {
  setModalOpen: (val: boolean) => void;
  fetchData: (otherParams?: IGridRequest) => Promise<void>;
}

interface IFormValues {
  user_firstName: string;
  user_lastName: string;
  user_email: string;
  user_phone: string;
  org_name: string;
  user_password: string;
  entries: Record<string, { name: string }> | null;
  lang: number | string;
}

const CreateMerchant = ({ setModalOpen, fetchData }: IProps) => {
  const { toastSuccess } = useToast();

  const dispatch = useAsyncDispatch();
  const isLoading = useSelector(selectButtonLoadingState);
  const languages = useSelector(selectLanguages);
  const methods = useForm<IFormValues>({
    defaultValues: {
      user_firstName: "",
      user_lastName: "",
      user_email: "",
      user_phone: "",
      org_name: "",
      user_password: "",
      lang: "1",
      entries: null,
    },
  });

  const { handleSubmit, control, reset } = methods;

  const watchLang = useWatch({ control, name: "lang" });

  const onSubmit = async (formData: IFormValues) => {
    dispatch(setButtonLoading(true));
    const name_json = nestedToFlat(formData.entries);
    const requestData = {
      user_firstName: formData.user_firstName,
      user_lastName: formData.user_lastName,
      user_email: formData.user_email,
      ...(formData.user_phone ? { user_phone: formData.user_phone } : {}),
      org_name: formData.org_name,
      user_password: formData.user_password,
      name_json,
    };
    const { meta } = await dispatch(createEventMerchant(requestData));

    if (meta.requestStatus !== ERequestStatus.FULFILLED) {
      dispatch(setButtonLoading(false));
      return;
    }

    toastSuccess("Success");
    dispatch(setButtonLoading(false));
    fetchData();
    setModalOpen(false);
  };

  const handleClose = () => {
    setModalOpen(false);
  };

  useEffect(() => {
    const entries = {};
    languages?.forEach(({ id }: ILanguage) => {
      entries[id] = { name: "" };
    });
    reset({
      user_firstName: "",
      user_lastName: "",
      user_email: "",
      user_phone: "",
      org_name: "",
      user_password: "",
      lang: "1",
      entries,
    });
  }, [languages, reset]);

  return (
    <FormProvider {...methods}>
      <form onSubmit={handleSubmit(onSubmit)}>
        <Stack spacing={2} mb={2}>
          <InputField
            name={"user_firstName"}
            label={"First name"}
            rules={{
              ...requiredRules,
              ...nameValidationPattern,
              ...requiredCharacterLength,
            }}
          />
          <InputField
            name={"user_lastName"}
            label={"Last name"}
            rules={{
              ...nameValidationPattern,
              ...requiredRules,
              ...requiredCharacterLength,
            }}
          />
          <InputField
            name={"user_email"}
            label={"Email"}
            type="email"
            rules={{
              ...requiredRules,
              ...requiredCharacterLength,
            }}
          />
          <InputField name={"user_phone"} label={"Phone"} />
          <InputField
            name={"org_name"}
            label={"Organization name"}
            rules={{
              ...nameValidationPattern,
              ...requiredRules,
              ...requiredCharacterLength,
            }}
          />
          <InputField
            label="Password"
            name="user_password"
            rules={{
              ...requiredCharacterLength,
            }}
            variant="standard"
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
        <Box sx={{ display: "flex", gap: 2, justifyContent: "end" }}>
          <ButtonLoader
            variant="outlined"
            onClick={handleClose}
            isLoading={false}
          >
            <BasicTypography title="Cancel" />
          </ButtonLoader>
          <ButtonLoader onClick={handleSubmit(onSubmit)} isLoading={isLoading}>
            <BasicTypography title="Save" />
          </ButtonLoader>
        </Box>
      </form>
    </FormProvider>
  );
};

export default CreateMerchant;
