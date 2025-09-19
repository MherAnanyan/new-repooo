import { ESortDir } from "store/enums";
import { IAuthInitialState } from "./auth";
import { ICityInitialState } from "./city";
import { ICommonInitialState } from "./common";
import { ICountryInitialState } from "./country";
import { ICurrencyInitialState } from "./currency";
import { ICustomerInitialState } from "./customer";
import { ICustomerGroupInitialState } from "./customerGroup";
import { IFacilityInitialState } from "./facility";
import { IOrderInitialState } from "./order";
import { IOrganizationInitialState } from "./organization";
import { IPermissionInitialState } from "./permission";
import { IPropertyInitialState } from "./property";
import { IReservationInitialState } from "./reservation";
import { IRoleInitialState } from "./role";
import { ISightInitialState } from "./sight";
import { ISpecificationInitialState } from "./specification";
import { IUnitInitialState } from "./unit";
import { IUnitCategoryInitialState } from "./unitCategory";
import { IUserInitialState } from "./user";
import { IDiscountInitialState } from "./discount";
import { ITemplateInitialState } from "./template";
import { IBookingLogInitialState } from "./booking-log";
import { IEventInitialState } from "./event";
import { IEventLocationInitialState } from "./location";
import { IPerformanceInitialState } from "./performance";
import { IChartInitialState } from "./chart";
import { ITicketInitialState } from "./ticket";

export interface IGridResponse<T> {
  data: T[];
  pageConfig?: {
    pageNumber: number;
    pageSize: number;
  };
  totalCount: number;
  filters?: IGridFilter;
  unreadCount?: number;
}

export interface Ratings {
  min: string;
  max: string;
}
export interface IGridFilter {
  [key: string]: string | number | Ratings | number[];
}

export interface IGridRequest {
  pageNumber?: number;
  pageSize?: number;
  sorting?: {
    orderBy: string;
    dir: ESortDir;
  };
  filters?: IGridFilter;
}

export interface IStoreInitialState {
  user: IUserInitialState;
  auth: IAuthInitialState;
  common: ICommonInitialState;
  role: IRoleInitialState;
  customerGroup: ICustomerGroupInitialState;
  customer: ICustomerInitialState;
  permission: IPermissionInitialState;
  organization: IOrganizationInitialState;
  country: ICountryInitialState;
  city: ICityInitialState;
  sight: ISightInitialState;
  property: IPropertyInitialState;
  specifications: ISpecificationInitialState;
  facility: IFacilityInitialState;
  unit: IUnitInitialState;
  unitCategory: IUnitCategoryInitialState;
  currency: ICurrencyInitialState;
  reservation: IReservationInitialState;
  order: IOrderInitialState;
  discount: IDiscountInitialState;
  template: ITemplateInitialState;
  bookingLog: IBookingLogInitialState;
  event: IEventInitialState;
  location: IEventLocationInitialState;
  performance: IPerformanceInitialState;
  chart: IChartInitialState;
  ticket: ITicketInitialState;
}

export interface IBaseEntity {
  id: number;
  createdDate: string;
  updatedDate: string;
}

export interface IBaseListOption {
  id: number;
  name: string;
}
