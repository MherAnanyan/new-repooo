import {
  Box,
  Card,
  CardActions,
  CardContent,
  CardHeader,
  Divider,
} from "@mui/material";
import Grid from "@mui/material/Grid2";
import { useEffect, useState } from "react";
import { FormProvider, useForm, useWatch } from "react-hook-form";
import { useSelector } from "react-redux";
import {
  requiredCharacterLength,
  requiredRules,
} from "shared/helpers/validators";
import { useAsyncDispatch } from "shared/hooks/useAsyncDispatch";
import ButtonLoader from "shared/ui/ButtonLoader";
import SharedDialog from "shared/ui/Dialog";
import InputField from "shared/ui/TextInput";
import { ELocalStorage, ERequestStatus } from "store/enums";
import {
  getTranslationByLang,
  selectButtonLoadingState,
  selectLanguages,
  setButtonLoading,
  setCurrentLanguage,
} from "store/slices/common";
import { selectUserProfile, updateUser } from "store/slices/user";
import ChangePassword from "./ChangePassword";
import BasicSelect from "shared/ui/Select";
import { DEFAULT_LANGUAGE_ID } from "resources/index";
import useTranslation from "shared/hooks/useTranslation";
import { BasicTypography } from "shared/ui/Typography";
import useToast from "shared/hooks/useToast";

interface IFormValues {
  firstName: string;
  lastName: string;
  email: string;
  lang: string | number;
}

const UserProfile = () => {
  const { t } = useTranslation();
  const { toastSuccess } = useToast();

  const currentLang = localStorage.getItem(ELocalStorage.Language);
  const dispatch = useAsyncDispatch();
  const languages = useSelector(selectLanguages);
  const isLoading = useSelector(selectButtonLoadingState);
  const userProfileData = useSelector(selectUserProfile);
  const [isChangePasswordModalOpen, setChangePasswordModalOpen] =
    useState(false);

  const methods = useForm<IFormValues>({
    defaultValues: { lang: Number(currentLang) || DEFAULT_LANGUAGE_ID },
  });

  const { handleSubmit, reset, control } = methods;

  const stateLang = useWatch({ control, name: "lang" });

  const openChangePasswordModal = () => {
    setChangePasswordModalOpen(true);
  };

  const onSubmit = async (formData: IFormValues) => {
    if (userProfileData?.id) {
      dispatch(setButtonLoading(true));
      const requestData = { ...formData, id: userProfileData.id };
      const { meta } = await dispatch(updateUser(requestData));
      dispatch(setButtonLoading(false));
      if (meta.requestStatus === ERequestStatus.FULFILLED) {
        toastSuccess("profile_updated_success");
      }
    }
  };

  const onLanguageSubmit = async () => {
    dispatch(setCurrentLanguage(stateLang));
    dispatch(getTranslationByLang());
    localStorage.setItem(ELocalStorage.Language, String(stateLang));
    const currentLangName = languages.find(
      (lang) => lang.id === stateLang
    )?.name;
    toastSuccess(`${t("Language changed to")} ${t(currentLangName)}`);
  };

  useEffect(() => {
    if (!currentLang) {
      localStorage.setItem(ELocalStorage.Language, String(DEFAULT_LANGUAGE_ID));
      dispatch(setCurrentLanguage(DEFAULT_LANGUAGE_ID));
    }
    reset({
      lang: Number(currentLang) || "",
      firstName: userProfileData?.firstName || "",
      lastName: userProfileData?.lastName || "",
      email: userProfileData?.email || "",
    });
  }, [currentLang, dispatch, reset, userProfileData]);

  return (
    <Box>
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          mb: 2,
        }}
      >
        <BasicTypography title="Profile" variant="h5" />
        <ButtonLoader isLoading={false} onClick={openChangePasswordModal}>
          <BasicTypography title="Change Password" variant="button" />
        </ButtonLoader>
      </Box>
      <FormProvider {...methods}>
        <Card>
          <CardHeader title={t("info_change")} />
          <Divider />
          <CardContent>
            <Grid container spacing={2}>
              <Grid size={{ xs: 12, sm: 6 }}>
                <InputField
                  name={"firstName"}
                  label={t("First Name")}
                  isNaming
                  rules={{ ...requiredRules, ...requiredCharacterLength }}
                  size="medium"
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <InputField
                  name={"lastName"}
                  label={t("Last Name")}
                  isNaming
                  rules={{ ...requiredRules, ...requiredCharacterLength }}
                  size="medium"
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <InputField
                  name={"email"}
                  label={t("Email")}
                  rules={{ ...requiredRules, ...requiredCharacterLength }}
                  type="email"
                  size="medium"
                  disabled
                />
              </Grid>
            </Grid>
          </CardContent>
          <Divider />
          <CardActions>
            <Box
              sx={{
                display: "flex",
                gap: 2,
                justifyContent: "end",
                width: "100%",
              }}
            >
              <ButtonLoader
                onClick={handleSubmit(onSubmit)}
                isLoading={isLoading}
              >
                <BasicTypography title="Save" variant="button" />
              </ButtonLoader>
            </Box>
          </CardActions>
        </Card>
        <Card sx={{ mt: 4 }}>
          <CardHeader title={t("language_change")} />
          <Divider />
          <Box sx={{ p: 4, maxWidth: 300 }}>
            {languages?.length > 0 && (
              <BasicSelect
                label={t("Language")}
                options={languages}
                name={"lang"}
                size="small"
              />
            )}
          </Box>
          <CardActions>
            <Box
              sx={{
                display: "flex",
                gap: 2,
                justifyContent: "end",
                width: "100%",
              }}
            >
              <ButtonLoader
                onClick={handleSubmit(onLanguageSubmit)}
                isLoading={isLoading}
              >
                <BasicTypography title="Save" variant="button" />
              </ButtonLoader>
            </Box>
          </CardActions>
        </Card>
      </FormProvider>
      <SharedDialog
        open={isChangePasswordModalOpen}
        setOpen={setChangePasswordModalOpen}
        textConfig={{ title: t("Change Password") }}
        hasActions={false}
      >
        <ChangePassword setModalOpen={setChangePasswordModalOpen} />
      </SharedDialog>
    </Box>
  );
};

export default UserProfile;
