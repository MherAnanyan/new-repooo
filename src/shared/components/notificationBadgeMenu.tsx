import { useCallback, useEffect, useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { useLocation, useNavigate } from "react-router";
import { NotificationsNone } from "@mui/icons-material";
import { Badge, Divider, MenuList } from "@mui/material";
import Box from "@mui/material/Box";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import {
  getNotificationGrid,
  notificationMarksAsAllRead,
  notificationMarksAsRead,
  selectNotifications,
} from "store/slices/notification";
import { INotification } from "store/interface/notification";
import { AppDispatch } from "store/store";
import { ERoutes } from "routes/routes.enum";
import { defaultFilterValues } from "resources/index";
import { ERequestStatus } from "store/enums";
import { BasicTypography } from "shared/ui/Typography";

export default function NotificationBadgeMenu() {
  const navigate = useNavigate();
  const location = useLocation();
  const replaceUrl = location?.pathname === "/notification";
  const dispatch = useDispatch<AppDispatch>();

  const notificationsData = useSelector(selectNotifications);
  const notifications = notificationsData?.data;
  const isAllNotRead = notifications?.find((item) => !item.is_read);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [menuOpen, onMenuOpen] = useState(false);

  const notReadNotifications = notifications
    ?.map((item) => {
      if (!item?.is_read) {
        return item.id;
      }
    })
    ?.filter((item) => item);

  const open = Boolean(anchorEl);
  const handleClick: React.MouseEventHandler<HTMLButtonElement> = (event) => {
    setAnchorEl(event.currentTarget);
    onMenuOpen(true);
  };

  const toSeeAllNots = () => {
    onMenuOpen(false);
    setAnchorEl(null);
    navigate(`/${ERoutes.Notification}`);
  };

  const init = useCallback(async () => {
    await dispatch(getNotificationGrid(defaultFilterValues));
  }, [dispatch]);

  const handleReadAll = async () => {
    const { meta } = await dispatch(
      notificationMarksAsAllRead({
        notificationIds: notReadNotifications as number[],
      })
    );
    if (meta.requestStatus !== ERequestStatus.FULFILLED) {
      return;
    }
    init();
  };

  const handleClickMenuItem = (option: INotification) => {
    onMenuOpen(false);
    setAnchorEl(null);
    if (!option.is_read) {
      dispatch(notificationMarksAsRead(option.id));
      init();
    }
    navigate(`${ERoutes.Notification}`, {
      replace: replaceUrl,
      state: option.id,
    });
  };

  useEffect(() => {
    init();
  }, [init]);

  return (
    <Box>
      <Box sx={{ display: "flex", alignItems: "center", textAlign: "center" }}>
        <Badge
          color="error"
          badgeContent={notificationsData?.unreadCount}
          onClick={handleClick}
          sx={{ cursor: "pointer" }}
          aria-controls={open ? "account-menu" : undefined}
          aria-haspopup="true"
          aria-expanded={open ? "true" : undefined}
        >
          <NotificationsNone />
        </Badge>
      </Box>
      <Menu
        anchorEl={anchorEl}
        open={menuOpen}
        onClose={() => onMenuOpen(false)}
        sx={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          maxHeight: 600,
          "& .MuiList-root ": { p: 0 },
        }}
      >
        <Box
          sx={{
            position: "sticky",
            top: 0,
            backgroundColor: "white",
            zIndex: 100,
            display: "flex",
            justifyContent: "space-between",
            py: 1,
          }}
        >
          {notifications?.length > 0 && (
            <>
              <MenuItem disabled={!isAllNotRead} onClick={handleReadAll}>
                <BasicTypography
                  title="                  Read All
"
                  color="primary"
                  variant="body1"
                />
              </MenuItem>
              <MenuItem onClick={toSeeAllNots}>
                <BasicTypography
                  title="See All Notifications"
                  color="primary"
                  variant="body1"
                />
              </MenuItem>
            </>
          )}
        </Box>

        <Divider sx={{ width: "100%", m: 0 }} />
        <MenuList sx={{ overflowY: "auto", width: "100%" }}>
          {notifications?.length ? (
            notifications?.map((option: INotification, index) => {
              const slicedLabel = option?.title.slice(0, 50);
              const isOptionRead = option?.is_read;
              const isLastItem = index === notifications.length - 1;
              return (
                <Box key={index}>
                  <MenuItem onClick={() => handleClickMenuItem(option)}>
                    <Box
                      fontWeight={!isOptionRead ? 500 : 300}
                      sx={{
                        display: "flex",
                        flexDirection: "column",
                        gap: 1,
                      }}
                    >
                      <BasicTypography
                        title={slicedLabel}
                        fontWeight={!isOptionRead ? 500 : 300}
                      />
                      <BasicTypography title={option.content} />
                    </Box>
                  </MenuItem>
                  <Divider sx={{ width: isLastItem ? "0%" : "100%", m: 0 }} />
                </Box>
              );
            })
          ) : (
            <MenuItem
              disabled
              sx={{
                display: "flex",
                flexDirection: "column",
              }}
            >
              <BasicTypography
                title="There is no notification"
                fontWeight={500}
              />
            </MenuItem>
          )}
        </MenuList>
      </Menu>
    </Box>
  );
}
