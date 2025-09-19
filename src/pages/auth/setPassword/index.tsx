import { Box, Stack } from "@mui/material";
import { useCallback, useEffect, useState } from "react";
import { useForm, FormProvider } from "react-hook-form";
import { useSelector } from "react-redux";
import { useNavigate, useSearchParams } from "react-router";
import { ERoutes } from "routes/routes.enum";
import AlertDialog from "shared/components/alertDialog";
import PasswordHints from "shared/components/PasswordHints";
import {
  requiredCharacterLength,
  requiredRules,
} from "shared/helpers/validators";
import { useAsyncDispatch } from "shared/hooks/useAsyncDispatch";
import ButtonLoader from "shared/ui/ButtonLoader";
import TextInput from "shared/ui/TextInput";
import { BasicTypography } from "shared/ui/Typography";
import { ERequestStatus } from "store/enums";
import { setNewPassword, verifySetNewPasswordToken } from "store/slices/auth";
import {
  selectButtonLoadingState,
  setButtonLoading,
} from "store/slices/common";

interface IFormValues {
  password: string;
  confirm_password: string;
}

const SetPassword = () => {
  const [isSuccessModalOpen, setSuccessModalOpen] = useState(false);
  const dispatch = useAsyncDispatch();
  const isButtonLoading = useSelector(selectButtonLoadingState);
  const navigate = useNavigate();

  const [params] = useSearchParams();
  const methods = useForm<IFormValues>({
    defaultValues: {
      password: "",
      confirm_password: "",
    },
  });

  const { watch, trigger } = methods;

  const onSubmit = async (formData: IFormValues) => {
    dispatch(setButtonLoading(true));
    const token = params.get("token");
    if (token) {
      const { meta, payload } = await dispatch(
        setNewPassword({ password: formData.password, token })
      );
      if (meta.requestStatus !== ERequestStatus.FULFILLED) {
        dispatch(setButtonLoading(false));
        return;
      }
      if (payload) {
        setSuccessModalOpen(true);
      }
    }
    dispatch(setButtonLoading(false));
  };

  const closeSuccessModalCb = useCallback(() => {
    navigate(`/${ERoutes.Auth}/${ERoutes.Login}`);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const validatePasswordMatching = (value) => {
    return value === watch("password") || "Passwords does not match";
  };

  const triggerConfirmPassword = () => {
    if (watch("password") && watch("confirm_password")) {
      trigger("confirm_password");
    }
  };

  const init = useCallback(async () => {
    const token = params.get("token");
    const { meta } = await dispatch(
      verifySetNewPasswordToken({ token: token || "" })
    );
    if (meta.requestStatus !== ERequestStatus.FULFILLED) {
      closeSuccessModalCb();
    }
  }, [dispatch, params, closeSuccessModalCb]);

  useEffect(() => {
    init();
  }, [init]);

  return (
    <Box
      sx={{
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        height: "100dvh",
      }}
    >
      <Box sx={{ width: 550 }}>
        <form onSubmit={methods.handleSubmit(onSubmit)}>
          <FormProvider {...methods}>
            <BasicTypography
              title="Enter your password"
              variant="h5"
              sx={{ mb: 2 }}
            />
            <Stack
              spacing={2}
              sx={{ border: "1px solid rgb(238, 238, 238)", padding: 2 }}
            >
              <TextInput
                label="Password"
                name="password"
                isSecure
                rules={{
                  ...requiredRules,
                  ...requiredCharacterLength,
                }}
                variant="standard"
                onChangeCB={triggerConfirmPassword}
              />
              <PasswordHints password={watch("password")} />
              <TextInput
                label="Confirm Password"
                name="confirm_password"
                isSecure
                rules={{
                  ...requiredRules,
                  ...requiredCharacterLength,
                }}
                variant="standard"
                customValidate={validatePasswordMatching}
              />
              <ButtonLoader
                isLoading={isButtonLoading}
                fullWidth
                size="small"
                type="submit"
                variant="contained"
                onClick={methods.handleSubmit(onSubmit)}
              >
                <BasicTypography title="Continue" />
              </ButtonLoader>
            </Stack>
          </FormProvider>
        </form>
      </Box>
      <AlertDialog
        variant="success"
        open={isSuccessModalOpen}
        setOpen={setSuccessModalOpen}
        handleCloseCb={closeSuccessModalCb}
        hasActions={false}
        textConfig={{
          title: "Success",
          description: undefined,
          messageTop: `Your password was updated successfully`,
        }}
      >
        <Box textAlign="center" mt={2}>
          <ButtonLoader
            size="small"
            variant="contained"
            onClick={closeSuccessModalCb}
            color="success"
          >
            <BasicTypography title="Go to login page" />
          </ButtonLoader>
        </Box>
      </AlertDialog>
    </Box>
  );
};

export default SetPassword;
