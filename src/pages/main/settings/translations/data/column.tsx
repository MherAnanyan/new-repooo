import { IColumn } from "shared/ui/DataTable/constants";
import { ITranslation } from "store/interface/common";

export const columns: IColumn<ITranslation>[] = [
  {
    label: "Key",
    field: "key",
  },
];
