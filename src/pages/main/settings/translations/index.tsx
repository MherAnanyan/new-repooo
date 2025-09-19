import { useCallback, useEffect, useMemo, useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { useSelector } from "react-redux";
import { defaultFilterValues } from "resources/index";
import BasicTable from "shared/ui/DataTable";
import { ILanguage, ITranslation } from "store/interface/common";
import { IGridRequest } from "store/interface";
import { ERequestStatus } from "store/enums";
import useTableFetch from "shared/hooks/useTableFetch";
import { useAsyncDispatch } from "shared/hooks/useAsyncDispatch";
import SharedDialog from "shared/ui/Dialog";
import AlertDialog from "shared/components/alertDialog";
import {
  deleteTranslation,
  getTranslationsGrid,
  selectLanguages,
  setButtonLoading,
} from "store/slices/common";
import AddEditTranslation from "./components/AddEditTranslation";
import { columns } from "./data/column";
import { EPermissions } from "resources/permissions.enum";
import IconComponent from "shared/components/IconComponent";
import { EIconVariant } from "shared/components/IconComponent/icon.enum";
import useTranslation from "shared/hooks/useTranslation";
import useToast from "shared/hooks/useToast";

const Translations = () => {
  const { toastSuccess } = useToast();
  const { t } = useTranslation();
  const dispatch = useAsyncDispatch();
  const languages = useSelector(selectLanguages);
  const [isModalOpen, setModalOpen] = useState(false);
  const [isDeleteModalOpen, setDeleteModalOpen] = useState(false);
  const [updateData, setUpdateData] = useState<ITranslation | null>(null);
  const methods = useForm<IGridRequest>({
    defaultValues: { ...defaultFilterValues, filters: { search: "" } },
  });

  const { watch } = methods;

  const { gridResponseData, fetchData } = useTableFetch<ITranslation>({
    fetchFunction: getTranslationsGrid,
    watch,
  });

  const closeDeleteModalCb = () => {
    setTimeout(() => {
      setUpdateData(null);
    }, 300);
  };

  const onDeleteTranslation = async () => {
    if (updateData?.key) {
      dispatch(setButtonLoading(true));
      const { meta } = await dispatch(deleteTranslation(updateData?.key));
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
    (rowData: ITranslation) => {
      return [
        {
          label: t("Edit"),
          onClick: () => {
            setUpdateData(rowData);
            setModalOpen(true);
          },
          icon: <IconComponent variant={EIconVariant.Edit} />,
          permission: EPermissions.UpdateTranslation,
        },
        {
          label: t("Delete"),
          onClick: () => {
            setUpdateData(rowData);
            setDeleteModalOpen(true);
          },
          icon: <IconComponent variant={EIconVariant.Delete} />,
          permission: EPermissions.DeleteTranslationByKey,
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

  const translationColumns = useMemo(() => {
    if (languages?.length) {
      const dynamicColumns = languages.map((lang: ILanguage) => {
        return {
          label: lang?.code,
          layout: (row: ITranslation) => {
            const entries = row?.entries;
            const code = lang?.code;
            const entriesCode = entries?.[code] || "";
            return entriesCode;
          },
        };
      });
      return [...columns, ...dynamicColumns];
    }
    return columns;
  }, [languages]);

  return (
    <FormProvider {...methods}>
      <BasicTable<ITranslation>
        tableTitle={"Translations"}
        columns={translationColumns}
        getActions={getActions}
        paginatedData={gridResponseData}
        onChange={fetchData}
        addButtonPermission={EPermissions.CreateTranslation}
        onAddButtonClick={() => {
          setModalOpen(true);
        }}
        Filter
        sortable={false}
      />
      <SharedDialog
        open={isModalOpen}
        setOpen={setModalOpen}
        textConfig={{
          title: updateData ? "Update Translation" : "Add Translation",
        }}
        hasActions={false}
      >
        <AddEditTranslation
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
        onSuccess={onDeleteTranslation}
        handleCloseCb={closeDeleteModalCb}
        isLoading={false}
        textConfig={{
          title: "Delete Translation",
          description: undefined,
          messageTop: `Are you sure you want to delete ${updateData?.key}?`,
        }}
      />
    </FormProvider>
  );
};

export default Translations;
