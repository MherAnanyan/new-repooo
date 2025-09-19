import { useCallback, useEffect, useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { defaultFilterValues } from "resources/index";
import { useAsyncDispatch } from "shared/hooks/useAsyncDispatch";
import useTableFetch from "shared/hooks/useTableFetch";
import BasicTable from "shared/ui/DataTable";
import SharedDialog from "shared/ui/Dialog";
import AlertDialog from "shared/components/alertDialog";
import { ERequestStatus } from "store/enums";
import { IGridRequest } from "store/interface";
import { ICountry } from "store/interface/country";
import { setButtonLoading } from "store/slices/common";
import { deleteCountry, getCountryGrid } from "store/slices/country";
import AddEditCountry from "./components/AddEditCountry";
import { columns } from "./data/column";
import { EPermissions } from "resources/permissions.enum";
import IconComponent from "shared/components/IconComponent";
import { EIconVariant } from "shared/components/IconComponent/icon.enum";
import useTranslation from "shared/hooks/useTranslation";
import useToast from "shared/hooks/useToast";

const Countries = () => {
  const { t } = useTranslation();
  const { toastSuccess } = useToast();
  const dispatch = useAsyncDispatch();
  const [isModalOpen, setModalOpen] = useState(false);
  const [isDeleteModalOpen, setDeleteModalOpen] = useState(false);
  const [updateData, setUpdateData] = useState<ICountry | null>(null);
  const methods = useForm<IGridRequest>({
    defaultValues: { ...defaultFilterValues, filters: { search: "" } },
  });

  const { watch } = methods;

  const { gridResponseData, fetchData } = useTableFetch<ICountry>({
    fetchFunction: getCountryGrid,
    watch,
  });

  const closeDeleteModalCb = () => {
    setTimeout(() => {
      setUpdateData(null);
    }, 300);
  };

  const onDeleteCountry = async () => {
    if (updateData?.id) {
      dispatch(setButtonLoading(true));
      const { meta } = await dispatch(deleteCountry(updateData?.id));
      if (meta.requestStatus !== ERequestStatus.FULFILLED) {
        dispatch(setButtonLoading(false));
        return;
      }
      toastSuccess("Success");
      fetchData({ ...watch(), pageNumber: 1 });
      dispatch(setButtonLoading(false));
    }
  };

  const getActions = useCallback(
    (rowData: ICountry) => {
      return [
        {
          label: t("Edit"),
          onClick: () => {
            setUpdateData(rowData);
            setModalOpen(true);
          },
          icon: <IconComponent variant={EIconVariant.Edit} />,
          permission: EPermissions.UpdateCountry,
        },
        {
          label: t("Delete"),
          onClick: () => {
            setUpdateData(rowData);
            setDeleteModalOpen(true);
          },
          icon: <IconComponent variant={EIconVariant.Delete} />,
          permission: EPermissions.DeleteCountryById,
        },
      ];
    },
    [t]
  );

  const init = useCallback(() => {
    fetchData();
  }, [fetchData]);

  useEffect(() => {
    init();
  }, [init]);

  return (
    <FormProvider {...methods}>
      <BasicTable<ICountry>
        tableTitle={"Country"}
        columns={columns}
        getActions={getActions}
        paginatedData={gridResponseData}
        onChange={fetchData}
        addButtonPermission={EPermissions.CreateCountry}
        onAddButtonClick={() => {
          setModalOpen(true);
        }}
        sortable={false}
        Filter
      />
      <SharedDialog
        open={isModalOpen}
        setOpen={setModalOpen}
        handleCloseCb={closeDeleteModalCb}
        textConfig={{
          title: updateData ? "Update Country" : "Add Country",
        }}
        hasActions={false}
      >
        <AddEditCountry
          updateData={updateData}
          setUpdateData={setUpdateData}
          setModalOpen={setModalOpen}
          fetchData={fetchData}
        />
      </SharedDialog>
      <AlertDialog
        variant="error"
        open={isDeleteModalOpen}
        setOpen={setDeleteModalOpen}
        onSuccess={onDeleteCountry}
        handleCloseCb={closeDeleteModalCb}
        isLoading={false}
        textConfig={{
          title: "Delete Country",
          description: undefined,
          messageTop: `Are you sure you want to delete ${updateData?.name}?`,
        }}
      />
    </FormProvider>
  );
};

export default Countries;
