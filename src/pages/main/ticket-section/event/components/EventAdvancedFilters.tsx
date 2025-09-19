import BasicSelect from "shared/ui/Select";
import InputField from "shared/ui/TextInput";
import { eventStateList, eventTypes } from "../data/constants";
import { Box } from "@mui/material";

const EventAdvancedFilter = () => {
  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        gap: 2,
        "& .MuiFormControl-root": {
          "& .MuiTextField-root": {
            "& input": {
              width: "100%",
            },
          },
        },
      }}
    >
      <InputField
        size="small"
        name="filters.search"
        label={"search"}
        requireFormatValidation={false}
      />
      <BasicSelect
        size="small"
        name="filters.type"
        label={"Type"}
        defaultValue=""
        options={eventTypes}
      />
      <BasicSelect
        size="small"
        name="filters.state"
        label={"state"}
        options={eventStateList}
        defaultValue=""
      />
    </Box>
  );
};

export default EventAdvancedFilter;
