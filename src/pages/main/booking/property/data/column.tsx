import { IColumn } from "shared/ui/DataTable/constants";
import { IProperty } from "store/interface/property";
import { EPropertyCategory } from "../enum";
import { convertDateToString } from "shared/helpers";
import { PropertyState } from "../components/PropertyState";

export const columns: IColumn<IProperty>[] = [
  {
    label: "ID",
    field: "id",
  },
  {
    label: "Name",
    field: "name",
  },
  {
    label: "Email",
    field: "email",
  },
  {
    label: "Phone",
    field: "phone",
  },
  {
    label: "State",
    field: "state",
    layout: (record: IProperty) => {
      return <PropertyState state={record?.state} />;
    },
  },
  {
    label: "Rating",
    field: "avg_rating",
  },
  {
    label: "Category",
    field: "state",
    layout: (record: IProperty) => {
      return <div>{EPropertyCategory[record?.property_category]}</div>;
    },
  },
  {
    label: "Created date",
    field: "createdDate",
    layout: (record: IProperty) => {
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
    layout: (record: IProperty) => {
      if (record?.updatedDate) {
        const date = convertDateToString(record?.updatedDate);
        return <div>{date}</div>;
      }

      return <div />;
    },
  },
];
