import { useCallback, useEffect, useMemo, useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { defaultFilterValues } from "resources/index";
import { useAsyncDispatch } from "shared/hooks/useAsyncDispatch";
import useTableFetch from "shared/hooks/useTableFetch";
import BasicTable from "shared/ui/DataTable";
import SharedDialog from "shared/ui/Dialog";
import AlertDialog from "shared/components/alertDialog";
import { ERequestStatus, EUserOrganizationType } from "store/enums";
import { EUserState } from "store/enums/user.enum";
import { IUserProfile } from "store/interface/user";
import { setButtonLoading } from "store/slices/common";
import { getUserGrid, updateUserState } from "store/slices/user";
import { IGridRequest } from "store/interface";
import { getOrganizationById } from "store/slices/organization";
import { IOrganization } from "store/interface/organization";
import AddEditUser from "./components/AddEditUser";
import Filter from "./components/Filter";
import { EPermissions } from "resources/permissions.enum";
import IconComponent from "shared/components/IconComponent";
import { EIconVariant } from "shared/components/IconComponent/icon.enum";
import OrganizationDetails from "pages/main/booking/organizations/components/OrganizationDetails";
import { Tooltip } from "@mui/material";
import { Help } from "@mui/icons-material";
import useUserPermission from "shared/hooks/useUserPermission";
import ButtonLoader from "shared/ui/ButtonLoader";
import CreateMerchant from "./components/CreateMerchant";
import useTranslation from "shared/hooks/useTranslation";
import { columns } from "./data/column";
import { BasicTypography } from "shared/ui/Typography";
import useToast from "shared/hooks/useToast";
import { getAllRoles } from "store/slices/role";

const Users = () => {
  const { toastSuccess } = useToast();

  const { t } = useTranslation();
  const dispatch = useAsyncDispatch();
  const [isModalOpen, setModalOpen] = useState(false);
  const [isDeleteModalOpen, setDeleteModalOpen] = useState(false);
  const [isMerchantModalOpen, setMerchantModalOpen] = useState(false);
  const [isOrgViewModalOpen, setOrgViewModalOpen] = useState(false);
  const [updateData, setUpdateData] = useState<IUserProfile | null>(null);
  const [userOrganizationData, setUserOrganizationData] =
    useState<IOrganization | null>(null);

  const { hasPermission } = useUserPermission();

  const methods = useForm<IGridRequest>({
    defaultValues: {
      ...defaultFilterValues,
      filters: { roleId: "", search: "", state: "" },
    },
  });

  const { watch, reset } = methods;

  const { gridResponseData, fetchData } = useTableFetch<IUserProfile>({
    fetchFunction: getUserGrid,
    watch,
  });

  const closeDeleteModalCb = () => {
    setTimeout(() => {
      setUpdateData(null);
    }, 300);
  };

  const changeUserState = async () => {
    if (updateData?.id) {
      dispatch(setButtonLoading(true));
      const request =
        updateData?.state === EUserState.Active
          ? EUserState.Blocked
          : EUserState.Active;
      const { meta } = await dispatch(
        updateUserState({ state: request, id: updateData?.id })
      );
      if (meta.requestStatus !== ERequestStatus.FULFILLED) {
        dispatch(setButtonLoading(false));
        return;
      }
      toastSuccess("Success");
      fetchData();
      dispatch(setButtonLoading(false));
    }
  };

  const getCurrentUserOrganization = useCallback(
    async (id: number) => {
      const { meta, payload } = await dispatch(getOrganizationById(id));

      if (meta.requestStatus !== ERequestStatus.FULFILLED) {
        return;
      }

      setUserOrganizationData(payload);
      setOrgViewModalOpen(true);
    },
    [dispatch]
  );

  const hasAssignPermission = useMemo(() => {
    return hasPermission(EPermissions.CreateUserMerchant);
  }, [hasPermission]);

  const GeneralActions = useCallback(() => {
    return (
      <ButtonLoader
        isLoading={false}
        startIcon={<IconComponent variant={EIconVariant.Add} />}
        onClick={() => {
          setMerchantModalOpen(true);
        }}
      >
        <BasicTypography title="Merchant" />
      </ButtonLoader>
    );
  }, []);

  const getActions = useCallback(
    (rowData: IUserProfile) => {
      const isEVentOrganization =
        rowData?.organization_type === EUserOrganizationType.Event;

      const actions = [
        {
          label: t("Edit"),
          icon: <IconComponent variant={EIconVariant.Edit} />,
          onClick: () => {
            setUpdateData(rowData);
            setModalOpen(true);
          },
          permission: EPermissions.UpdateUser,
        },
        {
          label: t(
            rowData?.state === EUserState.Active ? "Deactivate" : "Activate"
          ),
          icon: <IconComponent variant={EIconVariant.StateUpdate} />,
          onClick: () => {
            setUpdateData(rowData);
            setDeleteModalOpen(true);
          },
          permission: EPermissions.UpdateUserStateById,
          endAdornment:
            rowData?.role.id === 3 ? (
              <Tooltip title={t("first_activation_mail_info")}>
                <Help color="info" />
              </Tooltip>
            ) : (
              ""
            ),
        },
      ];

      if (!isEVentOrganization && rowData?.organization_id) {
        actions.push({
          label: t("View Organization"),
          icon: <IconComponent variant={EIconVariant.View} />,
          onClick: () => {
            setUpdateData(rowData);
            getCurrentUserOrganization(rowData?.organization_id);
          },
          permission: EPermissions.UpdateUser,
        });
      }

      return actions;
    },
    [getCurrentUserOrganization, t]
  );

  const init = useCallback(() => {
    dispatch(getAllRoles());
    fetchData();
  }, [dispatch, fetchData]);

  useEffect(() => {
    init();
  }, [init]);

  return (
    <FormProvider {...methods}>
      <BasicTable<IUserProfile>
        tableTitle={t("Users")}
        addButtonPermission={EPermissions.CreateUser}
        columns={columns}
        getActions={getActions}
        paginatedData={gridResponseData}
        onChange={fetchData}
        AdvancedFilters={<Filter />}
        GeneralActions={hasAssignPermission && <GeneralActions />}
        onAddButtonClick={() => {
          setModalOpen(true);
        }}
      />
      <SharedDialog
        open={isModalOpen}
        setOpen={setModalOpen}
        handleCloseCb={closeDeleteModalCb}
        textConfig={{
          title: t(updateData ? "Update User" : "Add User"),
        }}
        hasActions={false}
      >
        <AddEditUser
          updateData={updateData}
          setUpdateData={setUpdateData}
          setModalOpen={setModalOpen}
          fetchData={fetchData}
          reset={reset}
        />
      </SharedDialog>
      <SharedDialog
        open={isMerchantModalOpen}
        setOpen={setMerchantModalOpen}
        handleCloseCb={closeDeleteModalCb}
        textConfig={{ title: "create Merchant" }}
        hasActions={false}
      >
        <CreateMerchant
          setModalOpen={setMerchantModalOpen}
          fetchData={fetchData}
        />
      </SharedDialog>
      <AlertDialog
        variant="warning"
        open={isDeleteModalOpen}
        setOpen={setDeleteModalOpen}
        onSuccess={changeUserState}
        handleCloseCb={closeDeleteModalCb}
        isLoading={false}
        textConfig={{
          title: "Update User State",
          description: undefined,
          messageBottom: `Are you sure you want to change ${updateData?.firstName} user state?`,
        }}
      />
      <SharedDialog
        open={isOrgViewModalOpen}
        setOpen={setOrgViewModalOpen}
        handleCloseCb={closeDeleteModalCb}
        textConfig={{
          title: "Organization info",
        }}
        hasActions={false}
      >
        <OrganizationDetails updateData={userOrganizationData} />
      </SharedDialog>
    </FormProvider>
  );
};

export default Users;
