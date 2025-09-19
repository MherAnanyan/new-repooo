import { SxProps, Theme, Typography, TypographyProps } from "@mui/material";
import React from "react";
import useTranslation from "shared/hooks/useTranslation";

interface ITypography {
  variant?: TypographyProps["variant"];
  color?: string;
  fontWeight?: string | number;
  title?: string | number;
  sx?: SxProps<Theme>;
  component?: React.ElementType;
  key?: string | number;
  children?: React.ReactNode;
  fontSize?: number | string;
  gutterBottom?: boolean;
  whiteSpace?: string;
  className?: string;
  onClick?: () => void;
}

export const BasicTypography: React.FC<ITypography> = ({
  variant = "body1",
  className,
  fontSize,
  color,
  fontWeight,
  title = "",
  component = "span",
  sx,
  key,
  children,
  gutterBottom = false,
  whiteSpace,
  onClick,
}) => {
  const { t } = useTranslation();
  return (
    <Typography
      className={className}
      whiteSpace={whiteSpace}
      title={title}
      key={key}
      variant={variant}
      color={color}
      fontSize={fontSize}
      fontWeight={fontWeight}
      component={component}
      sx={{ ...sx }}
      gutterBottom={gutterBottom}
      onClick={onClick}
    >
      {title && t(title)}
      {children}
    </Typography>
  );
};
