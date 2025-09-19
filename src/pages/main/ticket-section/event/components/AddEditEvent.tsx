import { Skeleton, Box } from "@mui/material";
import Grid from "@mui/material/Grid2";
import { useCallback, useEffect, useMemo } from "react";
import { FormProvider, useForm, useWatch } from "react-hook-form";
import { useSelector } from "react-redux";
import { useParams, useLocation, useNavigate } from "react-router";
import AlertDialog from "shared/components/alertDialog";
import EntriesWrapper from "shared/components/EntriesWrapper";
import StyledSection from "shared/components/StyledSection";
import {
  requiredRules,
  requiredCharacterLength,
} from "shared/helpers/validators";
import { useAsyncDispatch } from "shared/hooks/useAsyncDispatch";
import {
  IBaseEntry,
  setEntriesForEdit,
  useEntries,
} from "shared/hooks/useEntries";
import useToast from "shared/hooks/useToast";
import BasicAutocomplete from "shared/ui/AutoComplete";
import ButtonLoader from "shared/ui/ButtonLoader";
import InputField from "shared/ui/TextInput";
import { BasicTypography } from "shared/ui/Typography";
import {
  EEventType,
  EFormMode,
  ELocalStorage,
  ELocationType,
  EOrganizationState,
  ERequestStatus,
} from "store/enums";
import { ILanguage } from "store/interface/common";
import {
  IAddEvent,
  IEvent,
  IEventCategory,
  IEventEntries,
  IUpdateEvent,
} from "store/interface/event";
import {
  selectButtonLoadingState,
  selectLanguages,
  setButtonLoading,
} from "store/slices/common";
import {
  addEvent,
  editEvent,
  getAllEventOrganizations,
  getEventById,
  getEventCategoriesTranslated,
  selectEventCategoryList,
  selectEventOrganizations,
} from "store/slices/event";
import { defaultTicketTypes, eventTypes } from "../data/constants";
import {
  getAllEventLocations,
  selectAllEventLocations,
} from "store/slices/location";
import { IEventLocation } from "store/interface/location";
import { getChartById, getCharts, selectCharts } from "store/slices/chart";
import BasicSelect from "shared/ui/Select";
import BasicCheck from "shared/ui/Checkbox";
import { TicketTypes } from "./ticketTypes";
import useTranslation from "shared/hooks/useTranslation";

interface ITicketTypeEntry extends IBaseEntry {
  title: string;
}

interface ITranslatedTicketType {
  entries: { [key: string]: ITicketTypeEntry } | null;
  id?: number;
  category_key: string | number;
  price: null | number | string;
  limit: null | number | string;
  visible: boolean;
  color?: string;
}

export interface IEventFormValues {
  entries: { [key: string]: IEventEntries } | null;
  lang: number | string;
  duration: string;
  event_type: number;
  priority: number | string;
  featured: boolean;
  category: IEventCategory | null;
  sub_category: IEventCategory | number | string;
  location: IEventLocation | null;
  chart: number | string;
  ticketTypes: ITranslatedTicketType[];
  age_restriction: string | number | null;
  organization_id: number | string;
  close_on_start: boolean;
  url: string;
}

