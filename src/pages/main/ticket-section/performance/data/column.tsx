import { Typography } from "@mui/material";
import { convertDateToString } from "shared/helpers";
import { IColumn } from "shared/ui/DataTable/constants";
import { EEventType, EPerformanceState } from "store/enums";
import { IPerformanceGridRes } from "store/interface/performance";

export const columns: IColumn<IPerformanceGridRes>[] = [
  {
    label: "ID",
    field: "id",
  },
  {
    label: "Event Name",
    field: "event_name",
  },
  {
    label: "Terminal",
    field: "terminal",
  },
  {
    label: "State",
    field: "state",
    layout: (record: IPerformanceGridRes) => {
      return <Typography>{EPerformanceState[record.state]}</Typography>;
    },
  },
  {
    label: "Event Type",
    field: "performance_event_type",
    layout: (record: IPerformanceGridRes) => {
      return (
        <Typography>{EEventType[record.performance_event_type]}</Typography>
      );
    },
  },
  {
    label: "Start date",
    field: "start_date",
    layout: (record: IPerformanceGridRes) => {
      if (record?.start_date) {
        const date = convertDateToString(record?.start_date);
        return <div>{date}</div>;
      }
      return <div />;
    },
  },
];
