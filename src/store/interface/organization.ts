import { EOrganizationState } from "store/enums";

export interface IOrganizationInitialState {
  organizations: IOrganization[];
}

export interface IOrganization {
  id: number;
  name: string;
  manager: string;
  taxRegistration: string;
  directorDocument: string;
  bankAccountNumber: string;
  state: EOrganizationState;
  createdDate: string;
  updatedDate: string;
}

export interface IAddOrganization {
  name: string;
  manager: string;
  taxRegistration: string;
  directorDocument: string;
  bankAccountNumber: string;
}

export interface IUpdateOrganization extends IAddOrganization {}

export interface IOrganizationStateUpdate {
  id: number;
  state: number;
}
