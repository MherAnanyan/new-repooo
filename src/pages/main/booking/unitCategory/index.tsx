import { useCallback, useEffect, useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { useNavigate } from "react-router";
import { useAsyncDispatch } from "shared/hooks/useAsyncDispatch";
import BasicTable from "shared/ui/DataTable";
import { ERequestStatus } from "store/enums";
import { setButtonLoading } from "store/slices/common";
import { deleteUnitCategory } from "store/slices/unitCategory";
import { ERoutes } from "routes/routes.enum";
import { getUnitCategoryGrid } from "store/slices/unitCategory";
import { IUnitCategory } from "store/interface/unitCategory";
import { defaultFilterValues } from "resources/index";
import AlertDialog from "shared/components/alertDialog";
import useTableFetch from "shared/hooks/useTableFetch";
import { IGridRequest } from "store/interface";
import { columns } from "./data/column";
import { EPermissions } from "resources/permissions.enum";
import IconComponent from "shared/components/IconComponent";
import { EIconVariant } from "shared/components/IconComponent/icon.enum";
import useTranslation from "shared/hooks/useTranslation";
import useToast from "shared/hooks/useToast";

const UnitCategory = () => {
  const { t } = useTranslation();
  const { toastSuccess } = useToast();

  const [isDeleteModalOpen, setDeleteModalOpen] = useState(false);
  const [updateData, setUpdateData] = useState<IUnitCategory | null>(null);
  const dispatch = useAsyncDispatch();
  const navigate = useNavigate();

  const methods = useForm<IGridRequest>({
    defaultValues: { ...defaultFilterValues, filters: { search: "" } },
  });

  const { watch } = methods;

  const { gridResponseData, fetchData } = useTableFetch<IUnitCategory>({
    fetchFunction: getUnitCategoryGrid,
    watch,
  });

  const closeDeleteModalCb = () => {
    setTimeout(() => {
      setUpdateData(null);
    }, 300);
  };

  const onDeleteUnitCategory = useCallback(async () => {
    if (updateData?.id) {
      dispatch(setButtonLoading(true));
      const { meta } = await dispatch(deleteUnitCategory(updateData?.id));
      if (meta.requestStatus !== ERequestStatus.FULFILLED) {
        dispatch(setButtonLoading(false));
        return;
      }
      toastSuccess("Success");
      fetchData({ ...watch(), pageNumber: 1 });
      dispatch(setButtonLoading(false));
    }
  }, [dispatch, fetchData, toastSuccess, updateData?.id, watch]);

  const onEdit = useCallback(
    (data: IUnitCategory) => {
      navigate(`/${ERoutes.UnitCategory}/edit/${data.id}`);
    },
    [navigate]
  );

  const onAdd = () => {
    navigate(`/${ERoutes.UnitCategory}/add`, { state: "add" });
  };

  const getActions = useCallback(
    (rowData: IUnitCategory) => {
      return [
        {
          label: t("Edit"),
          onClick: () => {
            onEdit(rowData);
          },
          icon: <IconComponent variant={EIconVariant.Edit} />,
          permission: EPermissions.UpdateUnitCategory,
        },
        {
          label: t("Delete"),
          onClick: () => {
            setUpdateData(rowData);
            setDeleteModalOpen(true);
          },
          icon: <IconComponent variant={EIconVariant.Delete} />,
          permission: EPermissions.DeleteUnitCategoryById,
        },
      ];
    },
    [onEdit, t]
  );

  const init = useCallback(() => {
    fetchData();
  }, [fetchData]);

  useEffect(() => {
    init();
  }, [init]);

  return (
    <FormProvider {...methods}>
      <BasicTable<IUnitCategory>
        tableTitle={"Unit Categories"}
        columns={columns}
        getActions={getActions}
        paginatedData={gridResponseData}
        addButtonPermission={EPermissions.CreateUnitCategory}
        onAddButtonClick={onAdd}
        onChange={init}
      />
      <AlertDialog
        variant="error"
        open={isDeleteModalOpen}
        setOpen={setDeleteModalOpen}
        onSuccess={onDeleteUnitCategory}
        handleCloseCb={closeDeleteModalCb}
        isLoading={false}
        textConfig={{
          title: "Delete Unit Category",
          description: undefined,
          messageTop: `Are you sure you want to delete ${updateData?.name}?`,
        }}
      />
    </FormProvider>
  );
};

export default UnitCategory;
