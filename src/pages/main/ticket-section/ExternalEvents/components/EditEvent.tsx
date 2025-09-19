import { Skeleton, Box, Stack } from "@mui/material";
import Grid from "@mui/material/Grid2";
import { useCallback, useEffect, useState } from "react";
import { FormProvider, useForm, useWatch } from "react-hook-form";
import { useSelector } from "react-redux";
import { useParams, useNavigate } from "react-router";
import StyledSection from "shared/components/StyledSection";
import {
  requiredRules,
  requiredCharacterLength,
} from "shared/helpers/validators";
import { useAsyncDispatch } from "shared/hooks/useAsyncDispatch";
import useToast from "shared/hooks/useToast";
import BasicAutocomplete from "shared/ui/AutoComplete";
import ButtonLoader from "shared/ui/ButtonLoader";
import InputField from "shared/ui/TextInput";
import { BasicTypography } from "shared/ui/Typography";
import { ELocalStorage, ERequestStatus } from "store/enums";
import { IEventCategory } from "store/interface/event";
import {
  selectButtonLoadingState,
  selectLanguages,
  setButtonLoading,
} from "store/slices/common";
import {
  getEventCategoriesTranslated,
  getExternalEventById,
  selectEventCategoryList,
  updateExternalEvent,
} from "store/slices/event";
import {
  getAllEventLocations,
  selectAllEventLocations,
} from "store/slices/location";
import { getChartById, getCharts, selectCharts } from "store/slices/chart";
import BasicSelect from "shared/ui/Select";
import BasicCheck from "shared/ui/Checkbox";
import {
  ETicketSource,
  IExternalEventBase,
  IUpdateExternalEvent,
} from "store/interface/externalEvent";
import { IEventLocation } from "store/interface/location";
import ValueLabel from "shared/components/ValueKey";
import { convertDateToString } from "shared/helpers";
import { format, isValid } from "date-fns";
import EntriesWrapper from "shared/components/EntriesWrapper";
import {
  flatToNested,
  nestedToFlat,
} from "../../eventOrganizations/components/helpers";

export interface IEventFormValues {
  chart: number | string;
  featured: boolean;
  location: IEventLocation | null;
  priority: number | string;
  category: IEventCategory | null;
  lang: string;
  entries: Record<string, { name: string }>;
  description: Record<string, { name: string }>;
  organization_name: Record<string, { name: string }>;
  url: string;
}

