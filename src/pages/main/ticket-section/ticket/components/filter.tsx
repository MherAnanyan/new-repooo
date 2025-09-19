import { Box } from "@mui/material";
import { subWeeks } from "date-fns";
import BasicDateTimePicker from "shared/ui/DateTimePicker";
import BasicSelect from "shared/ui/Select";
import InputField from "shared/ui/TextInput";
import { ETicketState } from "store/enums";
import EventLocationsInputs from "../../performance/components/EventLocationsInputs";
import ExternalEventInput from "../../performance/components/ExternalEventInput";

export const ticketStateArray = Object.entries(ETicketState)
  .filter(([, value]) => !isNaN(Number(value))) // Filter out reverse mapping keys
  .map(([key, value]) => ({
    id: Number(value),
    name: key,
  }));

const Filter = () => {
  return (
    <Box
      gap={3}
      flexDirection={"column"}
      width={"100%"}
      display={"flex"}
      sx={{
        "& .MuiTextField-root": {
          "& input": {
            width: "100%!important",
          },
        },
      }}
    >
      <EventLocationsInputs
        event_name="event_obj"
        hasFilters
        location_name="additional.location"
      />
      <ExternalEventInput />
      <InputField
        placeholder="email_or_phone"
        size="small"
        name="filters.search"
        label={"search_by_contact"}
        requireFormatValidation={false}
      />
      <InputField
        placeholder=""
        size="small"
        type="number"
        name="filters.order_id"
        label={"order id"}
      />
      <InputField
        placeholder=""
        size="small"
        type="number"
        name="filters.transaction_id"
        label={"transaction"}
      />
      <BasicDateTimePicker
        name="filters.start_date"
        label="Start"
        defaultValue={subWeeks(new Date(), 2)}
        disableTyping
      />
      <BasicDateTimePicker name="filters.end_date" label="End" disableTyping />
      <BasicSelect
        size="small"
        name="filters.state"
        label={"state"}
        options={ticketStateArray}
        defaultValue=""
        clearable
      />
      <Box display={"flex"} gap={2}>
        <InputField
          size="small"
          name="filters.amount_min"
          label={"min amount"}
          type="number"
          requireFormatValidation={false}
        />
        <InputField
          size="small"
          name="filters.amount_max"
          label={"max amount"}
          type="number"
          requireFormatValidation={false}
        />
      </Box>
    </Box>
  );
};

export default Filter;
