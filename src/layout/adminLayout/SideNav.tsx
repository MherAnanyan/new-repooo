import Box from "@mui/material/Box";
import Stack from "@mui/material/Stack";
import * as React from "react";
import { Link } from "react-router";
import SidebarMenu from "./SidebarMenu";
import Logo from "../../assets/icons/logo.svg";
import { useSelector } from "react-redux";
import { selectAppBarOpenState } from "store/slices/common";

export function SideNav(): React.JSX.Element {
  const isAppBarOpen = useSelector(selectAppBarOpenState);

  return (
    <Box
      sx={{
        "--SideNav-background": "var(--mui-palette-neutral-950)",
        "--SideNav-color": "var(--mui-palette-common-white)",
        "--NavItem-color": "var(--mui-palette-neutral-300)",
        "--NavItem-hover-background": "rgba(255, 255, 255, 0.04)",
        "--NavItem-active-background": "var(--mui-palette-primary-main)",
        "--NavItem-active-color": "var(--mui-palette-primary-contrastText)",
        "--NavItem-disabled-color": "var(--mui-palette-neutral-500)",
        "--NavItem-icon-color": "var(--mui-palette-neutral-400)",
        "--NavItem-icon-active-color":
          "var(--mui-palette-primary-contrastText)",
        "--NavItem-icon-disabled-color": "var(--mui-palette-neutral-600)",
        bgcolor: "var(--SideNav-background)",
        color: "var(--SideNav-color)",
        display: { xs: "none", lg: isAppBarOpen ? "flex" : "none" },
        flexDirection: "column",
        height: "100%",
        left: 0,
        maxWidth: "100%",
        position: "fixed",
        scrollbarWidth: "none",
        top: 0,
        width: "var(--SideNav-width)",
        zIndex: "var(--SideNav-zIndex)",
        overflowY: "auto",
        "&::-webkit-scrollbar": { display: "none" },
        borderRight: "1px solid",
        borderColor: "var(--mui-palette-neutral-700)",
      }}
    >
      <Stack spacing={2}>
        <Box
          component={Link}
          to={"/dashboard"}
          p={1}
          sx={{
            display: "flex",
            justifyContent: "center",
            "& img": {
              height: "60px",
            },
          }}
        >
          <img src={Logo} />
        </Box>
      </Stack>
      <SidebarMenu />
    </Box>
  );
}
