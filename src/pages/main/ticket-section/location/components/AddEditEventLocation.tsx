import FileDownloadDoneIcon from "@mui/icons-material/FileDownloadDone";
import { Box, Skeleton } from "@mui/material";
import Grid from "@mui/material/Grid2";
import { useCallback, useEffect, useMemo, useState } from "react";
import { FormProvider, useForm, useWatch } from "react-hook-form";
import { useSelector } from "react-redux";
import { useLocation, useNavigate, useParams } from "react-router";
import AlertDialog from "shared/components/alertDialog";
import EntriesWrapper from "shared/components/EntriesWrapper";
import SimpleMap from "shared/components/GoogleMap";
import StyledSection from "shared/components/StyledSection";
import {
  requiredCharacterLength,
  requiredRules,
} from "shared/helpers/validators";
import { useAsyncDispatch } from "shared/hooks/useAsyncDispatch";
import { setEntriesForEdit, useEntries } from "shared/hooks/useEntries";
import useToast from "shared/hooks/useToast";
import BasicAutocomplete from "shared/ui/AutoComplete";
import ButtonLoader from "shared/ui/ButtonLoader";
import SharedDialog from "shared/ui/Dialog";
import BasicSelect from "shared/ui/Select";
import InputField from "shared/ui/TextInput";
import { BasicTypography } from "shared/ui/Typography";
import {
  EChartVenueType,
  EFormMode,
  ELocalStorage,
  ELocationType,
  ERequestStatus,
} from "store/enums";
import { ICity } from "store/interface/city";
import { ILanguage } from "store/interface/common";
import { ICountry } from "store/interface/country";
import {
  IAddEventLocation,
  IEventLocation,
  IEventLocationEntry,
  IUpdateEventLocation,
} from "store/interface/location";
import {
  getCitiesByIds,
  getCityBySearch,
  localResetCities,
  selectCities,
} from "store/slices/city";
import {
  selectButtonLoadingState,
  selectLanguages,
  setButtonLoading,
} from "store/slices/common";
import {
  getCountriesListBySearch,
  getCountryByCode,
  selectCountries,
} from "store/slices/country";
import {
  addEventLocation,
  editEventLocation,
  getEventLocationById,
} from "store/slices/location";
import { locationTypeList, VenueTypeList } from "../data/constants";
import BasicCheck from "shared/ui/Checkbox";

export interface ILocationFormValues {
  entries: { [key: string]: IEventLocationEntry } | null;
  lang: number | string;
  type: ELocationType;
  has_chart: boolean;
  url: string;
  venue_type: EChartVenueType | string;
  address: {
    city: ICity | null;
    country: ICountry | null;
    longitude: number | string;
    latitude: number | string;
  };
}

const addressDefaultValues = {
  city: null,
  country: null,
  longitude: "",
  latitude: "",
};

const DEFAULT_COUNTRY_CODE = "AM";
const DEFAULT_CITY_ID = "31669";

