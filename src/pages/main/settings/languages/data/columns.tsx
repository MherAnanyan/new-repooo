import { IColumn } from "shared/ui/DataTable/constants";
import { ILanguage } from "store/interface/common";

export const columns: IColumn<ILanguage>[] = [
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
