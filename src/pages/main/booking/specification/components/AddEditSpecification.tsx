import { useCallback, useEffect, useState } from "react";
import { FormProvider, useForm, useWatch } from "react-hook-form";
import { useSelector } from "react-redux";
import { Box, Skeleton } from "@mui/material";
import Grid from "@mui/material/Grid2";
import { useLocation, useNavigate, useParams } from "react-router";
import AlertDialog from "shared/components/alertDialog";
import InputField from "shared/ui/TextInput";
import { useAsyncDispatch } from "shared/hooks/useAsyncDispatch";
import { selectLanguages } from "store/slices/common";
import {
  addSpecification,
  getSpecificationById,
  updateSpecification,
} from "store/slices/specification";
import {
  ESpecificationType,
  ISpecificationEntries,
  ISpecificationRequest,
} from "store/interface/specification";
import { EFormMode, ELocalStorage, ERequestStatus } from "store/enums";
import ButtonLoader from "shared/ui/ButtonLoader";

import EntriesWrapper from "shared/components/EntriesWrapper";
import { setEntriesForEdit, useEntries } from "shared/hooks/useEntries";
import { ILanguage } from "store/interface/common";
import {
  requiredCharacterLength,
  requiredRules,
} from "shared/helpers/validators";
import { BasicTypography } from "shared/ui/Typography";
import useToast from "shared/hooks/useToast";

export interface IFormValues {
  entries: { [key: string]: ISpecificationEntries | null } | null;
  lang: string | number;
  type: ESpecificationType;
}

const AddEditSpecification = () => {
  const { toastSuccess } = useToast();

  const [isLoading, setLoading] = useState<boolean>(false);
  const languages = useSelector(selectLanguages);

  const params = useParams();
  const currentSpecId = Number(params?.id);

  const location = useLocation();
  const dispatch = useAsyncDispatch();
  const navigate = useNavigate();

  const addMode: boolean = location.state === EFormMode.ADD;
  const actionTitle = addMode ? "Create House Rules" : "Update House Rules";

  const disable: boolean = isLoading;

  const methods = useForm<IFormValues>({
    defaultValues: {
      entries: null,
      lang: "",
      type: ESpecificationType.Boolean,
    },
    mode: "onBlur",
  });

  const { handleSubmit, reset, control } = methods;

  const {
    notRegisteredLanguages,
    isSubmitConfirmationModalOpen,
    setSubmitConfirmationModalOpen,
    checkTranslatedDetails,
    closeSubmitConfirmationModalCb,
    getEntries,
  } = useEntries<ISpecificationEntries>({ onSubmit, handleSubmit, control });

  const watchLang = useWatch({ control, name: "lang" });

  async function onSubmit() {
    const notFilledEntries = getEntries.map((entry) => {
      if (!entry.name) {
        return { ...entry, name: "N/A", id: entry.id };
      }
      return entry;
    });
    const requestData = {
      type: ESpecificationType.Boolean,
      entries: notFilledEntries,
    };
    setLoading(true);

    const action = addMode ? addSpecification : updateSpecification;
    //TODO CHECK TS ISSUE
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const actionPayload: any = addMode
      ? requestData
      : { id: currentSpecId, body: requestData };

    const { meta } = await dispatch(action(actionPayload));

    if (meta.requestStatus !== ERequestStatus.FULFILLED) {
      setLoading(false);
      return;
    }

    toastSuccess("Success");
    navigate(-1);
  }

  const init = useCallback(async () => {
    if (languages?.length) {
      const currentLanguage = localStorage.getItem(ELocalStorage.Language);
      const langId = languages.find(
        (l) => l.id === Number(currentLanguage)
      )?.id;

      if (!addMode && currentSpecId) {
        const { meta, payload } = await dispatch(
          getSpecificationById(currentSpecId)
        );
        const typedPayload = payload as ISpecificationRequest;

        if (meta.requestStatus !== ERequestStatus.FULFILLED) {
          return;
        }
        const entries = setEntriesForEdit(typedPayload?.entries, languages);
        reset({
          entries,
          lang: langId || languages?.[0]?.id,
          type: ESpecificationType.Boolean,
        });
      } else {
        const entries = {};
        languages?.forEach(({ id }: ILanguage) => {
          entries[id] = { name: "" };
        });
        reset({
          entries,
          lang: langId || languages?.[0]?.id,
          type: ESpecificationType.Boolean,
        });
      }
    }
  }, [languages, dispatch, currentSpecId, addMode, reset]);

  useEffect(() => {
    init();
  }, [init]);

  return (
    <FormProvider {...methods}>
      <BasicTypography
        title={actionTitle}
        sx={{ mb: 2 }}
        fontWeight="bold"
        fontSize={24}
      />
      <Box sx={{ display: "flex", flexDirection: "column" }}>
        <Box sx={{ display: "flex", flexDirection: "column", gap: 4 }}>
          {languages?.length && watchLang ? (
            <EntriesWrapper>
              <Grid container spacing={2}>
                <Grid size={{ xs: 12, sm: 6, lg: 4 }}>
                  <InputField
                    label={"Name"}
                    name={`entries[${watchLang}].name`}
                    rules={{ ...requiredRules, ...requiredCharacterLength }}
                    listenToWatch
                  />
                </Grid>
              </Grid>
              <Box sx={{ float: "right", mt: "20px" }}>
                <ButtonLoader
                  className="save_button"
                  isLoading={isLoading}
                  onClick={handleSubmit(checkTranslatedDetails)}
                  disabled={disable}
                >
                  <BasicTypography title="Save" variant="button" />
                </ButtonLoader>
              </Box>
            </EntriesWrapper>
          ) : (
            <Skeleton height={182} />
          )}
        </Box>
        <AlertDialog
          variant="warning"
          open={isSubmitConfirmationModalOpen}
          setOpen={setSubmitConfirmationModalOpen}
          onSuccess={handleSubmit(onSubmit)}
          handleCloseCb={closeSubmitConfirmationModalCb}
          isLoading={isLoading}
          textConfig={{
            title: actionTitle,
            messageTop: `There are unregistered languages :${notRegisteredLanguages}`,
            messageBottom:
              "Are you sure you want continue without filling all fields ?",
          }}
        />
      </Box>
    </FormProvider>
  );
};

export default AddEditSpecification;
