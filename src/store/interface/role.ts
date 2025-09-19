import { PermissionsGroup } from "./permission";

export interface ICreateRoleRequest {
  login: string;
  password: string;
}

export interface IRole {
  id: number;
  name: string;
  permissions?: PermissionsGroup[];
  createdDate: string;
  updatedDate: string;
}

export interface IRoleInitialState {
  roles: IRole[];
}

export interface IRoleFormData {
  name: string;
  permissionIds: number[];
}

export interface IRoleEdit {
  formData: IRoleFormData;
  id: string;
}
