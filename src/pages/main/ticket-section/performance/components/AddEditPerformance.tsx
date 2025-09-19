import { Box, Skeleton, Typography } from "@mui/material";
import Grid from "@mui/material/Grid2";
import { addHours } from "date-fns";
import { useCallback, useEffect, useState } from "react";
import { FormProvider, useForm, useWatch } from "react-hook-form";
import { useSelector } from "react-redux";
import { useLocation, useNavigate, useParams } from "react-router";
import StyledSection from "shared/components/StyledSection";
import { requiredRules } from "shared/helpers/validators";
import { useAsyncDispatch } from "shared/hooks/useAsyncDispatch";
import useToast from "shared/hooks/useToast";
import useTranslation from "shared/hooks/useTranslation";
import ButtonLoader from "shared/ui/ButtonLoader";
import BasicCheck from "shared/ui/Checkbox";
import BasicDateTimePicker from "shared/ui/DateTimePicker";
import InputField from "shared/ui/TextInput";
import { BasicTypography } from "shared/ui/Typography";
import { EEventType, EFormMode, ERequestStatus } from "store/enums";
import { ITicketTypes } from "store/interface/event";
import {
  IAddPerformance,
  IPerformance,
  IUpdatePerformance,
} from "store/interface/performance";
import {
  selectButtonLoadingState,
  selectCurrentLanguage,
  setButtonLoading,
} from "store/slices/common";
import { getAllEvents } from "store/slices/event";
import {
  addPerformance,
  editPerformance,
  getPerformanceById,
} from "store/slices/performance";
import EventLocationsInputs from "./EventLocationsInputs";
import { Remove } from "@mui/icons-material";

export interface IFormValues {
  event: { id: number; name: string } | null;
  start_date: Date;
  end_date: Date;
  terminal: string;
  chart: number | string;
  is_date_open: boolean;
  ticketTypes: ITicketTypes[];
  isPriceCustomizeMode: boolean;
  isPerformanceHasTicketTypes?: boolean;
  event_type: string | EEventType;
}

