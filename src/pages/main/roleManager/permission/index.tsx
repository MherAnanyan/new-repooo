import { useCallback, useEffect, useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { useNavigate } from "react-router";
import { useSelector, useDispatch } from "react-redux";

import BasicTable from "shared/ui/DataTable";
import {
  getPermissionGroup,
  selectPermission,
  setCurrentPermission,
} from "store/slices/permission";
import { AppDispatch } from "store/store";
import {
  IPermissions,
  ITablePermissionsData,
} from "store/interface/permission";

import { ERoutes } from "routes/routes.enum";
import { columns } from "../permission/data/column";
import { EPermissions } from "resources/permissions.enum";
import IconComponent from "shared/components/IconComponent";
import { EIconVariant } from "shared/components/IconComponent/icon.enum";
import useTranslation from "shared/hooks/useTranslation";

export default function Permission() {
  const { t } = useTranslation();
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const [selectedRows, setSelectedRows] = useState<number[]>([]);

  const init = useCallback(() => {
    dispatch(getPermissionGroup());
  }, [dispatch]);

  useEffect(() => {
    init();
  }, [init]);

  const permissionGroups = useSelector(selectPermission);
  const methods = useForm({
    defaultValues: { name: "" },
  });

  const newPermissionGroup = Object?.keys(permissionGroups)?.map(
    (groupName) => {
      const formattedName =
        groupName.charAt(0).toUpperCase() + groupName.slice(1);
      const selectedPermissions = permissionGroups[formattedName];
      return {
        id: Number(new Date()),
        name: formattedName,
        permissions: selectedPermissions,
      };
    }
  );

  const onEdit = async (data: IPermissions) => {
    dispatch(setCurrentPermission(data));
    navigate(`/${ERoutes.permissionEdit}/${data.name}`);
  };

  const getActions = () => {
    return [
      {
        label: t("Edit"),
        onClick: (e) => onEdit(e),
        icon: <IconComponent variant={EIconVariant.Edit} />,
        permission: EPermissions.UpdatePermission,
      },
    ];
  };

  return (
    <FormProvider {...methods}>
      <BasicTable<ITablePermissionsData>
        tableTitle={"Permissions"}
        columns={columns}
        getActions={getActions}
        data={newPermissionGroup}
        onChange={init}
        sortable={false}
        enablePagination={false}
        selectedList={selectedRows}
        setSelectedList={setSelectedRows}
      />
    </FormProvider>
  );
}
