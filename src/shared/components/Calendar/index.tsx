import { LegacyRef, forwardRef, useCallback, useMemo, useState } from "react";
import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import { EventImpl } from "@fullcalendar/core/internal.js";
import {
  CustomContentGenerator,
  DatesSetArg,
  EventClickArg,
  EventContentArg,
  EventSourceInput,
} from "@fullcalendar/core/index.js";
import { Box, Typography, useMediaQuery, useTheme } from "@mui/material";
import SharedDialog from "shared/ui/Dialog";
import { truncateText } from "shared/helpers";
import "./calendar.css";
import useTranslation from "shared/hooks/useTranslation";
import { JSX } from "react";

interface IProps {
  events: EventSourceInput | undefined;
  renderDialogContent: (event: EventImpl | null) => JSX.Element;
  dateStart: Date;
  dateEnd: Date;
  eventClickCb?: (event: EventImpl) => void;
  onDateChange?: (event: DatesSetArg) => void;
}

const Calendar = forwardRef(
  (
    {
      events,
      renderDialogContent,
      dateStart,
      dateEnd,
      eventClickCb,
      onDateChange,
    }: IProps,
    ref: LegacyRef<FullCalendar> | null
  ) => {
    const { t } = useTranslation();
    const theme = useTheme();
    const isSm = useMediaQuery(theme.breakpoints.down(500));

    const [isModalOpen, setModalOpen] = useState(false);
    const [eventData, setEventData] = useState<EventImpl | null>(null);

    const validRange = useMemo(() => {
      return {
        start: dateStart,
        end: dateEnd,
      };
    }, [dateEnd, dateStart]);

    const renderEventContent: CustomContentGenerator<EventContentArg> =
      useCallback(
        (eventInfo) => {
          const title = truncateText(t(eventInfo.event?.title), 20);
          return (
            <Box className="fc-event-content">
              <Typography
                className="fc-event-title"
                sx={{ cursor: "pointer" }}
                aria-owns={isModalOpen ? "mouse-over-popover" : undefined}
                aria-haspopup="true"
              >
                {title}
              </Typography>
            </Box>
          );
        },
        [isModalOpen, t]
      );

    const closeDeleteModalCb = () => {
      setTimeout(() => {
        setEventData(null);
      }, 300);
    };

    const eventClick: ((arg: EventClickArg) => void) | undefined = ({
      event,
    }) => {
      eventClickCb?.(event);
      setEventData(event);
      setModalOpen(true);
    };

    const handleDatesSet = useCallback(
      (arg: DatesSetArg) => {
        if (arg.view.type !== "dayGridMonth") {
          return;
        }
        onDateChange?.(arg);
      },
      [onDateChange]
    );

    const currentHeaderToolbar = useMemo(() => {
      if (isSm) {
        return {
          center: "prev,next",
          left: "title",
          right: "dayGridDay",
        };
      } else {
        return {
          left: "prev,next,today",
          center: "title",
          right: "dayGridMonth,dayGridWeek,dayGridDay",
        };
      }
    }, [isSm]);

    return (
      <>
        <FullCalendar
          plugins={[dayGridPlugin]}
          headerToolbar={currentHeaderToolbar}
          ref={ref}
          defaultAllDay
          initialView="dayGridMonth"
          events={events}
          eventColor={"var(--mui-palette-primary-main)"}
          dayMaxEvents={3}
          aspectRatio={1.7}
          contentHeight={"80vh"}
          eventContent={renderEventContent}
          eventClick={eventClick}
          datesSet={handleDatesSet}
          showNonCurrentDates={false}
          fixedWeekCount={false}
          validRange={validRange}
        />
        <SharedDialog
          maxWidth={"sm"}
          open={isModalOpen}
          setOpen={setModalOpen}
          handleCloseCb={closeDeleteModalCb}
          textConfig={{
            title: "View event info",
          }}
          hasActions={false}
        >
          {renderDialogContent(eventData)}
        </SharedDialog>
      </>
    );
  }
);

export default Calendar;
