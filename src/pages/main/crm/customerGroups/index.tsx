import { useCallback, useEffect, useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { useSelector } from "react-redux";
import { useAsyncDispatch } from "shared/hooks/useAsyncDispatch";
import BasicTable from "shared/ui/DataTable";
import SharedDialog from "shared/ui/Dialog";
import AlertDialog from "shared/components/alertDialog";
import { ERequestStatus } from "store/enums";
import { ICustomerGroup } from "store/interface/customerGroup";
import { setButtonLoading, setTableLoading } from "store/slices/common";
import {
  deleteCustomerGroup,
  getCustomerGroups,
  selectCustomerGroups,
} from "store/slices/customerGroup";
import { columns } from "./data/columns";
import AddEditCustomerGroup from "./components/AddEditCustomerGroup";
import { EPermissions } from "resources/permissions.enum";
import IconComponent from "shared/components/IconComponent";
import { EIconVariant } from "shared/components/IconComponent/icon.enum";
import useTranslation from "shared/hooks/useTranslation";
import useToast from "shared/hooks/useToast";

const CustomerGroup = () => {
  const { toastSuccess } = useToast();

  const { t } = useTranslation();
  const dispatch = useAsyncDispatch();
  const customerGroupsData = useSelector(selectCustomerGroups);
  const [isModalOpen, setModalOpen] = useState(false);
  const [isDeleteModalOpen, setDeleteModalOpen] = useState(false);
  const [updateData, setUpdateData] = useState<ICustomerGroup | null>(null);

  const methods = useForm({
    defaultValues: {},
  });

  const closeDeleteModalCb = () => {
    setUpdateData(null);
  };

  const onDeleteCustomerGroup = async () => {
    if (updateData?.id) {
      dispatch(setButtonLoading(true));
      const { meta } = await dispatch(deleteCustomerGroup(updateData?.id));
      if (meta.requestStatus !== ERequestStatus.FULFILLED) {
        dispatch(setButtonLoading(false));
        return;
      }
      dispatch(setButtonLoading(false));
      toastSuccess("Success");
    }
    init();
  };

  const getActions = useCallback(
    (rowData: ICustomerGroup) => {
      return [
        {
          label: t("Edit"),
          onClick: () => {
            setUpdateData(rowData);
            setModalOpen(true);
          },
          icon: <IconComponent variant={EIconVariant.Edit} />,
          permission: EPermissions.UpdateCustomerGroup,
        },
        {
          label: t("Delete"),
          icon: <IconComponent variant={EIconVariant.Delete} />,
          onClick: () => {
            setUpdateData(rowData);
            setDeleteModalOpen(true);
          },
          permission: EPermissions.DeleteCustomerGroupById,
        },
      ];
    },
    [t]
  );

  const init = useCallback(async () => {
    dispatch(setTableLoading(true));
    await dispatch(getCustomerGroups());
    dispatch(setTableLoading(false));
  }, [dispatch]);

  useEffect(() => {
    init();
  }, [init]);

  return (
    <FormProvider {...methods}>
      <BasicTable<ICustomerGroup>
        tableTitle={"Customer Groups"}
        columns={columns}
        getActions={getActions}
        data={customerGroupsData}
        onChange={init}
        addButtonPermission={EPermissions.CreateCustomerGroup}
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
          title: updateData ? "Update Customer group" : "Add Customer group",
        }}
        hasActions={false}
      >
        <AddEditCustomerGroup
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
        onSuccess={onDeleteCustomerGroup}
        handleCloseCb={closeDeleteModalCb}
        isLoading={false}
        textConfig={{
          title: "Delete User",
          description: undefined,
          messageTop: `Are you sure you want to delete ${updateData?.title} group?`,
        }}
      />
    </FormProvider>
  );
};

export default CustomerGroup;
