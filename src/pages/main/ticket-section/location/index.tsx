import { useCallback, useEffect, useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router";
import { defaultFilterValues } from "resources/index";
import { EPermissions } from "resources/permissions.enum";
import { ERoutes } from "routes/routes.enum";
import AlertDialog from "shared/components/alertDialog";
import IconComponent from "shared/components/IconComponent";
import { EIconVariant } from "shared/components/IconComponent/icon.enum";
import { useAsyncDispatch } from "shared/hooks/useAsyncDispatch";
import useTableFetch from "shared/hooks/useTableFetch";
import useToast from "shared/hooks/useToast";
import useTranslation from "shared/hooks/useTranslation";
import BasicTable from "shared/ui/DataTable";
import { ERequestStatus } from "store/enums";
import { IEventLocationGridRes } from "store/interface/location";
import {
  selectButtonLoadingState,
  setButtonLoading,
} from "store/slices/common";
import {
  deleteEventLocation,
  getEventLocationGrid,
} from "store/slices/location";
import { columns } from "./data/column";

const Location = () => {
  const [isDeleteModalOpen, setDeleteModalOpen] = useState(false);
  const [updateData, setUpdateData] = useState<IEventLocationGridRes | null>(
    null
  );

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
    },
  });

  const { watch } = methods;

  const { gridResponseData, fetchData } = useTableFetch<IEventLocationGridRes>({
    fetchFunction: getEventLocationGrid,
    watch,
  });

  const closeDeleteModalCb = () => {
    setTimeout(() => {
      setUpdateData(null);
    }, 300);
  };

  const onAdd = () => {
    navigate(`/${ERoutes.EventLocation}/add`);
  };

  const onDeleteLocation = async () => {
    if (updateData?.id) {
      dispatch(setButtonLoading(true));
      const { meta } = await dispatch(deleteEventLocation(updateData?.id));
      if (meta.requestStatus !== ERequestStatus.FULFILLED) {
        dispatch(setButtonLoading(false));
        return;
      }
      toastSuccess("Success");
      fetchData({ ...watch(), pageNumber: 1 });
      dispatch(setButtonLoading(false));
    }
  };

  const getActions = (rowData: IEventLocationGridRes) => {
    return [
      {
        label: t("Edit"),
        onClick: () => {
          navigate(`/${ERoutes.EventLocation}/edit/${rowData.id}`);
        },
        icon: <IconComponent variant={EIconVariant.Edit} />,
        permission: EPermissions.UpdateLocation,
      },
      {
        label: t("Delete"),
        onClick: () => {
          setUpdateData(rowData);
          setDeleteModalOpen(true);
        },
        icon: <IconComponent variant={EIconVariant.Delete} />,
        permission: EPermissions.DeleteLocationById,
      },
      {
        label: t("Schemas"),
        onClick: () => {
          navigate(`/${ERoutes.EventLocation}/${ERoutes.Chart}/${rowData.id}`);
        },
        icon: <IconComponent variant={EIconVariant.Units} />,
        permission: EPermissions.PostChartGrid,
        hideAction: !rowData.has_chart,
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
      <BasicTable<IEventLocationGridRes>
        tableTitle={"Location"}
        columns={columns}
        getActions={getActions}
        paginatedData={gridResponseData}
        onChange={fetchData}
        Filter
        addButtonPermission={EPermissions.CreateLocation}
        onAddButtonClick={onAdd}
      />
      <AlertDialog
        variant="error"
        open={isDeleteModalOpen}
        setOpen={setDeleteModalOpen}
        onSuccess={onDeleteLocation}
        handleCloseCb={closeDeleteModalCb}
        textConfig={{
          title: "Delete Location",
          description: undefined,
          messageTop: `Are you sure you want to delete ${updateData?.name}?`,
        }}
        isLoading={isButtonLoading}
      />
    </FormProvider>
  );
};

export default Location;
