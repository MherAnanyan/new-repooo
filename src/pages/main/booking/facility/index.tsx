import { useCallback, useEffect, useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { useNavigate } from "react-router";
import { defaultFilterValues } from "resources/index";
import { useAsyncDispatch } from "shared/hooks/useAsyncDispatch";
import useTableFetch from "shared/hooks/useTableFetch";
import BasicTable from "shared/ui/DataTable";
import { ERequestStatus } from "store/enums";
import { IGridRequest } from "store/interface";
import { IFacility } from "store/interface/facility";
import { setButtonLoading } from "store/slices/common";
import { deleteFacility, getFacilityGrid } from "store/slices/facility";
import { columns } from "./data/column";
import { ERoutes } from "routes/routes.enum";
import { EPermissions } from "resources/permissions.enum";
import IconComponent from "shared/components/IconComponent";
import { EIconVariant } from "shared/components/IconComponent/icon.enum";
import AlertDialog from "shared/components/alertDialog";
import useTranslation from "shared/hooks/useTranslation";
import useToast from "shared/hooks/useToast";

const Facilities = () => {
  const { t } = useTranslation();
  const { toastSuccess } = useToast();
  const dispatch = useAsyncDispatch();
  const navigate = useNavigate();
  const [isDeleteModalOpen, setDeleteModalOpen] = useState(false);
  const [updateData, setUpdateData] = useState<IFacility | null>(null);
  const methods = useForm<IGridRequest>({
    defaultValues: { ...defaultFilterValues, filters: { search: "" } },
  });

  const { watch } = methods;

  const { gridResponseData, fetchData } = useTableFetch<IFacility>({
    fetchFunction: getFacilityGrid,
    watch,
  });

  const closeDeleteModalCb = () => {
    setTimeout(() => {
      setUpdateData(null);
    }, 300);
  };

  const onDeleteFacility = async () => {
    if (updateData?.id) {
      dispatch(setButtonLoading(true));
      const { meta } = await dispatch(deleteFacility(updateData?.id));
      if (meta.requestStatus !== ERequestStatus.FULFILLED) {
        dispatch(setButtonLoading(false));
        return;
      }
      toastSuccess("Success");
      fetchData({ ...watch(), pageNumber: 1 });
      dispatch(setButtonLoading(false));
    }
  };

  const onEdit = useCallback(
    (data: IFacility) => {
      navigate(`/${ERoutes.Facility}/edit/${data.id}`);
    },
    [navigate]
  );

  const onAdd = () => {
    navigate(`/${ERoutes.Facility}/add`, { state: "add" });
  };

  const getActions = useCallback(
    (rowData: IFacility) => {
      return [
        {
          label: t("Edit"),
          onClick: () => {
            onEdit(rowData);
          },
          icon: <IconComponent variant={EIconVariant.Edit} />,
          permission: EPermissions.UpdateFacility,
        },
        {
          label: t("Delete"),
          onClick: () => {
            setUpdateData(rowData);
            setDeleteModalOpen(true);
          },
          icon: <IconComponent variant={EIconVariant.Delete} />,
          permission: EPermissions.DeleteFacilityById,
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
      <BasicTable<IFacility>
        tableTitle={"Facility"}
        columns={columns}
        getActions={getActions}
        paginatedData={gridResponseData}
        onChange={fetchData}
        addButtonPermission={EPermissions.CreateFacility}
        onAddButtonClick={onAdd}
        sortable={false}
        Filter
      />
      <AlertDialog
        variant="error"
        open={isDeleteModalOpen}
        setOpen={setDeleteModalOpen}
        onSuccess={onDeleteFacility}
        handleCloseCb={closeDeleteModalCb}
        textConfig={{
          title: "Delete facility",
          description: undefined,
          messageTop: `Are you sure you want to delete ${updateData?.name} ?`,
        }}
        isLoading={false}
      />
    </FormProvider>
  );
};

export default Facilities;
