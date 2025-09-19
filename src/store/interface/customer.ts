import {
  ECustomerContactType,
  ECustomerGender,
  ECustomerRegisteredState,
  ECustomerState,
} from "store/enums";
import { ICustomerGroup } from "./customerGroup";

export interface ICustomerInitialState {
  customerInfo: ICustomer | null;
  customerFullInfo?: ICustomerAutocompleteInfo[] | [];
  customerByIds?: ICustomerByIds[];
  dashboardData?: ICustomerDashboardData[];
  customer_healthy: boolean;
  ticket_sold_info: null | unknown;
}

export interface ICustomer {
  id: number;
  state?: ECustomerState;
  registered_state?: ECustomerRegisteredState;
  createdDate?: string;
  updatedDate?: string;
  info?: ICustomerInfo;
  settings?: ICustomerSetting;
  groups?: ICustomerGroup[];
  contacts?: ICustomerContact[];
}

interface ICustomerInfo {
  firstname: string;
  lastname: string;
  gender: ECustomerGender;
  birthDate: string;
}

interface ICustomerSetting {
  sms_notif: boolean;
  email_notif: boolean;
}

interface ICustomerContact {
  id: number;
  contactType: ECustomerContactType;
  contactVal: string;
}

export interface IAddCustomer {
  title: string;
}

export interface IAssignCustomer {
  groupId: number;
  customerIds: number[];
}

export interface ICustomerAutocompleteInfo {
  id: number;
  state: number;
  registered_state: number;
  createdDate: string;
  updatedDate: string;
  fullName: string;
  contacts: ICustomerContacts[];
}

export interface ICustomerDashboardData {
  state: ECustomerState;
  quantity: number;
}

export interface ICustomerContacts {
  id: number;
  contactType: number;
  contactVal: string | number;
}

export interface ICustomerByIds {
  id: number;
  state: number;
  registered_state: number;
  createdDate: string;
  updatedDate: string;
  fullName: string;
}

export interface IUpdateCustomerInfoFromAdminPanel {
  firstname: string;
  lastname: string;
  email: string;
  phone: string;
  customer_id: number;
  state: ECustomerState;
}
