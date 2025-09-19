import { EPropertyCategory } from "pages/main/booking/property/enum";
import { IColumn } from "shared/ui/DataTable/constants";
import { IUnitCategory } from "store/interface/unitCategory";

export const columns: IColumn<IUnitCategory>[] = [
  {
    label: "ID",
    field: "id",
  },
  {
    label: "Name",
    field: "name",
  },
  {
    label: "Property category",
    field: "property_category",
    layout: (record: IUnitCategory) => {
      return <div>{EPropertyCategory[record.property_category]}</div>;
    },
  },
];
