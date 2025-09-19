import { useMemo, useState } from "react";
import { IAdminRoute, adminRoutesList } from "routes/constants";
import useUserPermission from "./useUserPermission";
import { useSelector } from "react-redux";
import { selectUserProfile } from "store/slices/user";
import { isAuthenticated } from "store/slices/auth";

const useAdminRoutesList = () => {
  const [loading, setLoading] = useState(true);
  const userProfile = useSelector(selectUserProfile);
  const isLoggedIn = useSelector(isAuthenticated);

  const { hasPermission } = useUserPermission();

  const filteredAdminRoutes = useMemo(() => {
    if (isLoggedIn && !userProfile?.role.permissions?.length) {
      return [];
    }

    setLoading(true);
    const routes: IAdminRoute[] = [];

    const filterRoutes = (route: IAdminRoute): IAdminRoute | null => {
      if (route.children?.length) {
        const filteredChildren = route.children
          .map(filterRoutes)
          .filter((child): child is IAdminRoute => child !== null);

        const shouldIncludeParent =
          (!route.permission && route.element) ||
          hasPermission(route.permission || "") ||
          filteredChildren.length > 0;

        if (shouldIncludeParent) {
          return {
            ...route,
            children:
              filteredChildren.length > 0 ? filteredChildren : undefined,
          };
        }
        return null;
      }

      // For routes without children, include if:
      // 1. No permission required and has element, OR
      // 2. User has permission
      if (
        (!route.permission && route.element) ||
        hasPermission(route.permission || "")
      ) {
        return route;
      }

      return null;
    };

    adminRoutesList.forEach((route) => {
      const filteredRoute = filterRoutes(route);
      if (filteredRoute) {
        routes.push(filteredRoute);
      }
    });

    setLoading(false);
    return routes;
  }, [hasPermission, isLoggedIn, userProfile?.role.permissions?.length]);

  return { filteredAdminRoutes, loading, setLoading };
};

export default useAdminRoutesList;
