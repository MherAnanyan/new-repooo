import { TableState } from "shared/components/tableState";
import { convertDateToString } from "shared/helpers";
import { IColumn } from "shared/ui/DataTable/constants";
import { IOrganization } from "store/interface/organization";

export const columns: IColumn<IOrganization>[] = [
  {
    label: "ID",
    field: "id",
  },
  {
    label: "Name",
    field: "name",
  },
  {
    label: "Manager",
    field: "manager",
  },

  {
    label: "Bank Account Number",
    field: "bankAccountNumber",
  },
  {
    label: "State",
    field: "state",
    layout: (record: IOrganization) => {
      return <TableState state={record?.state} />;
    },
  },
  {
    label: "Created date",
    field: "createdDate",
    layout: (record: IOrganization) => {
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
    layout: (record: IOrganization) => {
      if (record?.updatedDate) {
        const date = convertDateToString(record?.updatedDate);
        return <div>{date}</div>;
      }

      return <div />;
    },
  },
];
