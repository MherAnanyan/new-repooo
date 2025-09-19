import { IColumn } from "shared/ui/DataTable/constants";
import { ISpecification } from "store/interface/specification";

export const columns: IColumn<ISpecification>[] = [
  {
    label: "ID",
    field: "id",
  },
  {
    label: "Name",
    field: "name",
  },
];
