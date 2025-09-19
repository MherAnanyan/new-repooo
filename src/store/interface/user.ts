import { EUserState } from "store/enums/user.enum";
import { IRole } from "./role";
import { EUserOrganizationType } from "store/enums";

export interface IUserInitialState {
  userProfile: IUserProfile | null;
}

export interface IUserProfile {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  role: IRole;
  password: string;
  state: EUserState;
  createdDate: string;
  updatedDate: string;
  organization_id: number;
  organization_type: EUserOrganizationType;
}

export interface IAddUser {
  firstName?: string;
  lastName?: string;
  email?: string;
  roleId?: number;
}

export interface IEditUser extends IAddUser {
  state?: number;
  id: number;
}

export interface IChangePassword {
  newPassword: string;
  oldPassword: string;
}
