import { Box, Stack } from "@mui/material";
import { IMAGES_API_URL } from "pages/main/ticket-section/performance/data/constants";
import { useEffect } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { useSelector } from "react-redux";
import { AddEditActions } from "shared/components/addEditActions";
import FileInput, { IFile } from "shared/components/FileInput";
import {
  nameValidationPattern,
  requiredCharacterLength,
  requiredRules,
} from "shared/helpers/validators";
import { useAsyncDispatch } from "shared/hooks/useAsyncDispatch";
import useToast from "shared/hooks/useToast";
import useTranslation from "shared/hooks/useTranslation";
import InputField from "shared/ui/TextInput";
import { ERequestStatus } from "store/enums";
import { IGridRequest } from "store/interface";
import { IOrganization } from "store/interface/organization";
import {
  selectButtonLoadingState,
  setButtonLoading,
} from "store/slices/common";
import { addOrganization, updateOrganization } from "store/slices/organization";

interface IProps {
  updateData: IOrganization | null;
  setUpdateData: (data: IOrganization | null) => void;
  setModalOpen: (val: boolean) => void;
  fetchData: (otherParams?: IGridRequest) => Promise<void>;
}

interface IFormValues {
  name: string;
  description: string;
  manager: string;
  taxRegistration: string;
  directorDocument: string;
  bankAccountNumber: string;
  files: { taxRegistration: File | null; directorDocument: File | null } | null;
}

type FileTarget = "taxRegistration" | "directorDocument";

const AddEditOrganization = ({
  updateData,
  setUpdateData,
  setModalOpen,
  fetchData,
}: IProps) => {
  const { t } = useTranslation();
  const { toastSuccess } = useToast();

  const dispatch = useAsyncDispatch();
  const isLoading = useSelector(selectButtonLoadingState);
  const methods = useForm<IFormValues>({
    defaultValues: {
      name: "",
      manager: "",
      taxRegistration: "",
      directorDocument: "",
      bankAccountNumber: "",
      files: null,
    },
  });
  const { handleSubmit, setValue, watch } = methods;
  const isEdit = !!updateData;

  const taxRegistrationMedia = watch("taxRegistration");
  const directorDocumentMedia = watch("directorDocument");

  const handleFileChange = ({
    files,
    target,
  }: {
    files: IFile[];
    target: string;
  }) => {
    const document = files?.[0]?.file;
    if (document) {
      setValue(`files.${target as FileTarget}`, document);
      const reader = new FileReader();
      reader.readAsDataURL(document);
      return new Promise((resolve) => {
        reader.onloadend = () => {
          resolve(reader.result);
          setValue(target as FileTarget, reader.result as string);
        };
      });
    }
  };

  const onSubmit = async (formData: IFormValues) => {
    dispatch(setButtonLoading(true));
    const requestFormData = new FormData();
    if (formData?.files?.directorDocument) {
      requestFormData.append(
        "directorDocument",
        formData.files?.directorDocument as File
      );
    }
    if (formData?.files?.taxRegistration) {
      requestFormData.append(
        "taxRegistration",
        formData.files?.taxRegistration as File
      );
    }

    requestFormData.append("name", formData.name);
    requestFormData.append("bankAccountNumber", formData.bankAccountNumber);
    requestFormData.append("manager", formData.manager);
    if (updateData) {
      const { meta } = await dispatch(
        updateOrganization({ body: requestFormData, id: updateData?.id })
      );
      if (meta.requestStatus !== ERequestStatus.FULFILLED) {
        dispatch(setButtonLoading(false));
        return;
      }
    } else {
      const { meta } = await dispatch(addOrganization(requestFormData));
      if (meta.requestStatus !== ERequestStatus.FULFILLED) {
        dispatch(setButtonLoading(false));
        return;
      }
    }
    toastSuccess("Success");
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
        name: updateData?.name,
        manager: updateData?.manager,
        taxRegistration: updateData?.taxRegistration,
        directorDocument: updateData?.directorDocument,
        bankAccountNumber: updateData?.bankAccountNumber,
      });
    }
  }, [isEdit, methods, updateData]);

  return (
    <FormProvider {...methods}>
      <form onSubmit={handleSubmit(onSubmit)}>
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
            rules={{
              ...requiredRules,
              ...requiredCharacterLength,
            }}
          />
          <Box>
            <FileInput
              buttonKey="Tax registration document"
              onFileLoad={handleFileChange}
              name="taxRegistration"
              rules={requiredRules}
            />
            {taxRegistrationMedia && (
              <Box
                sx={{
                  mt: 2,
                  height: 150,
                  "& img": {
                    maxWidth: "100%",
                    maxHeight: "100%",
                    objectFit: "contain",
                  },
                }}
              >
                {taxRegistrationMedia.includes("base64") ? (
                  <img
                    src={taxRegistrationMedia}
                    alt={t("Tax registration number")}
                  />
                ) : (
                  <img
                    src={`${IMAGES_API_URL}/${taxRegistrationMedia}`}
                    alt={t("Tax registration number")}
                  />
                )}
              </Box>
            )}
          </Box>
          <Box>
            <FileInput
              buttonKey="Director document"
              onFileLoad={handleFileChange}
              name="directorDocument"
              rules={requiredRules}
            />
            {directorDocumentMedia && (
              <Box
                sx={{
                  mt: 2,
                  height: 150,
                  "& img": {
                    maxWidth: "100%",
                    maxHeight: "100%",
                    objectFit: "contain",
                  },
                }}
              >
                {directorDocumentMedia.includes("base64") ? (
                  <img
                    src={directorDocumentMedia}
                    alt="Tax registration number"
                  />
                ) : (
                  <img
                    src={`${IMAGES_API_URL}/${directorDocumentMedia}`}
                    alt="Tax registration number"
                  />
                )}
              </Box>
            )}
          </Box>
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

export default AddEditOrganization;
