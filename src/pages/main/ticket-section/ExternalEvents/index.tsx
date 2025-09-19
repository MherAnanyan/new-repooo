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
import {
  getExternalEventsGrid,
  updateExternalEventState,
} from "store/slices/event";
import { columns, eventExternalStateList } from "./data/column";
import { ERoutes } from "routes/routes.enum";
import { IExternalEventGridRes } from "store/interface/externalEvent";
import SharedDialog from "shared/ui/Dialog";
import { useAsyncDispatch } from "shared/hooks/useAsyncDispatch";
import {
  selectButtonLoadingState,
  setButtonLoading,
} from "store/slices/common";
import { useSelector } from "react-redux";
import { ERequestStatus } from "store/enums";
import BasicSelect from "shared/ui/Select";
import useToast from "shared/hooks/useToast";
import { Box } from "@mui/material";
import ButtonLoader from "shared/ui/ButtonLoader";
import { BasicTypography } from "shared/ui/Typography";

const EventPage = ({ source }) => {
  const dispatch = useAsyncDispatch();
  const [updateData, setUpdateData] = useState<IExternalEventGridRes | null>(
    null
  );
  const [isStateModalOpen, setStateModalOpen] = useState(false);
  const { t } = useTranslation();
  const navigate = useNavigate();
  const isButtonLoading = useSelector(selectButtonLoadingState);

  const { toastSuccess } = useToast();

  const methods = useForm({
    defaultValues: {
      ...defaultFilterValues,
      filters: {
        search: "",
        source,
      },
      state: 1,
    },
  });

  const { watch, reset } = methods;

  const { gridResponseData, fetchData } = useTableFetch<IExternalEventGridRes>({
    fetchFunction: getExternalEventsGrid,
    watch,
  });

  const handleClose = () => {
    setStateModalOpen(false);
  };

  const closeDeleteModalCb = () => {
    setTimeout(() => {
      setUpdateData(null);
    }, 300);
  };

  const updateState = async () => {
    if (updateData?.id) {
      dispatch(setButtonLoading(true));
      const { meta } = await dispatch(
        updateExternalEventState({
          id: updateData.id,
          state: watch("state"),
        })
      );
      if (meta.requestStatus !== ERequestStatus.FULFILLED) {
        dispatch(setButtonLoading(false));
        return;
      }
      handleClose();
      toastSuccess("Success");
      fetchData({ ...watch(), pageNumber: 1 });
      dispatch(setButtonLoading(false));
    }
  };

  const getActions = (rowData: IExternalEventGridRes) => {
    return [
      {
        label: t("Edit"),
        onClick: () => {
          navigate(`/${ERoutes.ExternalEvents}/edit/${rowData.id}`);
        },
        icon: <IconComponent variant={EIconVariant.Edit} />,
        permission: EPermissions.UpdateExternalEventState,
      },
      {
        label: t("update_state"),
        onClick: () => {
          setUpdateData(rowData);
          setStateModalOpen(true);
        },
        icon: <IconComponent variant={EIconVariant.StateUpdate} />,
        permission: EPermissions.UpdateExternalEventState,
      },
      {
        label: t("Add/Edit Media"),
        onClick: () => {
          navigate(`/${ERoutes.Events}/media/${rowData.id}`, {
            state: {
              external_event_id: rowData.id,
            },
          });
        },
        icon: <IconComponent variant={EIconVariant.Media} />,
        permission: EPermissions.UploadEventImage,
      },
    ];
  };

  const init = useCallback(() => {
    reset({
      ...defaultFilterValues,
      filters: {
        search: "",
        source,
      },
    });
    fetchData({ ...defaultFilterValues, filters: { source } });
  }, [fetchData, source, reset]);

  useEffect(() => {
    init();
  }, [init]);

  return (
    <FormProvider {...methods}>
      <BasicTable<IExternalEventGridRes>
        tableTitle={"External Events"}
        columns={columns}
        getActions={getActions}
        paginatedData={gridResponseData}
        onChange={fetchData}
        Filter
      />
      {isStateModalOpen && (
        <SharedDialog
          open={isStateModalOpen}
          setOpen={setStateModalOpen}
          handleCloseCb={closeDeleteModalCb}
          onSuccess={updateState}
          isLoading={isButtonLoading}
          textConfig={{ title: "Update state" }}
          hasActions={false}
        >
          <BasicSelect
            label="Event state"
            options={eventExternalStateList}
            name="state"
          />
          <Box sx={{ display: "flex", gap: 2, justifyContent: "end", mt: 2 }}>
            <ButtonLoader
              variant="outlined"
              onClick={handleClose}
              isLoading={false}
            >
              <BasicTypography title="Cancel" variant="button" />
            </ButtonLoader>
            <ButtonLoader onClick={updateState} isLoading={isButtonLoading}>
              <BasicTypography title="submit" variant="button" />
            </ButtonLoader>
          </Box>
        </SharedDialog>
      )}
    </FormProvider>
  );
};

export default EventPage;
