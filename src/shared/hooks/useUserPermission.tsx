import { useCallback } from "react";
import { useSelector } from "react-redux";
import { selectUserProfile } from "store/slices/user";

const useUserPermission = () => {
  const userProfile = useSelector(selectUserProfile);

  const hasPermission = useCallback(
    (permission: string) => {
      if (userProfile?.role?.permissions?.length) {
        const [path, method] = permission.split("_");
        return userProfile?.role?.permissions?.some(
          (perm) =>
            perm.path === path &&
            perm.method?.toLowerCase() === method?.toLowerCase()
        );
      }
      return false;
    },
    [userProfile?.role?.permissions]
  );

  return { hasPermission };
};

export default useUserPermission;
