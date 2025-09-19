import { EExternalEventState } from "store/enums";
import { IEventLocationChart } from "./chart";
import { IEventCategory } from "./event";
import { IEventLocation } from "./location";

export enum ETicketSource {
  Main = 1,
  NFT,
  EventHub = 3,
  HayToms = 4,
}
export enum EEventExternalType {
  EventHub = 1,
  HayToms,
}
export interface IExternalEventBase {
  id: number;
  type: number;
  name: Record<string, string>;
  category: IEventCategory;
  start_date: string;
  imageUrl: string;
  bannerUrl: string;
  external_event_id: string;
  priority: number;
  featured: true;
  description: IExternalDescription;
  location: IEventLocation;
  location_chart: IEventLocationChart;
  performances: IExternalTimelines[];
  source: ETicketSource;
  organization_name: Record<string, string>;
  state: EExternalEventState;
  url: string;
}

export interface IExternalTimelines {
  id: number;
  time: string;
  hall_name: string;
  active: number;
  start_date: string;
}

export interface IExternalDescription {
  [key: string]: string;
}

export interface IExternalEventGridRes extends IExternalEventBase {}
export interface IUpdateExternalEvent {
  id: number;
  formData: IExternalEvent;
}
export interface IExternalEvent {
  category: number;
  priority: number;
  featured: boolean;
  location: number;
  location_chart: number;
  name: Record<string, string>;
  url: string;
  description: Record<string, string>;
  organization_name: Record<string, string>;
}
