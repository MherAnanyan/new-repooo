import BasicDateTimePicker from "shared/ui/DateTimePicker";
import EventLocationsInputs from "../../performance/components/EventLocationsInputs";
import { subWeeks } from "date-fns";
import { Box, Typography } from "@mui/material";
import ButtonLoader from "shared/ui/ButtonLoader";
import { FormProvider, useForm } from "react-hook-form";
import { useAsyncDispatch } from "shared/hooks/useAsyncDispatch";
import { exportExcelTickets } from "store/slices/ticket";
import { useCallback, useEffect, useState } from "react";
import { ETicketState } from "store/enums";
import useTranslation from "shared/hooks/useTranslation";
import ExternalEventInput from "../../performance/components/ExternalEventInput";

export const ticketStateArray = Object.entries(ETicketState)
  .filter(([, value]) => !isNaN(Number(value))) // Filter out reverse mapping keys
  .map(([key, value]) => ({
    id: Number(value),
    name: key,
  }));

const ExportExcel = () => {
  const { t } = useTranslation();
  const dispatch = useAsyncDispatch();
  const methods = useForm({});
  const { watch, reset } = methods;
  const [loading, setLoading] = useState(false);

  const start_date = watch("filters.start_date");
  const end_date = watch("filters.end_date");

  const handleExport = async () => {
    setLoading(true);

    const action = await dispatch(exportExcelTickets(watch("filters")));
    if (exportExcelTickets.fulfilled.match(action)) {
      const blob = new Blob([action.payload], {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      });

      const url = window.URL.createObjectURL(blob);

      const link = document.createElement("a");
      link.href = url;
      link.download = `tickets-report-${watch("filters.event_id") || "all"}.xlsx`;
      link.click();

      window.URL.revokeObjectURL(url);
    } else {
      console.error("Failed to download the file", action.payload);
    }

    setLoading(false);
  };

  const init = useCallback(() => {
    reset({
      filters: {
        start_date: subWeeks(new Date(), 1),
        end_date: new Date(),
      },
    });
  }, [reset]);

  useEffect(() => {
    init();
  }, [init]);

  return (
    <FormProvider {...methods}>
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
        <BasicDateTimePicker
          name="filters.start_date"
          label="Start"
          disableTyping
        />
        <BasicDateTimePicker
          name="filters.end_date"
          label="End"
          disableTyping
        />

        <ButtonLoader
          isLoading={loading}
          onClick={handleExport}
          disabled={!(start_date && end_date)}
        >
          <Typography>{t("export_excel")}</Typography>
        </ButtonLoader>
      </Box>
    </FormProvider>
  );
};

export default ExportExcel;
