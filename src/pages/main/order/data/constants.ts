import { EOrderState, EPaymentMethod } from "store/enums";

const orderStateList = [
  { id: EOrderState.Canceled, name: "Canceled" },
  { id: EOrderState.Created, name: "Created" },
  { id: EOrderState.Completed, name: "Completed" },
  { id: EOrderState.Processing, name: "Processing" },
  { id: EOrderState.Expired, name: "Expired" },
];

const paymentMethodList = [
  { id: EPaymentMethod.ARCA_CARD, name: "ARCA" },
  { id: EPaymentMethod.FASTSHIFT, name: "FAST SHIFT" },
  { id: EPaymentMethod.BIND_CARD, name: "ARCA BIND CARD" },
  { id: EPaymentMethod.GIFT_CARD, name: "GIFT CARD" },
];

export { orderStateList, paymentMethodList };
