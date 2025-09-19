import { useCallback, useEffect, useMemo, useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import BasicTable from "shared/ui/DataTable";
import { columns } from "./data/column";
import { ERoutes } from "routes/routes.enum";
import { EPermissions } from "resources/permissions.enum";
import { EIconVariant } from "shared/components/IconComponent/icon.enum";
import IconComponent from "shared/components/IconComponent";
import useTableFetch from "shared/hooks/useTableFetch";
import { INotification, INotificationData } from "store/interface/notification";
import {
  getNotificationGrid,
  notificationMarksAsAllRead,
  selectNotifications,
} from "store/slices/notification";
import { defaultFilterValues } from "resources/index";
import SharedDialog from "shared/ui/Dialog";
import { useLocation, useNavigate } from "react-router";
import { NotificationDetails } from "./components/notificationDetails";
import { useDispatch, useSelector } from "react-redux";
import ButtonLoader from "shared/ui/ButtonLoader";
import { AppDispatch } from "store/store";
import { ERequestStatus } from "store/enums";
import { BasicTypography } from "shared/ui/Typography";
import useTranslation from "shared/hooks/useTranslation";
import useToast from "shared/hooks/useToast";

const Notifications = () => {
  const { t } = useTranslation();
  const { toastSuccess } = useToast();
  const location = useLocation();
  const notificationId = location?.state;
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();
  const notificationsData = useSelector(selectNotifications);
  const notifications = notificationsData?.data;
  const [selectedNotification, setSelectedNotification] =
    useState<INotification | null>(null);
  const notifyId = selectedNotification?.id || notificationId;
  const [selectedRows, setSelectedRows] = useState<number[]>([]);
  const [isDetailModalOpen, setDetailModalOpen] = useState(false);

  const disabledRowIds = useMemo(() => {
    return notificationsData?.data
      ?.filter((item) => item.is_read && item.id)
      .map((item) => item.id);
  }, [notificationsData]);

  const methods = useForm({
    defaultValues: {
      ...defaultFilterValues,
      filters: {},
    },
  });

  const { watch } = methods;

  const { fetchData } = useTableFetch<INotificationData>({
    fetchFunction: getNotificationGrid,
    watch,
  });

  const currentNotificationData = useMemo(() => {
    return notifications?.find((item) => item?.id === Number(notifyId)) || null;
  }, [notifyId, notifications]);

  const closeDetailModal = useCallback(() => {
    setSelectedNotification(null);
    setDetailModalOpen(false);
    navigate(`/${ERoutes.Notification}`, { replace: true, state: null });
  }, [navigate]);

  const init = useCallback(() => {
    fetchData();
  }, [fetchData]);

  const onView = useCallback(() => {
    if (notifyId) {
      setSelectedNotification(currentNotificationData);
      setDetailModalOpen(true);
    }
  }, [currentNotificationData, notifyId]);

  const onReadSelectedNots = useCallback(async () => {
    const { meta } = await dispatch(
      notificationMarksAsAllRead({
        notificationIds: selectedRows as number[],
      })
    );
    if (meta.requestStatus !== ERequestStatus.FULFILLED) {
      return;
    }
    toastSuccess("Success");
    setSelectedRows([]);
  }, [dispatch, selectedRows, t]);

  const getActions = useCallback(
    (rowData: INotification) => [
      {
        label: t("View"),
        icon: <IconComponent variant={EIconVariant.View} />,
        onClick: () => {
          setSelectedNotification(rowData);
          onView();
        },
        permission: EPermissions.GetFacilityGroup,
      },
    ],
    [onView, t]
  );

  useEffect(() => {
    onView();
  }, [notificationId, onView]);

  useEffect(() => {
    if (notifications?.length) {
      return;
    }
    init();
  }, [init, notifications?.length]);

  const GeneralActions = useCallback(() => {
    return (
      <ButtonLoader
        isLoading={false}
        onClick={onReadSelectedNots}
        disabled={!selectedRows.length}
      >
        <BasicTypography title="Make Read" />
      </ButtonLoader>
    );
  }, [onReadSelectedNots, selectedRows.length]);

  return (
    <FormProvider {...methods}>
      <BasicTable<INotification>
        tableTitle="Notifications"
        columns={columns}
        getActions={getActions}
        paginatedData={notificationsData}
        onChange={fetchData}
        selectable={true}
        selectedList={selectedRows}
        setSelectedList={setSelectedRows}
        GeneralActions={<GeneralActions />}
        disabledRowIds={disabledRowIds}
      />
      <SharedDialog
        open={isDetailModalOpen}
        setOpen={setDetailModalOpen}
        handleCloseCb={closeDetailModal}
        hasActions={false}
        textConfig={{
          title: "Notification Detail",
        }}
      >
        <NotificationDetails selectedNotification={selectedNotification} />
      </SharedDialog>
    </FormProvider>
  );
};

export default Notifications;
