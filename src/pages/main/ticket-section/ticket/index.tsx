import { useCallback, useEffect, useMemo, useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { defaultFilterValues } from "resources/index";
import useTableFetch from "shared/hooks/useTableFetch";
import BasicTable from "shared/ui/DataTable";
import { ITicket, ITicketGridResponseItem } from "store/interface/ticket";
import {
  downloadTicket,
  getTicketGrid,
  refoundTicket,
  resendTicket,
} from "store/slices/ticket";
import { columns } from "./data/column";
import { Link } from "react-router";
import { truncateText } from "shared/helpers";
import { Box, Tooltip, Typography } from "@mui/material";
import Filter from "./components/filter";
import { EPermissions } from "resources/permissions.enum";
import IconComponent from "shared/components/IconComponent";
import { EIconVariant } from "shared/components/IconComponent/icon.enum";
import useTranslation from "shared/hooks/useTranslation";
import { useAsyncDispatch } from "shared/hooks/useAsyncDispatch";
import { ERequestStatus, ETicketState } from "store/enums";
import useUserPermission from "shared/hooks/useUserPermission";
import ButtonLoader from "shared/ui/ButtonLoader";
import SharedDialog from "shared/ui/Dialog";
import { BasicTypography } from "shared/ui/Typography";
import {
  selectButtonLoadingState,
  selectCurrentLanguage,
  setButtonLoading,
} from "store/slices/common";
import { ESelectableType } from "shared/ui/DataTable/constants";
import { useSelector } from "react-redux";
import toast from "react-hot-toast";
import RightDrawer from "shared/ui/Drawer";
import ExportExcel from "./components/ExportExcel";

const Ticket = () => {
  const [isResendModalOpen, setResendModalOpen] = useState(false);
  const [isExportExcelOpen, setExportExcelOpen] = useState(false);
  const [selectedRows, setSelectedRows] = useState<number[]>([]);
  const [isRefundModalOpen, setRefundModalOpen] = useState(false);
  const [updateData, setUpdateData] = useState<ITicket | null>(null);

  const currentLang = useSelector(selectCurrentLanguage);
  const { hasPermission } = useUserPermission();

  const dispatch = useAsyncDispatch();
  const { t } = useTranslation();

  const isButtonLoading = useSelector(selectButtonLoadingState);

  const methods = useForm({
    defaultValues: {
      ...defaultFilterValues,
    },
  });

  const { watch } = methods;

  const { gridResponseData, fetchData } = useTableFetch<ITicket>({
    fetchFunction: getTicketGrid,
    watch,
  });

  const handleDownloadTicket = async (id) => {
    const { meta, payload } = await dispatch(downloadTicket(id));
    if (meta.requestStatus === ERequestStatus.FULFILLED) {
      const url = window.URL.createObjectURL(payload);

      const link = document.createElement("a");
      link.href = url;
      link.download = `voucher-${id}.pdf`;
      link.click();

      window.URL.revokeObjectURL(url);
    }
  };

  const handleRefoundTicket = async () => {
    dispatch(setButtonLoading(true));
    const id = Number(updateData?.id);
    if (id) {
      const { meta } = await dispatch(refoundTicket(id));
      if (meta.requestStatus !== ERequestStatus.FULFILLED) {
        dispatch(setButtonLoading(false));
        return;
      }
      fetchData();
      toast.success(t("ticket_refund_successfully"));
    }
    dispatch(setButtonLoading(false));
    setRefundModalOpen(false);
  };

  const resendTicketVoucher = async () => {
    dispatch(setButtonLoading(true));
    const { meta } = await dispatch(resendTicket({ order_ids: selectedRows }));
    if (meta.requestStatus !== ERequestStatus.FULFILLED) {
      dispatch(setButtonLoading(false));
      return;
    }
    toast.success(t("tickets_resend_successfully"));
    dispatch(setButtonLoading(false));
    setSelectedRows([]);
    setResendModalOpen(false);
  };

  const updatedColumns = useMemo(() => {
    return [
      ...columns,
      {
        label: "Event",
        field: "event",
        layout: (record: ITicketGridResponseItem) => {
          const eventName = record.external_performance?.id
            ? record.external_performance.external_event.name?.[
                currentLang || 1
              ]
            : record?.performance?.event_name;
          const truncatedEventName = truncateText(eventName, 15);
          const tooltipTitle = truncatedEventName <= eventName && eventName;
          const url = record.external_performance?.id
            ? `/externalEvents/edit/${record?.external_performance?.external_event?.id}`
            : `/events/edit/${record?.performance?.performance_event_id}`;
          return (
            <Tooltip title={tooltipTitle}>
              <Link to={url} target="_blank">
                {truncatedEventName}
              </Link>
            </Tooltip>
          );
        },
      },
      {
        label: "Performance",
        field: "performance",
        layout: (record: ITicketGridResponseItem) => {
          if (!record?.external_performance?.external_event?.id) {
            return (
              <Link
                to={`/performance/edit/${record?.performance?.id}`}
                target="_blank"
              >
                #{record?.performance?.id}
              </Link>
            );
          } else {
            return <Typography>#{record?.external_performance?.id}</Typography>;
          }
        },
      },
    ];
  }, [currentLang]);

  const hasResendTicketPermission = useMemo(() => {
    return hasPermission(EPermissions.ResendTicket);
  }, [hasPermission]);

  const hasExportPermission = useMemo(() => {
    return hasPermission(EPermissions.ExportTickets);
  }, [hasPermission]);

  const getActions = (rowData: ITicket) => {
    return [
      ...(rowData?.state === ETicketState.Paid
        ? [
            {
              label: t("Download"),
              onClick: () => {
                handleDownloadTicket(rowData.id);
              },
              icon: <IconComponent variant={EIconVariant.Download} />,
              permission: EPermissions.DownloadTicketVoucher,
            },
            {
              label: t("Refound"),
              onClick: () => {
                setUpdateData(rowData);
                setRefundModalOpen(true);
              },
              icon: <IconComponent variant={EIconVariant.Edit} />,
              permission: EPermissions.RefoundTickets,
            },
          ]
        : []),
    ];
  };

  const GeneralActions = useCallback(() => {
    return (
      <Box sx={{ display: "flex", gap: 3 }}>
        {hasExportPermission && (
          <ButtonLoader
            isLoading={false}
            onClick={() => {
              setExportExcelOpen(true);
            }}
          >
            <BasicTypography title="export_excel" />
          </ButtonLoader>
        )}
        {hasResendTicketPermission && (
          <ButtonLoader
            isLoading={false}
            disabled={!selectedRows?.length}
            onClick={() => {
              setResendModalOpen(true);
            }}
          >
            <BasicTypography title="Resend" />
          </ButtonLoader>
        )}
      </Box>
    );
  }, [selectedRows?.length, hasResendTicketPermission, hasExportPermission]);

  const disabledRowIds = useMemo(() => {
    return gridResponseData?.data
      ?.filter((item) => item.state !== ETicketState.Paid)
      .map((item) => item?.orders?.[0]?.order_id);
  }, [gridResponseData]);

  const init = useCallback(() => {
    fetchData({ ...defaultFilterValues, filters: {} });
  }, [fetchData]);

  useEffect(() => {
    init();
  }, [init]);

  return (
    <>
      <FormProvider {...methods}>
        <BasicTable<ITicket>
          selectable
          tableTitle={"Tickets"}
          AdvancedFilters={<Filter />}
          showSearch={false}
          getActions={getActions}
          columns={updatedColumns}
          paginatedData={gridResponseData}
          onChange={fetchData}
          selectedList={selectedRows}
          setSelectedList={setSelectedRows}
          GeneralActions={<GeneralActions />}
          selectable_type={ESelectableType.Tickets}
          disabledRowIds={disabledRowIds}
        />
        {isResendModalOpen && (
          <SharedDialog
            open={isResendModalOpen}
            onSuccess={resendTicketVoucher}
            setOpen={setResendModalOpen}
            textConfig={{
              title: "Resend",
              description: "",
            }}
            hasActions={false}
          >
            <>
              <Typography>
                {t(" Are you sure you want to send tickets")}
              </Typography>
              <Box sx={{ display: "flex", gap: 2, justifyContent: "flex-end" }}>
                <ButtonLoader
                  isLoading={false}
                  disabled={!selectedRows?.length}
                  variant="outlined"
                  onClick={() => {
                    setResendModalOpen(false);
                  }}
                >
                  <BasicTypography title="cancel" />
                </ButtonLoader>
                <ButtonLoader
                  isLoading={isButtonLoading}
                  onClick={resendTicketVoucher}
                >
                  <BasicTypography title="Resend" />
                </ButtonLoader>
              </Box>
            </>
          </SharedDialog>
        )}
        {isRefundModalOpen && (
          <SharedDialog
            open={isRefundModalOpen}
            setOpen={setRefundModalOpen}
            onSuccess={handleRefoundTicket}
            textConfig={{
              title: "Refund",
              description: t(" Are you sure you want to refund ticket"),
            }}
            isLoading={isButtonLoading}
          />
        )}
      </FormProvider>
      <RightDrawer
        width={400}
        open={isExportExcelOpen}
        setOpen={setExportExcelOpen}
        title={"export_excel"}
      >
        <ExportExcel />
      </RightDrawer>
    </>
  );
};

export default Ticket;
