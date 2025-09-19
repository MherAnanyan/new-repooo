import { Stack } from "@mui/material";
import { FormProvider, useForm } from "react-hook-form";
import { useSelector } from "react-redux";
import { AddEditActions } from "shared/components/addEditActions";
import PasswordHints from "shared/components/PasswordHints";
import {
  requiredCharacterLength,
  requiredRules,
} from "shared/helpers/validators";
import { useAsyncDispatch } from "shared/hooks/useAsyncDispatch";
import useToast from "shared/hooks/useToast";
import useTranslation from "shared/hooks/useTranslation";
import TextInput from "shared/ui/TextInput";
import { ERequestStatus } from "store/enums";
import { IChangePassword } from "store/interface/user";
import {
  selectButtonLoadingState,
  setButtonLoading,
} from "store/slices/common";
import { changeUserPassword } from "store/slices/user";

interface IProps {
  setModalOpen: (val: boolean) => void;
}

const ChangePassword = ({ setModalOpen }: IProps) => {
  const { toastSuccess } = useToast();
  const { t } = useTranslation();
  const dispatch = useAsyncDispatch();
  const isLoading = useSelector(selectButtonLoadingState);
  const methods = useForm<IChangePassword>({
    defaultValues: {
      newPassword: "",
      oldPassword: "",
    },
  });

  const { handleSubmit, watch } = methods;

  const handleClose = () => {
    setModalOpen(false);
  };

  const onSubmit = async (formData: IChangePassword) => {
    dispatch(setButtonLoading(true));

    const { meta } = await dispatch(changeUserPassword(formData));
    if (meta.requestStatus !== ERequestStatus.FULFILLED) {
      dispatch(setButtonLoading(false));
      return;
    }
    dispatch(setButtonLoading(false));
    toastSuccess("Password successfully changed");
    handleClose();
  };

  return (
    <FormProvider {...methods}>
      <form onSubmit={handleSubmit(onSubmit)}>
        <Stack spacing={2} mb={2}>
          <TextInput
            label={t("Old Password")}
            name="oldPassword"
            isSecure
            rules={{
              ...requiredRules,
              ...requiredCharacterLength,
            }}
          />
          <TextInput
            label={t("New Password")}
            name="newPassword"
            isSecure
            rules={{
              ...requiredRules,
              ...requiredCharacterLength,
            }}
            customValidate={(value) => {
              return (
                value !== watch("oldPassword") ||
                t("new_password_cannot_be_old_password")
              );
            }}
          />
          <PasswordHints password={watch("newPassword")} />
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

export default ChangePassword;
