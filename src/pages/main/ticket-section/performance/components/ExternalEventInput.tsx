import { useCallback } from "react";
import { useFormContext } from "react-hook-form";
import { useSelector } from "react-redux";
import { useAsyncDispatch } from "shared/hooks/useAsyncDispatch";
import BasicAutocomplete from "shared/ui/AutoComplete";
import {
  getAllExternalEvents,
  selectAllExternalEvents,
} from "store/slices/event";

interface IProps {
  disabled?: boolean;
  event_name?: string;
}

const ExternalEventInput = ({
  disabled = false,
  event_name = "external_event",
}: IProps) => {
  const events = useSelector(selectAllExternalEvents);
  const dispatch = useAsyncDispatch();

  const methods = useFormContext();

  const { setValue, getValues } = methods;

  const fetchEvents = useCallback(
    async (query?: string) => {
      const body = {
        ...(query ? { search: query } : {}),
        source: getValues("filters.source"), // ETicketSource.FASTTICKET
      };

      await dispatch(getAllExternalEvents(body));
    },
    [dispatch, getValues]
  );

  const onEventSelect = async (val) => {
    const eventId = val?.id;
    setValue("filters.external_event_id", eventId);
  };

  const handleFocus = () => {
    fetchEvents();
  };

  return (
    <>
      <BasicAutocomplete
        size="small"
        name={event_name}
        inputLabel="External Event"
        onFocus={handleFocus}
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

export default ExternalEventInput;
