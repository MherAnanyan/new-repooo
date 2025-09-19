import { useCallback, useEffect, useState } from "react";
import { useForm, FormProvider } from "react-hook-form";
import { useNavigate } from "react-router";
import { useAsyncDispatch } from "shared/hooks/useAsyncDispatch";
import useTableFetch from "shared/hooks/useTableFetch";
import BasicTable from "shared/ui/DataTable";
import SharedDialog from "shared/ui/Dialog";
import AlertDialog from "shared/components/alertDialog";
import IconComponent from "shared/components/IconComponent";
import { EIconVariant } from "shared/components/IconComponent/icon.enum";
import { ERequestStatus } from "store/enums";
import { IGridRequest } from "store/interface";
import { IProperty } from "store/interface/property";
import { setButtonLoading } from "store/slices/common";
import {
  deleteProperty,
  getPropertyGrid,
  updatePropertyState,
} from "store/slices/property";
import { columns } from "./data/column";
import { ERoutes } from "routes/routes.enum";
import BasicSelect from "shared/ui/Select";
import Filter from "./components/Filter";
import { EPermissions } from "resources/permissions.enum";
import { defaultFilterValues } from "resources/index";
import { EPropertyState } from "./enum";
import { propertyTypes } from "../unitCategory/data/constants";
import useTranslation from "shared/hooks/useTranslation";
import useToast from "shared/hooks/useToast";

interface IGridRequestExtended extends IGridRequest {
  property_category: number | string;
}

