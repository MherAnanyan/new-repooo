import { IColumn } from "shared/ui/DataTable/constants";
import { IBed } from "store/interface/bed";

export const columns: IColumn<IBed>[] = [
  {
    label: "ID",
    field: "id",
  },
  {
    label: "Name",
    field: "name",
    layout: (record: IBed) => {
      const CurrentLnName = record?.name;
      return <div>{CurrentLnName}</div>;
    },
  },
  {
    label: "Width",
    field: "width",
    postfix: "cm",
  },
  {
    label: "Length",
    field: "length",
    postfix: "cm",
  },
  {
    label: "Is Spited",
    field: "is_split",
    layout: (record: IBed) => {
      return <div>{record?.is_split?.toString()}</div>;
    },
  },
];
