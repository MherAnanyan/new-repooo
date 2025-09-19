import { Box } from "@mui/material";
import { useMemo } from "react";
import { Link, useLocation } from "react-router";
import { BasicTypography } from "shared/ui/Typography";
import { ELocalStorage } from "store/enums";

interface IconProps {
  [key: string]: string | undefined;
}
interface IProps {
  icon?: React.ComponentType<IconProps>;
  pathname: string;
  title: string;
  disabled?: boolean;
  singleSidebarRoute?: boolean;
}

function NavItem({
  icon,
  pathname,
  title,
  disabled,
  singleSidebarRoute,
}: IProps): React.JSX.Element {
  const location = useLocation();
  const active = useMemo(() => {
    const pathWithoutSlash = location.pathname.slice(1);
    const isActive = pathname === pathWithoutSlash;
    return isActive;
  }, [location.pathname, pathname]);

  const removeActiveSidebarMenu = () => {
    if (singleSidebarRoute) {
      window.localStorage.removeItem(ELocalStorage.ActiveSidebarItem);
    }
  };

  const Icon = icon ? icon : null;
  return (
    <li
      style={{
        width: "100%",
      }}
      onClick={removeActiveSidebarMenu}
    >
      <Box
        component={disabled ? "div" : Link}
        to={pathname}
        sx={{
          alignItems: "center",
          borderRadius: 1,
          color: "var(--NavItem-color)",
          cursor: "pointer",
          display: "flex",
          flex: "0 0 auto",
          gap: 1,
          p: "6px 16px",
          position: "relative",
          textDecoration: "none",
          whiteSpace: "nowrap",

          ...(active && {
            bgcolor: "var(--NavItem-active-background)",
            color: "var(--NavItem-active-color)",
          }),
        }}
      >
        <Box
          sx={{
            alignItems: "center",
            display: "flex",
            justifyContent: "center",
            flex: "0 0 auto",
          }}
        >
          {Icon ? (
            <Icon
              fill={
                active
                  ? "var(--NavItem-icon-active-color)"
                  : "var(--NavItem-icon-color)"
              }
              weight={active ? "fill" : undefined}
            />
          ) : null}
        </Box>
        <Box sx={{ flex: "1 1 auto" }}>
          <BasicTypography
            variant="h5"
            component="span"
            title={title}
            sx={{
              color: "inherit",
              fontSize: "0.875rem",
              fontWeight: 500,
              lineHeight: "28px",
            }}
          />
        </Box>
      </Box>
    </li>
  );
}

export default NavItem;
