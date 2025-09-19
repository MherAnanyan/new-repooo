import { convertDateToString } from "shared/helpers";
import { IColumn } from "shared/ui/DataTable/constants";
import { IFacility } from "store/interface/facility";
import { EFacilityType } from "../enum";

export const columns: IColumn<IFacility>[] = [
  {
    label: "ID",
    field: "id",
  },
  {
    label: "Name",
    field: "name",
  },
  {
    label: "Group Name",
    field: "group_name",
  },
  {
    label: "Type",
    field: "type",
    layout: (record: IFacility) => {
      return <div>{EFacilityType[record.type]}</div>;
    },
  },
  {
    label: "Created date",
    field: "createdDate",
    layout: (record: IFacility) => {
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
    layout: (record: IFacility) => {
      if (record?.updatedDate) {
        const date = convertDateToString(record?.updatedDate);
        return <div>{date}</div>;
      }

      return <div />;
    },
  },
];
