import { Box } from "@mui/material";
import { EventManagerMode, SeatsioEventManager } from "@seatsio/seatsio-react";
import { secretKey } from "pages/main/ticket-section/performance/data/constants";

const EventManager = ({
  event_key,
  mode,
}: {
  event_key: string;
  mode: EventManagerMode;
}) => {
  return (
    <Box height="90dvh">
      {event_key && (
        <SeatsioEventManager
          secretKey={secretKey}
          event={event_key}
          mode={mode}
          region="eu"
        />
      )}
    </Box>
  );
};

export default EventManager;
