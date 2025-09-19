import { TableState } from "shared/components/tableState";
import { convertDateToString } from "shared/helpers";
import { IColumn } from "shared/ui/DataTable/constants";
import { IUserProfile } from "store/interface/user";

export const columns: IColumn<IUserProfile>[] = [
  {
    label: "ID",
    field: "id",
    sortable: true,
  },
  {
    label: "First Name",
    field: "firstName",
    sortable: true,
  },
  {
    label: "Last Name",
    field: "lastName",
    sortable: true,
  },
  {
    label: "Email",
    field: "email",
    sortable: true,
  },
  {
    label: "Role",
    field: "roleID",
    layout: (record: IUserProfile) => {
      return <div>{record?.role?.name}</div>;
    },
  },
  {
    label: "State",
    field: "state",
    layout: (record: IUserProfile) => {
      return <TableState state={record?.state} />;
    },
  },
  {
    label: "Created date",
    field: "createdDate",
    layout: (record: IUserProfile) => {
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
    layout: (record: IUserProfile) => {
      if (record?.updatedDate) {
        const date = convertDateToString(record?.updatedDate);
        return <div>{date}</div>;
      }

      return <div />;
    },
  },
];