const Properties = () => {
  const { t } = useTranslation();
  const { toastSuccess, toastError } = useToast();

  const dispatch = useAsyncDispatch();
  const navigate = useNavigate();
  const [isDeleteModalOpen, setDeleteModalOpen] = useState(false);
  const [isChangeStateModalOpen, setChangeStateModalOpen] = useState(false);
  const [isPropertySelectModalOpen, setPropertySelectModalOpen] =
    useState(false);
  const [updateData, setUpdateData] = useState<IProperty | null>(null);
  const methods = useForm<IGridRequestExtended>({
    defaultValues: {
      ...defaultFilterValues,
      filters: { search: "", avg_rating: [0, 10] },
      property_category: "",
    },
  });

  const { watch } = methods;

  const selectedPropertyCategory = watch("property_category");

  const { gridResponseData, fetchData } = useTableFetch<IProperty>({
    fetchFunction: getPropertyGrid,
    watch,
  });
  const closeDeleteModalCb = () => {
    setTimeout(() => {
      setUpdateData(null);
    }, 300);
  };

  const onDeleteProperty = async () => {
    if (updateData?.id) {
      dispatch(setButtonLoading(true));
      const { meta } = await dispatch(deleteProperty(updateData?.id));
      if (meta.requestStatus !== ERequestStatus.FULFILLED) {
        dispatch(setButtonLoading(false));
        return;
      }
      toastSuccess("Success");
      fetchData({ ...watch(), pageNumber: 1 });
      dispatch(setButtonLoading(false));
    }
  };

  const onEdit = useCallback(
    (data: IProperty) => {
      navigate(`/${ERoutes.Property}/edit/${data.id}`, {
        state: { property_category: data.property_category },
      });
    },
    [navigate]
  );

  const navigateToAddPropertyPage = () => {
    if (!selectedPropertyCategory) {
      return toastError("Please fill Property Category");
    }
    navigate(`/${ERoutes.Property}/add`, {
      state: { action: "add", property_category: selectedPropertyCategory },
    });
  };

  const onAdd = () => {
    setPropertySelectModalOpen(true);
  };

  const onViewDetails = useCallback(
    (data: IProperty) => {
      navigate(`/${ERoutes.Property}/${data?.id}`);
    },
    [navigate]
  );

  const changePropertyState = async () => {
    if (updateData?.id) {
      dispatch(setButtonLoading(true));
      const request =
        updateData?.state === EPropertyState.Active
          ? EPropertyState.Draft
          : EPropertyState.Active;
      const { meta } = await dispatch(
        updatePropertyState({ state: request, id: updateData?.id })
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

  const onNavigateToUnits = useCallback(
    (data: IProperty) => {
      navigate(`/property/${data?.id}/${ERoutes.Unit}`, {
        state: {
          propertyId: data?.id,
          propertyCategoryId: data?.property_category,
        },
      });
    },
    [navigate]
  );

  const onAddEditMedia = useCallback(
    (propertyId) => {
      navigate(`/${ERoutes.Property}/media/${propertyId}`, {
        state: { propertyId },
      });
    },
    [navigate]
  );

  const getActions = useCallback(
    (rowData: IProperty) => {
      const actions = [
        {
          label: t("Add/Edit Media"),
          onClick: () => {
            setUpdateData(rowData);
            onAddEditMedia(rowData.id);
          },
          icon: <IconComponent variant={EIconVariant.Media} />,
          permission: EPermissions.UpdateUnit,
        },
        {
          label: t("View"),
          icon: <IconComponent variant={EIconVariant.View} />,
          onClick: () => {
            onViewDetails(rowData);
          },
          permission: EPermissions.GetPropertyById,
        },
        {
          label: t("Units"),
          icon: <IconComponent variant={EIconVariant.Units} />,
          onClick: () => {
            setUpdateData(rowData);
            onNavigateToUnits(rowData);
          },
          permission: EPermissions.PostUnitGrid,
        },
        {
          label: t("Edit"),
          icon: <IconComponent variant={EIconVariant.Edit} />,
          onClick: () => {
            onEdit(rowData);
          },
          permission: EPermissions.UpdateProperty,
        },
        {
          label: t(
            rowData?.state !== EPropertyState.Active
              ? "Make Active"
              : "Make Draft"
          ),
          icon: <IconComponent variant={EIconVariant.StateUpdate} />,
          onClick: () => {
            setUpdateData(rowData);
            setChangeStateModalOpen(true);
          },
          permission: EPermissions.PutPropertyStateById,
        },
        {
          label: t("Delete"),
          icon: <IconComponent variant={EIconVariant.Delete} />,
          onClick: () => {
            setUpdateData(rowData);
            setDeleteModalOpen(true);
          },
          permission: EPermissions.DeletePropertyById,
        },
      ];

      return actions;
    },
    [onAddEditMedia, onEdit, onNavigateToUnits, onViewDetails, t]
  );

  const init = useCallback(() => {
    fetchData({ ...defaultFilterValues, filters: {} });
  }, [fetchData]);

  useEffect(() => {
    init();
  }, [init]);

  return (
    <FormProvider {...methods}>
      <BasicTable<IProperty>
        tableTitle={"Properties"}
        columns={columns}
        getActions={getActions}
        paginatedData={gridResponseData}
        onChange={fetchData}
        addButtonPermission={EPermissions.CreateProperty}
        onAddButtonClick={onAdd}
        sortable={false}
        AdvancedFilters={<Filter />}
      />

      <AlertDialog
        variant="error"
        open={isDeleteModalOpen}
        setOpen={setDeleteModalOpen}
        onSuccess={onDeleteProperty}
        handleCloseCb={closeDeleteModalCb}
        isLoading={false}
        textConfig={{
          title: "Delete property",
          description: undefined,
          messageTop: `Are you sure you want to delete ${updateData?.name} property?`,
        }}
      />
      <SharedDialog
        open={isChangeStateModalOpen}
        setOpen={setChangeStateModalOpen}
        onSuccess={changePropertyState}
        handleCloseCb={closeDeleteModalCb}
        textConfig={{
          title: "Update Property State",
          description: `Are you sure you want to change ${updateData?.name} property state?`,
        }}
      />
      <SharedDialog
        open={isPropertySelectModalOpen}
        setOpen={setPropertySelectModalOpen}
        onSuccess={navigateToAddPropertyPage}
        handleCloseCb={closeDeleteModalCb}
        disableSubmit={!selectedPropertyCategory}
        textConfig={{
          title: "Choose property category",
        }}
      >
        <BasicSelect
          label="Property Category"
          options={propertyTypes}
          name="property_category"
        />
      </SharedDialog>
    </FormProvider>
  );
};

export default Properties;
