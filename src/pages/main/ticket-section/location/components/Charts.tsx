import { useCallback, useEffect, useMemo, useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { useDispatch, useSelector } from "react-redux";
import { useParams } from "react-router";

import BasicTable from "shared/ui/DataTable";
import { AppDispatch } from "store/store";

import { Box } from "@mui/material";
import { EPermissions } from "resources/permissions.enum";
import IconComponent from "shared/components/IconComponent";
import { EIconVariant } from "shared/components/IconComponent/icon.enum";
import { requiredRules } from "shared/helpers/validators";
import useToast from "shared/hooks/useToast";
import useTranslation from "shared/hooks/useTranslation";
import SharedDialog from "shared/ui/Dialog";
import InputField from "shared/ui/TextInput";
import { ERequestStatus } from "store/enums";
import { IEventLocationChart } from "store/interface/chart";
import {
  addChart,
  duplicateChart,
  getCharts,
  selectCharts,
  updateChart,
} from "store/slices/chart";
import {
  selectButtonLoadingState,
  setButtonLoading,
  setTableLoading,
} from "store/slices/common";
import { chartColumns } from "../data/column";
import ButtonLoader from "shared/ui/ButtonLoader";
import { BasicTypography } from "shared/ui/Typography";
import EditChartConfig from "./EditChartConfig";
import useUserPermission from "shared/hooks/useUserPermission";

export default function Charts() {
  const [isModalOpen, setModalOpen] = useState(false);
  const [isDuplicateModalOpen, setDuplicateModalOpen] = useState(false);
  const [isLoading, setLoading] = useState(false);
  const [updateData, setUpdateData] = useState<IEventLocationChart | null>(
    null
  );
  const [isChartModalOpen, setChartModalOpen] = useState(false);
  const { t } = useTranslation();
  const { toastSuccess } = useToast();
  const { hasPermission } = useUserPermission();
  const { toastError } = useToast();
  const dispatch = useDispatch<AppDispatch>();
  const params = useParams();
  const locationId = params?.id;
  const isButtonLoading = useSelector(selectButtonLoadingState);
  const charts = useSelector(selectCharts);

  const mainChart =
    charts?.find((chart) => chart?.name === "Main") || charts?.[0];

  const methods = useForm({
    defaultValues: { name: "", duplicate_name: "" },
  });

  const { setValue, watch, handleSubmit, getValues, reset } = methods;
  const hasUpdateCHartPermission = useMemo(() => {
    return hasPermission(EPermissions.UpdateChart);
  }, [hasPermission]);

  const onEdit = async (data: IEventLocationChart) => {
    setUpdateData(data);
    setChartModalOpen(true);
  };

  const onDuplicateSchema = async () => {
    if (!mainChart) {
      return;
    }
    const duplicateName = getValues("duplicate_name").trim();

    const isNameTaken = charts.some(
      (chart) => chart.name?.toLowerCase() === duplicateName.toLowerCase()
    );
    if (isNameTaken) {
      toastError("name_already_used");
      return;
    }

    const formData = {
      name: duplicateName,
      location_id: Number(locationId),
      key: mainChart?.key,
    };
    setLoading(true);
    const { meta } = await dispatch(duplicateChart(formData));
    if (!meta.requestStatus || !locationId) {
      setLoading(false);
      return;
    }
    const res = await dispatch(getCharts(locationId));
    if (!res.meta.requestStatus) {
      setLoading(false);
    }
    toastSuccess("Chart duplicated successfully");
    setLoading(false);
    setDuplicateModalOpen(false);
    reset({});
  };

  const closeDeleteModalCb = () => {
    setTimeout(() => {
      setUpdateData(null);
      setValue("name", "");
    }, 300);
  };

  const GeneralActions = useCallback(() => {
    return (
      <Box sx={{ display: "flex", gap: 3 }}>
        {hasUpdateCHartPermission && (
          <ButtonLoader
            isLoading={false}
            onClick={() => {
              setDuplicateModalOpen(true);
            }}
          >
            <BasicTypography title="Duplicate main schema" />
          </ButtonLoader>
        )}
      </Box>
    );
  }, [hasUpdateCHartPermission, setDuplicateModalOpen]);

  const getActions = (rowData: IEventLocationChart) => {
    return [
      {
        label: t("Edit Schema"),
        onClick: () => onEdit(rowData),
        icon: <IconComponent variant={EIconVariant.Edit} />,
        permission: EPermissions.UpdateChart,
      },
      {
        label: t("Edit Name"),
        onClick: () => {
          setModalOpen(true);
          setValue("name", rowData.name);
          setUpdateData(rowData);
        },
        icon: <IconComponent variant={EIconVariant.Edit} />,
        permission: EPermissions.UpdateChart,
      },
    ];
  };

  const onModalSubmit = async () => {
    dispatch(setButtonLoading(true));

    if (updateData?.id) {
      const { meta } = await dispatch(
        updateChart({ name: watch("name"), id: updateData.id })
      );
      if (meta.requestStatus !== ERequestStatus.FULFILLED) {
        dispatch(setButtonLoading(false));
        return;
      }
    } else {
      if (locationId) {
        const { meta } = await dispatch(
          addChart({ name: watch("name"), location_id: Number(locationId) })
        );
        if (meta.requestStatus !== ERequestStatus.FULFILLED) {
          dispatch(setButtonLoading(false));
          return;
        }
      }
    }
    setValue("name", "");
    init();
    dispatch(setButtonLoading(false));
    setModalOpen(false);
    toastSuccess("Chart created successfully");
  };

  const init = useCallback(async () => {
    if (locationId) {
      dispatch(setTableLoading(true));
      await dispatch(getCharts(locationId));
      dispatch(setTableLoading(false));
    }
  }, [dispatch, locationId]);

  useEffect(() => {
    init();
  }, [init]);

  return (
    <FormProvider {...methods}>
      <BasicTable<IEventLocationChart>
        tableTitle={"Schemas"}
        columns={chartColumns}
        getActions={getActions}
        data={charts}
        onChange={init}
        sortable={false}
        enablePagination={false}
        truncateLengthValue={50}
        addButtonPermission={EPermissions.CreateChart}
        GeneralActions={<GeneralActions />}
      />
      <SharedDialog
        open={isModalOpen}
        setOpen={setModalOpen}
        isLoading={isButtonLoading}
        handleCloseCb={closeDeleteModalCb}
        textConfig={{ title: updateData ? "Edit Name" : "Add Chart" }}
        hasActions={false}
      >
        <Box>
          <InputField name={"name"} label={"Name"} rules={requiredRules} />
        </Box>
        <Box sx={{ mt: 2, flexDirection: "row-reverse", display: "flex" }}>
          <ButtonLoader
            isLoading={isButtonLoading}
            onClick={handleSubmit(onModalSubmit)}
          >
            <BasicTypography title="Save" variant="button" />
          </ButtonLoader>
        </Box>
      </SharedDialog>
      <SharedDialog
        open={isChartModalOpen}
        setOpen={setChartModalOpen}
        handleCloseCb={closeDeleteModalCb}
        textConfig={{ title: updateData ? "Edit chart" : "Add Chart" }}
        hasActions={false}
        fullScreen
      >
        <EditChartConfig updateData={updateData} />
      </SharedDialog>
      <SharedDialog
        open={isDuplicateModalOpen}
        setOpen={setDuplicateModalOpen}
        isLoading={isButtonLoading}
        handleCloseCb={closeDeleteModalCb}
        textConfig={{ title: "Duplicate main chart" }}
        hasActions={false}
      >
        <Box>
          <InputField
            name={"duplicate_name"}
            label={"Name"}
            rules={requiredRules}
          />
        </Box>
        <Box sx={{ mt: 2, flexDirection: "row-reverse", display: "flex" }}>
          <ButtonLoader
            isLoading={isLoading}
            onClick={handleSubmit(onDuplicateSchema)}
          >
            <BasicTypography title="Save" variant="button" />
          </ButtonLoader>
        </Box>
      </SharedDialog>
    </FormProvider>
  );
}
