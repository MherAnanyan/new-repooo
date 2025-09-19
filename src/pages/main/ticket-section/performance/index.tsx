import { useCallback, useEffect, useState } from "react";
import { FormProvider, useForm, useWatch } from "react-hook-form";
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
import SharedDialog from "shared/ui/Dialog";
import { EEventType, ERequestStatus, ESortDir } from "store/enums";
import { IPerformanceGridRes } from "store/interface/performance";
import {
  selectButtonLoadingState,
  setButtonLoading,
} from "store/slices/common";
import {
  deletePerformance,
  duplicatePerformance,
  getPerformanceGrid,
} from "store/slices/performance";
import Filter from "./components/Filter";
import { columns } from "./data/column";
import { addHours, addYears, isAfter, isBefore, subHours } from "date-fns";
import BasicDateTimePicker from "shared/ui/DateTimePicker";
import { requiredRules } from "shared/helpers/validators";
import { Box } from "@mui/material";
import { convertDateToString } from "shared/helpers";
import UpdateState from "./components/UpdateState";

const sort_config = { orderBy: "start_date", dir: ESortDir.DESC };

const Performance = () => {
  const [isDeleteModalOpen, setDeleteModalOpen] = useState(false);
  const [updateData, setUpdateData] = useState<IPerformanceGridRes | null>(
    null
  );
  const [isStateModalOpen, setStateModalOpen] = useState(false);
  const [isDuplicateModalOpen, setDuplicateModalOpen] = useState(false);

  const dispatch = useAsyncDispatch();

  const isButtonLoading = useSelector(selectButtonLoadingState);

  const { toastSuccess } = useToast();

  const { t } = useTranslation();
  const navigate = useNavigate();

  const methods = useForm({
    defaultValues: {
      ...defaultFilterValues,
      filters: {
        event_id: "",
        location_id: "",
      },
      sorting: sort_config,
      additional: {
        event: null,
        performance: null,
        start_date: addHours(new Date(), 1),
        end_date: addHours(new Date(), 2),
      },
    },
  });

  const { watch, control, setValue } = methods;

  const watchStartDate = useWatch({ control, name: "additional.start_date" });
  const watchEndDate = useWatch({ control, name: "additional.end_date" });

  const endDate = useWatch({ control, name: "additional.start_date" });

  const onDuplicateModalOpen = () => {
    setValue("additional.start_date", addHours(new Date(), 1));
    setValue("additional.end_date", addHours(new Date(), 2));
    setDuplicateModalOpen(true);
  };

  const validateStartDate = (value) => {
    if (value < new Date()) {
      return "Start Date cant be past date";
    }
    if (endDate && value > endDate) {
      return "start Date cant be greater end date";
    }
  };

  const validateEndDate = (value) => {
    if (value < new Date()) {
      return "End Date cant be past date";
    }
    if (value > addYears(new Date(), 1)) {
      return "End Date cant be more then 1 year";
    }
  };

  const onStartDateSet = (start) => {
    if (isBefore(start, watchEndDate)) {
      return;
    }
    setValue("additional.end_date", addHours(start, 1));
  };

  const onEndDateSet = (end) => {
    if (isAfter(end, watchStartDate)) {
      return;
    }
    const now = new Date();
    const oneHourBeforeEnd = subHours(new Date(end), 1);
    const updatedStartDay = oneHourBeforeEnd > now ? oneHourBeforeEnd : now;

    setValue("additional.start_date", updatedStartDay);
  };

  const { gridResponseData, fetchData } = useTableFetch<IPerformanceGridRes>({
    fetchFunction: getPerformanceGrid,
    watch,
  });

  const closeDeleteModalCb = () => {
    setTimeout(() => {
      setUpdateData(null);
    }, 300);
  };

  const onAdd = () => {
    navigate(`/${ERoutes.Performance}/add`);
  };

  const onDuplicateModalSuccess = async () => {
    if (updateData?.id) {
      dispatch(setButtonLoading(true));
      const { meta } = await dispatch(
        duplicatePerformance({
          performance_id: updateData.id,
          start_date: watch("additional.start_date").toISOString(),
          end_date: watch("additional.end_date").toISOString(),
        })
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
      const { meta } = await dispatch(deletePerformance(updateData?.id));
      if (meta.requestStatus !== ERequestStatus.FULFILLED) {
        dispatch(setButtonLoading(false));
        return;
      }
      toastSuccess("Success");
      fetchData({ ...watch(), pageNumber: 1 });
      dispatch(setButtonLoading(false));
    }
  };

  const getActions = (rowData: IPerformanceGridRes) => {
    return [
      ...(rowData.performance_event_type === EEventType.Seated
        ? [
            {
              label: t("Manage Event Chart"),
              onClick: () => {
                navigate(
                  `/${ERoutes.Performance}/${ERoutes.Chart}/${rowData.id}`
                );
              },
              icon: <IconComponent variant={EIconVariant.View} />,
              permission: EPermissions.UpdatePerformance,
            },
            //TODO - do we need Preview here?

            // {
            //   label: t("Preview"),
            //   onClick: () => {
            //     navigate(
            //       `/${ERoutes.Performance}/${ERoutes.PerformancePreview}/${rowData.id}`
            //     );
            //   },
            //   icon: <IconComponent variant={EIconVariant.View} />,
            //   permission: EPermissions.UpdatePerformance,
            // },
          ]
        : []),
      {
        label: t("State Update"),
        onClick: () => {
          setUpdateData(rowData);
          setStateModalOpen(true);
        },
        icon: <IconComponent variant={EIconVariant.StateUpdate} />,
        permission: EPermissions.UpdatePerformance,
      },
      {
        label: t("Duplicate"),
        onClick: () => {
          setUpdateData(rowData);
          onDuplicateModalOpen();
        },
        icon: <IconComponent variant={EIconVariant.Duplicate} />,
        permission: EPermissions.DuplicatePerformance,
      },
      {
        label: t("Edit"),
        onClick: () => {
          navigate(`/${ERoutes.Performance}/edit/${rowData.id}`);
        },
        icon: <IconComponent variant={EIconVariant.Edit} />,
        permission: EPermissions.UpdatePerformance,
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
    ];
  };

  const init = useCallback(() => {
    fetchData({ ...defaultFilterValues, filters: {}, sorting: sort_config });
  }, [fetchData]);

  useEffect(() => {
    init();
  }, [init]);

  return (
    <FormProvider {...methods}>
      <BasicTable<IPerformanceGridRes>
        tableTitle={"Performance"}
        columns={columns}
        getActions={getActions}
        paginatedData={gridResponseData}
        onChange={fetchData}
        Filter={<Filter />}
        addButtonPermission={EPermissions.CreateEvent}
        onAddButtonClick={onAdd}
        showSearch={false}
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
          messageTop: `Are you sure you want to delete ${updateData?.event_name} performance at ${convertDateToString(updateData?.start_date || "")}?`,
        }}
        isLoading={isButtonLoading}
      />
      <SharedDialog
        open={isDuplicateModalOpen}
        setOpen={setDuplicateModalOpen}
        handleCloseCb={closeDeleteModalCb}
        onSuccess={onDuplicateModalSuccess}
        isLoading={isButtonLoading}
        textConfig={{ title: "Duplicate Performance" }}
        hasActions={true}
      >
        <Box
          sx={{
            display: "flex",
            flexFlow: "wrap",
            justifyContent: "space-around",
            gap: 1,
          }}
        >
          <BasicDateTimePicker
            name="additional.start_date"
            label="Start date"
            disablePast
            disableTyping
            rules={{ ...requiredRules, validate: validateStartDate }}
            onChangeCb={(e) => onStartDateSet(e)}
          />
          <BasicDateTimePicker
            name="additional.end_date"
            label="End date"
            disablePast
            disableTyping
            rules={{ ...requiredRules, validate: validateEndDate }}
            onChangeCb={(e) => onEndDateSet(e)}
          />
        </Box>
      </SharedDialog>
      {isStateModalOpen && (
        <UpdateState
          updateData={updateData}
          isStateModalOpen={isStateModalOpen}
          setStateModalOpen={setStateModalOpen}
          closeDeleteModalCb={closeDeleteModalCb}
          isButtonLoading={isButtonLoading}
          fetchData={fetchData}
          watch={watch}
          toastSuccess={toastSuccess}
        />
      )}
    </FormProvider>
  );
};

export default Performance;
