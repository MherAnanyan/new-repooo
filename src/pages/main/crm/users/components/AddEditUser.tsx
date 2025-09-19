import { Stack } from "@mui/material";
import { useEffect } from "react";
import { FormProvider, UseFormReset, useForm } from "react-hook-form";
import { useSelector } from "react-redux";
import { defaultFilterValues } from "resources/index";
import { AddEditActions } from "shared/components/addEditActions";
import {
  nameValidationPattern,
  requiredCharacterLength,
  requiredRules,
} from "shared/helpers/validators";
import { useAsyncDispatch } from "shared/hooks/useAsyncDispatch";
import useToast from "shared/hooks/useToast";
import useTranslation from "shared/hooks/useTranslation";
import BasicSelect from "shared/ui/Select";
import InputField from "shared/ui/TextInput";
import { ERequestStatus, EUserRole } from "store/enums";
import { IGridRequest } from "store/interface";
import { IUserProfile } from "store/interface/user";
import {
  selectButtonLoadingState,
  setButtonLoading,
} from "store/slices/common";
import { selectAllRoles } from "store/slices/role";
import { addUser, updateUser } from "store/slices/user";

interface IProps {
  updateData: IUserProfile | null;
  setUpdateData: (data: IUserProfile | null) => void;
  setModalOpen: (val: boolean) => void;
  fetchData: (otherParams?: IGridRequest) => Promise<void>;
  reset: UseFormReset<IGridRequest>;
}

interface IFormValues {
  firstName: string;
  lastName: string;
  email: string;
  roleId: number | string;
}

const AddEditUser = ({
  updateData,
  setUpdateData,
  setModalOpen,
  fetchData,
  reset,
}: IProps) => {
  const { toastSuccess } = useToast();

  const { t } = useTranslation();
  const dispatch = useAsyncDispatch();
  const rolesList = useSelector(selectAllRoles);

  const filteredRoleList = rolesList?.filter(
    (role) => role.id !== EUserRole.Partner && role.id !== 4
  );
  const isLoading = useSelector(selectButtonLoadingState);
  const methods = useForm<IFormValues>({
    defaultValues: {
      firstName: "",
      lastName: "",
      email: "",
      roleId: "",
    },
  });
  const { handleSubmit } = methods;
  const isEdit = !!updateData;

  const onSubmit = async (formData: IFormValues) => {
    dispatch(setButtonLoading(true));
    const email = formData?.email?.toLowerCase();
    if (updateData) {
      const requestData = {
        ...formData,
        id: updateData.id,
        email,
        roleId: Number(formData.roleId),
      };
      const { meta } = await dispatch(updateUser(requestData));
      if (meta.requestStatus !== ERequestStatus.FULFILLED) {
        dispatch(setButtonLoading(false));
        return;
      }
    } else {
      const { meta } = await dispatch(
        addUser({ ...formData, roleId: Number(formData.roleId), email })
      );
      if (meta.requestStatus !== ERequestStatus.FULFILLED) {
        dispatch(setButtonLoading(false));
        return;
      }
    }
    toastSuccess("Success");
    reset(defaultFilterValues);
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
        firstName: updateData?.firstName,
        lastName: updateData?.lastName,
        email: updateData?.email,
        roleId: updateData?.role?.id,
      });
    }
  }, [isEdit, methods, updateData]);

  return (
    <FormProvider {...methods}>
      <form onSubmit={handleSubmit(onSubmit)}>
        <Stack spacing={2} mb={2}>
          <InputField
            name={"firstName"}
            label={t("First Name")}
            isNaming={true}
            rules={{
              ...requiredRules,
              ...nameValidationPattern,
              ...requiredCharacterLength,
            }}
          />
          <InputField
            name={"lastName"}
            label={t("Last Name")}
            isNaming={true}
            rules={{
              ...requiredRules,
              ...nameValidationPattern,
              ...requiredCharacterLength,
            }}
          />
          <InputField
            name={"email"}
            label={t("Email")}
            rules={{
              ...requiredRules,
              ...requiredCharacterLength,
            }}
            type="email"
            disabled={updateData?.role?.id === EUserRole.Partner}
          />
          {updateData?.role?.id !== EUserRole.Partner && (
            <BasicSelect
              size="small"
              name="roleId"
              label={t("Role")}
              options={filteredRoleList}
              rules={requiredRules}
            />
          )}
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

export default AddEditUser;
