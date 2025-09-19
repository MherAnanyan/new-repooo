import { convertDateToString } from "shared/helpers";
import { IRole } from "store/interface/role";

export const columns = [
  { label: "Id", field: "id" },
  {
    label: "Name",
    field: "name",
    flex: 1,
  },
  {
    label: "Created date",
    field: "createdDate",
    layout: (record: IRole) => {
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
    layout: (record: IRole) => {
      if (record?.updatedDate) {
        const date = convertDateToString(record?.updatedDate);
        return <div>{date}</div>;
      }

      return <div />;
    },
  },
];
