import { IOrganization } from "./organization";
import { IBaseEntity } from ".";
import { IFacility } from "./facility";
import {
  EMealType,
  EPropertyCategory,
  EPropertyState,
} from "pages/main/booking/property/enum";
import { ICity } from "./city";
import { ICountry } from "./country";
import { IBaseEntry } from "shared/hooks/useEntries";

export interface IPropertyInitialState {
  property: IProperty | null;
  allProperties: IProperty[];
}

export interface IPropertySpec {
  id: number;
  value: string;
  specification: {
    id: number;
    type: number;
  };
}

export interface IProperty extends IBaseEntity {
  phone: string;
  email: string;
  organization: IOrganization;
  address: IAddress;
  specs: IPropertySpec[];
  name: string;
  description: string;
  entries: IPropertyEntry[];
  facilities: IFacility[];
  meal_serving: boolean;
  state: EPropertyState;
  property_category: EPropertyCategory;
  media: IPropertyMedia[];
  check_in: string | Date;
  check_out: string | Date;
  meals: IPropertyMeals[];
}

export interface IPropertyMeals {
  type: EMealType;
  id?: number;
  amount: string;
  included: boolean;
  currency: string;
}

export interface IAddress {
  latitude: string;
  longitude: string;
  country_id: number | string | ICountry;
  city_id: number | string | ICity;
  street: string;
  building: string;
  postalCode: string;
  city_name: string;
  country_name: string;
}

export interface IAddProperty {
  phone: string;
  email: string;
  category?: number;
  property_category: EPropertyCategory;
  address: IAddress;
  meal_serving: boolean;
  specs: IAddPropertySpecs[];
  entries: IPropertyEntries[];
  facilities: number[];
  check_in: string | Date;
  check_out: string | Date;
  meals: IPropertyMeals[];
}

export interface IPropertyMedia {
  media_path: string;
  id?: number | undefined;
  name: string;
  media_type: number;
}

export interface IPropertyEntry {
  name: string;
  description?: string;
  language_id?: number;
  id?: number;
}

export interface IAddPropertySpecs {
  specification: number | string;
  value: string;
}

export interface IPropertyEntries extends IBaseEntry {
  name: string;
  description?: string;
}

export interface IUpdateProperty extends IAddProperty {}
