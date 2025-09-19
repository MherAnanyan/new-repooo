import { IColumn } from "shared/ui/DataTable/constants";
import { ISight } from "store/interface/sight";

export const columns: IColumn<ISight>[] = [
  {
    label: "ID",
    field: "id",
  },
  {
    label: "Name",
    field: "name",
  },
  {
    label: "Description",
    field: "description",
  },
  {
    label: "Latitude",
    field: "lat",
  },
  {
    label: "Longitude",
    field: "lng",
  },
  {
    label: "City",
    field: "city",
    layout: (record: ISight) => {
      return <div>{record?.city?.name}</div>;
    },
  },
];
