import { EOrderState, EPaymentMethod } from "store/enums";
import { IExternalPerformance, IPerformanceBase } from "./performance";

export interface ITicketInitialState {
  ticketDetails: ITicket | null;
}

export interface ITicketBase {
  id: number;
  code: string;
  state: number;
  customer_id: number;
  amount: string;
  discounted_amount: string;
  seat_code: string;
  seat_code_label: string;
  createdDate: string;
  updatedDate: string;
}

export interface ITicketPerformance extends IPerformanceBase {
  event_name: string;
  performance_event_id: number;
}

export interface ITicketGridResponseItem extends ITicketBase {
  performance: ITicketPerformance;
  external_performance: IExternalPerformance | null;
}

export interface ITicket extends ITicketGridResponseItem {
  orders: {
    id: number;
    order_id: number;
  }[];
  order_info: {
    email: string;
    id: number;
    payment_method: EPaymentMethod;
    phone: string;
    state: EOrderState;
    transaction_id: number;
  };
}

export interface ITicketCheckResponse {
  state: number;
  title: string;
  amount: string;
  seat_code: string;
}
