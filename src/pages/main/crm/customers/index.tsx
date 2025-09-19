import { useCallback, useEffect, useMemo, useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { defaultFilterValues } from "resources/index";
import { useAsyncDispatch } from "shared/hooks/useAsyncDispatch";
import useTableFetch from "shared/hooks/useTableFetch";
import BasicTable from "shared/ui/DataTable";
import SharedDialog from "shared/ui/Dialog";
import ButtonLoader from "shared/ui/ButtonLoader";
import { ICustomer } from "store/interface/customer";
import { getCustomerGrid } from "store/slices/customer";
import { getCustomerGroups } from "store/slices/customerGroup";
import { columns, shortDataColumns } from "./data/columns";
import AssignCustomerToGroupForm from "./components/AssignCustomerToGroupForm";
import useUserPermission from "shared/hooks/useUserPermission";
import { EPermissions } from "resources/permissions.enum";
import { useSelector } from "react-redux";
import { selectUserProfile } from "store/slices/user";
import Filter from "./components/Filter";
import { BasicTypography } from "shared/ui/Typography";
import { EIconVariant } from "shared/components/IconComponent/icon.enum";
import IconComponent from "shared/components/IconComponent";
import useTranslation from "shared/hooks/useTranslation";
import UpdateCustomerInfo from "./components/UpdateCustomerInfo";

const Customers = () => {
  const { t } = useTranslation();
  const dispatch = useAsyncDispatch();
  const profile = useSelector(selectUserProfile);
  const { hasPermission } = useUserPermission();
  const [isAssignModalOpen, setAssignModalOpen] = useState(false);
  const [selectedRows, setSelectedRows] = useState<number[]>([]);
  const [isModalOpen, setModalOpen] = useState(false);
  const [updateData, setUpdateData] = useState<ICustomer | null>(null);
  const methods = useForm({
    defaultValues: {
      ...defaultFilterValues,
      filters: {},
    },
  });

  const { watch } = methods;

  const { gridResponseData, fetchData } = useTableFetch<ICustomer>({
    fetchFunction: getCustomerGrid,
    watch,
  });

  const closeDeleteModalCb = () => {
    setTimeout(() => {
      setUpdateData(null);
    }, 300);
  };

  const hasAssignPermission = useMemo(() => {
    return hasPermission(EPermissions.PostCustomerAssignToGroup);
  }, [hasPermission]);

  const init = useCallback(() => {
    if (hasAssignPermission) {
      dispatch(getCustomerGroups());
    }
    fetchData();
  }, [dispatch, fetchData, hasAssignPermission]);

  const GeneralActions = useCallback(() => {
    return (
      <ButtonLoader
        isLoading={false}
        onClick={() => {
          setAssignModalOpen(true);
        }}
        disabled={!selectedRows.length}
      >
        <BasicTypography title="Assign" />
      </ButtonLoader>
    );
  }, [selectedRows.length]);

  const getActions = useCallback(
    (rowData: ICustomer) => {
      return [
        {
          label: t("Edit"),
          icon: <IconComponent variant={EIconVariant.Edit} />,
          onClick: () => {
            setUpdateData(rowData);
            setModalOpen(true);
          },
          permission: EPermissions.UpdateCustomerInfo,
        },
      ];
    },
    [t]
  );

  useEffect(() => {
    init();
  }, [init]);

  return (
    <FormProvider {...methods}>
      <BasicTable<ICustomer>
        tableTitle={"Customers"}
        columns={profile?.organization_id ? shortDataColumns : columns}
        paginatedData={gridResponseData}
        onChange={fetchData}
        selectable={hasAssignPermission}
        GeneralActions={hasAssignPermission && <GeneralActions />}
        selectedList={selectedRows}
        setSelectedList={setSelectedRows}
        AdvancedFilters={<Filter />}
        getActions={getActions}
      />
      <SharedDialog
        open={isAssignModalOpen}
        setOpen={setAssignModalOpen}
        textConfig={{ title: "Assign" }}
        hasActions={false}
      >
        <AssignCustomerToGroupForm
          selectedIds={selectedRows}
          setSelectedList={setSelectedRows}
          setModalOpen={setAssignModalOpen}
          fetchData={fetchData}
        />
      </SharedDialog>
      {isModalOpen && (
        <UpdateCustomerInfo
          updateData={updateData}
          isModalOpen={isModalOpen}
          setModalOpen={setModalOpen}
          closeDeleteModalCb={closeDeleteModalCb}
          fetchData={fetchData}
        />
      )}
    </FormProvider>
  );
};

export default Customers;
