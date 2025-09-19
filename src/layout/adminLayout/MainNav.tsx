import AccountCircleIcon from "@mui/icons-material/AccountCircle";
import MenuIcon from "@mui/icons-material/Menu";
import Box from "@mui/material/Box";
import IconButton from "@mui/material/IconButton";
import Stack from "@mui/material/Stack";

import { Logout } from "@mui/icons-material";
import { Avatar } from "@mui/material";
import { JSX, useCallback, useEffect, useMemo, useState } from "react";
import BasicMenu from "shared/ui/BasicMenu";
import { MobileNav } from "./MobileNav";
import { localLogout } from "store/slices/auth";
import { useNavigate } from "react-router";
import { ERoutes } from "routes/routes.enum";
import { FormProvider, useForm } from "react-hook-form";
import { useSelector } from "react-redux";
import { ELocalStorage } from "store/enums";
import { selectUserProfile } from "store/slices/user";
import { useAsyncDispatch } from "shared/hooks/useAsyncDispatch";
import NotificationBadgeMenu from "shared/components/notificationBadgeMenu";
import useTranslation from "shared/hooks/useTranslation";
import { selectAppBarOpenState, setAppBarOpen } from "store/slices/common";
import MenuOpenIcon from "@mui/icons-material/MenuOpen";
interface IFormValues {
  lang: string | number;
}

export function MainNav(): JSX.Element {
  const dispatch = useAsyncDispatch();
  const { t } = useTranslation();
  const navigate = useNavigate();

  const userProfileData = useSelector(selectUserProfile);
  const isAppBarOpen = useSelector(selectAppBarOpenState);
  const userFullName = `${userProfileData?.firstName} ${userProfileData?.lastName}`;

  const [openNav, setOpenNav] = useState<boolean>(false);

  const methods = useForm<IFormValues>({
    defaultValues: {
      lang: Number(localStorage.getItem(ELocalStorage.Language)) || "",
    },
  });

  const currentLang = localStorage.getItem(ELocalStorage.Language);

  const { reset } = methods;

  const logout = useCallback(() => {
    dispatch(localLogout());
  }, [dispatch]);

  const goToProfilePage = useCallback(() => {
    navigate(`/${ERoutes.Profile}`);
  }, [navigate]);

  const headerMenuOptions = useMemo(() => {
    return [
      {
        label: t("Profile"),
        icon: <AccountCircleIcon fontSize="small" />,
        onClick: goToProfilePage,
      },
      {
        label: t("Log out"),
        icon: <Logout fontSize="small" />,
        onClick: logout,
      },
    ];
  }, [goToProfilePage, logout, t]);

  const init = useCallback(() => {
    reset({
      lang: Number(currentLang) || "",
    });
  }, [reset, currentLang]);

  useEffect(() => {
    init();
  }, [init]);

  return (
    <FormProvider {...methods}>
      <Box
        component="header"
        sx={{
          borderBottom: "1px solid var(--mui-palette-divider)",
          backgroundColor: "var(--mui-palette-background-paper)",
          position: "sticky",
          top: 0,
          zIndex: "var(--mui-zIndex-appBar)",
        }}
      >
        <Stack
          direction="row"
          spacing={2}
          sx={{
            alignItems: "center",
            justifyContent: "space-between",
            minHeight: "64px",
            px: { md: 2, sx: 0 },
          }}
        >
          <IconButton
            onClick={(): void => {
              dispatch(setAppBarOpen(!isAppBarOpen));
            }}
            sx={{
              display: { md: "none", lg: "flex" },
              transform: isAppBarOpen ? "initial" : "rotate(180deg)",
            }}
          >
            <MenuOpenIcon />
          </IconButton>
          <Stack
            sx={{ alignItems: "center", flex: 1 }}
            direction="row"
            spacing={2}
          >
            <IconButton
              onClick={(): void => {
                setOpenNav(true);
              }}
              sx={{ display: { lg: "none" } }}
            >
              <MenuIcon />
            </IconButton>
          </Stack>
          <Box
            sx={{
              display: "flex",
              flex: 2,
              gap: 1,
              alignItems: "center",
              justifyContent: "end",
            }}
          >
            <NotificationBadgeMenu />
            <Stack
              sx={{ alignItems: "center", width: 50 }}
              direction="row"
              spacing={2}
            >
              <BasicMenu
                sx={{ ml: 0 }}
                MainIcon={
                  <Avatar sx={{ width: 32, height: 32 }}>
                    {userProfileData
                      ? `${userProfileData?.firstName?.[0]} ${userProfileData?.lastName?.[0]}`
                      : ""}
                  </Avatar>
                }
                userFullName={userFullName}
                options={headerMenuOptions}
              />
            </Stack>
          </Box>
        </Stack>
      </Box>
      <MobileNav
        onClose={() => {
          setOpenNav(false);
        }}
        open={openNav}
      />
    </FormProvider>
  );
}
