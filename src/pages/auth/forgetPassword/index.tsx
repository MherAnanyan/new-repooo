import { Box, Stack } from "@mui/material";
import { useState } from "react";
import { useForm, FormProvider } from "react-hook-form";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router";
import { ERoutes } from "routes/routes.enum";
import AlertDialog from "shared/components/alertDialog";
import {
  requiredCharacterLength,
  requiredRules,
} from "shared/helpers/validators";
import { useAsyncDispatch } from "shared/hooks/useAsyncDispatch";
import ButtonLoader from "shared/ui/ButtonLoader";
import TextInput from "shared/ui/TextInput";
import { BasicTypography } from "shared/ui/Typography";
import { ERequestStatus } from "store/enums";
import { IResetPassword } from "store/interface/auth";
import { resetPassword } from "store/slices/auth";
import {
  selectButtonLoadingState,
  setButtonLoading,
} from "store/slices/common";

const ForgetPassword = () => {
  const [isSuccessModalOpen, setSuccessModalOpen] = useState(false);
  const dispatch = useAsyncDispatch();
  const isButtonLoading = useSelector(selectButtonLoadingState);
  const navigate = useNavigate();
  const methods = useForm<IResetPassword>({
    defaultValues: {
      email: "",
    },
  });

  const onSubmit = async (formData: IResetPassword) => {
    dispatch(setButtonLoading(true));
    const { meta, payload } = await dispatch(resetPassword(formData));
    if (meta.requestStatus !== ERequestStatus.FULFILLED) {
      dispatch(setButtonLoading(false));
      return;
    }
    if (payload) {
      setSuccessModalOpen(true);
    }
    dispatch(setButtonLoading(false));
  };

  const closeSuccessModalCb = () => {
    navigate(`/${ERoutes.Auth}/${ERoutes.Login}`);
  };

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
              variant="h5"
              sx={{ mb: 2 }}
              title="Enter your email
"
            />
            <Stack
              spacing={2}
              sx={{ border: "1px solid rgb(238, 238, 238)", padding: 2 }}
            >
              <TextInput
                label="Email Address"
                name="email"
                type="email"
                rules={{
                  ...requiredRules,
                  ...requiredCharacterLength,
                }}
                variant="standard"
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
          messageTop: `Your password reset request was submitted`,
          messageBottom:
            "You will receive mail with link to reset your password",
        }}
      >
        <Box textAlign="center" mt={2}>
          <ButtonLoader
            size="small"
            variant="contained"
            onClick={closeSuccessModalCb}
            color="success"
          >
            <BasicTypography title="Ok" />
          </ButtonLoader>
        </Box>
      </AlertDialog>
    </Box>
  );
};

export default ForgetPassword;
