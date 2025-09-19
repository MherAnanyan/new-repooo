import { IColumn } from "shared/ui/DataTable/constants";
import { IEventOrganizationGridRes } from "store/interface/event";
import { EventState } from "../../event/components/EventState";
import { convertDateToString } from "shared/helpers";

export const columns: IColumn<IEventOrganizationGridRes>[] = [
  {
    label: "ID",
    field: "id",
  },
  {
    label: "Name",
    field: "name",
  },
  {
    label: "Account Number",
    field: "bankAccountNumber",
  },
  {
    label: "State",
    field: "state",
    layout(record: IEventOrganizationGridRes) {
      return <EventState state={record?.state} />;
    },
  },

  {
    label: "Created date",
    field: "createdDate",
    layout: (record: IEventOrganizationGridRes) => {
      if (record?.created_at) {
        const date = convertDateToString(record?.created_at);
        return <div>{date}</div>;
      }
      return <div />;
    },
  },
  {
    label: "Updated date",
    field: "updatedDate",
    layout: (record: IEventOrganizationGridRes) => {
      if (record?.updated_at) {
        const date = convertDateToString(record?.updated_at);
        return <div>{date}</div>;
      }

      return <div />;
    },
  },
];
