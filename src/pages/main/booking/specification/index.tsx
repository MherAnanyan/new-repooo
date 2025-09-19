import { useCallback, useState } from "react";
import { useNavigate } from "react-router";
import { FormProvider, useForm } from "react-hook-form";
import { useDispatch } from "react-redux";
import BasicTable from "shared/ui/DataTable";
import { ERoutes } from "routes/routes.enum";
import { AppDispatch } from "store/store";
import { ISpecification } from "store/interface/specification";
import { columns } from "./data/column";
import {
  deleteSpecification,
  getSpecifications,
} from "store/slices/specification";
import { ERequestStatus } from "store/enums";
import AlertDialog from "shared/components/alertDialog";
import useTableLanguageUpdate from "shared/hooks/useTableLanguageUpdate";
import { EPermissions } from "resources/permissions.enum";
import IconComponent from "shared/components/IconComponent";
import { EIconVariant } from "shared/components/IconComponent/icon.enum";
import useTranslation from "shared/hooks/useTranslation";
import useToast from "shared/hooks/useToast";

const Specification = () => {
  const { t } = useTranslation();
  const { toastSuccess, toastError } = useToast();

  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const [isDeleteModalOpen, setDeleteModalOpen] = useState(false);
  const [updateData, setUpdateData] = useState<ISpecification | null>(null);

  const methods = useForm({
    defaultValues: {},
  });
  const { watch } = methods;
  const { tableData, fetchData } = useTableLanguageUpdate(
    getSpecifications,
    watch
  );
  const closeDeleteModalCb = () => {
    setTimeout(() => {
      setUpdateData(null);
    }, 300);
  };

  const onDeleteSpecification = async () => {
    if (updateData?.id) {
      const { meta } = await dispatch(deleteSpecification(updateData.id));

      if (meta.requestStatus !== ERequestStatus.FULFILLED) {
        toastError("failed_to_delete_house_rule");
        return;
      }
      fetchData();
      toastSuccess("Success");
    }
  };

  const onAddSpecification = () => {
    navigate(`/${ERoutes.HouseRulesAdd}`, { state: ERoutes.Add });
  };

  const onUpdateSpecification = useCallback(
    (id: number) => {
      navigate(`/${ERoutes.HouseRulesUpdate}/${id}`);
    },
    [navigate]
  );

  const getActions = useCallback(
    (item: ISpecification) => [
      {
        label: t("Edit"),
        onClick: () => onUpdateSpecification(item.id),
        permission: EPermissions.UpdateSpecification,
        icon: <IconComponent variant={EIconVariant.Edit} />,
      },

      {
        label: t("Delete"),
        onClick: () => {
          setUpdateData(item);
          setDeleteModalOpen(true);
        },
        icon: <IconComponent variant={EIconVariant.Delete} />,
        permission: EPermissions.DeleteSpecificationById,
      },
    ],
    [onUpdateSpecification, t]
  );

  return (
    <FormProvider {...methods}>
      <BasicTable
        tableTitle={"House Rules"}
        columns={columns}
        getActions={getActions}
        data={tableData}
        addButtonPermission={EPermissions.CreateSpecification}
        onAddButtonClick={onAddSpecification}
        sortable={false}
        enablePagination={false}
        onChange={fetchData}
      />
      <AlertDialog
        variant="error"
        open={isDeleteModalOpen}
        setOpen={setDeleteModalOpen}
        onSuccess={onDeleteSpecification}
        handleCloseCb={closeDeleteModalCb}
        isLoading={false}
        textConfig={{
          title: "Delete House Rule",
          description: undefined,
          messageTop: `Are you sure you want to delete ${updateData?.name}?`,
        }}
      />
    </FormProvider>
  );
};

export default Specification;
