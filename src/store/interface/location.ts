import { IBaseEntry } from "shared/hooks/useEntries";
import { EChartVenueType, ELocationType } from "store/enums";
import { IBaseListOption } from ".";

export interface IEventLocation extends IBaseListOption {
  has_chart?: boolean;
  type: ELocationType;
}

export interface IEventLocationInitialState {
  locations: IEventLocation[];
}

export interface IEventLocationEntry extends IBaseEntry {
  name: string;
  address: string;
}

export interface IEventLocationAddress {
  latitude: string;
  longitude: string;
  country_code: string;
  country_name: string;
  city_id: number;
  city_name: string;
}

export interface IEventLocationBase extends IEventLocationAddress {
  id: number;
  type: ELocationType;
  url: string;
  venue_type: EChartVenueType;
}

export interface IEventLocation extends IEventLocationBase {
  entries: IEventLocationEntry[];
}

export interface IEventLocationGridRes extends IEventLocationBase {
  name: string;
  address: string;
  has_chart?: boolean;
}

export interface IAddEventLocation {
  type: ELocationType;
  url?: string;
  address?: IEventLocationAddress;
  entries: IEventLocationEntry[];
  has_chart?: boolean;
  venue_type?: EChartVenueType | string;
}

export interface IUpdateEventLocation {
  id: number;
  formData: IAddEventLocation;
}