const AddEditEventLocation = () => {
  const [isModalOpen, setModalOpen] = useState(false);
  const { toastSuccess, toastError } = useToast();
  const dispatch = useAsyncDispatch();
  const params: { id?: string } = useParams();
  const location = useLocation();
  const navigate = useNavigate();

  const addMode: boolean = location.pathname.includes(EFormMode.ADD);
  const actionTitle = addMode ? "Create Location" : "Update Location";
  const event_id: string | undefined = params.id;

  const methods = useForm<ILocationFormValues>({
    defaultValues: {
      entries: null,
      lang: "",
      type: ELocationType.OFFLINE,
      url: "",
      address: addressDefaultValues,
      venue_type: EChartVenueType.SIMPLE,
    },
    mode: "onChange",
  });

  const cities = useSelector(selectCities);
  const countries = useSelector(selectCountries);
  const isLoading = useSelector(selectButtonLoadingState);
  const languages = useSelector(selectLanguages);

  const { reset, control, handleSubmit, getValues, setValue, watch } = methods;

  const countryId: number = getValues("address.country.id");
  const countryCode: string = getValues("address.country.code");

  const watchLocationType = useWatch({ control, name: "type" });
  const watchLang = useWatch({ control, name: "lang" });

  const lat: number | string = useWatch({ control, name: "address.latitude" });
  const lng: number | string = useWatch({ control, name: "address.longitude" });

  const {
    checkTranslatedDetails,
    notRegisteredLanguages,
    isSubmitConfirmationModalOpen,
    setSubmitConfirmationModalOpen,
    closeSubmitConfirmationModalCb,
    getEntries,
  } = useEntries<IEventLocationEntry>({ onSubmit, handleSubmit, control });

  async function onSubmit(formData: ILocationFormValues) {
    if (formData.type === ELocationType.OFFLINE) {
      if (!formData.address.latitude && !formData.address.longitude) {
        toastError("Please enter both latitude and longitude.");
        return;
      }
    }
    dispatch(setButtonLoading(true));
    const notFilledEntries = getEntries.map((entry) => {
      if (!entry.name) {
        return { ...entry, name: "N/A", address: "N/A", id: entry.id };
      }
      return entry;
    });
    const requestData: IAddEventLocation = {
      entries: notFilledEntries,
      type: formData.type,

      ...(Number(formData.type) === ELocationType.ONLINE
        ? { url: formData.url, has_chart: false }
        : {}),
      ...(Number(formData.type) === ELocationType.OFFLINE
        ? {
            has_chart: formData.has_chart,
            venue_type: formData.venue_type,
            address: {
              city_id: formData.address.city?.id || 0,
              city_name: formData.address.city?.name || "",
              country_name: formData.address.country?.name || "",
              country_code: formData.address.country?.code || "",
              latitude: formData.address.latitude.toString(),
              longitude: formData.address.longitude.toString(),
            },
          }
        : {}),
    };

    if (!addMode && event_id) {
      const updateEventRequestData: IUpdateEventLocation = {
        id: Number(event_id),
        formData: requestData,
      };
      const { meta } = await dispatch(
        editEventLocation(updateEventRequestData)
      );
      if (meta.requestStatus !== ERequestStatus.FULFILLED) {
        dispatch(setButtonLoading(false));
        return;
      }
    } else {
      const { meta } = await dispatch(addEventLocation(requestData));
      if (meta.requestStatus !== ERequestStatus.FULFILLED) {
        dispatch(setButtonLoading(false));
        return;
      }
    }
    navigate(-1);
    toastSuccess("Success");
    dispatch(setButtonLoading(false));
  }

  const onSchemaCheck = () => {
    if (!addMode) {
      return;
    }
    setValue("venue_type", EChartVenueType.SIMPLE);
  };

  const mapClickCb = ({ lat, lng }) => {
    setValue("address.latitude", lat);
    setValue("address.longitude", lng);
  };

  const fetchCities = useCallback(
    async (query) => {
      dispatch(localResetCities());
      await dispatch(
        getCityBySearch({ search: query, countryCode: countryCode })
      );
    },
    [countryCode, dispatch]
  );

  const fetchCountry = useCallback(
    async (query) => {
      await dispatch(getCountriesListBySearch(query));
    },
    [dispatch]
  );

  const onCountrySelect = useCallback(() => {
    setValue("address.city", null);
    dispatch(localResetCities());
  }, [dispatch, setValue]);

  const selectedLocationIcon = useMemo(() => {
    if (!lat || !lng) {
      return;
    }
    return <FileDownloadDoneIcon />;
  }, [lat, lng]);

  const init = useCallback(async () => {
    if (languages?.length) {
      const currentLanguage = localStorage.getItem(ELocalStorage.Language);
      const langId = languages.find(
        (l) => l.id === Number(currentLanguage)
      )?.id;

      if (!addMode && event_id) {
        // edit
        const { meta, payload } = await dispatch(
          getEventLocationById(Number(event_id))
        );
        if (meta.requestStatus !== ERequestStatus.FULFILLED) {
          return;
        }
        const typedPayload = payload as IEventLocation;
        //#region format entries data
        const entries = setEntriesForEdit(typedPayload?.entries, languages);
        if (typedPayload?.type === ELocationType.OFFLINE) {
          const cityIdsQuery = new URLSearchParams({
            ids: [typedPayload?.city_id]?.toString(),
          }).toString();

          const cityPayload = await dispatch(getCitiesByIds(cityIdsQuery));
          const currentCity = cityPayload?.payload?.[0];

          const countryPayload = await dispatch(
            getCountryByCode(typedPayload?.country_code)
          );
          const currentCountry = countryPayload?.payload;
          //#endregion
          //#region set  property details data
          reset({
            lang: langId || languages?.[0]?.id,
            entries,
            type: typedPayload?.type,
            url: "",
            has_chart: typedPayload.has_chart,
            venue_type: typedPayload.venue_type,
            address: {
              city: currentCity,
              country: currentCountry,
              longitude: Number(typedPayload?.longitude),
              latitude: Number(typedPayload?.latitude),
            },
          });
        } else {
          reset({
            lang: langId || languages?.[0]?.id,
            entries,
            type: typedPayload?.type,
            url: typedPayload?.url,
            address: addressDefaultValues,
            has_chart: typedPayload.has_chart,
            venue_type: "",
          });
        }

        //#endregion
      } else {
        //create
        //#region set form default values
        const cityIdsQuery = new URLSearchParams({
          ids: [DEFAULT_CITY_ID]?.toString(),
        }).toString();
        const countryPayload = await dispatch(
          getCountryByCode(DEFAULT_COUNTRY_CODE)
        );
        const cityPayload = await dispatch(getCitiesByIds(cityIdsQuery));
        const entries = {};
        languages?.forEach(({ id }: ILanguage) => {
          entries[id] = { name: "", address: "" };
        });
        reset({
          lang: langId || languages?.[0]?.id,
          entries,
          type: ELocationType.OFFLINE,
          venue_type: EChartVenueType.SIMPLE,
          url: "",
          address: {
            ...addressDefaultValues,
            country: countryPayload?.payload,
            city: cityPayload?.payload?.[0],
          },
        });
        //#endregion
      }
    }
  }, [languages, addMode, event_id, dispatch, reset]);

  useEffect(() => {
    init();
  }, [init]);

  return (
    <FormProvider {...methods}>
      <>
        <BasicTypography
          title={actionTitle}
          fontWeight="bold"
          sx={{ mb: 2, fontSize: 32 }}
        />
        {languages?.length && watchLang ? (
          <>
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

              <Grid container spacing={2} mt={2}>
                <Grid size={12}>
                  <InputField
                    name={`entries.${watchLang}.address`}
                    label={"Address"}
                    listenToWatch
                    multiline
                    rules={{ ...requiredRules }}
                  />
                </Grid>
              </Grid>
            </EntriesWrapper>
            <StyledSection sx={{ mt: 2 }} title="Additional info">
              <Grid container spacing={2} mt={2}>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <BasicSelect
                    label={"Location Type"}
                    options={locationTypeList}
                    name={"type"}
                    size="small"
                    rules={requiredRules}
                  />
                </Grid>
                {Number(watchLocationType) === ELocationType.OFFLINE && (
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <BasicCheck
                      name="has_chart"
                      label={"With Schema"}
                      onChangeCb={onSchemaCheck}
                    />
                  </Grid>
                )}
                {watch("has_chart") && addMode && (
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <BasicSelect
                      label={"Venue type"}
                      options={VenueTypeList}
                      name={"venue_type"}
                      size="small"
                      rules={requiredRules}
                      disabled={!addMode}
                    />
                  </Grid>
                )}
              </Grid>

              <Grid container spacing={2} mt={2}>
                {Number(watchLocationType) === ELocationType.ONLINE && (
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <InputField
                      name={"url"}
                      label={"Url"}
                      rules={requiredRules}
                    />
                  </Grid>
                )}
                {Number(watchLocationType) === ELocationType.OFFLINE && (
                  <>
                    <Grid size={{ xs: 12, sm: 6, lg: 4 }}>
                      <BasicAutocomplete<ICountry>
                        name={"address.country"}
                        defaultValue={[]}
                        inputLabel={"Countries"}
                        onChangeCB={onCountrySelect}
                        optionLabel="name"
                        options={countries || []}
                        size="small"
                        rules={requiredRules}
                        async
                        fetchFn={fetchCountry}
                      />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6, lg: 4 }}>
                      <BasicAutocomplete<ICity>
                        name={`address.city`}
                        defaultValue={[]}
                        inputLabel={"Cities"}
                        optionLabel="name"
                        options={cities || []}
                        size="small"
                        rules={requiredRules}
                        disabled={!countryId}
                        async
                        fetchFn={fetchCities}
                      />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6, lg: 4 }}>
                      <ButtonLoader
                        onClick={() => setModalOpen(true)}
                        isLoading={false}
                        variant="text"
                        endIcon={selectedLocationIcon}
                      >
                        <BasicTypography title="Select Property Location" />
                      </ButtonLoader>
                    </Grid>
                    <SharedDialog
                      open={isModalOpen}
                      setOpen={setModalOpen}
                      textConfig={{ title: "Select coordinates" }}
                      hasActions={false}
                    >
                      <SimpleMap mapClickCb={mapClickCb} lat={lat} lng={lng} />
                    </SharedDialog>
                  </>
                )}
              </Grid>
            </StyledSection>
          </>
        ) : (
          <>
            <Skeleton height={180} sx={{ mb: 2 }} />
            <Skeleton height={180} />
          </>
        )}

        <Box sx={{ display: "flex", gap: 2, justifyContent: "end", mt: 2 }}>
          <ButtonLoader
            onClick={handleSubmit(checkTranslatedDetails)}
            isLoading={isLoading}
          >
            <BasicTypography title="Save" variant="button" />
          </ButtonLoader>
        </Box>
      </>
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

export default AddEditEventLocation;
