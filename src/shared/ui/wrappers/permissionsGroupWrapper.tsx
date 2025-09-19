import { ReactNode } from "react";
import "./style.css";

interface IPermissionGroupWrapper {
  children: ReactNode;
  permissionTitle: string;
}
export default function PermissionsGroupWrapper({
  children,
  permissionTitle,
}: IPermissionGroupWrapper) {
  return (
    <div className="wrapper_area">
      <p className="wrapper_title">{permissionTitle}</p>
      <div className="wrapper_content">{children}</div>
    </div>
  );
}
