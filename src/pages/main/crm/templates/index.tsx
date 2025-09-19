import { useCallback, useEffect, useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { defaultFilterValues } from "resources/index";
import useTableFetch from "shared/hooks/useTableFetch";
import BasicTable from "shared/ui/DataTable";
import SharedDialog from "shared/ui/Dialog";
import { IGridRequest } from "store/interface";
import { EPermissions } from "resources/permissions.enum";
import IconComponent from "shared/components/IconComponent";
import { EIconVariant } from "shared/components/IconComponent/icon.enum";
import { columns } from "./data/column";
import { ITemplate } from "store/interface/template";
import {
  getDynamicTemplates,
  getTemplateGrid,
  sendNewsToSubscribers,
} from "store/slices/template";
import AddEditTemplate from "./components/AddEditTemplate";
import { useAsyncDispatch } from "shared/hooks/useAsyncDispatch";
import AlertDialog from "shared/components/alertDialog";
import { ERequestStatus } from "store/enums";
import { setButtonLoading } from "store/slices/common";
import useTranslation from "shared/hooks/useTranslation";
import useToast from "shared/hooks/useToast";

const Template = () => {
  const { t } = useTranslation();
  const { toastSuccess } = useToast();

  const dispatch = useAsyncDispatch();
  const [isModalOpen, setModalOpen] = useState(false);
  const [updateData, setUpdateData] = useState<ITemplate | null>(null);
  const [isSendNewsModalOpen, setSendNewsModalOpen] = useState(false);
  const methods = useForm<IGridRequest>({
    defaultValues: {
      ...defaultFilterValues,
    },
  });

  const { watch } = methods;

  const { gridResponseData, fetchData } = useTableFetch<ITemplate>({
    fetchFunction: getTemplateGrid,
    watch,
  });

  const closeDeleteModalCb = () => {
    setTimeout(() => {
      setUpdateData(null);
    }, 300);
  };

  const send = async () => {
    dispatch(setButtonLoading(true));
    if (updateData?.id) {
      const { meta } = await dispatch(
        sendNewsToSubscribers({ template_id: updateData?.id })
      );
      if (meta.requestStatus !== ERequestStatus.FULFILLED) {
        dispatch(setButtonLoading(false));
        return;
      }
    }
    toastSuccess("news_sent_success");
    dispatch(setButtonLoading(false));
  };

  const getActions = useCallback(
    (rowData: ITemplate) => {
      const actions = [
        {
          label: t("Edit"),
          icon: <IconComponent variant={EIconVariant.Edit} />,
          onClick: () => {
            setUpdateData(rowData);
            setModalOpen(true);
          },
          permission: EPermissions.UpdateTemplate,
        },
        {
          label: t("Send"),
          icon: <IconComponent variant={EIconVariant.Send} />,
          onClick: () => {
            setUpdateData(rowData);
            setSendNewsModalOpen(true);
          },
          permission: EPermissions.SendNewsTemplate,
        },
      ];

      return actions;
    },
    [t]
  );

  const init = useCallback(() => {
    dispatch(getDynamicTemplates());
    fetchData();
  }, [dispatch, fetchData]);

  useEffect(() => {
    init();
  }, [init]);

  return (
    <FormProvider {...methods}>
      <BasicTable<ITemplate>
        tableTitle={"Templates"}
        addButtonPermission={EPermissions.CreateTemplate}
        columns={columns}
        getActions={getActions}
        paginatedData={gridResponseData}
        onChange={fetchData}
        onAddButtonClick={() => {
          setModalOpen(true);
        }}
      />
      <SharedDialog
        open={isModalOpen}
        setOpen={setModalOpen}
        handleCloseCb={closeDeleteModalCb}
        textConfig={{
          title: updateData ? "Update Template" : "Add Template",
        }}
        hasActions={false}
      >
        <AddEditTemplate
          updateData={updateData}
          setUpdateData={setUpdateData}
          setModalOpen={setModalOpen}
          fetchData={fetchData}
        />
      </SharedDialog>
      <AlertDialog
        variant="warning"
        open={isSendNewsModalOpen}
        setOpen={setSendNewsModalOpen}
        onSuccess={send}
        handleCloseCb={closeDeleteModalCb}
        isLoading={false}
        textConfig={{
          title: "Send news to subscribers",
          description: undefined,
          messageTop: `Are you sure you want to send news with this template?`,
        }}
      />
    </FormProvider>
  );
};

export default Template;
