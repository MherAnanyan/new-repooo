import { ECustomerState } from "store/enums";

export const customerStateList = [
  { id: ECustomerState.Active, name: "Active" },
  { id: ECustomerState.Blocked, name: "Blocked" },
  { id: ECustomerState.Pending, name: "Pending" },
];
