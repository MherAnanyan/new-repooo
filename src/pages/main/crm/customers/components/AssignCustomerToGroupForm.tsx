import { Stack } from "@mui/material";
import { FormProvider, useForm } from "react-hook-form";
import { useSelector } from "react-redux";
import { AddEditActions } from "shared/components/addEditActions";
import { requiredRules } from "shared/helpers/validators";
import { useAsyncDispatch } from "shared/hooks/useAsyncDispatch";
import useToast from "shared/hooks/useToast";
import BasicSelect from "shared/ui/Select";
import { ERequestStatus } from "store/enums";
import { IGridRequest } from "store/interface";
import {
  selectButtonLoadingState,
  setButtonLoading,
} from "store/slices/common";
import { assignCustomerToGroup } from "store/slices/customer";
import { selectCustomerGroups } from "store/slices/customerGroup";

interface IProps {
  selectedIds: number[];
  setSelectedList: (data: number[]) => void;
  setModalOpen: (val: boolean) => void;
  fetchData: (otherParams?: IGridRequest) => Promise<void>;
}

interface IFormValues {
  groupId: string;
}

const AssignCustomerToGroupForm = ({
  selectedIds,
  setSelectedList,
  setModalOpen,
  fetchData,
}: IProps) => {
  const { toastSuccess } = useToast();

  const dispatch = useAsyncDispatch();
  const customerGroups = useSelector(selectCustomerGroups);
  const isLoading = useSelector(selectButtonLoadingState);
  const methods = useForm<IFormValues>({
    defaultValues: {
      groupId: "",
    },
  });
  const { handleSubmit } = methods;

  const onSubmit = async (formData: IFormValues) => {
    dispatch(setButtonLoading(true));
    const requestData = {
      groupId: Number(formData.groupId),
      customerIds: selectedIds,
    };
    const { meta } = await dispatch(assignCustomerToGroup(requestData));
    if (meta.requestStatus !== ERequestStatus.FULFILLED) {
      dispatch(setButtonLoading(false));
      return;
    }
    toastSuccess("Customers added into group");
    setSelectedList([]);
    dispatch(setButtonLoading(false));
    fetchData();
    setModalOpen(false);
  };

  const handleClose = () => {
    setModalOpen(false);
  };

  return (
    <FormProvider {...methods}>
      <form onSubmit={handleSubmit(onSubmit)}>
        <Stack spacing={2} mb={2}>
          <BasicSelect
            options={customerGroups}
            labelProp="title"
            label={"Groups"}
            name={"groupId"}
            rules={requiredRules}
          />
        </Stack>
        <AddEditActions
          handleClose={handleClose}
          handleSubmit={handleSubmit(onSubmit)}
          isLoading={isLoading}
        />
      </form>
    </FormProvider>
  );
};

export default AssignCustomerToGroupForm;
