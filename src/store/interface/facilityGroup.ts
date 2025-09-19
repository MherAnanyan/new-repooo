import { IBaseEntry } from "shared/hooks/useEntries";
import { IBaseEntity } from ".";

export interface IFacilityGroupInitialState {
  facilityGroups: IFacilityGroup[];
  currentFacilityGroup: IFacilityGroup[];
  facilityGroupsWithFacility: IFacilityGroupWithFacilities[];
}

export interface IFacilityGroupEntryById {
  id: number;
  name: string;
  language_id: number;
}

export interface IFacilityGroup extends IBaseEntity {
  name: string;
  facilities: IFacilityGroupFacilities[];
  type: number;
}

export interface IFacilityGroupById extends IFacilityGroup {
  entries: IFacilityGroupEntryById[];
  type: number;
}

export interface IFacilityGroupEntries extends IBaseEntry {
  name: string;
}

export interface IAddFacilityGroup {
  entries: IFacilityGroupEntries[];
  type: number;
}

export interface IFacilityGroupFacilities {
  id: number;
  name: string;
}

export interface IFacilityGroupWithFacilities {
  id: number;
  type: number;
  name: string;
  createdDate: string;
  updatedDate: string;
  facilities: IFacilityGroupFacilities[];
}
