import { IColumn } from "shared/ui/DataTable/constants";
import { ICity } from "store/interface/city";

export const columns: IColumn<ICity>[] = [
  {
    label: "ID",
    field: "id",
  },
  {
    label: "Name",
    field: "name",
  },
  {
    label: "Country",
    field: "country",
    layout: (record: ICity) => {
      return <div>{record?.c_code?.name}</div>;
    },
  },
];