const EditExternalEvent = () => {
  const { toastSuccess } = useToast();
  const dispatch = useAsyncDispatch();
  const params: { id?: string } = useParams();
  const navigate = useNavigate();
  const language = localStorage.getItem(ELocalStorage.Language);
  const [externalData, setExternalData] = useState<IExternalEventBase | null>(
    null
  );

  const event_id: string | undefined = params.id;

  const methods = useForm<IEventFormValues>({
    defaultValues: {
      category: null,
      location: null,
      chart: "",
      featured: false,
      priority: "",
      lang: "",
      url: "",
    },
    mode: "onChange",
  });

  const isLoading = useSelector(selectButtonLoadingState);
  const languages = useSelector(selectLanguages);
  const locations = useSelector(selectAllEventLocations);
  const eventCategoryList = useSelector(selectEventCategoryList);

  const charts = useSelector(selectCharts);

  const { reset, control, handleSubmit, watch, setValue, getValues } = methods;
  const selectedLocation = useWatch({ control, name: "location" });
  const watchLang = useWatch({ control, name: "lang" });

  async function onSubmit(formData: IEventFormValues) {
    dispatch(setButtonLoading(true));
    const name = nestedToFlat(formData.entries);
    const description = nestedToFlat(formData.description);
    const organization_name = nestedToFlat(formData.organization_name);
    const requestData = {
      featured: formData.featured,
      location: formData.location?.id,
      priority: Number(formData.priority),
      category: formData.category?.id,
      ...(formData?.chart && {
        location_chart: formData.chart,
      }),
      name,
      description,
      organization_name,
      url: formData.url,
    };

    if (event_id) {
      const updateEventRequestData = {
        id: Number(event_id),
        formData: requestData,
      };
      const { meta } = await dispatch(
        updateExternalEvent(updateEventRequestData as IUpdateExternalEvent)
      );
      if (meta.requestStatus !== ERequestStatus.FULFILLED) {
        dispatch(setButtonLoading(false));
        return;
      }
    }
    navigate(-1);
    toastSuccess("Success");
    dispatch(setButtonLoading(false));
  }

  const fetchLocations = useCallback(
    async (query: string) => {
      await dispatch(getAllEventLocations({ search: query }));
    },
    [dispatch]
  );

  const onLocationSelect = (val) => {
    setValue("chart", "");
    if (val?.id) {
      dispatch(getCharts(val?.id));
    }
  };

  const generateUrl = () => {
    if (Number(watchLang) !== 2) {
      return;
    }
    const eventTitle = getValues(`entries.${watchLang}.name`);
    const eventSlug = eventTitle
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, "")
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-")
      .replace(/^-+|-+$/g, "");
    setValue("url", eventSlug);
  };

  const getChartCategories = async (value) => {
    const { meta } = await dispatch(getChartById(Number(value)));
    if (meta.requestStatus !== ERequestStatus.FULFILLED) {
      return;
    }
  };

  const init = useCallback(async () => {
    if (languages?.length) {
      const currentLanguage = localStorage.getItem(ELocalStorage.Language);
      const langId =
        languages.find((l) => l.id === Number(currentLanguage))?.id || 1;

      const categoriesRequest = await dispatch(
        getEventCategoriesTranslated({ language_id: langId, main: false })
      );

      const categories = categoriesRequest?.payload;
      if (event_id) {
        const { meta, payload } = await dispatch(
          getExternalEventById(Number(event_id))
        );
        if (meta.requestStatus !== ERequestStatus.FULFILLED) {
          return;
        }
        const typedPayload = payload as IExternalEventBase;
        setExternalData(typedPayload);

        const category = typedPayload.category as IEventCategory;
        const selectedCategory = categories.find((i) => i.id === category?.id);
        let location;
        if (typedPayload?.source === ETicketSource.HayToms) {
          const locations = await dispatch(
            getAllEventLocations({ id: typedPayload?.location_chart?.id })
          );
          if (typedPayload?.location?.id) {
            location = locations?.payload.find(
              (i) => i.id === typedPayload?.location?.id
            );

            await dispatch(getCharts(location?.id));
          }
        } else {
          location = payload.external_location;
        }
        const entries = flatToNested(typedPayload?.name);

        const mappedOrgAlt = Object.fromEntries(
          Object.entries(typedPayload?.description || {}).map(
            ([key, value]) => {
              const plainText = value
                .replace(/<br\s*\/?>/gi, "\n")
                .replace(/<\/p>/gi, "\n\n")
                .replace(/<[^>]*>/g, "")
                .replace(/&nbsp;/g, " ")
                .replace(/&laquo;/g, "«")
                .replace(/&raquo;/g, "»")
                .replace(/&bull;/g, "•")
                .replace(/&amp;/g, "&")
                .replace(/&lt;/g, "<")
                .replace(/&gt;/g, ">")
                .replace(/&quot;/g, '"')
                .replace(/&#39;/g, "'")
                .replace(/[ \t]+/g, " ")
                .replace(/\n\s+/g, "\n")
                .replace(/\n{3,}/g, "\n\n")
                .trim();

              return [key, plainText];
            }
          )
        );

        const description = flatToNested(mappedOrgAlt);
        const organization_name = flatToNested(typedPayload?.organization_name);
        reset({
          location: location,
          priority: typedPayload.priority,
          category: selectedCategory,
          featured: typedPayload.featured,
          chart: typedPayload.location_chart?.id,
          lang: "1",
          entries,
          organization_name,
          description,
          url: typedPayload?.url,
        });
      }
    }
  }, [languages, dispatch, event_id, reset]);

  useEffect(() => {
    init();
  }, [init]);

  return (
    <FormProvider {...methods}>
      <>
        <BasicTypography
          title={"Update external event"}
          fontWeight="bold"
          sx={{ mb: 2, fontSize: 32 }}
        />
        {languages?.length ? (
          <>
            <EntriesWrapper>
              <Stack spacing={2}>
                <InputField
                  name={`entries.${watchLang}.name`}
                  label={"Name"}
                  listenToWatch
                  rules={requiredRules}
                  hasCustomShrinkCheck
                  onBlur={generateUrl}
                  requireFormatValidation={false}
                />
                <InputField
                  name={`organization_name.${watchLang}.name`}
                  label={"Organization"}
                  listenToWatch
                  rules={requiredRules}
                  hasCustomShrinkCheck
                />
                <InputField
                  name={`description.${watchLang}.name`}
                  label={"Description"}
                  listenToWatch
                  rules={requiredRules}
                  multiline
                  hasCustomShrinkCheck
                />
              </Stack>
            </EntriesWrapper>

            <StyledSection sx={{ mt: 2 }} title={"Details"}>
              <Grid container spacing={2}>
                <Grid size={{ xs: 12, sm: 4 }}>
                  <InputField
                    name={"priority"}
                    label={"Priority"}
                    rules={{
                      ...requiredRules,
                      ...requiredCharacterLength,
                      max: {
                        value: 12,
                        message: "priority must be a number from 1 to 12",
                      },
                    }}
                    type="number"
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 4 }}>
                  <InputField
                    name={"url"}
                    label={"Url"}
                    rules={{
                      ...requiredRules,
                    }}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 4 }}>
                  <BasicAutocomplete
                    size="small"
                    name="category"
                    inputLabel="Category"
                    rules={requiredRules}
                    optionLabel="name"
                    options={eventCategoryList}
                    defaultValue={[]}
                  />
                </Grid>

                <Grid size={{ xs: 12, sm: 4 }}>
                  <BasicCheck name="featured" label="Visible in featured" />
                </Grid>
              </Grid>
            </StyledSection>
          </>
        ) : (
          <Skeleton height={350} />
        )}
        {externalData?.source !== ETicketSource.EventHub && (
          <StyledSection sx={{ mt: 2 }} title="Location And Schema">
            <Grid container spacing={2}>
              <Grid size={{ xs: 12, sm: 4 }}>
                <BasicAutocomplete
                  size="small"
                  name={"location"}
                  placeholder="Type min 3 characters"
                  inputLabel="Locations"
                  rules={requiredRules}
                  optionLabel="name"
                  options={locations}
                  defaultValue={[]}
                  async
                  fetchFn={fetchLocations}
                  onChangeCB={onLocationSelect}
                />
              </Grid>
              {(selectedLocation || charts.length > 0) && (
                <Grid size={{ xs: 12, sm: 6, lg: 4 }}>
                  <BasicSelect
                    label={"Schemas"}
                    options={charts || []}
                    name={"chart"}
                    rules={requiredRules}
                    size="small"
                    clearable
                    onChangeCB={getChartCategories}
                    disabled={!watch("location")}
                  />
                </Grid>
              )}
            </Grid>
          </StyledSection>
        )}

        <Box sx={{ display: "flex", gap: 2, justifyContent: "end", mt: 2 }}>
          <ButtonLoader onClick={handleSubmit(onSubmit)} isLoading={isLoading}>
            <BasicTypography title="Save" variant="button" />
          </ButtonLoader>
        </Box>
        <Grid container spacing={2}>
          <Grid size={6}>
            <StyledSection sx={{ mt: 2, width: "100%" }} title={"Info"}>
              <ValueLabel label={"Id"} value={externalData?.id} />
              <ValueLabel
                label={"External Id"}
                value={externalData?.external_event_id}
              />
              <ValueLabel
                label={"Title"}
                value={externalData?.name?.[language || ""]}
              />
              <ValueLabel
                label={"Organization name"}
                value={externalData?.organization_name?.[language || ""]}
              />

              {externalData?.start_date && (
                <ValueLabel
                  label={"Start date"}
                  value={convertDateToString(externalData?.start_date)}
                />
              )}

              {externalData?.source && (
                <ValueLabel
                  label={"Source"}
                  value={ETicketSource[externalData?.source]}
                />
              )}
            </StyledSection>
          </Grid>

          <Grid size={6}>
            <StyledSection title={"performances"} sx={{ width: "100%" }}>
              <Box>
                {externalData?.performances?.map(
                  ({ active, hall_name, id, start_date }) => {
                    const d = new Date(start_date);
                    const value = isValid(d)
                      ? format(d, "dd/MM/yyyy HH:mm")
                      : "";
                    return (
                      <Box
                        sx={{
                          border: "1px solid",
                          borderColor: "divider",
                          borderRadius: "12px",
                          p: 2,
                        }}
                        key={id}
                      >
                        <ValueLabel label={"Id"} value={id} />
                        <ValueLabel label={"Hall name"} value={hall_name} />
                        <ValueLabel label={"Active"} value={active} />
                        <ValueLabel label={"Date"} value={value} />
                      </Box>
                    );
                  }
                )}
              </Box>
            </StyledSection>
          </Grid>
        </Grid>
      </>
    </FormProvider>
  );
};

export default EditExternalEvent;
