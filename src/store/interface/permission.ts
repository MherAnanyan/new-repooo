import { EPathTag } from "pages/main/roleManager/role/data/role.enum";

export interface PermissionsGroup {
  id: number;
  path: string;
  method: EPathTag;
  description: string;
}

export interface IPermissions {
  [key: string]: PermissionsGroup[];
}

export interface ICurrentPermission {
  name: string;
  id: string;
  permissions: PermissionsGroup[];
}

export interface IPermissionInitialState {
  permissionGroups: IPermissions;
  currentPermission: ICurrentPermission;
  permissions: PermissionsGroup[];
}

export interface ITablePermissionsData {
  id: number;
  name: string;
  permissions: PermissionsGroup[];
}

export interface IUpdatePermissionFormData {
  id: number;
  description: string;
}

export interface IUpdatePermission {
  permissions: IUpdatePermissionFormData[];
}
