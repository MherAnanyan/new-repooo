import { useCallback, useEffect, useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { EPermissions } from "resources/permissions.enum";
import BasicTable from "shared/ui/DataTable";
import IconComponent from "shared/components/IconComponent";
import { EIconVariant } from "shared/components/IconComponent/icon.enum";
import { useSelector } from "react-redux";
import { useAsyncDispatch } from "shared/hooks/useAsyncDispatch";
import useTranslation from "shared/hooks/useTranslation";
import {
  selectButtonLoadingState,
  setButtonLoading,
} from "store/slices/common";
import useTableFetch from "shared/hooks/useTableFetch";
import {
  getEventOrganizationsGrid,
  removeEventOrganization,
  updateEventOrganizationState,
} from "store/slices/event";
import { IEventOrganizationGridRes } from "store/interface/event";
import { defaultFilterValues } from "resources/index";
import SharedDialog from "shared/ui/Dialog";
import { AddEditEventOrganization } from "./components/AddEditEventOrganization";
import { EOrganizationState, ERequestStatus } from "store/enums";
import AlertDialog from "shared/components/alertDialog";
import toast from "react-hot-toast";
import { EOrganizationModalTypes } from "pages/main/booking/organizations/enum";
import { columns } from "./data/column";

export const EventOrganizations = () => {
  const { t } = useTranslation();

  const [isActionModalOpen, setActionModalOpen] = useState(false);
  const [isAddEditModalOpen, setAddEditModalOpen] = useState(false);
  const [modalType, setModalType] = useState<EOrganizationModalTypes>();

  const [updateData, setUpdateData] =
    useState<IEventOrganizationGridRes | null>(null);

  const dispatch = useAsyncDispatch();

  const isButtonLoading = useSelector(selectButtonLoadingState);

  const methods = useForm({
    defaultValues: {
      ...defaultFilterValues,
      filters: {
        search: "",
      },
      name: "",
      manager: "",
      bankAccountNumber: "",
    },
  });
  const { watch } = methods;
  const { gridResponseData, fetchData } = useTableFetch({
    fetchFunction: getEventOrganizationsGrid,
    watch,
  });

  const onDeleteEventOrg = async () => {
    if (updateData?.id) {
      dispatch(setButtonLoading(true));
      const { meta } = await dispatch(removeEventOrganization(updateData?.id));
      if (meta.requestStatus !== ERequestStatus.FULFILLED) {
        dispatch(setButtonLoading(false));
        return;
      }
      toast.success("Success");
      fetchData({ ...watch(), pageNumber: 1 });
      dispatch(setButtonLoading(false));
    }
  };

  const changeEventOrganizationState = async () => {
    if (updateData?.id) {
      dispatch(setButtonLoading(true));
      const request =
        updateData?.state === EOrganizationState.Active
          ? EOrganizationState.Draft
          : EOrganizationState.Active;
      const { meta } = await dispatch(
        updateEventOrganizationState({ state: request, id: updateData?.id })
      );
      if (meta.requestStatus !== ERequestStatus.FULFILLED) {
        dispatch(setButtonLoading(false));
        return;
      }
      toast.success("Success");
      fetchData();
      dispatch(setButtonLoading(false));
    }
  };

  const onAdd = () => {
    setModalType(EOrganizationModalTypes.AddEdit);
    setAddEditModalOpen(true);
  };

  const getActions = (rowData: IEventOrganizationGridRes) => {
    return [
      {
        label: t("Edit"),
        onClick: () => {
          setAddEditModalOpen(true);
          setUpdateData(rowData);
          setModalType(EOrganizationModalTypes.AddEdit);
        },
        icon: <IconComponent variant={EIconVariant.Edit} />,
        permission: EPermissions.PostEventOrganization,
      },
      {
        label: t("Delete"),
        onClick: () => {
          setUpdateData(rowData);
          setActionModalOpen(true);
          setModalType(EOrganizationModalTypes.Delete);
        },
        icon: <IconComponent variant={EIconVariant.Delete} />,
        permission: EPermissions.PostEventOrganization,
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
        permission: EPermissions.PutEventOrganizationStateById,
      },
    ];
  };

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

  return (
    <FormProvider {...methods}>
      <BasicTable<IEventOrganizationGridRes>
        tableTitle={"Event Organization"}
        columns={columns}
        getActions={getActions}
        paginatedData={gridResponseData}
        onChange={fetchData}
        Filter
        addButtonPermission={EPermissions.CreateLocation}
        onAddButtonClick={onAdd}
      />
      <SharedDialog
        open={isAddEditModalOpen}
        setOpen={setAddEditModalOpen}
        handleCloseCb={closeDeleteModalCb}
        isLoading={isButtonLoading}
        textConfig={
          modalType === EOrganizationModalTypes.AddEdit
            ? {
                title: updateData
                  ? "Update event organization"
                  : "Add event organization",
              }
            : { title: "View event organization info" }
        }
        hasActions={false}
      >
        <AddEditEventOrganization
          updateData={updateData}
          setUpdateData={setUpdateData}
          setModalOpen={setAddEditModalOpen}
          fetchData={fetchData}
          isLoading={isButtonLoading}
        />
      </SharedDialog>
      <AlertDialog
        variant={
          modalType === EOrganizationModalTypes.StateUpdate
            ? "warning"
            : "error"
        }
        open={isActionModalOpen}
        setOpen={setActionModalOpen}
        handleCloseCb={closeDeleteModalCb}
        onSuccess={
          modalType === EOrganizationModalTypes.StateUpdate
            ? changeEventOrganizationState
            : onDeleteEventOrg
        }
        isLoading={isButtonLoading}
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
