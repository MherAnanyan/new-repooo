import { IBaseEntry } from "shared/hooks/useEntries";
import {
  ECurrencies,
  EEventState,
  EEventType,
  EOrganizationState,
} from "store/enums";
import { IBaseListOption } from ".";
import { ETicketSource } from "./externalEvent";

export interface IEventInitialState {
  events: IBaseListOption[];
  event_healthy: boolean;
  event_details: IEvent | null;
  event_category_list: IEventCategory[];
  event_categories: IEventCategory[];
  event_organizations: IEventOrganization[];
  external_events: IFindAllEventList[];
}

export interface IEventCategoryEntry extends IBaseEntry {
  id: number;
  value: string;
  language_id: number;
}
export interface IUpdateEventCategory {
  entries: IEventCategoryEntry[];
  parent: number | null;
}

export interface IEventEntries extends IBaseEntry {
  title: string;
  subtitle?: string;
  discount_description?: string;
  details?: string;
  description?: string;
}

export interface IEventMedia {
  id: number;
  media_path: string;
}

export interface IEventBase {
  id: number;
  category: IEventCategory;
  state: EEventState;
  duration: string;
  featured: boolean;
  event_type: number;
  priority: number;
  createdDate: string;
  updatedDate: string;
  deletedDate: string;
  age_restriction: number | string;
  organization: IEventOrganization;
  url: string;
}

export interface IEventCategory {
  id: number;
  name: { [key: string]: string } | string;
  parent_id: number | null;
  children?: IEventCategory[];
}

export interface IEventOrganization {
  id: number;
  name: string;
  manager: string;
  bankAccountNumber: string;
  created_at: string;
  updated_at: string;
  state: EOrganizationState;
  updated_by: string;
}

export interface IExternalEvent {
  id: number;
  type: number;
  name: string;
  organization_name: string;
  start_date: string; // ISO datetime
  imageUrl: string;
  bannerUrl: string;
  external_event_id: string;
  priority: number;
  featured: boolean;
  description: Record<string, string>; // {"1": "", "2": ""}
  source: number;
  state: number;
}

export interface IEventOrganizationRequest {
  id?: number;
  name: string;
  manager: string;
  bankAccountNumber: string;
  name_json: Record<string, string>;
}

export interface IEventBase {}

export interface IEventOrganizationGridRes extends IEventOrganization {
  filters: { search: string };
}

export interface ILocationChart {
  id: number;
  key: string;
  name: string;
}

export interface ITicketTypeEntry {
  id?: number;
  language_id: number | string;
  title: string;
}

export interface ITicketTypes {
  category_key: number | string;
  id?: number;
  limit: null | number | string;
  price: null | number | string;
  entries?: ITicketTypeEntry[];
  title?: string;
  currency: ECurrencies;
  visible: boolean;
}

export interface ILocation {
  city_id: number;
  city_name: string;
  country_code: string;
  country_name: string;
  has_chart: boolean;
  id: number;
  latitude: string;
  longitude: string;
  type: number;
  url: string | null;
}

export interface IEvent extends IEventBase {
  media: IEventMedia[];
  entries: IEventEntries[];
  location_chart: ILocationChart;
  location: ILocation;
  ticket_types: ITicketTypes[];
  close_on_start: boolean;
}

export interface IEventTicketType {
  id?: number;
  category_key: string | number;
  entries: { id?: number; language_id: number; title: string }[];
  price: null | number | string;
  limit: null | number | string;
}

export interface IAddEvent {
  duration: string;
  priority: number;
  event_type: number;
  featured: boolean;
  location_id?: number;
  category: number;
  entries: IEventEntries[];
  location_chart_id?: number | string | null;
  ticket_types: IEventTicketType[];
  age_restriction?: number | string | null;
  organization_id: number;
  close_on_start: boolean;
  url: string;
}

export interface IUpdateEvent {
  id: number;
  formData: IAddEvent;
}

export interface IEventGridRes extends IEventBase {
  title: string;
}

export interface IUpdateEventState {
  id: number;
  state: EEventState;
}

export interface IFindAllEventList extends IBaseListOption {
  event_type: EEventType;
}

export interface ISearchExternalEvents {
  search?: string;
  source?: ETicketSource;
}
