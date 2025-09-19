import { Box, Skeleton } from "@mui/material";
import Grid from "@mui/material/Grid2";
import { useCallback, useEffect, useMemo } from "react";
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
import { EFormMode, ELocalStorage, ERequestStatus } from "store/enums";
import { ILanguage } from "store/interface/common";
import {
  IAddFacility,
  IFacilityById,
  IFacilityEntries,
} from "store/interface/facility";
import {
  selectButtonLoadingState,
  selectLanguages,
  setButtonLoading,
} from "store/slices/common";
import {
  addFacility,
  getFacilityById,
  updateFacility,
} from "store/slices/facility";
import { facilityTypes } from "../data/constants";
import AlertDialog from "shared/components/alertDialog";
import {
  getFacilityGroups,
  selectFacilityGroups,
} from "store/slices/facilityGroup";
import { setEntriesForEdit, useEntries } from "shared/hooks/useEntries";
import EntriesWrapper from "shared/components/EntriesWrapper";
import BasicCheck from "shared/ui/Checkbox";
import { BasicTypography } from "shared/ui/Typography";
import useToast from "shared/hooks/useToast";

export interface IFacilityFormValues {
  type: number | string;
  entries: { [key: string]: IFacilityEntries } | null;
  lang: number | string;
  group: number | string;
  visible_in_filters: boolean;
}

const AddEditFacility = () => {
  const { toastSuccess } = useToast();
  const dispatch = useAsyncDispatch();
  const params: { id?: string } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const addMode: boolean = location.state === EFormMode.ADD;
  const actionTitle = addMode ? "Create Facility" : "Update Facility";
  const facilityId: string | undefined = params.id;
  const facilityGroups = useSelector(selectFacilityGroups);
  const isLoading = useSelector(selectButtonLoadingState);
  const languages = useSelector(selectLanguages);

  const methods = useForm<IFacilityFormValues>({
    defaultValues: {
      type: "",
      entries: null,
      lang: "",
      group: "",
      visible_in_filters: false,
    },
    mode: "onChange",
  });

  const { reset, control, handleSubmit } = methods;

  const selectedType = useWatch({ control, name: "type" });

  const facilityGroupsByType = useMemo(() => {
    return facilityGroups?.filter((facility) => facility.type === selectedType);
  }, [facilityGroups, selectedType]);

  const {
    checkTranslatedDetails,
    notRegisteredLanguages,
    isSubmitConfirmationModalOpen,
    setSubmitConfirmationModalOpen,
    closeSubmitConfirmationModalCb,
    getEntries,
  } = useEntries<IFacilityEntries>({ onSubmit, handleSubmit, control });

  const watchLang = useWatch({ control, name: "lang" });

  async function onSubmit(formData: IFacilityFormValues) {
    dispatch(setButtonLoading(true));
    const notFilledEntries = getEntries.map((entry) => {
      if (!entry.name) {
        return { ...entry, name: "N/A", description: "", id: entry.id };
      }
      return entry;
    });
    const requestData: IAddFacility = {
      entries: notFilledEntries,
      type: Number(formData.type),
      group: Number(formData.group),
      visible_in_filters: formData?.visible_in_filters,
    };

    if (!addMode && facilityId) {
      const { meta } = await dispatch(
        updateFacility({ body: requestData, id: Number(facilityId) })
      );
      if (meta.requestStatus !== ERequestStatus.FULFILLED) {
        dispatch(setButtonLoading(false));
        return;
      }
    } else {
      const { meta } = await dispatch(addFacility(requestData));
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
      const currentLanguage = localStorage.getItem(ELocalStorage.Language);
      const langId = languages.find(
        (l) => l.id === Number(currentLanguage)
      )?.id;
      await dispatch(getFacilityGroups({}));

      if (!addMode && facilityId) {
        // edit
        const { meta, payload } = await dispatch(getFacilityById(facilityId));
        if (meta.requestStatus !== ERequestStatus.FULFILLED) {
          return;
        }
        const typedPayload = payload as IFacilityById;
        //#region format entries data
        const entries = setEntriesForEdit(typedPayload?.entries, languages);

        //#endregion
        //#region set  property details data
        reset({
          lang: langId || languages?.[0]?.id,
          entries,
          type: typedPayload.type,
          group: typedPayload?.groupId,
          visible_in_filters: typedPayload?.visible_in_filters,
        });
        //#endregion
      } else {
        //create
        //#region set form default values
        const entries = {};
        languages?.forEach(({ id }: ILanguage) => {
          entries[id] = { name: "", description: "" };
        });
        reset({
          lang: langId || languages?.[0]?.id,
          entries,
          type: "",
          group: "",
          visible_in_filters: false,
        });
        //#endregion
      }
    }
  }, [languages, addMode, facilityId, dispatch, reset]);

  useEffect(() => {
    init();
  }, [init]);

  return (
    <FormProvider {...methods}>
      <BasicTypography
        title={actionTitle}
        fontWeight="bold"
        sx={{ mb: 2, fontSize: 32 }}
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
          <Grid size={{ xs: 12, sm: 7 }}>
            <BasicSelect
              label={"Type"}
              options={facilityTypes}
              name={"type"}
              size="small"
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 7 }}>
            <BasicSelect
              label={"Group"}
              options={facilityGroupsByType}
              name={"group"}
              size="small"
              disabled={!selectedType}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 7 }}>
            <BasicCheck
              label={"Visible in filters"}
              name={"visible_in_filters"}
            />
          </Grid>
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

          <Grid container spacing={2} mt={0.5}>
            <Grid size={12}>
              <InputField
                name={`entries.${watchLang}.description`}
                label={"Description"}
                listenToWatch
                multiline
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

export default AddEditFacility;
