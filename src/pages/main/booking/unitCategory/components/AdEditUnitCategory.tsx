import { Box, Skeleton } from "@mui/material";
import Grid from "@mui/material/Grid2";
import { useCallback, useEffect } from "react";
import { FormProvider, useForm, useWatch } from "react-hook-form";
import { useSelector } from "react-redux";
import { useLocation, useNavigate, useParams } from "react-router";
import {
  requiredCharacterLength,
  requiredRules,
} from "shared/helpers/validators";
import { useAsyncDispatch } from "shared/hooks/useAsyncDispatch";
import ButtonLoader from "shared/ui/ButtonLoader";
import BasicSelect from "shared/ui/Select";
import InputField from "shared/ui/TextInput";
import AlertDialog from "shared/components/alertDialog";
import { EFormMode, ELocalStorage, ERequestStatus } from "store/enums";
import { ILanguage } from "store/interface/common";
import {
  selectButtonLoadingState,
  selectLanguages,
  setButtonLoading,
} from "store/slices/common";
import {
  addUnitCategory,
  getUnitCategoryById,
  updateUnitCategory,
} from "store/slices/unitCategory";
import {
  IAddUnitCategory,
  IUnitCategoryWithEntries,
} from "store/interface/unitCategory";
import { EPropertyCategory } from "../../property/enum";
import { propertyTypes } from "../data/constants";
import {
  IBaseEntry,
  setEntriesForEdit,
  useEntries,
} from "shared/hooks/useEntries";
import EntriesWrapper from "shared/components/EntriesWrapper";
import { BasicTypography } from "shared/ui/Typography";
import useToast from "shared/hooks/useToast";

export interface IUnitCategoryFormEntry extends IBaseEntry {
  name: string;
}

export interface IUnitCategoryFormValues {
  entries: { [key: string]: IUnitCategoryFormEntry } | null;
  lang: number | string;
  property_category: EPropertyCategory | "";
}

const AddEditUnitCategory = () => {
  const { toastSuccess } = useToast();

  const dispatch = useAsyncDispatch();
  const params: { id?: string } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const addMode: boolean = location.state === EFormMode.ADD;
  const actionTitle = addMode ? "Create Unit Category" : "Update Unit Category";

  const unitCategoryId: string | undefined = params.id;

  const isLoading = useSelector(selectButtonLoadingState);
  const languages = useSelector(selectLanguages);

  const methods = useForm<IUnitCategoryFormValues>({
    defaultValues: { entries: null, lang: "", property_category: "" },
    mode: "onChange",
  });

  const { reset, control, handleSubmit } = methods;

  const {
    checkTranslatedDetails,
    notRegisteredLanguages,
    isSubmitConfirmationModalOpen,
    setSubmitConfirmationModalOpen,
    closeSubmitConfirmationModalCb,
    getEntries,
  } = useEntries<IUnitCategoryFormEntry>({ onSubmit, handleSubmit, control });

  const watchLang = useWatch({ control, name: "lang" });

  async function onSubmit(formData: IUnitCategoryFormValues) {
    const notFilledEntries = getEntries.map((entry) => {
      if (!entry.name) {
        return { ...entry, name: "N/A", id: entry.id };
      }
      return entry;
    });
    const requestData: IAddUnitCategory = {
      entries: notFilledEntries,
      property_category: Number(formData.property_category),
    };
    dispatch(setButtonLoading(true));

    if (addMode) {
      const { meta } = await dispatch(addUnitCategory(requestData));
      if (meta.requestStatus !== ERequestStatus.FULFILLED) {
        dispatch(setButtonLoading(false));
        return;
      }
    } else {
      const { meta } = await dispatch(
        updateUnitCategory({ body: requestData, id: Number(unitCategoryId) })
      );
      if (meta.requestStatus !== ERequestStatus.FULFILLED) {
        dispatch(setButtonLoading(false));
        return;
      }
    }

    toastSuccess("Success");
    dispatch(setButtonLoading(false));
    navigate(-1);
  }

  const init = useCallback(async () => {
    if (languages?.length) {
      const currentLanguage = localStorage.getItem(ELocalStorage.Language);
      const langId = languages.find(
        (l) => l.id === Number(currentLanguage)
      )?.id;
      if (!addMode && unitCategoryId) {
        const { meta, payload } = await dispatch(
          getUnitCategoryById(unitCategoryId)
        );
        if (meta.requestStatus !== ERequestStatus.FULFILLED) {
          return;
        }
        const typedPayload = payload as IUnitCategoryWithEntries;

        const entries = setEntriesForEdit(typedPayload?.entries, languages);

        reset({
          lang: langId || languages?.[0]?.id,
          property_category: typedPayload?.property_category,
          entries,
        });
      } else {
        const entries = {};
        languages?.forEach(({ id }: ILanguage) => {
          entries[id] = { name: "" };
        });
        reset({
          lang: langId || languages?.[0]?.id,
          property_category: "",
          entries,
        });
      }
    }
  }, [languages, addMode, unitCategoryId, dispatch, reset]);

  useEffect(() => {
    init();
  }, [init]);

  return (
    <FormProvider {...methods}>
      <BasicTypography
        title={actionTitle}
        sx={{ mb: 2 }}
        fontWeight="bold"
        fontSize={32}
      />
      {languages?.length && watchLang ? (
        <EntriesWrapper>
          <Grid container spacing={2} sx={{ maxWidth: { lg: "70%" } }}>
            <Grid size={{ xs: 12, sm: 6 }}>
              <BasicSelect
                label={"Property category"}
                options={propertyTypes}
                name={"property_category"}
                size="small"
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <InputField
                name={`entries.${watchLang}.name`}
                label={"Name"}
                listenToWatch
                rules={{ ...requiredRules, ...requiredCharacterLength }}
              />
            </Grid>
          </Grid>
        </EntriesWrapper>
      ) : (
        <Skeleton height={182} />
      )}
      <Box sx={{ display: "flex", gap: 2, justifyContent: "end", mt: 2 }}>
        <ButtonLoader
          onClick={handleSubmit(checkTranslatedDetails)}
          isLoading={isLoading}
        >
          <BasicTypography title="Save" variant="button" />
        </ButtonLoader>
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
          description: undefined,
          messageTop: `There are unregistered languages :${notRegisteredLanguages}`,
          messageBottom:
            "Are you sure you want continue without filling all fields ?",
        }}
      />
    </FormProvider>
  );
};

export default AddEditUnitCategory;
