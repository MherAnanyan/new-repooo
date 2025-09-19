import { EMealType, EPropertyState } from "../enum";

export const propertyStateTypes = [
  { id: EPropertyState.Active, name: "Active" },
  { id: EPropertyState.Draft, name: "Draft" },
  { id: EPropertyState.Pending, name: "Pending" },
];

export const propertyAddEditSteps = [
  "Property entries",
  "Property information",
  "Property specifications",
  "Property facilities",
  "Property address",
];

export const mealTypeList = [
  {
    type: EMealType.BREAKFAST,
    name: "Breakfast",
    amount: "",
    included: false,
    currency: "",
  },
  {
    type: EMealType.TWO_TIME,
    name: "Two-time meal",
    amount: "",
    included: false,
    currency: "",
  },
  {
    type: EMealType.ALL_INCLUSIVE,
    name: "All-inclusive",
    amount: "",
    included: false,
    currency: "",
  },
];

export const mealTypeNames = {
  [EMealType.BREAKFAST]: "Breakfast",
  [EMealType.TWO_TIME]: "Two-time meal",
  [EMealType.ALL_INCLUSIVE]: "All-inclusive",
};
