import { useCallback, useEffect, useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router";
import { defaultFilterValues } from "resources/index";
import { ERoutes } from "routes/routes.enum";
import useTableFetch from "shared/hooks/useTableFetch";
import BasicTable from "shared/ui/DataTable";
import AlertDialog from "shared/components/alertDialog";
import { AppDispatch } from "store/store";
import { setButtonLoading } from "store/slices/common";
import { ERequestStatus } from "store/enums";
import { IRole } from "store/interface/role";
import { columns } from "./data/column";
import { EPermissions } from "resources/permissions.enum";
import IconComponent from "shared/components/IconComponent";
import { EIconVariant } from "shared/components/IconComponent/icon.enum";
import useTranslation from "shared/hooks/useTranslation";
import useToast from "shared/hooks/useToast";
import { deleteRole, getRolesGrid } from "store/slices/role";

const Role = () => {
  const { toastSuccess } = useToast();
  const { t } = useTranslation();
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const [updateData, setUpdateData] = useState<IRole | null>(null);
  const [isDeleteModalOpen, setDeleteModalOpen] = useState(false);

  const methods = useForm({
    defaultValues: {
      ...defaultFilterValues,
      filters: {},
    },
  });

  const { watch } = methods;

  const { gridResponseData, fetchData } = useTableFetch<IRole>({
    fetchFunction: getRolesGrid,
    watch,
  });

  const closeDeleteModalCb = () => {
    setTimeout(() => {
      setUpdateData(null);
    }, 300);
  };

  const init = useCallback(() => {
    fetchData();
  }, [fetchData]);

  useEffect(() => {
    init();
  }, [init]);

  const onEdit = (data: IRole) => {
    navigate(`/${ERoutes.RoleEdit}/${data.id}`);
  };

  const onAdd = () => {
    navigate(`/${ERoutes.RoleAdd}`, { state: "add" });
  };

  const onDeleteRole = async () => {
    if (updateData?.id) {
      dispatch(setButtonLoading(true));
      const { meta } = await dispatch(deleteRole(updateData?.id));
      if (meta.requestStatus !== ERequestStatus.FULFILLED) {
        dispatch(setButtonLoading(false));
        return;
      }
      toastSuccess("Success");
      fetchData({ ...watch(), pageNumber: 1 });
      dispatch(setButtonLoading(false));
    }
  };

  const getActions = (rowData: IRole) => {
    return [
      {
        label: t("Edit"),
        onClick: (e: IRole) => onEdit(e),
        permission: EPermissions.UpdateRole,
        icon: <IconComponent variant={EIconVariant.Edit} />,
      },
      {
        label: t("Delete"),
        onClick: () => {
          setUpdateData(rowData);
          setDeleteModalOpen(true);
        },
        permission: EPermissions.DeleteRoleById,
        icon: <IconComponent variant={EIconVariant.Delete} />,
      },
    ];
  };

  return (
    <FormProvider {...methods}>
      <BasicTable<IRole>
        tableTitle={"Roles"}
        columns={columns}
        getActions={getActions}
        paginatedData={gridResponseData}
        onChange={fetchData}
        addButtonPermission={EPermissions.CreateRole}
        onAddButtonClick={onAdd}
      />
      <AlertDialog
        variant="error"
        open={isDeleteModalOpen}
        setOpen={setDeleteModalOpen}
        onSuccess={onDeleteRole}
        handleCloseCb={closeDeleteModalCb}
        isLoading={false}
        textConfig={{
          title: "Delete Role",
          description: undefined,
          messageTop: `Are you sure you want to delete ${updateData?.name}?`,
        }}
      />
    </FormProvider>
  );
};

export default Role;
