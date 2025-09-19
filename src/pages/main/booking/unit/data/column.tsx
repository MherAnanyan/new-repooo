import { convertDateToString } from "shared/helpers";
import { IColumn } from "shared/ui/DataTable/constants";
import { IUnitGrid } from "store/interface/unit";
import { UnitState } from "../components/UnitState";
import { IReservation } from "store/interface/reservation";
import { BasicTypography } from "shared/ui/Typography";

export const columns: IColumn<IUnitGrid>[] = [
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
    label: "State",
    field: "state",
    layout: (record: IUnitGrid) => {
      return <UnitState state={record?.state} />;
    },
  },

  {
    label: "Available",
    field: "available_quantity",
  },
  {
    label: "Unit size",
    field: "unit_size",
    layout: (record: IUnitGrid) => {
      return (
        <BasicTypography fontSize={"0.875rem"}>
          {record.unit_size}m<sup>2</sup>
        </BasicTypography>
      );
    },
  },
  {
    label: "Adult",
    field: "guest_count_adult",
  },
  {
    label: "Child",
    field: "guest_count_child",
  },
  {
    label: "Bathroom",
    field: "bathroom_count",
  },
  {
    label: "Created date",
    field: "createdDate",
    layout: (record: IUnitGrid) => {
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
    layout: (record: IUnitGrid) => {
      if (record?.updatedDate) {
        const date = convertDateToString(record?.updatedDate);
        return <div>{date}</div>;
      }

      return <div />;
    },
  },
];

export const offlineReservationColumns: IColumn<IReservation>[] = [
  {
    label: "ID",
    field: "id",
  },
  {
    label: "Room count",
    field: "room_count",
  },
  {
    label: "Property name",
    field: "propertyName",
  },
  {
    label: "Unit name",
    field: "unitName",
  },
  {
    label: "Created date",
    field: "createdDate",
    layout: (record: IReservation) => {
      if (record?.createdDate) {
        const date = convertDateToString(record?.createdDate);
        return <div>{date}</div>;
      }
      return <div />;
    },
  },
  {
    label: "From",
    field: "from_date",
    layout: (record: IReservation) => {
      if (record?.from_date) {
        const date = convertDateToString(record?.from_date);
        return <div>{date}</div>;
      }

      return <div />;
    },
  },
  {
    label: "To",
    field: "to_date",
    layout: (record: IReservation) => {
      if (record?.to_date) {
        const date = convertDateToString(record?.to_date);
        return <div>{date}</div>;
      }

      return <div />;
    },
  },
];
