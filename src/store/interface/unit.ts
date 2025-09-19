import {
  EPropertyCategory,
  EPropertyState,
} from "pages/main/booking/property/enum";
import { IBaseEntry } from "shared/hooks/useEntries";
import { EUnitState } from "store/enums";
import { IFacilityGroup } from "./facilityGroup";
import { IPropertyMedia } from "./property";

export interface IUnitInitialState {}

export interface IUnitFacilities {
  id: number;
  name?: string;
  type: number;
}

export interface IPrice {
  id?: number;
  index?: number;
  from_date: Date;
  to_date: Date;
  priority: number;
  amount: string;
  year?: Date;
  month?: number;
}

export interface IUnit {
  id: number;
  name: string;
  reservation_id: number;
  property: number | IUnitProperty;
  unit_size: number | string;
  bathroom_count: number | string;
  inner_room_count: number | string;
  available_quantity: number;
  guest_count_adult: number | string;
  guest_count_child: number | string;
  child_max_ages?: (number | string)[] | string;
  unit_category: IUnitCategory;
  facilities: (IFacilityGroup | number | IUnitFacilities)[];
  unit_beds: IUpdateUnitBeds[];
  state: EUnitState;
  createdDate: string;
  updatedDate: string;
  lang: number | string;
  media: IPropertyMedia[];
  currency: string;
  prices: IPrice[];
  dialog?: IPrice;
  base_price: number | string;
  unit_rateplans?: IUnitRatePlan[];
  prop_id?: number;
}

export interface IUnitProperty {
  id: number;
  phone: string;
  email: string;
  state: EPropertyState;
  createdDate: string;
  updatedDate: string;
  property_category: EPropertyCategory;
}

export interface IUnitCategory {
  id: number;
  property_category: EPropertyCategory;
}

export interface IUnitGrid extends IUnit {
  name: string;
  description: string;
}

export interface IUnitRatePlan {
  id: number;
  guest_count: number;
  discount_percentage: number;
}

export interface IUnitWithEntries extends IUnit {
  entries: IAddUpdateUnitEntries[];
  unit_rateplans: IUnitRatePlan[];
}

export interface IAddUpdateUnitSharedProperties {
  property: number;
  unit_size: number;
  bathroom_count: number;
  available_quantity?: number;
  guest_count_adult: number;
  guest_count_child: number | null;
  unit_category: number | IUnitCategory;
}

export interface IAddUnit extends IAddUpdateUnitSharedProperties {
  entries: IAddUpdateUnitEntries[];
  facilities: number[];
  unit_beds: IUpdateUnitBeds[];
}

export interface IUpdateUnitBeds {
  id?: number;
  quantity: number | string;
  bedId?: number;
  bed?: number | string;
  name?: string;
}

export interface IAddUpdateUnitEntries extends IBaseEntry {
  name: string;
  description: string;
}

export interface IUpdateUnit extends IAddUpdateUnitSharedProperties {
  entries: IAddUpdateUnitEntries[];
  facilities: number[];
  unit_beds: IUpdateUnitBeds[];
}

export interface IUnitData extends IUnit {
  entries: IAddUpdateUnitEntries[];
  facilities: IFacilityGroup[];
  unit_beds: IUpdateUnitBeds[];
}

export interface ICalculatePriceRequest {
  units: number[];
  from_date: string;
  to_date: string;
  breakfast: boolean;
  guest_count: number | string;
}

export interface ICalculatePriceResponse {
  amount: number | string;
  currency: string;
  id: number | string;
}

export interface ICheckUnitAvailability {
  from_date: Date;
  to_date: Date;
  guest_count: number;
  room_count: number;
  unit_id: number;
}

export interface ICheckUnitAvailabilityRes {
  available_count: string;
  total_count: number;
  unit_id: number;
}
