import { IColumn } from "shared/ui/DataTable/constants";
import { ICustomerGroup } from "store/interface/customerGroup";

export const columns: IColumn<ICustomerGroup>[] = [
  {
    label: "ID",
    field: "id",
  },
  {
    label: "Title",
    field: "title",
  },
  {
    label: "Customers",
    field: "customer_count",
  },
];
