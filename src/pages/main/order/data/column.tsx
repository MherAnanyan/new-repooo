import { IOrder } from "store/interface/order";
import { OrderState } from "../components/OrderState";
import { convertDateToString } from "shared/helpers";
import { paymentMethodList } from "./constants";
import { EPaymentMethod, EProductType } from "store/enums";
import { BasicTypography } from "shared/ui/Typography";
import { IReservation } from "store/interface/reservation";

export const columns = [
  { label: "Id", field: "id" },
  {
    label: "Product",
    field: "product",
    layout(record: IOrder) {
      return (
        <BasicTypography title={EProductType[record.product_type] || "NONE"} />
      );
    },
  },
  {
    label: "State",
    field: "state",
    layout(record: IOrder) {
      return <OrderState state={record?.state} />;
    },
  },

  {
    label: "Payment method",
    layout: (record: IOrder) => {
      let payment = paymentMethodList.find(
        (i) => i.id === record.transaction?.payment_method
      );
      if (Number(record?.amount) === 0) {
        payment = { id: EPaymentMethod.FREE, name: "FREE TICKET" };
      }
      return <BasicTypography title={payment?.name || "NONE"} />;
    },
  },
  {
    label: "Date",
    layout(record: IOrder) {
      return (
        <BasicTypography title={convertDateToString(record?.created_at)} />
      );
    },
  },
];

export const orderDetailsProductsColumns = [
  {
    label: "Property",
    field: "propertyName",
    layout(record: IReservation) {
      if (record?.external_data) {
        const data = JSON.parse(record?.external_data);
        return <BasicTypography>{data.property_name}</BasicTypography>;
      } else {
        return <BasicTypography>{record?.propertyName}</BasicTypography>;
      }
    },
  },
  {
    label: "Unit",
    field: "unitName",
    layout(record: IReservation) {
      if (record?.external_data) {
        const data = JSON.parse(record?.external_data);
        return <BasicTypography>{data.unit_name}</BasicTypography>;
      } else {
        return <BasicTypography>{record?.unitName}</BasicTypography>;
      }
    },
  },
  { label: "Note", field: "note" },
  { label: "Quantity", field: "room_count" },
];
