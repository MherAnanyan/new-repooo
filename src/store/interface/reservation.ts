import { EMealType } from "pages/main/booking/property/enum";
import {
  EReservationState,
  EReservationType,
  ERoommateType,
} from "store/enums";

export interface IReservationInitialState {
  reservations: IReservation[];
  dashboardData: IReservationDashboardData[];
  booking_healthy: boolean;
}

export interface IReservationRoommate {
  document_number: string;
  firstName: string;
  id: number;
  lastName: string;
  type: ERoommateType;
}

export interface IReservation {
  id: number;
  code: string;
  from_date: string;
  to_date: string;
  note: string;
  state: EReservationState;
  createdDate: string;
  updatedDate: string;
  unitId: number;
  unitName: string;
  propertyId: number;
  propertyName: string;
  customer_id: number;
  amount: string;
  currency: string;
  room_count: number;
  type: EReservationType;
  roommates?: IReservationRoommate[];
  meal_type?: EMealType;
  discounted_amount: string;
  external_data: null | string;
  orders: {
    id: number;
    order_id: number;
  }[];
}

export interface IReservationDashboardData {
  quantity: number;
  state: EReservationState;
}

export interface IReservationFilters {
  propertyId?: number;
  dateStart?: Date;
  dateEnd?: Date;
  codes?: string[];
  order_id?: number;
  type?: EReservationType;
  unit_id?: number;
}

export interface IRoomMates {
  firstName: string;
  lastName: string;
  type: number | string;
  document_number: string;
}

export interface IReservationRequest {
  from_date: string | Date;
  to_date: string | Date;
  note: string;
  unit: number | string;
  unit_rateplan?: number | string;
  customer_id: number | null;
  roommates: IRoomMates[];
}
