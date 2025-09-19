import { useCallback, useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { useNavigate } from "react-router";
import { useAsyncDispatch } from "shared/hooks/useAsyncDispatch";
import BasicTable from "shared/ui/DataTable";
import { ERequestStatus } from "store/enums";
import { setButtonLoading } from "store/slices/common";
import { deleteBed, getBeds } from "store/slices/bed";
import { IBed } from "store/interface/bed";
import { columns } from "./data/column";
import { ERoutes } from "routes/routes.enum";
import useTableLanguageUpdate from "shared/hooks/useTableLanguageUpdate";
import { EPermissions } from "resources/permissions.enum";
import IconComponent from "shared/components/IconComponent";
import { EIconVariant } from "shared/components/IconComponent/icon.enum";
import AlertDialog from "shared/components/alertDialog";
import useTranslation from "shared/hooks/useTranslation";
import useToast from "shared/hooks/useToast";

const Beds = () => {
  const { t } = useTranslation();
  const dispatch = useAsyncDispatch();
  const navigate = useNavigate();
  const { toastSuccess } = useToast();

  const [isDeleteModalOpen, setDeleteModalOpen] = useState(false);
  const [updateData, setUpdateData] = useState<IBed | null>(null);
  const methods = useForm();
  const { watch } = methods;
  const { tableData, fetchData } = useTableLanguageUpdate(getBeds, watch);
  const closeDeleteModalCb = () => {
    setTimeout(() => {
      setUpdateData(null);
    }, 300);
  };

  const onDeleteBed = async () => {
    if (updateData?.id) {
      dispatch(setButtonLoading(true));
      const { meta } = await dispatch(deleteBed(updateData?.id));
      if (meta.requestStatus !== ERequestStatus.FULFILLED) {
        dispatch(setButtonLoading(false));
        return;
      }
      toastSuccess("Success");
      fetchData();
      dispatch(setButtonLoading(false));
    }
  };

  const onEdit = useCallback(
    (data: IBed) => {
      navigate(`/${ERoutes.Bed}/edit/${data.id}`);
    },
    [navigate]
  );

  const onAdd = () => {
    navigate(`/${ERoutes.Bed}/add`, { state: "add" });
  };

  const getActions = useCallback(
    (rowData) => {
      return [
        {
          label: "Edit",
          onClick: () => {
            onEdit(rowData);
          },
          icon: <IconComponent variant={EIconVariant.Edit} />,
          permission: EPermissions.UpdateBed,
        },
        {
          label: t("Delete"),
          onClick: () => {
            setUpdateData(rowData);
            setDeleteModalOpen(true);
          },
          icon: <IconComponent variant={EIconVariant.Delete} />,
          permission: EPermissions.DeleteBedById,
        },
      ];
    },
    [onEdit, t]
  );

  return (
    <FormProvider {...methods}>
      <BasicTable<IBed>
        tableTitle={"Bed"}
        columns={columns}
        getActions={getActions}
        data={tableData}
        onChange={fetchData}
        addButtonPermission={EPermissions.CreateBed}
        onAddButtonClick={onAdd}
        enablePagination={false}
        sortable={false}
      />

      <AlertDialog
        variant="error"
        open={isDeleteModalOpen}
        setOpen={setDeleteModalOpen}
        onSuccess={onDeleteBed}
        handleCloseCb={closeDeleteModalCb}
        textConfig={{
          title: "Delete Bed",
          description: undefined,
          messageTop: `Are you sure you want to delete ${updateData?.name} ?`,
        }}
      />
    </FormProvider>
  );
};

export default Beds;
