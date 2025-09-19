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
import InputField from "shared/ui/TextInput";
import AlertDialog from "shared/components/alertDialog";
import { setEntriesForEdit, useEntries } from "shared/hooks/useEntries";
import EntriesWrapper from "shared/components/EntriesWrapper";
import BasicSelect from "shared/ui/Select";
import { EFormMode, ELocalStorage, ERequestStatus } from "store/enums";
import { ILanguage } from "store/interface/common";
import {
  selectButtonLoadingState,
  selectLanguages,
  setButtonLoading,
} from "store/slices/common";
import {
  addFacilityGroup,
  getFacilityGroupById,
  updateFacilityGroup,
} from "store/slices/facilityGroup";
import {
  IAddFacilityGroup,
  IFacilityGroupById,
  IFacilityGroupEntries,
} from "store/interface/facilityGroup";
import { facilityTypes } from "../../facility/data/constants";
import { BasicTypography } from "shared/ui/Typography";
import useToast from "shared/hooks/useToast";

export interface IFacilityGroupFormEntry {
  name: string;
  id: number;
}

export interface IFacilityGroupFormValues {
  entries: { [key: string]: IFacilityGroupFormEntry } | null;
  type: number;
  lang: number | string;
}

const AddEditFacilityGroup = () => {
  const { toastSuccess } = useToast();
  const dispatch = useAsyncDispatch();
  const params: { id?: string } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const addMode: boolean = location.state === EFormMode.ADD;
  const actionTitle = addMode
    ? "Create Facility Group"
    : "Update Facility Group";

  const facilityGroupId: string | undefined = params.id;

  const isLoading = useSelector(selectButtonLoadingState);
  const languages = useSelector(selectLanguages);

  const methods = useForm<IFacilityGroupFormValues>({
    defaultValues: { entries: null, type: 0, lang: "" },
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
  } = useEntries<IFacilityGroupEntries>({ onSubmit, handleSubmit, control });

  const watchLang = useWatch({ control, name: "lang" });

  async function onSubmit(formData: IFacilityGroupFormValues) {
    const notFilledEntries = getEntries.map((entry) => {
      if (!entry.name) {
        return { ...entry, name: "N/A", id: entry.id };
      }
      return entry;
    });
    const requestData: IAddFacilityGroup = {
      entries: notFilledEntries,
      type: formData.type,
    };
    if (addMode) {
      const { meta } = await dispatch(addFacilityGroup(requestData));

      if (meta.requestStatus !== ERequestStatus.FULFILLED) {
        dispatch(setButtonLoading(false));
        return;
      }
    } else {
      const { meta } = await dispatch(
        updateFacilityGroup({ body: requestData, id: Number(facilityGroupId) })
      );
      if (meta.requestStatus !== ERequestStatus.FULFILLED) {
        dispatch(setButtonLoading(false));
        return;
      }
    }
    dispatch(setButtonLoading(true));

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
      if (!addMode && facilityGroupId) {
        const { meta, payload } = await dispatch(
          getFacilityGroupById(facilityGroupId)
        );
        if (meta.requestStatus !== ERequestStatus.FULFILLED) {
          return;
        }
        const typedPayload = payload as IFacilityGroupById;

        const entries = setEntriesForEdit(typedPayload?.entries, languages);

        reset({
          lang: langId || languages?.[0]?.id,
          entries,
          type: typedPayload.type,
        });
      } else {
        const entries = {};
        languages?.forEach(({ id }: ILanguage) => {
          entries[id] = { name: "" };
        });
        reset({ lang: langId || languages?.[0]?.id, entries, type: 0 });
      }
    }
  }, [languages, addMode, facilityGroupId, dispatch, reset]);

  useEffect(() => {
    init();
  }, [init]);

  return (
    <FormProvider {...methods}>
      <BasicTypography
        sx={{ mb: 2 }}
        fontWeight="bold"
        fontSize={32}
        title={actionTitle}
      />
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
            <Grid size={{ xs: 12, sm: 7 }}>
              <BasicSelect
                label={"Type"}
                options={facilityTypes}
                name={"type"}
                size="small"
              />
            </Grid>
          </Grid>
          <Grid container spacing={2} mt={0.5}></Grid>
        </EntriesWrapper>
      ) : (
        <Skeleton height={182} />
      )}
      <Box sx={{ display: "flex", gap: 2, justifyContent: "end", mt: 2 }}>
        <ButtonLoader
          onClick={handleSubmit(checkTranslatedDetails)}
          isLoading={isLoading}
        >
          <BasicTypography fontWeight="bold" title="Save" variant="button" />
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

export default AddEditFacilityGroup;
