import { useCallback } from "react";
import toast from "react-hot-toast";
import useTranslation from "shared/hooks/useTranslation";

const useToast = () => {
  const { t } = useTranslation();

  const toastSuccess = useCallback(
    (key) => {
      toast.success(t(key));
    },
    [t]
  );

  const toastError = useCallback(
    (key) => {
      toast.error(t(key));
    },
    [t]
  );

  return { toastSuccess, toastError };
};

export default useToast;
