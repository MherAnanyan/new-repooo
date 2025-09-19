import { useCallback, useEffect, useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { useSelector } from "react-redux";
import { useAsyncDispatch } from "shared/hooks/useAsyncDispatch";
import BasicTable from "shared/ui/DataTable";
import SharedDialog from "shared/ui/Dialog";
import AlertDialog from "shared/components/alertDialog";
import { ERequestStatus } from "store/enums";
import { ILanguage } from "store/interface/common";
import {
  deleteLanguage,
  getLanguages,
  selectLanguages,
  setButtonLoading,
  setTableLoading,
} from "store/slices/common";
import AddEditLanguage from "./components/AddEditLanguage";
import { columns } from "./data/columns";
import { EPermissions } from "resources/permissions.enum";
import useToast from "shared/hooks/useToast";

const Languages = () => {
  const { toastSuccess } = useToast();
  const dispatch = useAsyncDispatch();
  const languages = useSelector(selectLanguages);
  const [isModalOpen, setModalOpen] = useState(false);
  const [isDeleteModalOpen, setDeleteModalOpen] = useState(false);
  const [updateData, setUpdateData] = useState<ILanguage | null>(null);

  const methods = useForm({
    defaultValues: {},
  });

  const closeDeleteModalCb = () => {
    setUpdateData(null);
  };

  const onDeleteLanguage = async () => {
    if (updateData?.id) {
      dispatch(setButtonLoading(true));
      const { meta } = await dispatch(deleteLanguage(updateData?.id));
      if (meta.requestStatus !== ERequestStatus.FULFILLED) {
        dispatch(setButtonLoading(false));
        return;
      }
      dispatch(setButtonLoading(false));
      toastSuccess("Success");
    }
    init();
  };

  const init = useCallback(async () => {
    dispatch(setTableLoading(true));
    await dispatch(getLanguages());
    dispatch(setTableLoading(false));
  }, [dispatch]);

  useEffect(() => {
    init();
  }, [init]);

  return (
    <FormProvider {...methods}>
      <BasicTable<ILanguage>
        tableTitle={"Languages"}
        columns={columns}
        data={languages}
        onChange={init}
        addButtonPermission={EPermissions.CreateLanguage}
        onAddButtonClick={() => {
          setModalOpen(true);
        }}
        sortable={false}
        enablePagination={false}
      />
      <SharedDialog
        open={isModalOpen}
        setOpen={setModalOpen}
        handleCloseCb={closeDeleteModalCb}
        textConfig={{
          title: updateData ? "Update language" : "Add language",
        }}
        hasActions={false}
      >
        <AddEditLanguage
          updateData={updateData}
          setUpdateData={setUpdateData}
          setModalOpen={setModalOpen}
          fetchData={init}
        />
      </SharedDialog>
      <AlertDialog
        variant="error"
        open={isDeleteModalOpen}
        setOpen={setDeleteModalOpen}
        onSuccess={onDeleteLanguage}
        handleCloseCb={closeDeleteModalCb}
        isLoading={false}
        textConfig={{
          title: "Delete language",
          description: undefined,
          messageTop: `Are you sure you want to delete ${updateData?.name} language?`,
        }}
      />
    </FormProvider>
  );
};

export default Languages;
