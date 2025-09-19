import { useCallback, useEffect, useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { defaultFilterValues } from "resources/index";
import { useAsyncDispatch } from "shared/hooks/useAsyncDispatch";
import useTableFetch from "shared/hooks/useTableFetch";
import BasicTable from "shared/ui/DataTable";
import AlertDialog from "shared/components/alertDialog";
import SharedDialog from "shared/ui/Dialog";
import { ERequestStatus } from "store/enums";
import { setButtonLoading } from "store/slices/common";
import { IGridRequest } from "store/interface";
import Filter from "./components/Filter";
import { ReviewDetails } from "./components/ReviewDetails";
import { RenderColumns } from "./data/column";
import { getReviewsGrid, updateReviewState } from "store/slices/review";
import { EReviewState } from "store/enums/index";
import { IReview } from "store/interface/review";
import { EPermissions } from "resources/permissions.enum";
import IconComponent from "shared/components/IconComponent";
import { EIconVariant } from "shared/components/IconComponent/icon.enum";
import useTranslation from "shared/hooks/useTranslation";
import useToast from "shared/hooks/useToast";

const Review = () => {
  const { toastSuccess, toastError } = useToast();

  const { t } = useTranslation();
  const dispatch = useAsyncDispatch();

  const [isDeleteModalOpen, setDeleteModalOpen] = useState(false);
  const [isViewModalOpen, setViewModalOpen] = useState(false);
  const [updateData, setUpdateData] = useState<IReview | null>(null);

  const methods = useForm<IGridRequest>({
    defaultValues: {
      ...defaultFilterValues,
      filters: { state: "", rating: { min: "0", max: "10" }, property_id: "" },
    },
  });

  const { watch } = methods;

  const { gridResponseData, fetchData } = useTableFetch<IReview>({
    fetchFunction: getReviewsGrid,
    watch,
  });

  const columns = gridResponseData && RenderColumns(gridResponseData);

  const closeDeleteModalCb = () => {
    setTimeout(() => {
      setUpdateData(null);
    }, 300);
  };

  const changeReviewState = async () => {
    if (updateData?.id) {
      dispatch(setButtonLoading(true));
      const request =
        updateData?.state === EReviewState.Active
          ? EReviewState.Blocked
          : EReviewState.Active;
      const { meta } = await dispatch(
        updateReviewState({ state: request, id: updateData?.id })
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
  const onView = useCallback(
    (rowData) => {
      if (!rowData?.propertyName) {
        return toastError("Property doesn't exist");
      }
      setUpdateData(rowData);
      setViewModalOpen(true);
    },
    [toastError]
  );

  const getActions = useCallback(
    (rowData: IReview) => {
      return [
        {
          label: t("View"),
          onClick: () => {
            onView(rowData);
          },
          icon: <IconComponent variant={EIconVariant.View} />,
          permission: EPermissions.PostReviewGrid,
        },
        {
          label: t(
            rowData?.state === EReviewState.Active ? "Block" : "Activate"
          ),
          onClick: () => {
            setUpdateData(rowData);
            setDeleteModalOpen(true);
          },
          icon: <IconComponent variant={EIconVariant.StateUpdate} />,
          permission: EPermissions.UpdateReviewStateById,
        },
      ];
    },
    [onView, t]
  );

  const init = useCallback(() => {
    fetchData();
  }, [fetchData]);

  useEffect(() => {
    init();
  }, [init]);

  return (
    <FormProvider {...methods}>
      <BasicTable<IReview>
        tableTitle={"Reviews"}
        columns={columns}
        getActions={getActions}
        paginatedData={gridResponseData}
        onChange={fetchData}
        AdvancedFilters={<Filter />}
        showSearch={false}
      />
      <AlertDialog
        variant="error"
        open={isDeleteModalOpen}
        setOpen={setDeleteModalOpen}
        onSuccess={changeReviewState}
        handleCloseCb={closeDeleteModalCb}
        isLoading={false}
        textConfig={{
          title: "Update Review State",
          description: undefined,
          messageTop: `Are you sure you want ot change ${updateData?.id} Review?`,
        }}
      />
      <SharedDialog
        open={isViewModalOpen}
        setOpen={setViewModalOpen}
        maxWidth="lg"
        textConfig={{
          title: `Guest reviews for ${updateData?.propertyName}`,
        }}
        hasActions={false}
      >
        <ReviewDetails data={updateData} />
      </SharedDialog>
    </FormProvider>
  );
};

export default Review;
