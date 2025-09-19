import { ReactNode, useCallback, useEffect, useState } from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router";
import { useSelector } from "react-redux";
import Main from "layout/adminLayout";
import AuthLayout from "layout/authLayout";
import Login from "pages/auth/login";
import { isAuthenticated } from "store/slices/auth";
import { ERoutes } from "./routes.enum";
import useAdminRoutesList from "shared/hooks/useAdminRoutesList";
import FallbackSpinner from "shared/components/FallbackSpinner";
import { getUserProfile, selectUserProfile } from "store/slices/user";
import { useAsyncDispatch } from "shared/hooks/useAsyncDispatch";
import { observeStore } from "shared/helpers";
import { store } from "store/store";
import SetPassword from "pages/auth/setPassword";
import ForgetPassword from "pages/auth/forgetPassword";
import { getTranslationByLang } from "store/slices/common";
import { IAdminRoutesList } from "./constants";

type Element = ReactNode;

interface PrivateRouteProps {
  element: Element;
}

const PrivateRoute = ({ element }: PrivateRouteProps) => {
  const isLoggedIn = useSelector(isAuthenticated);
  return isLoggedIn ? <>{element}</> : <Navigate to={ERoutes.Login} replace />;
};

const renderRoutes = (routes: IAdminRoutesList[]) => {
  return routes.map((route) => {
    const routeProps = route.children?.length
      ? {
          children: renderRoutes(route.children),
        }
      : { path: route.key };

    return <Route key={route.key} {...routeProps} element={route.element} />;
  });
};

function AdminRoutes() {
  const [isLoggedIn, setIsLoggedIn] = useState();
  const userProfile = useSelector(selectUserProfile);
  const dispatch = useAsyncDispatch();
  const { filteredAdminRoutes, loading } = useAdminRoutesList();
  const [isRoutesReady, setIsRoutesReady] = useState(false);

  const init = useCallback(async () => {
    observeStore(store, handleStoreChange);

    if (!userProfile && isLoggedIn) {
      await dispatch(getUserProfile());
    }
  }, [dispatch, userProfile, isLoggedIn]);

  const handleStoreChange = (newState) => {
    const loginState = newState?.auth?.isLoggedIn;
    setIsLoggedIn(loginState);
  };

  useEffect(() => {
    init();
  }, [init, isLoggedIn]);

  useEffect(() => {
    dispatch(getTranslationByLang());
  }, [dispatch]);

  useEffect(() => {
    if (
      (isLoggedIn !== undefined && !isLoggedIn) ||
      (!loading && filteredAdminRoutes?.length)
    ) {
      setIsRoutesReady(true);
    }
  }, [filteredAdminRoutes, loading, isLoggedIn]);

  return (
    <>
      {!isRoutesReady ? (
        <FallbackSpinner />
      ) : (
        <Router>
          <div className="App">
            <Routes>
              <Route
                path="/auth"
                element={
                  !isLoggedIn ? (
                    <AuthLayout />
                  ) : (
                    <Navigate to={`/${ERoutes.Dashboard}`} replace />
                  )
                }
              >
                <Route path={ERoutes.Login} element={<Login />} />
                <Route
                  path={ERoutes.ForgetPassword}
                  element={<ForgetPassword />}
                />
                <Route path={ERoutes.ResetPassword} element={<SetPassword />} />
                <Route path={ERoutes.SetPassword} element={<SetPassword />} />
              </Route>
              <Route
                path="/"
                element={<Navigate to={`/${ERoutes.Dashboard}`} replace />}
              />
              <Route
                path={"/"}
                element={
                  isLoggedIn ? (
                    <PrivateRoute element={<Main />} />
                  ) : (
                    <Navigate
                      to={`/${ERoutes.Auth}/${ERoutes.Login}`}
                      replace
                    />
                  )
                }
              >
                {renderRoutes(filteredAdminRoutes)}
              </Route>

              <Route
                path="*"
                element={<Navigate to={`/${ERoutes.Dashboard}`} replace />}
              />
            </Routes>
          </div>
        </Router>
      )}
    </>
  );
}

export default AdminRoutes;
