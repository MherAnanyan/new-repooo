import { EventSourceInput } from "@fullcalendar/core/index.js";
import { EventImpl } from "@fullcalendar/core/internal.js";
import FullCalendar from "@fullcalendar/react";
import { Box, Chip } from "@mui/material";
import Grid from "@mui/material/Grid2";
import { GetApp } from "@mui/icons-material";
import { startOfMonth, endOfMonth, format, addMonths } from "date-fns";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { useSelector } from "react-redux";
import Calendar from "shared/components/Calendar";
import { formatNumberToDecimal } from "shared/helpers";
import { useAsyncDispatch } from "shared/hooks/useAsyncDispatch";
import BasicAutocomplete from "shared/ui/AutoComplete";
import ButtonLoader from "shared/ui/ButtonLoader";
import ValueLabel from "shared/components/ValueKey";
import { ReservationState } from "./components/reservationState";
import AdvancedFiltersView from "shared/ui/DataTable/components/AdvancedFiltersView";
import useUserPermission from "shared/hooks/useUserPermission";
import BasicSelect from "shared/ui/Select";
import InputField from "shared/ui/TextInput";
import { requiredCharacterLength } from "shared/helpers/validators";
import {
  ECustomerContactType,
  ERequestStatus,
  EReservationState,
  ERoommateType,
} from "store/enums";
import { IProperty } from "store/interface/property";
import {
  IReservation,
  IReservationRoommate,
} from "store/interface/reservation";
import { getAllProperties, selectAllProperties } from "store/slices/property";
import {
  exportReservationExcel,
  getReservations,
} from "store/slices/reservation";
import { getCustomerById, selectCustomerInfo } from "store/slices/customer";
import { eventColors } from "resources/index";
import { EPermissions } from "resources/permissions.enum";
import SharedDialog from "shared/ui/Dialog";
import CheckAvailability from "./components/checkAvailability";
import { mealTypeNames } from "../property/data/constants";
import { BasicTypography } from "shared/ui/Typography";

interface IFormValues {
  filters: {
    property: IProperty | null;
    state: EReservationState | null;
    order_id: number | string | null;
  };
}

const reservationStateList = [
  { id: EReservationState.Active, name: "Active" },
  { id: EReservationState.Paid, name: "Paid" },
];

const dateDefaultValues = {
  dateStart: startOfMonth(new Date()),
  dateEnd: endOfMonth(new Date()),
};

