import { convertDateToString } from "shared/helpers";
import { IColumn } from "shared/ui/DataTable/constants";
import { EExternalEventState } from "store/enums";
import { IExternalEventGridRes } from "store/interface/externalEvent";

export const columns: IColumn<IExternalEventGridRes>[] = [
  {
    label: "ID",
    field: "id",
  },
  {
    label: "Title",
    field: "name",
    layout: (record: IExternalEventGridRes) => {
      if (record?.name) {
        return <div>{record?.name["1"]}</div>;
      }
      return <div />;
    },
  },

  {
    label: "State",
    field: "state",
    layout: (record: IExternalEventGridRes) => {
      return <>{EExternalEventState[record?.state]}</>;
    },
  },
  {
    label: "Priority",
    field: "priority",
  },
  {
    label: "start Date",
    field: "start_date",
    layout: (record: IExternalEventGridRes) => {
      if (record?.start_date) {
        const date = convertDateToString(record?.start_date);
        return <div>{date}</div>;
      }
      return <div />;
    },
  },
];

export const eventExternalStateList = [
  {
    id: EExternalEventState.DRAFT,
    name: "Draft",
  },
  {
    id: EExternalEventState.ACTIVE,
    name: "Active",
  },
];
