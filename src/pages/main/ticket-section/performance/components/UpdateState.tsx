import { FormProvider, useForm } from "react-hook-form";
import SharedDialog from "shared/ui/Dialog";
import BasicSelect from "shared/ui/Select";
import { performanceStateList } from "../data/constants";
import { useAsyncDispatch } from "shared/hooks/useAsyncDispatch";
import { setButtonLoading } from "store/slices/common";
import { ERequestStatus } from "store/enums";
import { updatePerformanceState } from "store/slices/performance";

const UpdateState = ({
  updateData,
  isStateModalOpen,
  setStateModalOpen,
  closeDeleteModalCb,
  isButtonLoading,
  fetchData,
  watch,
  toastSuccess,
}) => {
  const dispatch = useAsyncDispatch();
  const methods = useForm({
    defaultValues: { state: updateData?.state },
  });

  const updateState = async () => {
    if (updateData?.id) {
      dispatch(setButtonLoading(true));
      const { meta } = await dispatch(
        updatePerformanceState({
          id: updateData.id,
          state: methods.watch("state"),
        })
      );
      if (meta.requestStatus !== ERequestStatus.FULFILLED) {
        dispatch(setButtonLoading(false));
        return;
      }
      toastSuccess("Success");
      fetchData({ ...watch(), pageNumber: 1 });
      dispatch(setButtonLoading(false));
    }
  };

  return (
    <SharedDialog
      open={isStateModalOpen}
      setOpen={setStateModalOpen}
      handleCloseCb={closeDeleteModalCb}
      onSuccess={updateState}
      isLoading={isButtonLoading}
      textConfig={{ title: "Update state" }}
      hasActions={true}
    >
      <FormProvider {...methods}>
        <BasicSelect
          label="Event state"
          options={performanceStateList}
          name="state"
        />
      </FormProvider>
    </SharedDialog>
  );
};

export default UpdateState;