const Reservation = () => {
  const calendarMax = useMemo(() => {
    return endOfMonth(addMonths(new Date(), 12));
  }, []);

  const [reservations, setReservations] = useState<
    undefined | EventSourceInput
  >();

  const [dateInfo, setDateInfo] = useState(dateDefaultValues);

  const [open, setOpen] = useState(false);

  const [isCheckAvailabilityModalOpen, setCheckAvailabilityModalOpen] =
    useState(false);

  const { hasPermission } = useUserPermission();

  const dispatch = useAsyncDispatch();
  const calendarRef = useRef<FullCalendar | null>(null);

  const propertiesList = useSelector(selectAllProperties);
  const customerInfo = useSelector(selectCustomerInfo);

  const methods = useForm<IFormValues>({
    defaultValues: { filters: { property: null, state: null, order_id: null } },
  });
  const { reset } = methods;

  const onReservationReportDownload = async () => {
    try {
      const action = await dispatch(exportReservationExcel());
      if (exportReservationExcel.fulfilled.match(action)) {
        const blob = new Blob([action.payload], {
          type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        });

        const url = window.URL.createObjectURL(blob);

        const link = document.createElement("a");
        link.href = url;
        link.download = "reservation-report.xlsx";
        link.click();

        window.URL.revokeObjectURL(url);
      } else {
        console.error("Failed to download the file", action.payload);
      }
    } catch (error) {
      console.error("Error downloading file:", error);
    }
  };

  const fetchProperties = (value) => {
    dispatch(getAllProperties(value));
  };

  const applyFilters = (formData: IFormValues) => {
    const requestBody = {
      dateStart: dateInfo.dateStart,
      dateEnd: dateInfo.dateEnd,
      ...(formData.filters.property
        ? { property: Number(formData.filters.property.id) }
        : {}),
      ...(formData.filters.state
        ? { state: Number(formData.filters.state) }
        : {}),
      ...(formData.filters.order_id
        ? { order_id: Number(formData.filters.order_id) }
        : {}),
    };

    init(requestBody);
  };

  const onMonthChange = async ({ start, end }) => {
    setDateInfo({ dateStart: start, dateEnd: end });
  };

  const getReservationCustomerInfo = (event: EventImpl) => {
    if (!event.extendedProps.customerId || !event.id) return;

    dispatch(
      getCustomerById({
        id: event.extendedProps.customerId,
        reservation_id: Number(event.id),
      })
    );
  };

  function formatDateToLocaleString(date) {
    if (!date) return "";
    return format(new Date(date), "dd MMMM yyyy HH:mm:ss");
  }

  const renderDialogContent = useCallback(
    (eventInfo: EventImpl | null) => {
      const roomCount = eventInfo?.extendedProps?.roomCount;
      const mealType = eventInfo?.extendedProps?.mealType;

      return (
        <>
          <Box display="inherit">
            <Box sx={{ display: "flex", justifyContent: "space-between" }}>
              <BasicTypography title="Reservation" variant="h5" />
              <ReservationState state={eventInfo?.extendedProps?.state} />
            </Box>
            <Box sx={{ "& a": { color: "var(--mui-palette-neutral-900)" } }}>
              <ValueLabel
                label={"Code"}
                value={` ${eventInfo?.extendedProps?.code}`}
              />
              <ValueLabel
                label={"Check In"}
                value={` ${formatDateToLocaleString(
                  eventInfo?.extendedProps?.startDate
                )} 
             `}
              />
              <ValueLabel
                label={"Check Out"}
                value={`
               ${
                 eventInfo?.end
                   ? formatDateToLocaleString(eventInfo?.extendedProps?.endDate)
                   : formatDateToLocaleString(
                       eventInfo?.extendedProps?.startDate
                     )
               }`}
              />
              <ValueLabel
                label={"Property name"}
                value={
                  <a
                    href={`/property/${eventInfo?.extendedProps?.propertyId}`}
                    target="_blank"
                  >
                    {eventInfo?.extendedProps?.propertyName}
                  </a>
                }
              />
              <ValueLabel
                label={"Unit name"}
                value={
                  <a
                    href={`/unitDetail/${eventInfo?.extendedProps?.unitId}`}
                    target="_blank"
                  >
                    {eventInfo?.title}
                  </a>
                }
              />
              {roomCount && (
                <ValueLabel label={"Room count"} value={roomCount} />
              )}
              {mealType && (
                <ValueLabel
                  label={"Meal type"}
                  value={mealTypeNames?.[mealType]}
                />
              )}
              <ValueLabel
                label={"Amount"}
                value={`${formatNumberToDecimal(
                  eventInfo?.extendedProps?.amount
                )} ${eventInfo?.extendedProps?.currency}`}
              />
              <ValueLabel
                label={"Note"}
                value={eventInfo?.extendedProps?.note}
              />
              <Box sx={{ display: "flex", gap: 1, alignItems: "center" }}>
                {eventInfo?.extendedProps?.order_ids.map((i) => {
                  return (
                    <ValueLabel
                      label={"Order Id"}
                      value={
                        <a href={`/order/${i}`} target="_blank">
                          {i}
                        </a>
                      }
                    />
                  );
                })}
              </Box>
            </Box>
          </Box>
          <Box>
            <BasicTypography title="Customer" variant="h5" />
            <ValueLabel
              label={"Full name"}
              value={`${customerInfo?.info?.firstname} ${customerInfo?.info?.lastname}`}
            />

            {customerInfo?.contacts
              ? customerInfo?.contacts.map((contact) => {
                  return (
                    <Box mt={1} key={contact.id}>
                      <ValueLabel
                        label={ECustomerContactType[contact?.contactType]}
                        value={""}
                      />
                      <Chip label={contact?.contactVal} />
                    </Box>
                  );
                })
              : ""}
          </Box>
          {eventInfo?.extendedProps?.roommates?.length ? (
            <Box>
              <BasicTypography title="Roommates" variant="h5" />
              {eventInfo?.extendedProps?.roommates.map(
                (roommate: IReservationRoommate, index) => {
                  return (
                    <Box
                      mt={1}
                      key={roommate.id}
                      sx={{ display: "flex", "& div": { pr: 4 } }}
                    >
                      <BasicTypography
                        title={`${index + 1}`}
                        sx={{ fontSize: "0.75rem", py: 1, pr: 1 }}
                      />
                      <ValueLabel
                        label={"Full name"}
                        value={`${roommate?.firstName} ${roommate?.lastName}`}
                      />
                      <ValueLabel
                        label={"Document number"}
                        value={roommate?.document_number}
                      />
                      <ValueLabel
                        label={"Type"}
                        value={ERoommateType[roommate?.type]}
                      />
                    </Box>
                  );
                }
              )}
            </Box>
          ) : (
            ""
          )}
          <Box></Box>
        </>
      );
    },
    [customerInfo]
  );

  const init = useCallback(
    async (requestBody) => {
      const { meta, payload } = await dispatch(
        getReservations({ filters: { ...requestBody } })
      );
      if (meta.requestStatus !== ERequestStatus.FULFILLED) {
        return;
      }
      const formattedPayload: EventSourceInput = (
        payload as IReservation[]
      ).map((reservation) => {
        const colorIndex = Math.floor(Math.random() * eventColors.length);
        const external_data = reservation?.external_data
          ? JSON.parse(reservation.external_data || "")
          : "";
        return {
          id: reservation.id.toString(),
          title: reservation.unitName ?? external_data?.unit_name,
          start: reservation.from_date,
          end: reservation.to_date,
          color: eventColors[colorIndex],
          textColor: "var(--mui-palette-common-black)",

          extendedProps: {
            note: reservation.note,
            order_ids: reservation.orders.map((o) => o.order_id),
            propertyName:
              reservation.propertyName ?? external_data?.property_name,
            unitId: reservation.unitId,
            propertyId: reservation.propertyId,
            customerId: reservation.customer_id,
            state: reservation.state,
            amount: reservation?.amount || "",
            currency: reservation?.currency,
            startDate: reservation?.from_date,
            endDate: reservation?.to_date,
            roomCount: reservation?.room_count,
            code: reservation?.code,
            roommates: reservation?.roommates || [],
            mealType: reservation?.meal_type,
          },
        };
      });
      const updatedReservationData = formattedPayload?.length
        ? formattedPayload
        : undefined;

      setReservations(updatedReservationData);
    },
    [dispatch]
  );

  const resetFilters = useCallback(() => {
    reset({ filters: { property: null, state: null, order_id: null } });

    init({ dateStart: dateInfo.dateStart, dateEnd: dateInfo.dateEnd });
  }, [dateInfo.dateEnd, dateInfo.dateStart, reset]);

  useEffect(() => {
    init(dateDefaultValues);
  }, [init]);

  return (
    <FormProvider {...methods}>
      <Box
        sx={{
          display: "flex",
          alignItems: { md: "center" },
          justifyContent: "space-between",
          mb: 2,
          flexDirection: { xs: "column", md: "row" },
        }}
      >
        <BasicTypography
          title="Reservations"
          sx={{ mb: 2, textAlign: "center" }}
          variant="h5"
        />

        <Box
          sx={{
            display: "flex",
            gap: 2,
            ml: 1,
            flexDirection: { xs: "column", sm: "row" },
          }}
        >
          <Grid
            container
            spacing={2}
            sx={{
              display: "flex",
              flexDirection: { xs: "row" },
              justifyContent: "flex-end",
            }}
          >
            <Grid>
              {hasPermission(EPermissions.DownloadReservationReport) && (
                <ButtonLoader
                  isLoading={false}
                  variant="outlined"
                  type="submit"
                  onClick={onReservationReportDownload}
                  startIcon={<GetApp />}
                >
                  <BasicTypography
                    title="Get report"
                    variant="caption"
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      whiteSpace: "nowrap",
                    }}
                  />
                </ButtonLoader>
              )}
            </Grid>
            <Grid>
              {hasPermission(EPermissions.CheckUnitAvailability) && (
                <ButtonLoader
                  isLoading={false}
                  variant="outlined"
                  type="submit"
                  onClick={() => {
                    setCheckAvailabilityModalOpen(true);
                  }}
                >
                  <BasicTypography
                    title="Check availability"
                    variant="caption"
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      whiteSpace: "nowrap",
                    }}
                  />
                </ButtonLoader>
              )}
            </Grid>
            <Grid>
              <AdvancedFiltersView
                open={open}
                setOpen={setOpen}
                applyFilters={applyFilters}
                resetFilters={resetFilters}
              >
                <>
                  <BasicAutocomplete<IProperty>
                    name="filters.property"
                    defaultValue={[]}
                    inputLabel={"Property"}
                    optionLabel="name"
                    options={propertiesList || []}
                    size="small"
                    async
                    fetchFn={fetchProperties}
                  />
                  <InputField
                    name="filters.order_id"
                    label="Order Id"
                    type="number"
                    rules={{ ...requiredCharacterLength }}
                  />
                  <BasicSelect
                    size="small"
                    name="filters.state"
                    label="State"
                    options={reservationStateList}
                    defaultValue=""
                  />
                </>
              </AdvancedFiltersView>
            </Grid>
          </Grid>

          <SharedDialog
            open={isCheckAvailabilityModalOpen}
            setOpen={setCheckAvailabilityModalOpen}
            textConfig={{ title: "Reservation" }}
            hasActions={false}
          >
            <CheckAvailability setModalOpen={setCheckAvailabilityModalOpen} />
          </SharedDialog>
        </Box>
      </Box>

      <Calendar
        events={reservations}
        ref={calendarRef}
        renderDialogContent={renderDialogContent}
        dateEnd={calendarMax}
        dateStart={dateDefaultValues.dateStart}
        eventClickCb={getReservationCustomerInfo}
        onDateChange={onMonthChange}
      />
    </FormProvider>
  );
};

export default Reservation;
