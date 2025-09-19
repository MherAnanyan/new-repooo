import { convertDateToString } from "shared/helpers";
import { IColumn } from "shared/ui/DataTable/constants";
import { ECustomerGender, ECustomerRegisteredState } from "store/enums";
import { ICustomer } from "store/interface/customer";
import { TableState } from "shared/components/tableState";
import { format } from "date-fns";
import { BasicTypography } from "shared/ui/Typography";
//TODO
export const columns: IColumn<ICustomer>[] = [
  {
    label: "ID",
    field: "id",
    sortable: true,
  },
  {
    label: "Full name",
    layout(row: ICustomer) {
      return `${row?.info?.firstname} ${row?.info?.lastname}`;
    },
  },
  {
    label: "Contact",
    layout(row: ICustomer) {
      return (
        <div>
          {row?.contacts?.map((i) => {
            return <div key={i.id}>{i.contactVal}</div>;
          })}
        </div>
      );
    },
  },
  {
    label: "Groups",
    layout(row: ICustomer) {
      return (
        <div>
          {row?.groups?.map((i) => {
            return <div key={i.id}>{i.title}</div>;
          })}
        </div>
      );
    },
  },
  {
    label: "Registered state",
    layout(row: ICustomer) {
      if (row.registered_state) {
        return (
          <BasicTypography
            title={ECustomerRegisteredState[row.registered_state]}
          />
        );
      }
      return <div />;
    },
  },
  {
    label: "State",
    layout(row: ICustomer) {
      if (row.state) {
        return <TableState state={row?.state} />;
      }
      return <div />;
    },
  },
  {
    label: "Created date",
    field: "createdDate",
    layout: (record: ICustomer) => {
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
    layout: (record: ICustomer) => {
      if (record?.updatedDate) {
        const date = convertDateToString(record?.updatedDate);
        return <div>{date}</div>;
      }
      return <div />;
    },
  },
];

export const shortDataColumns: IColumn<ICustomer>[] = [
  {
    label: "Full name",
    layout(row: ICustomer) {
      return (
        <BasicTypography
          title={`${row?.info?.firstname} ${row?.info?.lastname}`}
        />
      );
    },
  },
  {
    label: "Gender",
    layout(row: ICustomer) {
      if (row.info?.gender) {
        return <BasicTypography title={ECustomerGender[row?.info?.gender]} />;
      }
      return <div />;
    },
  },
  {
    label: "Birth Date",
    field: "birthDate",
    layout: (record: ICustomer) => {
      if (record.info?.birthDate) {
        const date = format(new Date(record?.info?.birthDate), "yyyy-MM-dd");
        return <div>{date}</div>;
      }
      return <div />;
    },
  },
];
