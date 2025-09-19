import { IBaseEntry } from "shared/hooks/useEntries";
import { IBaseEntity } from ".";

export interface IFacilityInitialState {
  facilities: IFacility[];
}

export interface IFacilityEntryById {
  id: number;
  name: string;
  description: string;
  language_id: number;
  facility: number;
}

export interface IFacility extends IBaseEntity {
  type: number;
  name: string;
  description: string;
}

export interface IFacilityById extends IFacility {
  entries: IFacilityEntryById[];
  groupId: number;
  visible_in_filters: boolean;
}

export interface IFacilityGroupId {
  id: number;
}

export interface IFacilityEntries extends IBaseEntry {
  name: string;
  description: string;
}

export interface IAddFacility {
  type: number;
  entries: IFacilityEntries[];
  group: number;
  visible_in_filters: boolean;
}