const AddEditEvent = () => {
  const { toastSuccess } = useToast();
  const { t } = useTranslation();
  const dispatch = useAsyncDispatch();
  const params: { id?: string } = useParams();
  const location = useLocation();
  const navigate = useNavigate();

  const addMode: boolean = location.pathname.includes(EFormMode.ADD);
  const actionTitle = addMode ? "Create Event" : "Update Event";
  const event_id: string | undefined = params.id;

  const methods = useForm<IEventFormValues>({
    defaultValues: {
      entries: null,
      lang: "",
      duration: "",
      category: null,
      sub_category: "",
      location: null,
      chart: "",
      ticketTypes: defaultTicketTypes,
      age_restriction: "",
      organization_id: "",
      close_on_start: false,
      url: "",
    },
    mode: "onChange",
  });

  const isLoading = useSelector(selectButtonLoadingState);
  const languages = useSelector(selectLanguages);
  const locations = useSelector(selectAllEventLocations);
  const eventCategoryList = useSelector(selectEventCategoryList);
  const eventOrganizations = useSelector(selectEventOrganizations);
  const filteredEventOrganizations = eventOrganizations.filter(
    (org) => org.state === EOrganizationState.Active
  );
  const charts = useSelector(selectCharts);

  const { reset, control, handleSubmit, watch, setValue, getValues } = methods;
  const selectedEventType = useWatch({ control, name: "event_type" });
  const selectedLocation = useWatch({ control, name: "location" });
  const selectedCategory = useWatch({
    control,
    name: "category",
  });

  const selectedChart = useWatch({
    control,
    name: "chart",
  });

  const filteredLocations = useMemo(() => {
    if (selectedEventType === EEventType.Seated) {
      return locations.filter(
        (item) => item.type === ELocationType.OFFLINE && item.has_chart
      );
    } else if (
      selectedEventType === EEventType.GeneralAdmission ||
      selectedEventType === EEventType.StandingOnly
    ) {
      return locations.filter(
        (item) => !item?.has_chart && item.type === ELocationType.OFFLINE
      );
    } else if (selectedEventType === EEventType.Virtual) {
      return locations.filter((item) => item.type === ELocationType.ONLINE);
    } else {
      return [];
    }
  }, [locations, selectedEventType]);

  const {
    checkTranslatedDetails,
    notRegisteredLanguages,
    isSubmitConfirmationModalOpen,
    setSubmitConfirmationModalOpen,
    closeSubmitConfirmationModalCb,
    getEntries,
  } = useEntries<IEventEntries>({ onSubmit, handleSubmit, control });

  async function onSubmit(formData: IEventFormValues) {
    dispatch(setButtonLoading(true));
    const notFilledEntries: IEventEntries[] = getEntries.map(
      (entry, _, allEntries) => {
        const siblings = allEntries.filter(
          (e) => e.id === entry.id && e.language_id !== entry.language_id
        );

        // Create a reusable function to handle all fields consistently
        const getFieldValue = (
          key: keyof IEventEntries
        ): string | undefined => {
          const currentValue = entry[key] as string;
          if (currentValue?.trim()) return currentValue;

          const siblingWithValue = siblings.find((e) =>
            e[key]?.toString()?.trim()
          );
          return siblingWithValue ? "N/A" : undefined;
        };

        // Define all fields that need processing
        const fields: Array<keyof IEventEntries> = [
          "title",
          "subtitle",
          "description",
          "details",
          "discount_description",
        ];

        // Build the cleaned entry dynamically
        const cleanedEntry: Partial<IEventEntries> = {
          id: entry.id,
          language_id: entry.language_id,
          title: getFieldValue("title") || "N/A", // Title is required with fallback
        };

        // Process optional fields
        fields.forEach((field) => {
          if (field !== "title") {
            // title already handled
            const value = getFieldValue(field);
            if (value) cleanedEntry[field] = value;
          }
        });

        return cleanedEntry as IEventEntries;
      }
    );

    const ticket_types = formData.ticketTypes.map((t, index) => {
      const entries = Object.entries(t.entries || {}).map(([key, value]) => {
        return {
          language_id: Number(key),
          title: value.title || "N/A",
        };
      });
      return {
        price: t.price,
        entries: entries,
        category_key:
          selectedEventType === EEventType.Seated
            ? Number(t.category_key)
            : index + 1,
        ...(t.limit ? { limit: Number(t.limit) } : { limit: null }),
        ...(t.id ? { id: t.id } : {}),
        visible: t.visible,
      };
    });
    const requestData: IAddEvent = {
      entries: notFilledEntries,
      duration: formData.duration,
      organization_id: Number(formData.organization_id),
      event_type: formData.event_type,
      featured: formData.featured,
      location_id: formData.location?.id,
      priority: Number(formData.priority),
      close_on_start: formData.close_on_start,
      category:
        (formData.sub_category as IEventCategory)?.id ||
        (formData.category as IEventCategory)?.id ||
        0,
      ...(formData?.chart && { location_chart_id: formData.chart }),
      ticket_types,
      age_restriction:
        formData?.age_restriction !== undefined &&
        formData?.age_restriction !== null &&
        formData?.age_restriction !== ""
          ? Number(formData.age_restriction)
          : null,
      url: formData.url,
    };

    if (!addMode && event_id) {
      const updateEventRequestData: IUpdateEvent = {
        id: Number(event_id),
        formData: requestData,
      };
      const { meta } = await dispatch(editEvent(updateEventRequestData));
      if (meta.requestStatus !== ERequestStatus.FULFILLED) {
        dispatch(setButtonLoading(false));
        return;
      }
    } else {
      const { meta } = await dispatch(addEvent(requestData));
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
    const ticketTypeEntries = {};
    languages?.forEach(({ id }: ILanguage) => {
      ticketTypeEntries[id] = {
        title: "",
      };
    });
    setValue("ticketTypes", [
      { ...defaultTicketTypes[0], entries: ticketTypeEntries },
    ]);
    setValue("chart", "");
    if (val?.id) {
      dispatch(getCharts(val?.id));
    }
  };

  const getChartCategoriesData = useCallback(
    async (value) => {
      const { meta, payload } = await dispatch(getChartById(Number(value)));
      if (meta.requestStatus !== ERequestStatus.FULFILLED) {
        return;
      }

      return payload;
    },
    [dispatch]
  );

  const fetchChartCategoriesData = useCallback(
    async (value, eventData: IEvent) => {
      const payload = await getChartCategoriesData(value);

      const ticketTypes = watch("ticketTypes");

      const new_ticket_types = ticketTypes.map((item) => {
        const actual_cat = payload.categories.find(
          (i) => i.key === item.category_key
        );

        return {
          ...item,
          color: actual_cat?.color || "#FFFFFF",
        };
      });
      const new_added_types = payload.categories.filter((i) => {
        const isExisting = eventData?.ticket_types.find(
          (t) => t.category_key === i.key
        );
        return !isExisting;
      });
      const new_categories: ITranslatedTicketType[] = [];
      new_added_types.forEach((type) => {
        const ticketTypeEntries = {};
        languages?.forEach(({ id }: ILanguage) => {
          ticketTypeEntries[id] = {
            title: type?.label,
          };
        });
        new_categories.push({
          entries: ticketTypeEntries,
          price: "",
          limit: "",
          category_key: type.key,
          color: type?.color || "#FFFFFF",
          visible: true,
        });
      });
      setValue;
      setValue("ticketTypes", [...new_ticket_types, ...new_categories]);
    },
    [getChartCategoriesData, languages, setValue, watch]
  );

  const resetChartCategories = async (value) => {
    setValue("ticketTypes", []);
    const payload = await getChartCategoriesData(value);

    const fields = payload.categories.map((c) => {
      const ticketTypeEntries = {};
      languages?.forEach(({ id }: ILanguage) => {
        ticketTypeEntries[id] = {
          title: c.label,
        };
      });
      return {
        category_key: c.key,
        entries: ticketTypeEntries,
        price: "",
        limit: "",
        color: c?.color || "",
        visible: true,
      };
    });
    setValue("ticketTypes", fields);
  };

  const watchLang = useWatch({ control, name: "lang" });

  const onEventTypeChange = (event) => {
    const isVirtual = event === EEventType.Virtual;
    if (isVirtual) {
      const virtualCategory =
        eventCategoryList?.find((category) => category?.id === 93) || null;
      setValue("category", virtualCategory);
    } else setValue("category", null);

    setValue("location", null);
    setValue("chart", "");
    setValue("ticketTypes", defaultTicketTypes);
  };

  const generateUrl = () => {
    if (watchLang !== 2) {
      return;
    }
    const eventTitle = getValues(`entries.${watchLang}.title`);
    const eventSlug = eventTitle
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, "")
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-")
      .replace(/^-+|-+$/g, "");
    setValue("url", eventSlug);
  };

  const init = useCallback(async () => {
    if (languages?.length) {
      const currentLanguage = localStorage.getItem(ELocalStorage.Language);
      const langId =
        languages.find((l) => l.id === Number(currentLanguage))?.id || 1;

      const getEventOrganizations = await dispatch(getAllEventOrganizations());
      const categoriesRequest = await dispatch(
        getEventCategoriesTranslated({ language_id: langId, main: false })
      );

      const categories = categoriesRequest?.payload;
      if (!addMode && event_id) {
        // edit
        const { meta, payload } = await dispatch(
          getEventById(Number(event_id))
        );
        if (meta.requestStatus !== ERequestStatus.FULFILLED) {
          return;
        }
        const typedPayload = payload as IEvent;
        //#region format entries data
        const entries = setEntriesForEdit(typedPayload?.entries, languages);
        const location = await dispatch(
          getAllEventLocations({ id: typedPayload?.location_chart?.id })
        );
        const currentEventOrganizationId = getEventOrganizations?.payload?.find(
          (org) => org.id === typedPayload?.organization?.id
        )?.id;
        const ticket_type_entries = typedPayload?.ticket_types.map((i) => {
          const entries = setEntriesForEdit(i?.entries, languages);
          return {
            ...i,
            entries,
          };
        });
        const category = typedPayload.category as IEventCategory;

        let selectedCategory = categories.find((i) => i.id === category?.id);

        let sub_category = "";
        if (category?.parent_id) {
          selectedCategory = categories.find(
            (i) => i.id === category.parent_id
          );
          sub_category = selectedCategory.children.find(
            (i) => i.id === category?.id
          );
        }

        //#endregion
        //#region set  property details data
        reset({
          lang: langId || languages?.[0]?.id,
          entries,
          location: location?.payload.find(
            (i) => i.id === typedPayload.location?.id
          ),
          priority: typedPayload.priority,
          event_type: typedPayload.event_type,
          category: selectedCategory,
          sub_category,
          featured: typedPayload.featured,
          duration: typedPayload.duration,
          chart: typedPayload?.location_chart?.id,
          ticketTypes: ticket_type_entries,
          age_restriction: typedPayload?.age_restriction,
          organization_id: currentEventOrganizationId,
          close_on_start: typedPayload?.close_on_start,
          url: typedPayload?.url,
        });

        if (typedPayload?.location_chart?.id) {
          await fetchChartCategoriesData(
            typedPayload.location_chart.id,
            typedPayload
          );
        }

        //#endregion
      } else {
        //create
        //#region set form default values
        const entries = {};
        languages?.forEach(({ id }: ILanguage) => {
          entries[id] = {
            title: "",
            subtitle: "",
            description: "",
            details: "",
            discount_description: "",
          };
        });
        const ticketTypeEntries = {};
        languages?.forEach(({ id }: ILanguage) => {
          ticketTypeEntries[id] = {
            title: "",
          };
        });

        reset({
          lang: langId || languages?.[0]?.id,
          entries,
          duration: "",
          category: null,
          location: null,
          chart: "",
          ticketTypes: [
            { ...defaultTicketTypes[0], entries: ticketTypeEntries },
          ],
          sub_category: "",
          event_type: EEventType.Seated,
          featured: false,
          priority: "",
          organization_id: 0,
          close_on_start: false,
          url: "",
        });
        //#endregion
      }
    }
  }, [languages, dispatch, addMode, event_id, reset, fetchChartCategoriesData]);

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
          <EntriesWrapper>
            <Grid container spacing={2} sx={{ maxWidth: { lg: "70%" } }}>
              <Grid size={{ xs: 12, sm: 7 }}>
                <InputField
                  name={`entries.${watchLang}.title`}
                  label={"Name"}
                  listenToWatch
                  rules={{
                    ...requiredRules,
                  }}
                  requireFormatValidation={false}
                  onBlur={generateUrl}
                />
              </Grid>

              <Grid size={{ xs: 12, sm: 7 }}>
                <InputField
                  name={`entries.${watchLang}.subtitle`}
                  label={"Subtitle"}
                  listenToWatch
                  requireFormatValidation={false}
                />
              </Grid>
            </Grid>

            <Grid container spacing={2} mt={2}>
              <Grid size={12}>
                <InputField
                  name={`entries.${watchLang}.details`}
                  label={"Details"}
                  listenToWatch
                  requireFormatValidation={false}
                  multiline
                  minRows={2}
                  rules={{
                    ...requiredRules,
                  }}
                />
              </Grid>
              <Grid size={12}>
                <InputField
                  name={`entries.${watchLang}.description`}
                  label={"Description"}
                  listenToWatch
                  requireFormatValidation={false}
                  multiline
                  minRows={2}
                  rules={{
                    ...requiredRules,
                  }}
                />
              </Grid>
              <Grid size={12}>
                <InputField
                  name={`entries.${watchLang}.discount_description`}
                  label={"Discount Description"}
                  listenToWatch
                  requireFormatValidation={false}
                  multiline
                  minRows={2}
                />
              </Grid>
            </Grid>
          </EntriesWrapper>
        ) : (
          <Skeleton height={350} />
        )}
        {languages?.length && watchLang ? (
          <StyledSection sx={{ mt: 2 }} title={"Details"}>
            <Grid container spacing={2} mb={2}>
              <Grid size={{ xs: 12, sm: 4 }}>
                <BasicSelect
                  label={"Event Organization"}
                  options={filteredEventOrganizations}
                  name={"organization_id"}
                  rules={requiredRules}
                  size="small"
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 4 }}>
                <InputField
                  name={"url"}
                  label={"url"}
                  listenToWatch
                  rules={{
                    ...requiredRules,
                    pattern: {
                      value: /^[a-zA-Z0-9-]+$/,
                      message: t("slug_validation_message"),
                    },
                  }}
                  requireFormatValidation={false}
                />
              </Grid>
            </Grid>
            <Grid container spacing={2}>
              <Grid size={{ xs: 12, sm: 4 }}>
                <BasicSelect
                  label={"Event Type"}
                  options={eventTypes}
                  name={"event_type"}
                  rules={requiredRules}
                  size="small"
                  onChangeCB={(e) => onEventTypeChange(e)}
                  disabled={!addMode}
                />
              </Grid>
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
                  name={"duration"}
                  label={"Duration"}
                  rules={{ ...requiredRules, ...requiredCharacterLength }}
                  type="number"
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
                  onChangeCB={() => {
                    setValue("sub_category", "");
                  }}
                  defaultValue={[]}
                  disabled={selectedEventType === EEventType.Virtual}
                />
              </Grid>
              {(selectedCategory as IEventCategory)?.children?.length ? (
                <Grid size={{ xs: 12, sm: 4 }}>
                  <BasicAutocomplete
                    size="small"
                    name="sub_category"
                    inputLabel="Sub Category"
                    optionLabel="name"
                    options={
                      (selectedCategory as IEventCategory).children || []
                    }
                    defaultValue={[]}
                  />
                </Grid>
              ) : null}
              <Grid size={{ xs: 12, sm: 4 }}>
                <InputField
                  name={"age_restriction"}
                  label={"Age Restriction"}
                  type="number"
                  startWithZero
                  rules={{
                    maxLength: {
                      value: 2,
                      message: "This should be valid age number",
                    },
                  }}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 4 }}>
                <BasicCheck name="featured" label="Visible in featured" />
              </Grid>
              <Grid size={{ xs: 12, sm: 4 }}>
                <BasicCheck name="close_on_start" label="close_on_start" />
              </Grid>
            </Grid>
          </StyledSection>
        ) : (
          <Skeleton height={350} />
        )}
        {selectedEventType && (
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
                  options={filteredLocations}
                  defaultValue={[]}
                  async
                  fetchFn={fetchLocations}
                  onChangeCB={onLocationSelect}
                />
              </Grid>
              {selectedLocation?.has_chart && (
                <Grid size={{ xs: 12, sm: 6, lg: 4 }}>
                  <BasicSelect
                    label={"Schemas"}
                    options={charts || []}
                    name={"chart"}
                    size="small"
                    clearable
                    onChangeCB={resetChartCategories}
                    disabled={!watch("location")?.id}
                  />
                </Grid>
              )}
            </Grid>
          </StyledSection>
        )}

        <TicketTypes
          selectedEventType={selectedEventType}
          selectedLocation={selectedLocation}
          selectedChart={selectedChart}
          watchLang={watchLang}
          languages={languages}
        />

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

export default AddEditEvent;
