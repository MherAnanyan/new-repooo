import { convertDateToString } from "shared/helpers";
import { IColumn } from "shared/ui/DataTable/constants";
import { IEventGridRes } from "store/interface/event";
import { EventState } from "../components/EventState";
import { eventTypes } from "./constants";
import { Typography } from "@mui/material";

export const columns: IColumn<IEventGridRes>[] = [
  {
    label: "ID",
    field: "id",
  },
  {
    label: "Title",
    field: "title",
  },
  {
    label: "Event Type",
    field: "event_type",
    layout(record: IEventGridRes) {
      const event_type = eventTypes.find((i) => i.id === record.event_type);
      return <Typography>{event_type?.name}</Typography>;
    },
  },
  {
    label: "Duration",
    field: "duration",
    layout(record: IEventGridRes) {
      return <Typography>{record?.duration} m.</Typography>;
    },
  },
  {
    label: "Priority",
    field: "priority",
  },
  {
    label: "State",
    field: "state",
    layout(record: IEventGridRes) {
      return <EventState state={record?.state} />;
    },
  },

  {
    label: "Created date",
    field: "createdDate",
    layout: (record: IEventGridRes) => {
      if (record?.createdDate) {
        const date = convertDateToString(record?.createdDate);
        return <div>{date}</div>;
      }
      return <div />;
    },
  },
  {
    label: "Updated date",
    field: "updatedDate",
    layout: (record: IEventGridRes) => {
      if (record?.updatedDate) {
        const date = convertDateToString(record?.updatedDate);
        return <div>{date}</div>;
      }

      return <div />;
    },
  },
];
