import { Add } from "@mui/icons-material";
import { useCallback, useEffect, useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { useSelector } from "react-redux";
import { defaultFilterValues } from "resources/index";
import { EPermissions } from "resources/permissions.enum";
import FileInput from "shared/components/FileInput";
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
import { IGiftCardItem } from "store/interface/gift-card";
import {
  selectButtonLoadingState,
  setButtonLoading,
} from "store/slices/common";
import {
  createManyGiftCards,
  getGiftCardGrid,
  updateGiftCardState,
} from "store/slices/gift-card";
import { columns } from "./data/column";
import { Box, Typography } from "@mui/material";
import { giftCardStateList } from "./data/constants";
import Filter from "./components/Filter";

const GiftCard = () => {
  const [isAddModalOpen, setAddModalOpen] = useState(false);
  const [updateData, setUpdateData] = useState<IGiftCardItem | null>(null);
  const [isStateModalOpen, setStateModalOpen] = useState(false);

  const dispatch = useAsyncDispatch();

  const isButtonLoading = useSelector(selectButtonLoadingState);

  const { toastSuccess } = useToast();

  const { t } = useTranslation();

  const methods = useForm({
    defaultValues: {
      ...defaultFilterValues,
      filters: {
        search: "",
      },
      file: null as File | null,
      state: 1,
    },
  });

  const { watch, setValue } = methods;

  const { gridResponseData, fetchData } = useTableFetch<IGiftCardItem>({
    fetchFunction: getGiftCardGrid,
    watch,
  });

  const closeDeleteModalCb = () => {
    setValue("file", null);
    setTimeout(() => {
      setUpdateData(null);
    }, 300);
  };

  const onAdd = () => {
    setAddModalOpen(true);
  };

  const updateState = async () => {
    if (updateData?.id) {
      dispatch(setButtonLoading(true));
      const { meta } = await dispatch(
        updateGiftCardState({
          id: updateData.id,
          body: { state: watch("state") },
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

  const onSubmit = async () => {
    if (!watch("file")) return;
    dispatch(setButtonLoading(true));
    const requestFormData = new FormData();
    requestFormData.append("file", watch("file") as File);
    await dispatch(createManyGiftCards(requestFormData));
    setValue("file", null);
    dispatch(setButtonLoading(false));
  };

  const handleFileChange = ({ files }) => {
    const document = files?.[0]?.file;
    if (!document) return;
    const allowedTypes = [
      "application/vnd.ms-excel", // .xls
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", // .xlsx
    ];
    if (!allowedTypes.includes(document?.type)) {
      alert("Please upload a valid Excel file (.xls or .xlsx)");
      return;
    }

    // If valid, set value or send to server
    setValue("file", document);

    // Optional: Read file as base64 (not always needed for uploading)
    const reader = new FileReader();
    reader.readAsDataURL(document);
    return new Promise((resolve) => {
      reader.onloadend = () => {
        resolve(reader.result);
      };
    });
  };

  const getActions = (rowData: IGiftCardItem) => {
    return [
      {
        label: t("State Update"),
        onClick: () => {
          setUpdateData(rowData);
          setValue("state", rowData.state);
          setStateModalOpen(true);
        },
        icon: <IconComponent variant={EIconVariant.StateUpdate} />,
        permission: EPermissions.UpdateDiscount,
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
      <BasicTable<IGiftCardItem>
        tableTitle={"Gift card"}
        columns={columns}
        getActions={getActions}
        paginatedData={gridResponseData}
        onChange={fetchData}
        Filter={<Filter />}
        showSearch={false}
        addButtonPermission={EPermissions.UpdateGiftCard}
        onAddButtonClick={onAdd}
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
            label="Gift card state"
            options={giftCardStateList}
            name="state"
          />
        </SharedDialog>
      )}
      {isAddModalOpen && (
        <SharedDialog
          open={isAddModalOpen}
          setOpen={setAddModalOpen}
          handleCloseCb={closeDeleteModalCb}
          onSuccess={onSubmit}
          isLoading={isButtonLoading}
          textConfig={{ title: "Add gift cards" }}
          hasActions={true}
        >
          <Box sx={{ display: "flex", gap: 2, alignItems: "center" }}>
            <FileInput
              Icon={() => <Add />}
              buttonKey="Upload file"
              onFileLoad={handleFileChange}
              name="file"
              accept=".xls,.xlsx,application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
            />
            {watch("file") && (
              <Typography variant="h5">{watch("file")?.name}</Typography>
            )}
          </Box>
        </SharedDialog>
      )}
    </FormProvider>
  );
};

export default GiftCard;