const AddEditPerformance = () => {
  const { t } = useTranslation();
  const { toastSuccess } = useToast();
  const dispatch = useAsyncDispatch();
  const params: { id?: string } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const currentLang = useSelector(selectCurrentLanguage);
  const [isFetching, setFetching] = useState(true);

  const addMode: boolean = location.pathname.includes(EFormMode.ADD);
  const actionTitle = addMode ? "Create Performance" : "Update Performance";
  const performance_id: string | undefined = params.id;

  const event_id = location?.state?.event_id;

  const methods = useForm<IFormValues>({
    defaultValues: {
      event: null,
      start_date: new Date(),
      end_date: new Date(),
      terminal: "",
      chart: "",
      ticketTypes: [],
      isPriceCustomizeMode: false,
      isPerformanceHasTicketTypes: false,
      is_date_open: false,
    },
    mode: "onChange",
  });

  const isLoading = useSelector(selectButtonLoadingState);

  const { reset, handleSubmit, control, watch, setValue } = methods;

  const isPriceCustomizeMode = useWatch({
    control,
    name: "isPriceCustomizeMode",
  });
  const watchPerformanceHasTicketTypes = useWatch({
    control,
    name: "isPerformanceHasTicketTypes",
  });
  const watchTicketTypes = useWatch({
    control,
    name: "ticketTypes",
  });

  const event_type = useWatch({
    control,
    name: "event_type",
  });

  const watchIsDateOpen = useWatch({
    control,
    name: "is_date_open",
  });

  const removeTicketType = (id) => {
    const filtered = watchTicketTypes.filter((i) => i.id !== id);
    setValue("ticketTypes", filtered);
  };

  const onSubmit = async (formData: IFormValues) => {
    const updatedTicketTypes = formData.ticketTypes?.map(({ id, ...rest }) => {
      return {
        ...rest,
        ...(id && formData.isPerformanceHasTicketTypes ? { id } : {}),
        ...(Number(rest.limit) ? { limit: Number(rest.limit) } : {}),
      };
    });
    dispatch(setButtonLoading(true));

    const requestData: IAddPerformance = {
      event_id: formData.event?.id || 0,
      start_date: formData.start_date.toISOString(),
      end_date: formData.end_date.toISOString(),
      is_date_open: formData.is_date_open,
      ...(Number(formData.terminal) > 0
        ? { terminal: Number(formData.terminal) }
        : {}),
      ...(isPriceCustomizeMode ? { ticket_types: updatedTicketTypes } : {}),
    };
    if (!addMode && performance_id) {
      const updateEventRequestData: IUpdatePerformance = {
        id: Number(performance_id),
        formData: {
          start_date: formData.start_date.toISOString(),
          end_date: formData.end_date.toISOString(),
          is_date_open: formData.is_date_open,
          ...(Number(formData.terminal) > 0
            ? { terminal: Number(formData.terminal) }
            : {}),
          ticket_types: updatedTicketTypes,
        },
      };
      const { meta } = await dispatch(editPerformance(updateEventRequestData));
      if (meta.requestStatus !== ERequestStatus.FULFILLED) {
        dispatch(setButtonLoading(false));
        return;
      }
    } else {
      const { meta } = await dispatch(addPerformance(requestData));
      if (meta.requestStatus !== ERequestStatus.FULFILLED) {
        dispatch(setButtonLoading(false));
        return;
      }
    }
    navigate(-1);
    toastSuccess("Success");
    dispatch(setButtonLoading(false));
  };

  const validateStartDate = (value) => {
    if (value < new Date() && addMode && !watchIsDateOpen) {
      return "Start Date cant be past date";
    }
  };

  const validateEndDate = (value) => {
    if (value < watch("start_date")) {
      return "End Date should be later than start date";
    }
  };

  const init = useCallback(async () => {
    if (performance_id) {
      setFetching(true);
      if (!addMode) {
        // edit
        const { meta, payload } = await dispatch(
          getPerformanceById(performance_id)
        );

        if (meta.requestStatus !== ERequestStatus.FULFILLED) {
          setFetching(false);
          return;
        }
        const typedPayload = payload as IPerformance;
        const isPerformanceHasTicketTypes =
          typedPayload?.ticket_types?.length > 0;
        reset({
          terminal: typedPayload?.terminal?.toString(),
          event: typedPayload
            ? { id: typedPayload?.event?.id, name: typedPayload?.event_name }
            : null,
          event_type: typedPayload?.event?.event_type,
          is_date_open: typedPayload?.is_date_open,
          start_date: new Date(typedPayload?.start_date),
          end_date: new Date(typedPayload?.end_date),
          ticketTypes: typedPayload?.ticket_types?.length
            ? typedPayload?.ticket_types
            : typedPayload.event.ticket_types,
          isPerformanceHasTicketTypes,
          isPriceCustomizeMode: isPerformanceHasTicketTypes ? true : false,
        });
      }
    } else {
      //create
      if (event_id) {
        const eventOptions = await dispatch(getAllEvents({ id: event_id }));
        reset({
          event: eventOptions?.payload?.length
            ? eventOptions?.payload[0]
            : null,
          terminal: "",
          event_type: eventOptions?.payload[0]?.event_type,
          start_date: addHours(new Date(), 1),
          end_date: addHours(new Date(), 2),
        });
      } else {
        reset({
          terminal: "",
          start_date: addHours(new Date(), 1),
          end_date: addHours(new Date(), 2),
          event: null,
          event_type: "",
        });
      }
    }
    setFetching(false);
  }, [addMode, performance_id, event_id, dispatch, reset]);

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
        {isFetching ? (
          <Skeleton height={300} />
        ) : (
          <StyledSection sx={{ mt: 2 }} title="Additional info">
            <Grid container spacing={2} mt={2}>
              <Grid size={{ xs: 12, sm: 6, lg: 4 }}>
                <EventLocationsInputs
                  disabled={!addMode}
                  setTicketTypes
                  fetchEvent={!watchPerformanceHasTicketTypes}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6, lg: 4 }}>
                <InputField
                  name={"terminal"}
                  label={"Terminal"}
                  type="number"
                  rules={{
                    maxLength: {
                      value: 8,
                      message: t("Maximum length is 8 characters"),
                    },
                  }}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6, lg: 4 }}>
                <BasicCheck
                  name="is_date_open"
                  label="Are Dates Open (For POOL)"
                />
              </Grid>
            </Grid>
            <Grid container spacing={2} mt={2}>
              <Grid size={{ xs: 12 }}>
                <BasicDateTimePicker
                  name="start_date"
                  label="Start date"
                  disablePast={!watchIsDateOpen}
                  rules={{ ...requiredRules, validate: validateStartDate }}
                  disableTyping
                />
              </Grid>
              <Grid size={{ xs: 12 }}>
                <BasicDateTimePicker
                  name="end_date"
                  label="End date"
                  disablePast={!watchIsDateOpen}
                  rules={{ ...requiredRules, validate: validateEndDate }}
                  disableTyping
                />
              </Grid>
              {watch("event.id") && (
                <Grid size={{ xs: 12 }}>
                  <BasicCheck
                    name="isPriceCustomizeMode"
                    label="Customize Price"
                    disabled={watchPerformanceHasTicketTypes}
                  />
                </Grid>
              )}
            </Grid>

            <Box
              sx={{
                p: 1,
                background: "ticketColors.background",
              }}
            >
              {isPriceCustomizeMode && watchTicketTypes?.length > 0 && (
                <Box
                  sx={{
                    my: 2,
                    display: "flex",
                    flexDirection: "column",
                    gap: 2,
                  }}
                >
                  <Typography variant="h3" sx={{ my: 2 }}>
                    {t("Ticket types")}
                  </Typography>
                  {watchTicketTypes?.map(({ entries, currency, id }, index) => {
                    const name = entries?.find(
                      (i) => i.language_id === currentLang
                    )?.title;
                    return (
                      <Grid
                        container
                        sx={{
                          p: 1,
                          border: "1px solid",
                          borderColor: "divider",
                          borderRadius: "12px",
                        }}
                        spacing={2}
                        alignItems={"center"}
                        key={index}
                      >
                        <Grid size={3}>
                          <BasicTypography
                            fontWeight={400}
                            variant="body1"
                            title={name}
                          />
                        </Grid>
                        <Grid size={2.5} display={"flex"}>
                          <InputField
                            name={`ticketTypes[${index}].price`}
                            label={""}
                            type="number"
                            startWithZero
                            rules={{
                              max: {
                                value: 1000000,
                                message: "Maximum Amount is 1000000 AMD",
                              },
                              ...requiredRules,
                            }}
                          />
                        </Grid>
                        <Grid size={1}>
                          <Typography>{currency}</Typography>
                        </Grid>
                        {event_type !== EEventType.Seated && (
                          <Grid size={2.5}>
                            <InputField
                              name={`ticketTypes[${index}].limit`}
                              label={"Limit"}
                              type="number"
                              rules={requiredRules}
                            />
                          </Grid>
                        )}
                        <Grid size={{ xs: 12, sm: 2 }}>
                          <BasicCheck
                            name={`ticketTypes[${index}].visible`}
                            label={"Visible"}
                          />
                        </Grid>
                        {event_type !== EEventType.Seated && (
                          <Grid
                            size={{ xs: 1 }}
                            sx={{ display: "flex", justifyContent: "flex-end" }}
                          >
                            <ButtonLoader
                              sx={{
                                padding: { xs: "0", sm: "6px 16px;" },
                                minWidth: { xs: 20 },
                              }}
                              onClick={() => removeTicketType(id)}
                              disabled={watchTicketTypes?.length < 2}
                            >
                              <Remove />
                            </ButtonLoader>
                          </Grid>
                        )}
                      </Grid>
                    );
                  })}
                </Box>
              )}
            </Box>
          </StyledSection>
        )}
        <Box sx={{ display: "flex", gap: 2, justifyContent: "end", mt: 2 }}>
          <ButtonLoader onClick={handleSubmit(onSubmit)} isLoading={isLoading}>
            <BasicTypography title="Save" variant="button" />
          </ButtonLoader>
        </Box>
      </>
    </FormProvider>
  );
};

export default AddEditPerformance;
