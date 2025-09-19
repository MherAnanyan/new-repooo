import { useCallback, useEffect, useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { useLocation, useNavigate } from "react-router";
import { defaultFilterValues } from "resources/index";
import { ERoutes } from "routes/routes.enum";
import useTableFetch from "shared/hooks/useTableFetch";
import BasicTable from "shared/ui/DataTable";
import { IGridRequest } from "store/interface";
import { IUnit, IUnitGrid, IUnitProperty } from "store/interface/unit";
import { deleteUnit, getUnitGrid, updateUnitState } from "store/slices/unit";
import { columns } from "./data/column";
import SharedDialog from "shared/ui/Dialog";
import { useDispatch } from "react-redux";
import { setButtonLoading } from "store/slices/common";
import { ERequestStatus, EUnitState } from "store/enums";
import { AppDispatch } from "store/store";
import { EPermissions } from "resources/permissions.enum";
import AlertDialog from "shared/components/alertDialog";
import IconComponent from "shared/components/IconComponent";
import { EIconVariant } from "shared/components/IconComponent/icon.enum";
import useTranslation from "shared/hooks/useTranslation";
import useToast from "shared/hooks/useToast";

interface IState {
  state: EUnitState;
}

const Units = () => {
  const { t } = useTranslation();
  const { toastSuccess } = useToast();

  const [isDeleteModalOpen, setDeleteModalOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch<AppDispatch>();
  const [isChangeStateModalOpen, setChangeStateModalOpen] = useState(false);
  const [updateData, setUpdateData] = useState<IUnit | null>(null);
  const { state } = location;
  const stateChangeDescription = `Are you sure you want to change ${
    updateData?.name
  } unit to ${updateData?.state === EUnitState.Active ? "draft" : "active"}?`;

  const methods = useForm<IGridRequest & IState>({
    defaultValues: {
      ...defaultFilterValues,
      filters: { property_id: "" },
      state: updateData?.state,
    },
  });

  const { watch } = methods;

  const { gridResponseData, fetchData } = useTableFetch<IUnitGrid>({
    fetchFunction: getUnitGrid,
    watch,
  });

  const changeUnitState = async () => {
    if (updateData?.id) {
      dispatch(setButtonLoading(true));
      const request =
        updateData?.state === EUnitState.Active
          ? EUnitState.Draft
          : EUnitState.Active;
      const requestData = {
        state: request,
        id: updateData?.id,
      };
      const { meta } = await dispatch(updateUnitState(requestData));
      if (meta.requestStatus !== ERequestStatus.FULFILLED) {
        dispatch(setButtonLoading(false));
        return;
      }
      toastSuccess("Success");
      init();
      dispatch(setButtonLoading(false));
    }
  };

  const onDeleteUnit = async () => {
    if (updateData?.id) {
      dispatch(setButtonLoading(true));
      const { meta } = await dispatch(deleteUnit(updateData?.id));
      if (meta.requestStatus !== ERequestStatus.FULFILLED) {
        dispatch(setButtonLoading(false));
        return;
      }
      toastSuccess("Success");
      fetchData({ ...watch(), pageNumber: 1 });
      dispatch(setButtonLoading(false));
    }
  };

  const closeDeleteModalCb = () => {
    setTimeout(() => {
      setUpdateData(null);
    }, 300);
  };

  const onViewDetails = useCallback(
    (data: IUnit) => {
      navigate(`/${ERoutes.UnitDetail}/${data?.id}`);
    },
    [navigate]
  );
  const onEdit = useCallback(
    (data: IUnit) => {
      navigate(`/${ERoutes.Unit}/edit/${data.id}`, {
        state: {
          property_category:
            (data?.property as IUnitProperty)?.property_category ||
            state.propertyCategoryId,
          property: (data?.property as IUnitProperty)?.id || state.propertyId,
        },
      });
    },
    [navigate, state]
  );

  const onAdd = () => {
    navigate(`/${ERoutes.Unit}/${state.propertyId}/add`, {
      state: {
        action: "add",
        propertyId: state.propertyId,
        property_category: state.propertyCategoryId,
      },
    });
  };

  const onAddEditMedia = useCallback(
    (unitId) => {
      navigate(`/${ERoutes.Unit}/media/${unitId}`, {
        state: { unitId },
      });
    },
    [navigate]
  );

  const navigateToOfflineReservations = useCallback(
    (id) => {
      navigate(`/${ERoutes.OfflineReservations}/${id}`);
    },
    [navigate]
  );

  const getActions = useCallback(
    (rowData: IUnitGrid) => {
      return [
        {
          label: t("Add/Edit Media"),
          onClick: () => {
            setUpdateData(rowData);
            onAddEditMedia(rowData.id);
          },
          icon: <IconComponent variant={EIconVariant.Media} />,
          permission: EPermissions.UpdateUnit,
        },
        {
          label: t("Edit"),
          onClick: () => {
            setUpdateData(rowData);
            onEdit(rowData);
          },
          icon: <IconComponent variant={EIconVariant.Edit} />,
          permission: EPermissions.UpdateUnit,
        },
        {
          label: t("View"),
          onClick: () => {
            setUpdateData(rowData);
            onViewDetails(rowData);
          },
          icon: <IconComponent variant={EIconVariant.View} />,
          permission: EPermissions.GetUnitById,
        },
        {
          label: t(
            rowData?.state === EUnitState.Active ? "Make Draft" : "Make Active"
          ),
          onClick: () => {
            setUpdateData(rowData);
            setChangeStateModalOpen(true);
          },
          icon: <IconComponent variant={EIconVariant.StateUpdate} />,
          permission: EPermissions.UpdateUnitStateById,
        },
        {
          label: t("Offline reservation"),
          onClick: () => {
            navigateToOfflineReservations(rowData?.id);
          },
          icon: <IconComponent variant={EIconVariant.Offline} />,
          permission: EPermissions.CreateOfflineReservation,
        },
        {
          label: t("Delete"),
          onClick: () => {
            setUpdateData(rowData);
            setDeleteModalOpen(true);
          },
          icon: <IconComponent variant={EIconVariant.Delete} />,
          permission: EPermissions.GetUnitById,
        },
      ];
    },
    [navigateToOfflineReservations, onAddEditMedia, onEdit, onViewDetails, t]
  );

  const init = useCallback(() => {
    if (!state?.propertyId || !state?.propertyCategoryId) {
      navigate(`/${ERoutes.Property}`);
      return;
    }
    fetchData({ filters: { property_id: state.propertyId } });
  }, [fetchData, navigate, state]);

  useEffect(() => {
    init();
  }, [init]);

  return (
    <FormProvider {...methods}>
      <BasicTable<IUnitGrid>
        tableTitle={"Unit"}
        columns={columns}
        getActions={getActions}
        paginatedData={gridResponseData}
        onChange={init}
        sortable={false}
        addButtonPermission={EPermissions.CreateUnit}
        onAddButtonClick={onAdd}
      />
      <SharedDialog
        open={isChangeStateModalOpen}
        setOpen={setChangeStateModalOpen}
        onSuccess={changeUnitState}
        handleCloseCb={closeDeleteModalCb}
        textConfig={{
          title: "Update Unit State",
          description: stateChangeDescription,
        }}
      />
      <AlertDialog
        variant="error"
        open={isDeleteModalOpen}
        setOpen={setDeleteModalOpen}
        onSuccess={onDeleteUnit}
        handleCloseCb={closeDeleteModalCb}
        isLoading={false}
        textConfig={{
          title: "Delete property",
          description: undefined,
          messageTop: `Are you sure you want to delete ${updateData?.name} property?`,
        }}
      />
    </FormProvider>
  );
};

export default Units;
