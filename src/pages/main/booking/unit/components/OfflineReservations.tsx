import { useCallback, useEffect, useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { useSelector } from "react-redux";
import { useParams } from "react-router";
import { EPermissions } from "resources/permissions.enum";
import IconComponent from "shared/components/IconComponent";
import { EIconVariant } from "shared/components/IconComponent/icon.enum";
import { useAsyncDispatch } from "shared/hooks/useAsyncDispatch";
import BasicTable from "shared/ui/DataTable";
import SharedDialog from "shared/ui/Dialog";
import { ERequestStatus, EReservationType } from "store/enums";
import { IReservation } from "store/interface/reservation";
import {
  deleteOfflineReservation,
  getReservations,
  selectReservations,
} from "store/slices/reservation";
import AddReservationOffline from "./AddEditUnit/AddReservationOffline";
import { offlineReservationColumns } from "../data/column";
import { setButtonLoading } from "store/slices/common";
import AlertDialog from "shared/components/alertDialog";
import useToast from "shared/hooks/useToast";

const OfflineReservations = () => {
  const { toastSuccess } = useToast();

  const [
    isCreateReservationOfflineModalOpen,
    setCreateReservationOfflineModalOpen,
  ] = useState(false);
  const [updateData, setUpdateData] = useState<IReservation | null>(null);
  const [isDeleteModalOpen, setDeleteModalOpen] = useState(false);
  const reservations = useSelector(selectReservations);

  const dispatch = useAsyncDispatch();
  const { id } = useParams();

  const methods = useForm();

  const closeDeleteModalCb = () => {
    setTimeout(() => {
      setUpdateData(null);
    }, 300);
  };

  const onDeleteOfflineReservation = async () => {
    if (!updateData?.id) return;
    dispatch(setButtonLoading(true));
    const { meta } = await dispatch(deleteOfflineReservation(updateData?.id));
    if (meta.requestStatus !== ERequestStatus.FULFILLED) {
      dispatch(setButtonLoading(false));
      return;
    } else {
      toastSuccess("Offline reservation successful deleted");
      init();
      dispatch(setButtonLoading(false));
    }
  };

  const getActions = useCallback(() => {
    return [
      {
        label: "Delete",
        onClick: (rowData: IReservation) => {
          setUpdateData(rowData);
          setDeleteModalOpen(true);
        },

        permission: EPermissions.CreateOfflineReservation,
        icon: <IconComponent variant={EIconVariant.Delete} />,
      },
    ];
  }, []);

  const init = useCallback(() => {
    if (id) {
      dispatch(
        getReservations({
          filters: { type: EReservationType.Offline, unit_id: Number(id) },
        })
      );
    }
  }, [dispatch, id]);

  useEffect(() => {
    init();
  }, [init]);

  return (
    <FormProvider {...methods}>
      <BasicTable
        tableTitle={"Offline Reservations"}
        columns={offlineReservationColumns}
        getActions={getActions}
        data={reservations}
        addButtonPermission={EPermissions.CreateOfflineReservation}
        onAddButtonClick={() => {
          setCreateReservationOfflineModalOpen(true);
        }}
        onChange={init}
        enablePagination={false}
      />
      <SharedDialog
        open={isCreateReservationOfflineModalOpen}
        setOpen={setCreateReservationOfflineModalOpen}
        textConfig={{
          title: "Reservation",
        }}
        hasActions={false}
      >
        <AddReservationOffline
          setModalOpen={setCreateReservationOfflineModalOpen}
          unitId={id || ""}
          refetch={init}
        />
      </SharedDialog>
      <AlertDialog
        variant="error"
        open={isDeleteModalOpen}
        setOpen={setDeleteModalOpen}
        onSuccess={onDeleteOfflineReservation}
        handleCloseCb={closeDeleteModalCb}
        isLoading={false}
        textConfig={{
          title: "Delete property",
          description: undefined,
          messageTop: `Are you sure you want to delete ${updateData?.code} reservation?`,
        }}
      />
    </FormProvider>
  );
};

export default OfflineReservations;
