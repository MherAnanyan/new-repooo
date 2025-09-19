import { ECurrencies, EEventType, EPerformanceState } from "store/enums";
import { IEvent, IExternalEvent, ITicketTypes } from "./event";

export interface IPerformanceInitialState {
  performances: IPerformance[];
}

export interface IPerformanceBase {
  id: number;
  start_date: string;
  end_date: string;
  ticket_count: number;
  terminal: number;
  currency: ECurrencies;
  ticket_types: ITicketTypes[];
}

export interface IExternalPerformance {
  id: number;
  start_date: string;
  end_date: string | null;
  sold_data: unknown | null;
  state: number;
  external_performance_id: number;
  performance_key: string;
  external_event: IExternalEvent;
}

export interface IUpdatePerformanceState {
  id: number;
  state: EPerformanceState;
}

export interface IPerformance extends IPerformanceBase {
  event: IEvent;
  performance_key: string;
  event_name: string;
  is_date_open: boolean;
}

export interface IPerformanceGridRes extends IPerformanceBase {
  performance_event_id: number;
  performance_event_type: EEventType;
  event_name: string;
  state: EPerformanceState;
}

export interface IAddPerformance {
  start_date: string;
  end_date: string;
  is_date_open?: boolean;
  event_id: number;
  terminal?: number;
  ticket_types?: ITicketTypes[];
}

export interface IUpdatePerformance {
  id: number;
  formData: {
    is_date_open: boolean;
    start_date: string;
    end_date: string;
    terminal?: number;
    ticket_types?: ITicketTypes[];
  };
}

export interface IDuplicatePerformance {
  performance_id: number;
  start_date: string;
  end_date: string;
}
