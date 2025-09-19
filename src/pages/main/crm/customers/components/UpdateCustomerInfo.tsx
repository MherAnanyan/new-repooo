import { DialogActions, Stack } from "@mui/material";
import { useCallback, useEffect, useMemo, useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import useTranslation from "shared/hooks/useTranslation";
import SharedDialog from "shared/ui/Dialog";
import BasicSelect from "shared/ui/Select";
import InputField from "shared/ui/TextInput";
import { ECustomerContactType, ECustomerState } from "store/enums";
import { ICustomer } from "store/interface/customer";
import { customerStateList } from "../data/constants";
import { editCustomerInfo } from "store/slices/customer";
import { useAsyncDispatch } from "shared/hooks/useAsyncDispatch";
import { IGridRequest } from "store/interface";
import ButtonLoader from "shared/ui/ButtonLoader";
import { BasicTypography } from "shared/ui/Typography";
import { fullNameRegex, requiredRules } from "shared/helpers/validators";

interface IFormValues {
  fullName: string;
  state: ECustomerState;
  email: string;
  phone: string;
}

interface IProps {
  updateData: ICustomer | null;
  isModalOpen: boolean;
  setModalOpen: (val: boolean) => void;
  closeDeleteModalCb: () => void;
  fetchData: (otherParams?: IGridRequest) => Promise<void>;
}

const UpdateCustomerInfo = ({
  updateData,
  isModalOpen,
  setModalOpen,
  closeDeleteModalCb,
  fetchData,
}: IProps) => {
  const dispatch = useAsyncDispatch();
  const { t } = useTranslation();
  const [isLoading, setLoading] = useState(false);
  const methods = useForm<IFormValues>({
    defaultValues: {
      email: "",
      phone: "",
      fullName: "",
      state: ECustomerState.Pending,
    },
  });

  const handleClose = () => {
    setModalOpen(false);
  };

  const { reset } = methods;

  const updateInfo = async (formData: IFormValues) => {
    if (!updateData) return;
    setLoading(true);
    const updatedInfo = {
      email: formData.email,
      phone: formData.phone,
      state: formData.state,
      firstname: formData.fullName.split(" ")[0],
      lastname: formData.fullName.split(" ")[1],
      customer_id: updateData.id,
    };

    const { meta } = await dispatch(editCustomerInfo(updatedInfo));

    if (meta.requestStatus !== "fulfilled") {
      setLoading(false);
      return;
    }
    setLoading(false);
    fetchData();
    setModalOpen(false);
  };

  const hasEmail = useMemo(() => {
    return updateData?.contacts?.find(
      (i) => i.contactType === ECustomerContactType.Email
    );
  }, [updateData?.contacts]);

  const hasPhone = useMemo(() => {
    return updateData?.contacts?.find(
      (i) => i.contactType === ECustomerContactType.Phone
    );
  }, [updateData?.contacts]);

  const init = useCallback(() => {
    reset({
      email: hasEmail?.contactVal,
      phone: hasPhone?.contactVal,
      fullName: `${updateData?.info?.firstname} ${updateData?.info?.lastname}`,
      state: updateData?.state,
    });
  }, [reset, hasEmail, hasPhone, updateData]);

  useEffect(() => {
    init();
  }, [isModalOpen, init]);

  return (
    <SharedDialog
      open={isModalOpen}
      setOpen={setModalOpen}
      handleCloseCb={closeDeleteModalCb}
      isLoading={isLoading}
      textConfig={{
        title: t("Update Customer"),
      }}
      hasActions={false}
    >
      <FormProvider {...methods}>
        <Stack spacing={2}>
          {hasEmail && (
            <InputField name={"email"} label={"email"} rules={requiredRules} />
          )}
          {hasPhone && (
            <InputField
              name={"phone"}
              label={"phone"}
              type="number"
              rules={{
                ...requiredRules,
                minLength: {
                  value: 8,
                  message: t("minimum_8_symbols"),
                },
                maxLength: {
                  message: t("maximum_20_characters"),
                  value: 20,
                },
              }}
            />
          )}
          <InputField
            name={"fullName"}
            label={"full_name"}
            rules={requiredRules}
            customValidate={(value) => {
              return fullNameRegex.test(value) || t("Invalid Full Name");
            }}
          />
          <BasicSelect
            size="small"
            name="state"
            label={t("State")}
            options={customerStateList}
            defaultValue=""
            clearable
          />
        </Stack>
        <DialogActions>
          <ButtonLoader onClick={handleClose}>
            <BasicTypography title="Cancel" variant="button" />
          </ButtonLoader>
          <ButtonLoader
            isLoading={isLoading}
            onClick={methods.handleSubmit(updateInfo)}
          >
            <BasicTypography title="Submit" variant="button" />
          </ButtonLoader>
        </DialogActions>
      </FormProvider>
    </SharedDialog>
  );
};

export default UpdateCustomerInfo;
