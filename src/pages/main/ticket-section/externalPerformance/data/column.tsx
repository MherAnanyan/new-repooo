import { convertDateToString } from "shared/helpers";
import { IColumn } from "shared/ui/DataTable/constants";
import { ELocalStorage, EPerformanceState } from "store/enums";
import { IExternalPerformance } from "store/interface/performance";

export const columns: IColumn<IExternalPerformance>[] = [
  {
    label: "ID",
    field: "id",
  },
  {
    label: "Event",
    field: "event",
    layout: (record: IExternalPerformance) => {
      const lang = localStorage.getItem(ELocalStorage.Language);
      if (record?.external_event?.id) {
        return <>{record?.external_event?.name[lang || 1]}</>;
      }
      return <div />;
    },
  },

  {
    label: "State",
    field: "state",
    layout: (record: IExternalPerformance) => {
      return <>{EPerformanceState[record?.state]}</>;
    },
  },
  {
    label: "start Date",
    field: "start_date",
    layout: (record: IExternalPerformance) => {
      if (record?.start_date) {
        const date = convertDateToString(record?.start_date);
        return <div>{date}</div>;
      }
      return <div />;
    },
  },
];
