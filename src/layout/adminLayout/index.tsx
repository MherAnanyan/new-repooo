import Box from "@mui/material/Box";
import Container from "@mui/material/Container";
import GlobalStyles from "@mui/material/GlobalStyles";
import { MainNav } from "./MainNav";
import { SideNav } from "./SideNav";
import { Outlet } from "react-router";
import { JSX } from "react";
import { useSelector } from "react-redux";
import { selectAppBarOpenState } from "store/slices/common";

export default function Layout(): JSX.Element {
  const isAppBarOpen = useSelector(selectAppBarOpenState);
  const LayoutPadding = isAppBarOpen ? "var(--SideNav-width)" : 0;

  return (
    <>
      <GlobalStyles
        styles={{
          body: {
            "--MainNav-height": "56px",
            "--MainNav-zIndex": 1000,
            "--SideNav-width": "280px",
            "--SideNav-zIndex": 1100,
            "--MobileNav-width": "360px",
            "--MobileNav-zIndex": 1100,
          },
        }}
      />
      <Box
        sx={{
          bgcolor: "var(--mui-palette-background-default)",
          display: "flex",
          flexDirection: "column",
          position: "relative",
          minHeight: "100%",
        }}
      >
        <SideNav />
        <Box
          sx={{
            display: "flex",
            flex: "1 1 auto",
            flexDirection: "column",
            pl: { lg: LayoutPadding },
          }}
        >
          <MainNav />
          <main>
            <Container maxWidth={false} sx={{ py: "8px" }}>
              <Outlet />
            </Container>
          </main>
        </Box>
      </Box>
    </>
  );
}
