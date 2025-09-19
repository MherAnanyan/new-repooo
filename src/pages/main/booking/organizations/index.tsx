import { useCallback, useEffect, useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { defaultFilterValues } from "resources/index";
import { useAsyncDispatch } from "shared/hooks/useAsyncDispatch";
import useTableFetch from "shared/hooks/useTableFetch";
import BasicTable from "shared/ui/DataTable";
import SharedDialog from "shared/ui/Dialog";
import { EOrganizationState, ERequestStatus } from "store/enums";
import { IGridRequest } from "store/interface";
import { IOrganization } from "store/interface/organization";
import { setButtonLoading } from "store/slices/common";
import {
  deleteOrganization,
  getOrganizationGrid,
  updateOrganizationState,
} from "store/slices/organization";
import AddEditOrganization from "./components/AddEditOrganization";
import { columns } from "./data/column";
import AlertDialog from "shared/components/alertDialog";
import { EPermissions } from "resources/permissions.enum";
import { EOrganizationModalTypes } from "./enum";
import OrganizationDetails from "./components/OrganizationDetails";
import IconComponent from "shared/components/IconComponent";
import { EIconVariant } from "shared/components/IconComponent/icon.enum";
import useTranslation from "shared/hooks/useTranslation";
import useToast from "shared/hooks/useToast";
import { useLocation } from "react-router";

const Organizations = () => {
  const { t } = useTranslation();
  const { toastSuccess } = useToast();
  const dispatch = useAsyncDispatch();
  const [isModalOpen, setModalOpen] = useState(false);
  const [isActionModalOpen, setActionModalOpen] = useState(false);
  const [modalType, setModalType] = useState<EOrganizationModalTypes>();
  const [updateData, setUpdateData] = useState<IOrganization | null>(null);
  const location = useLocation();
  const { state } = location;

  const methods = useForm<IGridRequest>({
    defaultValues: { ...defaultFilterValues, filters: { search: "" } },
  });

  const { watch, reset } = methods;

  const { gridResponseData, fetchData } = useTableFetch<IOrganization>({
    fetchFunction: getOrganizationGrid,
    watch,
  });

  const closeDeleteModalCb = () => {
    setTimeout(() => {
      setUpdateData(null);
    }, 300);
  };

  const onDeleteOrganization = async () => {
    if (updateData?.id) {
      dispatch(setButtonLoading(true));
      const { meta } = await dispatch(deleteOrganization(updateData?.id));
      if (meta.requestStatus !== ERequestStatus.FULFILLED) {
        dispatch(setButtonLoading(false));
        return;
      }
      toastSuccess("Success");
      fetchData({ ...watch(), pageNumber: 1 });
      dispatch(setButtonLoading(false));
    }
  };

  const changeOrganizationState = async () => {
    if (updateData?.id) {
      dispatch(setButtonLoading(true));
      const request =
        updateData?.state === EOrganizationState.Active
          ? EOrganizationState.Draft
          : EOrganizationState.Active;
      const { meta } = await dispatch(
        updateOrganizationState({ state: request, id: updateData?.id })
      );
      if (meta.requestStatus !== ERequestStatus.FULFILLED) {
        dispatch(setButtonLoading(false));
        return;
      }
      toastSuccess("Success");
      fetchData();
      dispatch(setButtonLoading(false));
    }
  };

  const getActions = useCallback(
    (rowData: IOrganization) => {
      return [
        {
          label: t("View"),
          icon: <IconComponent variant={EIconVariant.View} />,
          onClick: () => {
            setUpdateData(rowData);
            setModalType(EOrganizationModalTypes.View);
            setModalOpen(true);
          },
          permission: EPermissions.GetBookingOrganization,
        },
        {
          label: t("Edit"),
          onClick: () => {
            setUpdateData(rowData);
            setModalType(EOrganizationModalTypes.AddEdit);
            setModalOpen(true);
          },
          icon: <IconComponent variant={EIconVariant.Edit} />,
          permission: EPermissions.UpdateBookingOrganization,
        },
        {
          label: t("Delete"),
          onClick: () => {
            setUpdateData(rowData);
            setModalType(EOrganizationModalTypes.Delete);
            setActionModalOpen(true);
          },
          icon: <IconComponent variant={EIconVariant.Delete} />,
          permission: EPermissions.DeleteBookingOrganizationById,
        },
        {
          label: t(
            rowData?.state === EOrganizationState.Active
              ? "Deactivate"
              : "Activate"
          ),
          onClick: () => {
            setUpdateData(rowData);
            setModalType(EOrganizationModalTypes.StateUpdate);
            setActionModalOpen(true);
          },
          icon: <IconComponent variant={EIconVariant.StateUpdate} />,
          permission: EPermissions.PutBookingOrganizationStateById,
        },
      ];
    },
    [t]
  );

  const init = useCallback(() => {
    if (state?.organization_name) {
      reset({
        ...defaultFilterValues,
        filters: { search: state?.organization_name },
      });
      fetchData({ filters: { search: state?.organization_name } });
    } else {
      fetchData();
    }
  }, [fetchData, state, reset]);

  useEffect(() => {
    init();
  }, [init]);

  return (
    <FormProvider {...methods}>
      <BasicTable<IOrganization>
        tableTitle={"Organization"}
        columns={columns}
        getActions={getActions}
        paginatedData={gridResponseData}
        onChange={fetchData}
        Filter
      />
      <SharedDialog
        open={isModalOpen}
        setOpen={setModalOpen}
        handleCloseCb={closeDeleteModalCb}
        textConfig={
          modalType === EOrganizationModalTypes.AddEdit
            ? {
                title: updateData ? "Update Organization" : "Add Organization",
              }
            : { title: "View organization info" }
        }
        hasActions={false}
      >
        {modalType === EOrganizationModalTypes.AddEdit ? (
          <AddEditOrganization
            updateData={updateData}
            setUpdateData={setUpdateData}
            setModalOpen={setModalOpen}
            fetchData={fetchData}
          />
        ) : (
          <OrganizationDetails updateData={updateData} />
        )}
      </SharedDialog>
      <AlertDialog
        variant={
          modalType === EOrganizationModalTypes.StateUpdate
            ? "warning"
            : "error"
        }
        open={isActionModalOpen}
        setOpen={setActionModalOpen}
        onSuccess={
          modalType === EOrganizationModalTypes.StateUpdate
            ? changeOrganizationState
            : onDeleteOrganization
        }
        handleCloseCb={closeDeleteModalCb}
        isLoading={false}
        textConfig={
          modalType === EOrganizationModalTypes.StateUpdate
            ? {
                title: "Update Organization State",
                description: undefined,
                messageTop: `Are you sure you want to change ${updateData?.name} Organization state?`,
              }
            : {
                title: "Delete Organization",
                description: undefined,
                messageTop: `Are you sure you want to delete ${updateData?.name}?`,
              }
        }
      />
    </FormProvider>
  );
};

export default Organizations;
