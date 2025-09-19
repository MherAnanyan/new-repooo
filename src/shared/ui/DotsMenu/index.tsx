import { Button, ListItemIcon, Menu, MenuItem } from "@mui/material";
import { nanoid } from "@reduxjs/toolkit";
import { Fragment, useCallback, useState } from "react";
import MoreVertIcon from "@mui/icons-material/MoreVert";
import { IAction } from "../DataTable/constants";
import { BasicTypography } from "../Typography";

export interface IDotMenuProps<T> {
  actions: IAction<T>[];
  row: T;
  onActionClick: (action: IAction<T>, row: T) => void;
}

const DotsMenu = <T extends { id: number }>({
  row,
  actions,
  onActionClick,
}: IDotMenuProps<T>) => {
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [menuOpen, onMenuOpen] = useState(false);

  const handleClick: React.MouseEventHandler<HTMLButtonElement> = useCallback(
    (event) => {
      setAnchorEl(event.currentTarget);
      onMenuOpen(true);
    },
    []
  );

  const handleClickMenuItem = (action: IAction<T>, row: T) => {
    onActionClick(action, row);
    onMenuOpen(false);
    setAnchorEl(null);
  };

  return (
    <Fragment>
      <Button
        aria-controls={menuOpen ? "basic-menu" : undefined}
        aria-haspopup="true"
        aria-expanded={menuOpen ? "true" : undefined}
        onClick={handleClick}
        disabled={!actions?.length}
        id={`basic-button-${nanoid(2)}`}
      >
        <MoreVertIcon height={24} width={24} />
      </Button>
      <Menu
        anchorEl={anchorEl}
        open={menuOpen}
        onClose={() => onMenuOpen(false)}
      >
        {actions?.map((action, index) => (
          <MenuItem
            key={index}
            onClick={() => handleClickMenuItem(action, row)}
          >
            {action.icon && <ListItemIcon>{action.icon}</ListItemIcon>}
            <BasicTypography title={action.label} variant="inherit" />
            <ListItemIcon sx={{ ml: 1 }}> {action?.endAdornment}</ListItemIcon>
          </MenuItem>
        ))}
      </Menu>
    </Fragment>
  );
};

export default DotsMenu;
