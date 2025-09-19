import { useCallback, useEffect, useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { defaultFilterValues } from "resources/index";
import { useAsyncDispatch } from "shared/hooks/useAsyncDispatch";
import useTableFetch from "shared/hooks/useTableFetch";
import BasicTable from "shared/ui/DataTable";
import SharedDialog from "shared/ui/Dialog";
import AlertDialog from "shared/components/alertDialog";
import { ERequestStatus } from "store/enums";
import { IGridRequest } from "store/interface";
import { ISight } from "store/interface/sight";
import { setButtonLoading } from "store/slices/common";
import { deleteSight, getSightGrid } from "store/slices/sight";
import { columns } from "./data/column";
import AddEditSight from "./components/AddEdiSight";
import { EPermissions } from "resources/permissions.enum";
import IconComponent from "shared/components/IconComponent";
import { EIconVariant } from "shared/components/IconComponent/icon.enum";
import useTranslation from "shared/hooks/useTranslation";
import useToast from "shared/hooks/useToast";

const Sight = () => {
  const { t } = useTranslation();
  const { toastSuccess } = useToast();
  const dispatch = useAsyncDispatch();
  const [isModalOpen, setModalOpen] = useState(false);
  const [isDeleteModalOpen, setDeleteModalOpen] = useState(false);
  const [updateData, setUpdateData] = useState<ISight | null>(null);
  const methods = useForm<IGridRequest>({
    defaultValues: { ...defaultFilterValues, filters: { search: "" } },
  });

  const { watch } = methods;

  const { gridResponseData, fetchData } = useTableFetch<ISight>({
    fetchFunction: getSightGrid,
    watch,
  });

  const closeDeleteModalCb = () => {
    setTimeout(() => {
      setUpdateData(null);
    }, 300);
  };

  const onDeleteSight = async () => {
    if (updateData?.id) {
      dispatch(setButtonLoading(true));
      const { meta } = await dispatch(deleteSight(updateData?.id));
      if (meta.requestStatus !== ERequestStatus.FULFILLED) {
        dispatch(setButtonLoading(false));
        return;
      }
      toastSuccess("Success");
      fetchData({ ...watch(), pageNumber: 1 });
      dispatch(setButtonLoading(false));
    }
  };

  const getActions = useCallback(
    (rowData: ISight) => {
      return [
        {
          label: t("Edit"),
          onClick: () => {
            setUpdateData(rowData);
            setModalOpen(true);
          },
          icon: <IconComponent variant={EIconVariant.Edit} />,
          permission: EPermissions.UpdateSight,
        },
        {
          label: t("Delete"),
          onClick: () => {
            setUpdateData(rowData);
            setDeleteModalOpen(true);
          },
          icon: <IconComponent variant={EIconVariant.Delete} />,
          permission: EPermissions.DeleteSightById,
        },
      ];
    },
    [t]
  );

  const init = useCallback(() => {
    fetchData();
  }, [fetchData]);

  useEffect(() => {
    init();
  }, [init]);

  return (
    <FormProvider {...methods}>
      <BasicTable<ISight>
        tableTitle={"Sight"}
        columns={columns}
        getActions={getActions}
        paginatedData={gridResponseData}
        onChange={fetchData}
        addButtonPermission={EPermissions.CreateSight}
        onAddButtonClick={() => {
          setModalOpen(true);
        }}
        sortable={false}
        Filter
      />
      <SharedDialog
        open={isModalOpen}
        setOpen={setModalOpen}
        handleCloseCb={closeDeleteModalCb}
        textConfig={{
          title: updateData ? "Update Sight" : "Add Sight",
        }}
        hasActions={false}
      >
        <AddEditSight
          updateData={updateData}
          setUpdateData={setUpdateData}
          setModalOpen={setModalOpen}
          fetchData={fetchData}
        />
      </SharedDialog>
      <AlertDialog
        variant="error"
        open={isDeleteModalOpen}
        setOpen={setDeleteModalOpen}
        onSuccess={onDeleteSight}
        handleCloseCb={closeDeleteModalCb}
        isLoading={false}
        textConfig={{
          title: "Delete Sight",
          description: undefined,
          messageTop: `Are you sure you want to delete ${updateData?.name}?`,
        }}
      />
    </FormProvider>
  );
};

export default Sight;
