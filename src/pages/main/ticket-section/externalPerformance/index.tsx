import { useCallback, useEffect, useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { useSelector } from "react-redux";
import { defaultFilterValues } from "resources/index";
import { EPermissions } from "resources/permissions.enum";
import AlertDialog from "shared/components/alertDialog";
import IconComponent from "shared/components/IconComponent";
import { EIconVariant } from "shared/components/IconComponent/icon.enum";
import { useAsyncDispatch } from "shared/hooks/useAsyncDispatch";
import useTableFetch from "shared/hooks/useTableFetch";
import useToast from "shared/hooks/useToast";
import useTranslation from "shared/hooks/useTranslation";
import BasicTable from "shared/ui/DataTable";
import SharedDialog from "shared/ui/Dialog";
import BasicSelect from "shared/ui/Select";
import { ERequestStatus } from "store/enums";
import { IExternalPerformance } from "store/interface/performance";
import {
  selectButtonLoadingState,
  setButtonLoading,
} from "store/slices/common";
import {
  addChartToPerformance,
  getExternalPerformanceGrid,
  updateExternalPerformanceState,
} from "store/slices/performance";
import { performanceStateList } from "../performance/data/constants";
import { columns } from "./data/column";
import { Box } from "@mui/material";
import ButtonLoader from "shared/ui/ButtonLoader";
import { BasicTypography } from "shared/ui/Typography";
import Filter from "./components/ExternalPerformanceFilter";

const ExternalPerformancePage = ({ source }) => {
  const dispatch = useAsyncDispatch();
  const [isAddChartModalOpen, setAddChartModalOpen] = useState(false);
  const [updateData, setUpdateData] = useState<IExternalPerformance | null>(
    null
  );
  const [isStateModalOpen, setStateModalOpen] = useState(false);
  const { t } = useTranslation();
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

  const { gridResponseData, fetchData } = useTableFetch<IExternalPerformance>({
    fetchFunction: getExternalPerformanceGrid,
    watch,
  });

  const closeDeleteModalCb = () => {
    setTimeout(() => {
      setUpdateData(null);
    }, 300);
  };

  const handleClose = () => {
    setStateModalOpen(false);
  };

  const onAddChart = async () => {
    if (updateData?.id) {
      dispatch(setButtonLoading(true));
      const { meta } = await dispatch(addChartToPerformance(updateData?.id));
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

  const updateState = async () => {
    if (updateData?.id) {
      dispatch(setButtonLoading(true));
      const { meta } = await dispatch(
        updateExternalPerformanceState({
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

  const getActions = (rowData: IExternalPerformance) => {
    return [
      {
        label: t("update_state"),
        onClick: () => {
          setUpdateData(rowData);
          setStateModalOpen(true);
        },
        icon: <IconComponent variant={EIconVariant.StateUpdate} />,
        permission: EPermissions.UpdateExternalPerformanceState,
      },
      ...(!rowData?.performance_key
        ? [
            {
              label: t("add_chart"),
              onClick: () => {
                setUpdateData(rowData);
                setAddChartModalOpen(true);
              },
              icon: <IconComponent variant={EIconVariant.Edit} />,
              permission: EPermissions.AddChartToCategories,
            },
          ]
        : []),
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
  }, [fetchData, source]);

  useEffect(() => {
    init();
  }, [init]);

  return (
    <FormProvider {...methods}>
      <BasicTable<IExternalPerformance>
        tableTitle={"External Performances"}
        columns={columns}
        getActions={getActions}
        paginatedData={gridResponseData}
        onChange={fetchData}
        Filter={<Filter />}
        showSearch={false}
      />
      <AlertDialog
        variant="error"
        open={isAddChartModalOpen}
        setOpen={setAddChartModalOpen}
        onSuccess={onAddChart}
        handleCloseCb={closeDeleteModalCb}
        textConfig={{
          title: "Add chart",
          description: undefined,
          messageTop: `Are you sure you want to add chart?`,
        }}
        isLoading={isButtonLoading}
      />
      {isStateModalOpen && (
        <SharedDialog
          open={isStateModalOpen}
          setOpen={setStateModalOpen}
          handleCloseCb={closeDeleteModalCb}
          onSuccess={updateState}
          textConfig={{ title: "Update state" }}
          hasActions={false}
        >
          <BasicSelect
            label="Performance state"
            options={performanceStateList}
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

export default ExternalPerformancePage;
