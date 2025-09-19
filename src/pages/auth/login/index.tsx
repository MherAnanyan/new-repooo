import { Box, Stack } from "@mui/material";
import { FormProvider, useForm } from "react-hook-form";
import { useSelector } from "react-redux";
import { Link } from "react-router";
import { ERoutes } from "routes/routes.enum";
import {
  requiredCharacterLength,
  requiredRules,
} from "shared/helpers/validators";
import { useAsyncDispatch } from "shared/hooks/useAsyncDispatch";
import useTranslation from "shared/hooks/useTranslation";
import ButtonLoader from "shared/ui/ButtonLoader";
import TextInput from "shared/ui/TextInput";
import { BasicTypography } from "shared/ui/Typography";
import { ISignInRequest } from "store/interface/auth";
import { userAuth } from "store/slices/auth";
import {
  selectButtonLoadingState,
  setButtonLoading,
} from "store/slices/common";

const Login = () => {
  const { t } = useTranslation();
  const dispatch = useAsyncDispatch();
  const isButtonLoading = useSelector(selectButtonLoadingState);

  const methods = useForm<ISignInRequest>({
    defaultValues: {
      login: "",
      password: "",
    },
  });

  const onSubmit = async (formData: ISignInRequest) => {
    dispatch(setButtonLoading(true));
    await dispatch(userAuth(formData));
    dispatch(setButtonLoading(false));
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
      <Box sx={{ width: 550, p: 2 }}>
        <form onSubmit={methods.handleSubmit(onSubmit)}>
          <FormProvider {...methods}>
            <BasicTypography variant="h5" title="Sign in" />
            <Stack
              spacing={2}
              sx={{
                border: "1px solid rgb(238, 238, 238)",
                padding: 2,
                borderRadius: 2,
                my: 1,
              }}
            >
              <TextInput
                label="Email"
                name="login"
                type="email"
                rules={{
                  ...requiredRules,
                  ...requiredCharacterLength,
                }}
                variant="standard"
              />
              <TextInput
                label="Password"
                name="password"
                isSecure
                rules={{
                  ...requiredRules,
                  ...requiredCharacterLength,
                }}
                variant="standard"
              />
              <Box
                sx={{
                  display: "flex",
                  flexDirection: { xs: "column", md: "row" },
                  alignItems: "center",
                  justifyContent: "space-between",
                }}
              ></Box>
              <ButtonLoader
                isLoading={isButtonLoading}
                fullWidth
                size="large"
                type="submit"
                variant="contained"
                onClick={methods.handleSubmit(onSubmit)}
              >
                <BasicTypography title="Continue" />
              </ButtonLoader>
            </Stack>
            <Link to={`/${ERoutes.Auth}/${ERoutes.ForgetPassword}`}>
              {t("Forgot your password?")}
            </Link>
          </FormProvider>
        </form>
      </Box>
    </Box>
  );
};

export default Login;
