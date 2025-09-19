import { Box, Skeleton } from "@mui/material";
import Grid from "@mui/material/Grid2";
import { useCallback, useEffect } from "react";
import { FormProvider, useForm, useWatch } from "react-hook-form";
import { useSelector } from "react-redux";
import { useLocation, useNavigate, useParams } from "react-router";
import AlertDialog from "shared/components/alertDialog";
import {
  requiredCharacterLength,
  requiredRules,
} from "shared/helpers/validators";
import { useAsyncDispatch } from "shared/hooks/useAsyncDispatch";
import ButtonLoader from "shared/ui/ButtonLoader";
import BasicSelect from "shared/ui/Select";
import InputField from "shared/ui/TextInput";
import BasicCheck from "shared/ui/Checkbox";
import { EFormMode, ELocalStorage, ERequestStatus } from "store/enums";
import { ILanguage } from "store/interface/common";
import {
  selectButtonLoadingState,
  selectLanguages,
  setButtonLoading,
} from "store/slices/common";
import {
  addBed,
  getBedById,
  getBeds,
  selectAllBeds,
  updateBed,
} from "store/slices/bed";
import { IAddBed, IBed, IBedById, IBedEntries } from "store/interface/bed";
import { setEntriesForEdit, useEntries } from "shared/hooks/useEntries";
import EntriesWrapper from "shared/components/EntriesWrapper";
import { BasicTypography } from "shared/ui/Typography";
import useToast from "shared/hooks/useToast";

export interface IBedFormValues {
  width: number | string;
  length: number | string;
  entries: { [key: string]: IBedEntries } | null;
  lang: number | string;
  is_split: boolean;
  split_bed: number | null;
}

const AddEditBed = () => {
  const dispatch = useAsyncDispatch();
  const { toastSuccess } = useToast();

  const params: { id?: string } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const addMode: boolean = location.state === EFormMode.ADD;
  const actionTitle = addMode ? "Create Bed" : "Update Bed";
  const bedId: string | undefined = params.id;
  const isLoading = useSelector(selectButtonLoadingState);
  const languages = useSelector(selectLanguages);
  const allBedTypes = useSelector(selectAllBeds);
  const notSplittableBedTypes = allBedTypes?.filter(
    (bed) => !bed.is_split && bed.id !== Number(bedId)
  );

  const methods = useForm<IBedFormValues>({
    defaultValues: {
      width: "",
      length: "",
      entries: null,
      is_split: false,
      split_bed: null,
      lang: "",
    },
    mode: "onChange",
  });

  const { watch, reset, control, handleSubmit } = methods;

  const {
    checkTranslatedDetails,
    notRegisteredLanguages,
    isSubmitConfirmationModalOpen,
    setSubmitConfirmationModalOpen,
    closeSubmitConfirmationModalCb,
    getEntries,
  } = useEntries<IBedEntries>({ onSubmit, handleSubmit, control });

  const isSplitChecked = watch("is_split");

  const watchLang = useWatch({ control, name: "lang" });

  async function onSubmit(formData: IBedFormValues) {
    dispatch(setButtonLoading(true));

    const notFilledEntries = getEntries.map((entry) => {
      if (!entry.name) {
        return { ...entry, name: "N/A" };
      }
      return entry;
    });
    const requestData: IAddBed = {
      entries: notFilledEntries,
      width: Number(formData.width),
      length: Number(formData.length),
      is_split: formData.is_split,
    };

    if (formData.is_split) {
      requestData.split_bed = Number(formData.split_bed);
    }

    if (!addMode && bedId) {
      const { meta } = await dispatch(
        updateBed({ body: requestData, id: Number(bedId) })
      );
      if (meta.requestStatus !== ERequestStatus.FULFILLED) {
        dispatch(setButtonLoading(false));
        return;
      }
    } else {
      const { meta } = await dispatch(addBed(requestData));
      if (meta.requestStatus !== ERequestStatus.FULFILLED) {
        dispatch(setButtonLoading(false));
        return;
      }
    }
    navigate(-1);
    toastSuccess("Success");
    dispatch(setButtonLoading(false));
  }

  const init = useCallback(async () => {
    if (languages?.length) {
      dispatch(getBeds());
      const currentLanguage = localStorage.getItem(ELocalStorage.Language);
      const langId = languages.find(
        (l) => l.id === Number(currentLanguage)
      )?.id;

      if (!addMode && bedId) {
        const { meta, payload } = await dispatch(getBedById(bedId));
        if (meta.requestStatus !== ERequestStatus.FULFILLED) {
          return;
        }
        const typedPayload = payload as IBedById;
        const entries = setEntriesForEdit(typedPayload?.entries, languages);

        reset({
          lang: langId || languages?.[0]?.id,
          entries,
          width: typedPayload.width,
          length: typedPayload.length,
          is_split: typedPayload.is_split,
          split_bed: (typedPayload.split_bed as IBed)?.id || null,
        });
      } else {
        const entries = {};
        languages?.forEach(({ id }: ILanguage) => {
          entries[id] = { name: "" };
        });
        reset({
          lang: langId || languages?.[0]?.id,
          entries,
          width: "",
          length: "",
          is_split: false,
          split_bed: -1,
        });
      }
    }
  }, [languages, dispatch, addMode, bedId, reset]);

  useEffect(() => {
    init();
  }, [init]);

  return (
    <FormProvider {...methods}>
      <BasicTypography
        title={actionTitle}
        sx={{ mb: 2, fontSize: 32 }}
        fontWeight="bold"
      />
      <Box
        sx={{
          border: "1px solid",
          padding: 2,
          borderRadius: 2,
          borderColor:
            "rgba(var(--mui-palette-common-onBackgroundChannel) / 0.23)",
          marginTop: 4,
        }}
      >
        <Grid container spacing={2} sx={{ maxWidth: { lg: "70%" } }}>
          <Grid size={12}>
            <BasicTypography
              title={`All dimensions are in 'cm'.`}
              sx={{ mb: 2, fontSize: 18 }}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 7 }}>
            <InputField
              name="width"
              label={"Width"}
              listenToWatch
              type="number"
              rules={{
                ...requiredRules,
                ...requiredCharacterLength,
                min: { value: 1, message: "Minimum width is 1" },
                max: { value: 500, message: "Maximum width is 500" },
              }}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 7 }}>
            <InputField
              name="length"
              label={"Length"}
              type="number"
              listenToWatch
              rules={{
                ...requiredRules,
                ...requiredCharacterLength,
                min: { value: 1, message: "Minimum length is 1" },
                max: { value: 500, message: "Maximum length is 500" },
              }}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 7 }}>
            <BasicCheck name={"is_split"} label={"Split"} />
          </Grid>
          {isSplitChecked && (
            <Grid size={{ xs: 12, sm: 7 }}>
              <BasicSelect
                label={"Bed Type"}
                options={notSplittableBedTypes}
                name={"split_bed"}
                size="small"
                rules={{ required: "Bed Type is required" }}
              />
            </Grid>
          )}
        </Grid>
      </Box>

      {languages?.length && watchLang ? (
        <EntriesWrapper>
          <Grid container spacing={2} sx={{ maxWidth: { lg: "70%" } }}>
            <Grid size={{ xs: 12, sm: 7 }}>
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
          messageTop: `There are unregistered languages: ${notRegisteredLanguages}`,
          messageBottom:
            "Are you sure you want continue without filling all fields ?",
        }}
      />
    </FormProvider>
  );
};

export default AddEditBed;
