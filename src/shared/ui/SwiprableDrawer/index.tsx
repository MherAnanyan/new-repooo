import { SwipeableDrawer } from "@mui/material";

const BasicSwipeableDrawer = ({ drawerState, children }) => {
  const [open, setOpen] = drawerState;

  const toggleDrawer = (isOpen) => () => {
    setOpen(isOpen);
  };

  return (
    <SwipeableDrawer
      anchor="bottom"
      open={open}
      onClose={toggleDrawer(false)}
      onOpen={toggleDrawer(true)}
      disableSwipeToOpen={false}
      swipeAreaWidth={56}
    >
      {children}
    </SwipeableDrawer>
  );
};

export default BasicSwipeableDrawer;
