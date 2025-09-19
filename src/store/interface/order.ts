import {
  ECustomerContactType,
  EOrderState,
  EPaymentMethod,
  EProductType,
} from "store/enums";
import { IDiscount } from "./discount";

export interface IOrderInitialState {
  orderHealthy: boolean;
}

export interface IOrder {
  id: number;
  customer_id: number;
  state: EOrderState;
  phone: string;
  email: string;
  amount: string;
  customer_name?: string;
  gift_card_used_amount: string;
  gift_card_code: string;
  gift_card: {
    id: number;
  };
  currency: string;
  created_at: string;
  updated_at: string;
  transaction: ITransaction;
  product_code: string;
  product_type: EProductType;
  discounts?: IDiscount[];
  discounted_amount: string;
}

export interface ITransaction {
  id: number;
  state: number;
  payment_method: EPaymentMethod;
  external_transaction_response: string;
  external_transaction_id: string;
  createdDate: string;
  updatedDate: string;
  transaction_date: string;
}

export interface IAddOrder {
  customer_id: number;
  contact: string;
  contact_type: ECustomerContactType;
  total_amount: string;
  currency: string;
  products: number[];
  payment_method: number;
}
