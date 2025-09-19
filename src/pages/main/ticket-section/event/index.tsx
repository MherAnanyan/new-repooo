import { useCallback, useEffect, useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { useNavigate } from "react-router";
import { defaultFilterValues } from "resources/index";
import { EPermissions } from "resources/permissions.enum";
import IconComponent from "shared/components/IconComponent";
import { EIconVariant } from "shared/components/IconComponent/icon.enum";
import useTableFetch from "shared/hooks/useTableFetch";
import useTranslation from "shared/hooks/useTranslation";
import BasicTable from "shared/ui/DataTable";
import { IEventGridRes } from "store/interface/event";
import {
  deleteEvent,
  getEventsGrid,
  updateEventState,
} from "store/slices/event";
import { columns } from "./data/column";
import { ERoutes } from "routes/routes.enum";
import AlertDialog from "shared/components/alertDialog";
import { useAsyncDispatch } from "shared/hooks/useAsyncDispatch";
import {
  selectButtonLoadingState,
  setButtonLoading,
} from "store/slices/common";
import { ERequestStatus } from "store/enums";
import useToast from "shared/hooks/useToast";
import SharedDialog from "shared/ui/Dialog";
import BasicSelect from "shared/ui/Select";
import { eventStateList } from "./data/constants";
import { useSelector } from "react-redux";
import EventAdvancedFilter from "./components/EventAdvancedFilters";

const EventPage = () => {
  const [isDeleteModalOpen, setDeleteModalOpen] = useState(false);
  const [updateData, setUpdateData] = useState<IEventGridRes | null>(null);
  const [isStateModalOpen, setStateModalOpen] = useState(false);

  const dispatch = useAsyncDispatch();

  const isButtonLoading = useSelector(selectButtonLoadingState);

  const { toastSuccess } = useToast();

  const { t } = useTranslation();
  const navigate = useNavigate();

  const methods = useForm({
    defaultValues: {
      ...defaultFilterValues,
      filters: {
        search: "",
      },
      state: 1,
    },
  });

  const { watch, setValue } = methods;

  const { gridResponseData, fetchData } = useTableFetch<IEventGridRes>({
    fetchFunction: getEventsGrid,
    watch,
  });

  const closeDeleteModalCb = () => {
    setTimeout(() => {
      setUpdateData(null);
    }, 300);
  };

  const onAdd = () => {
    navigate(`/${ERoutes.Events}/add`);
  };

  const updateState = async () => {
    if (updateData?.id) {
      dispatch(setButtonLoading(true));
      const { meta } = await dispatch(
        updateEventState({ id: updateData.id, state: watch("state") })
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

  const onDeleteEvent = async () => {
    if (updateData?.id) {
      dispatch(setButtonLoading(true));
      const { meta } = await dispatch(deleteEvent(updateData?.id));
      if (meta.requestStatus !== ERequestStatus.FULFILLED) {
        dispatch(setButtonLoading(false));
        return;
      }
      toastSuccess("Success");
      fetchData({ ...watch(), pageNumber: 1 });
      dispatch(setButtonLoading(false));
    }
  };

  const getActions = (rowData: IEventGridRes) => {
    return [
      {
        label: t("Add Performance"),
        onClick: () => {
          navigate(`/${ERoutes.Performance}/add`, {
            state: {
              event_id: rowData.id,
            },
          });
        },
        icon: <IconComponent variant={EIconVariant.Add} />,
        permission: EPermissions.CreatePerformance,
      },
      {
        label: t("Add/Edit Media"),
        onClick: () => {
          navigate(`/${ERoutes.Events}/media/${rowData.id}`, {
            state: {
              event_id: rowData.id,
            },
          });
        },
        icon: <IconComponent variant={EIconVariant.Media} />,
        permission: EPermissions.UploadEventImage,
      },
      {
        label: t("Edit"),
        onClick: () => {
          navigate(`/${ERoutes.Events}/edit/${rowData.id}`);
        },
        icon: <IconComponent variant={EIconVariant.Edit} />,
        permission: EPermissions.UpdateEvent,
      },
      {
        label: t("Delete"),
        onClick: () => {
          setUpdateData(rowData);
          setDeleteModalOpen(true);
        },
        icon: <IconComponent variant={EIconVariant.Delete} />,
        permission: EPermissions.DeleteEventById,
      },
      {
        label: t("State Update"),
        onClick: () => {
          setUpdateData(rowData);
          setValue("state", rowData.state);
          setStateModalOpen(true);
        },
        icon: <IconComponent variant={EIconVariant.StateUpdate} />,
        permission: EPermissions.UpdateEvent,
      },
    ];
  };

  const init = useCallback(() => {
    fetchData();
  }, [fetchData]);

  useEffect(() => {
    init();
  }, [init]);

  return (
    <FormProvider {...methods}>
      <BasicTable<IEventGridRes>
        tableTitle={"Events"}
        columns={columns}
        getActions={getActions}
        paginatedData={gridResponseData}
        onChange={fetchData}
        AdvancedFilters={<EventAdvancedFilter />}
        addButtonPermission={EPermissions.CreateEvent}
        onAddButtonClick={onAdd}
      />
      <AlertDialog
        variant="error"
        open={isDeleteModalOpen}
        setOpen={setDeleteModalOpen}
        onSuccess={onDeleteEvent}
        handleCloseCb={closeDeleteModalCb}
        textConfig={{
          title: "Delete event",
          description: undefined,
          messageTop: `Are you sure you want to delete ${updateData?.title} ?`,
        }}
        isLoading={isButtonLoading}
      />
      {isStateModalOpen && (
        <SharedDialog
          open={isStateModalOpen}
          setOpen={setStateModalOpen}
          handleCloseCb={closeDeleteModalCb}
          onSuccess={updateState}
          isLoading={isButtonLoading}
          textConfig={{ title: "Update state" }}
          hasActions={true}
        >
          <BasicSelect
            label="Event state"
            options={eventStateList}
            name="state"
          />
        </SharedDialog>
      )}
    </FormProvider>
  );
};

export default EventPage;
