import { useCallback, useEffect, useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { useNavigate } from "react-router";
import { useAsyncDispatch } from "shared/hooks/useAsyncDispatch";
import BasicTable from "shared/ui/DataTable";
import { EDiscountState, ERequestStatus } from "store/enums";
import { setButtonLoading } from "store/slices/common";
import { deleteDiscount, updateDiscountState } from "store/slices/discount";
import { ERoutes } from "routes/routes.enum";
import { getDiscountGrid } from "store/slices/discount";
import { IDiscount } from "store/interface/discount";
import { defaultFilterValues } from "resources/index";
import AlertDialog from "shared/components/alertDialog";
import useTableFetch from "shared/hooks/useTableFetch";
import { IGridRequest } from "store/interface";
import { columns } from "./data/column";
import { EPermissions } from "resources/permissions.enum";
import IconComponent from "shared/components/IconComponent";
import { EIconVariant } from "shared/components/IconComponent/icon.enum";
import Filter from "./components/filter";
import useTranslation from "shared/hooks/useTranslation";
import useToast from "shared/hooks/useToast";
import SharedDialog from "shared/ui/Dialog";
import DiscountDetail from "./components/DiscountDetails";

const Discounts = () => {
  const { t } = useTranslation();
  const { toastSuccess } = useToast();

  const [isDeleteModalOpen, setDeleteModalOpen] = useState(false);
  const [isStateModalOpen, setStateModalOpen] = useState(false);
  const [isViewModalOpen, setDViewModalOpen] = useState(false);
  const [updateData, setUpdateData] = useState<IDiscount | null>(null);
  const dispatch = useAsyncDispatch();
  const navigate = useNavigate();

  const methods = useForm<IGridRequest>({
    defaultValues: { ...defaultFilterValues, filters: { search: "" } },
  });

  const { watch } = methods;

  const { gridResponseData, fetchData } = useTableFetch<IDiscount>({
    fetchFunction: getDiscountGrid,
    watch,
  });

  const closeDeleteModalCb = () => {
    setTimeout(() => {
      setUpdateData(null);
    }, 300);
  };

  const onDeleteDiscount = useCallback(async () => {
    if (updateData?.id) {
      dispatch(setButtonLoading(true));
      const { meta } = await dispatch(deleteDiscount(updateData?.id));
      if (meta.requestStatus !== ERequestStatus.FULFILLED) {
        dispatch(setButtonLoading(false));
        return;
      }
      toastSuccess("Success");
      fetchData({ ...watch(), pageNumber: 1 });
      dispatch(setButtonLoading(false));
    }
  }, [dispatch, fetchData, toastSuccess, updateData?.id, watch]);

  const onAdd = () => {
    navigate(`/${ERoutes.Discount}/add`, { state: "add" });
  };

  const onStateChange = async () => {
    if (updateData?.id) {
      dispatch(setButtonLoading(true));
      const request =
        updateData?.state === EDiscountState.Active
          ? EDiscountState.Draft
          : EDiscountState.Active;
      const { meta } = await dispatch(
        updateDiscountState({ state: request, id: updateData?.id })
      );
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
    (rowData: IDiscount) => {
      return [
        {
          label: t("View"),
          onClick: () => {
            setUpdateData(rowData);
            setDViewModalOpen(true);
          },
          icon: <IconComponent variant={EIconVariant.View} />,
          permission: EPermissions.DeleteDiscountById,
        },
        {
          label: t("Delete"),
          onClick: () => {
            setUpdateData(rowData);
            setDeleteModalOpen(true);
          },
          icon: <IconComponent variant={EIconVariant.Delete} />,
          permission: EPermissions.DeleteDiscountById,
        },
        {
          label: t(
            rowData?.state === EDiscountState.Active ? "Block" : "Activate"
          ),
          onClick: () => {
            setUpdateData(rowData);
            setStateModalOpen(true);
          },
          icon: <IconComponent variant={EIconVariant.StateUpdate} />,
          permission: EPermissions.UpdateDiscount,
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
      <BasicTable<IDiscount>
        tableTitle={"Discounts"}
        columns={columns}
        getActions={getActions}
        paginatedData={gridResponseData}
        addButtonPermission={EPermissions.CreateDiscount}
        onAddButtonClick={onAdd}
        onChange={init}
        Filter={<Filter />}
        showSearch={false}
      />
      <AlertDialog
        variant="error"
        open={isDeleteModalOpen}
        setOpen={setDeleteModalOpen}
        onSuccess={onDeleteDiscount}
        handleCloseCb={closeDeleteModalCb}
        isLoading={false}
        textConfig={{
          title: "Delete Discount",
          description: undefined,
          messageTop: `Are you sure you want to delete ${updateData?.name}?`,
        }}
      />
      <AlertDialog
        variant="error"
        open={isStateModalOpen}
        setOpen={setStateModalOpen}
        onSuccess={onStateChange}
        handleCloseCb={closeDeleteModalCb}
        isLoading={false}
        textConfig={{
          title: "Change State",
          description: undefined,
          messageTop: `Are you sure you want ${
            updateData?.state === EDiscountState.Active ? "Block" : "Activate"
          } ${updateData?.name}?`,
        }}
      />
      <SharedDialog
        open={isViewModalOpen}
        setOpen={setDViewModalOpen}
        textConfig={{
          title: "Discount Details",
          description: undefined,
        }}
        hasActions={false}
      >
        <DiscountDetail discountId={updateData?.id} />
      </SharedDialog>
    </FormProvider>
  );
};

export default Discounts;
