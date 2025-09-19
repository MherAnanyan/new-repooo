import { IColumn } from "shared/ui/DataTable/constants";
import { ICountry } from "store/interface/country";

export const columns: IColumn<ICountry>[] = [
  {
    label: "ID",
    field: "id",
  },
  {
    label: "Name",
    field: "name",
  },
  {
    label: "Code",
    field: "code",
  },
];
