import {
  EConditionType,
  ECouponType,
  EDiscountConditionType,
  EDiscountType,
  EProductType,
} from "store/enums";

export const discountTypesList = [
  {
    id: EDiscountType.Automatic,
    name: "Automatic",
  },
  {
    id: EDiscountType.Manual,
    name: "Manual",
  },
  {
    id: EDiscountType.Loyalty,
    name: "Loyalty",
  },
];

export const couponTypeOptions = [
  {
    value: ECouponType.Fixed,
    label: "Fixed",
  },
  {
    value: ECouponType.Percentage,
    label: "Percentage",
  },
];

export enum EConditionMatchOption {
  All = "1",
  Any = "2",
}

export const conditionMatchOptions = [
  {
    value: "1",
    label: "All conditions match",
  },
  {
    value: "2",
    label: "Any condition matches",
  },
];

export const conditionOptions = [
  {
    id: EDiscountConditionType.SubTotal,
    name: "Subtotal",
  },
  {
    id: EDiscountConditionType.Quantity,
    name: "Quantity",
  },
  {
    id: EDiscountConditionType.PaymentMethod,
    name: "Payment Method",
  },
];

export const operatorOptions = [
  {
    id: EConditionType.IsEqual,
    name: "Is Equal",
  },
  {
    id: EConditionType.IsNotEqual,
    name: "Is Not Equal",
  },
  {
    id: EConditionType.EqualsOrLess,
    name: "Equals or Less",
  },
  {
    id: EConditionType.Less,
    name: "Less",
  },
  {
    id: EConditionType.EqualsOrGreater,
    name: "Equals or Greater",
  },
  {
    id: EConditionType.Greater,
    name: "Greater",
  },
];

export const discountPartnerTypes = [
  {
    id: EProductType.Reservation,
    name: "Booking",
  },
  {
    id: EProductType.Ticket,
    name: "Event",
  },
];
