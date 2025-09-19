import { useCallback, useState } from "react";
import { Box, Chip } from "@mui/material";
import { FormProvider, useForm } from "react-hook-form";
import { useNavigate } from "react-router";
import { useAsyncDispatch } from "shared/hooks/useAsyncDispatch";
import BasicTable from "shared/ui/DataTable";
import SharedDialog from "shared/ui/Dialog";
import useTableLanguageUpdate from "shared/hooks/useTableLanguageUpdate";
import { EIconVariant } from "shared/components/IconComponent/icon.enum";
import IconComponent from "shared/components/IconComponent";
import AlertDialog from "shared/components/alertDialog";
import { ERequestStatus } from "store/enums";
import { setButtonLoading } from "store/slices/common";
import {
  deleteFacilityGroup,
  getFacilityGroups,
} from "store/slices/facilityGroup";
import {
  IFacilityGroup,
  IFacilityGroupWithFacilities,
} from "store/interface/facilityGroup";
import { columns } from "./data/column";
import { ERoutes } from "routes/routes.enum";
import { EPermissions } from "resources/permissions.enum";
import useTranslation from "shared/hooks/useTranslation";
import { BasicTypography } from "shared/ui/Typography";
import useToast from "shared/hooks/useToast";

const FacilityGroups = () => {
  const { t } = useTranslation();
  const { toastSuccess } = useToast();

  const [isViewModalOpen, setViewModalOpen] = useState(false);
  const [updateData, setUpdateData] = useState<IFacilityGroup | null>(null);
  const [isDeleteModalOpen, setDeleteModalOpen] = useState(false);

  const dispatch = useAsyncDispatch();
  const navigate = useNavigate();

  const methods = useForm();

  const { watch } = methods;

  const { tableData, fetchData } = useTableLanguageUpdate(
    getFacilityGroups,
    watch
  );

  const onEdit = useCallback(
    (data: IFacilityGroup) => {
      navigate(`/${ERoutes.FacilityGroupEdit}/edit/${data.id}`);
    },
    [navigate]
  );

  const onAdd = () => {
    navigate(`/${ERoutes.FacilityGroupAdd}/add`, { state: "add" });
  };

  const onDeleteFacilityGroup = async () => {
    if (updateData?.id) {
      dispatch(setButtonLoading(true));

      const { meta } = await dispatch(deleteFacilityGroup(updateData?.id));
      if (meta.requestStatus !== ERequestStatus.FULFILLED) {
        dispatch(setButtonLoading(false));

        return;
      } else {
        toastSuccess("success");
        fetchData();
        dispatch(setButtonLoading(false));
      }
    }
  };

  const closeDeleteModalCb = () => {
    setTimeout(() => {
      setUpdateData(null);
    }, 300);
  };

  const onView = () => {
    setViewModalOpen(true);
  };

  const getActions = useCallback(
    (rowData: IFacilityGroup) => {
      return [
        {
          label: t("Edit"),
          onClick: () => {
            onEdit(rowData);
          },
          icon: <IconComponent variant={EIconVariant.Edit} />,
          permission: EPermissions.UpdateFacilityGroup,
        },
        {
          label: t("View"),
          icon: <IconComponent variant={EIconVariant.View} />,
          onClick: () => {
            onView();
            setUpdateData(rowData);
          },
          permission: EPermissions.GetFacilityGroup,
        },
        {
          label: t("Delete"),
          onClick: (rowData: IFacilityGroup) => {
            setUpdateData(rowData);
            setDeleteModalOpen(true);
          },
          permission: EPermissions.DeleteFacilityGroupById,
          icon: <IconComponent variant={EIconVariant.Delete} />,
        },
      ];
    },
    [onEdit, t]
  );

  return (
    <FormProvider {...methods}>
      <BasicTable
        tableTitle={"Facility Groups"}
        columns={columns}
        getActions={getActions}
        data={tableData}
        addButtonPermission={EPermissions.CreateFacilityGroup}
        onAddButtonClick={onAdd}
        onChange={fetchData}
        enablePagination={false}
        Filter
      />
      <SharedDialog
        open={isViewModalOpen}
        setOpen={setViewModalOpen}
        handleCloseCb={closeDeleteModalCb}
        textConfig={{ title: "View Facilities" }}
        hasActions={false}
      >
        <Box>
          <BasicTypography
            title={updateData?.name}
            fontWeight="bold"
            variant="h5"
            sx={{ mb: 2 }}
          />
          <Box
            sx={{
              display: "flex",
              flexWrap: "wrap",
              gap: 2,
              border: "1px solid #ede8e8",
              p: 2,
              borderRadius: 2,
              background: "#fcfcfc",
              boxShadow: "0 30px 27px rgb(0 0 0 / 3%)",
              mb: 2,
            }}
          >
            {updateData?.facilities?.map((facility) => {
              const facilityData = facility as IFacilityGroupWithFacilities;
              return (
                <BasicTypography
                  title={updateData?.name}
                  fontWeight="bold"
                  variant="h5"
                  key={facilityData.id}
                  sx={{ fontSize: 16 }}
                >
                  <Chip label={facilityData?.name} />
                </BasicTypography>
              );
            })}
          </Box>
        </Box>
      </SharedDialog>
      <AlertDialog
        variant="error"
        open={isDeleteModalOpen}
        setOpen={setDeleteModalOpen}
        onSuccess={onDeleteFacilityGroup}
        handleCloseCb={closeDeleteModalCb}
        textConfig={{
          title: "Delete facility group",
          description: undefined,
          messageTop: `Are you sure you want to delete ${updateData?.name} ?`,
        }}
        isLoading={false}
      />
    </FormProvider>
  );
};

export default FacilityGroups;
