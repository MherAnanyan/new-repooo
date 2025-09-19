import { useEffect, useState } from "react";
import { Box, Collapse, Stack } from "@mui/material";
import ExpandLess from "@mui/icons-material/ExpandLess";
import ExpandMore from "@mui/icons-material/ExpandMore";
import NavItem from "./NavItem";
import useAdminRoutesList from "shared/hooks/useAdminRoutesList";
import { ELocalStorage } from "store/enums";
import useTranslation from "shared/hooks/useTranslation";
import { IAdminRoute } from "routes/constants";

export default function SidebarMenu({
  closeDrawerCb,
}: {
  closeDrawerCb?: () => void;
}) {
  const { t } = useTranslation();
  const [openItems, setOpenItems] = useState<string[]>([]);
  const { filteredAdminRoutes } = useAdminRoutesList();
  const activeSidebarItem = localStorage.getItem(
    ELocalStorage.ActiveSidebarItem
  );

  const closeDrawer = () => {
    closeDrawerCb?.();
  };

  const handleClick = (itemKey: string) => {
    setOpenItems((prev) => {
      if (prev.includes(itemKey)) {
        return prev.filter((key) => key !== itemKey);
      } else {
        return [...prev, itemKey];
      }
    });
  };

  const visibleAdminRoutesList = filteredAdminRoutes.filter(
    (route) => !route.hidden
  );

  useEffect(() => {
    if (activeSidebarItem) {
      setOpenItems([activeSidebarItem]);
    }
  }, [activeSidebarItem]);

  const renderNavItem = (item: IAdminRoute, level = 0) => {
    const hasChildren = item?.children?.length;
    const isOpen = openItems.includes(item.key);

    return (
      <div key={item.key}>
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            width: "100%",
            pl: level,
          }}
          onClick={() => {
            if (hasChildren) {
              handleClick(item.key);
            } else {
              closeDrawer();
            }
          }}
        >
          <NavItem
            title={t(item.label)}
            pathname={item.key}
            icon={item.icon}
            disabled={!!hasChildren}
            singleSidebarRoute={item.singleSidebarRoute}
          />
          {hasChildren &&
            (isOpen ? (
              <ExpandLess sx={{ cursor: "pointer" }} />
            ) : (
              <ExpandMore sx={{ cursor: "pointer" }} />
            ))}
        </Box>

        {hasChildren && (
          <Collapse in={isOpen} timeout="auto" unmountOnExit>
            <Stack
              component="ul"
              spacing={1}
              sx={{ listStyle: "none", m: 0, p: 0, pl: 1 }}
            >
              {item?.children?.map((child) => renderNavItem(child, level))}
            </Stack>
          </Collapse>
        )}
      </div>
    );
  };
  return (
    <Box component="nav" sx={{ flex: "1 1 auto", p: "12px" }}>
      <Stack component="ul" spacing={1} sx={{ listStyle: "none", m: 0, p: 0 }}>
        {visibleAdminRoutesList.map((item) => renderNavItem(item))}
      </Stack>
    </Box>
  );
}
