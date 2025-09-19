import { Theme } from "@emotion/react";
import { Divider, SxProps } from "@mui/material";
import Box from "@mui/material/Box";
import IconButton from "@mui/material/IconButton";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import { ReactNode, useState } from "react";
import { BasicTypography } from "../Typography";

interface IOption {
  icon?: ReactNode;
  label: string;
  onClick?: () => void;
}

interface IProps {
  MainIcon: ReactNode;
  options: IOption[];
  sx?: SxProps<Theme>;
  userFullName?: string;
}

export default function BasicMenu({
  MainIcon,
  options,
  sx = { ml: 2 },
  userFullName,
}: IProps) {
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [menuOpen, onMenuOpen] = useState(false);

  const open = Boolean(anchorEl);
  const handleClick: React.MouseEventHandler<HTMLButtonElement> = (event) => {
    setAnchorEl(event.currentTarget);
    onMenuOpen(true);
  };
  const handleClickMenuItem = (option: IOption) => {
    option.onClick?.();
    onMenuOpen(false);
    setAnchorEl(null);
  };
  return (
    <>
      <Box sx={{ display: "flex", alignItems: "center", textAlign: "center" }}>
        <IconButton
          onClick={handleClick}
          size="small"
          sx={sx}
          aria-controls={open ? "account-menu" : undefined}
          aria-haspopup="true"
          aria-expanded={open ? "true" : undefined}
        >
          {MainIcon}
        </IconButton>
      </Box>
      <Menu
        anchorEl={anchorEl}
        open={menuOpen}
        onClose={() => onMenuOpen(false)}
      >
        <Box
          sx={{
            textAlign: "center",
            pb: 1,
            px: 3,
          }}
        >
          <BasicTypography
            title={userFullName}
            variant="body1"
            fontWeight="bold"
          />
        </Box>
        <Divider />
        {options?.map((option, index) => {
          return (
            <MenuItem key={index} onClick={() => handleClickMenuItem(option)}>
              <Box sx={{ display: "flex", gap: 1, alignItems: "center" }}>
                {option?.icon} {option.label}
              </Box>
            </MenuItem>
          );
        })}
      </Menu>
    </>
  );
}
