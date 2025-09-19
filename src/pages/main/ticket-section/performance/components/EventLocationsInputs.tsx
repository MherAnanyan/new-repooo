import { useCallback, useEffect } from "react";
import { useFormContext } from "react-hook-form";
import { useSelector } from "react-redux";
import { requiredRules } from "shared/helpers/validators";
import { useAsyncDispatch } from "shared/hooks/useAsyncDispatch";
import BasicAutocomplete from "shared/ui/AutoComplete";
import {
  getAllEvents,
  getEventById,
  selectAllEvents,
} from "store/slices/event";

interface IProps {
  disabled?: boolean;
  event_name?: string;
  location_name?: string;
  hasFilters?: boolean;
  organization_id?: number | null;
  fetchEvent?: boolean;
  setTicketTypes?: boolean;
}

const EventLocationsInputs = ({
  disabled = false,
  event_name = "event",
  hasFilters = false,
  fetchEvent = false,
  organization_id = null,
  setTicketTypes = true,
}: IProps) => {
  const events = useSelector(selectAllEvents);
  const dispatch = useAsyncDispatch();
  const methods = useFormContext();

  const { setValue, getValues } = methods;

  const fetchEventById = useCallback(
    async (eventId) => {
      if (eventId && fetchEvent) {
        setValue("isPriceCustomizeMode", false);
        const res = await dispatch(getEventById(eventId));
        if (setTicketTypes) {
          setValue("ticketTypes", res?.payload?.ticket_types);
        }
      }
    },
    [dispatch, fetchEvent, setValue, setTicketTypes]
  );

  const onEventSelect = async (val) => {
    const eventId = val?.id;
    fetchEventById(val?.id);
    setValue("event_type", val.event_type);
    if (hasFilters) {
      setValue("filters.event_id", eventId);
    }
  };

  const fetchEvents = useCallback(
    async (query?: string) => {
      const params = {
        ...(query ? { search: query } : {}),
        ...(organization_id ? { organization_id } : {}),
      };

      await dispatch(getAllEvents(params));
    },
    [dispatch, organization_id]
  );
  const init = useCallback(() => {
    const eventId = getValues("event")?.id;

    fetchEventById(eventId);
  }, [fetchEventById, getValues]);

  const handleFocus = () => {
    if (organization_id) {
      fetchEvents();
    }
  };

  useEffect(() => {
    init();
  }, [init]);

  return (
    <>
      <BasicAutocomplete
        size="small"
        name={event_name}
        inputLabel="Event"
        onFocus={handleFocus}
        rules={hasFilters ? {} : requiredRules}
        placeholder="Type min 3 characters"
        optionLabel="name"
        options={events}
        disabled={disabled}
        defaultValue={[]}
        async
        fetchFn={fetchEvents}
        onChangeCB={onEventSelect}
      />
    </>
  );
};

export default EventLocationsInputs;
