import { EBookingLogAction } from "store/enums";

export interface IBookingLogInitialState {}

interface IOrganization {
  id: number;
  name: string;
}

export interface IBookingLog {
  id: number;
  changed_by: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  changes: any;
  action_type: EBookingLogAction;
  changed_at: string;
  unitId: number;
  organization: IOrganization;
  unitName: string;
}
