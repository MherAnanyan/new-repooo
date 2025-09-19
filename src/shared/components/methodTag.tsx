import React from "react";
import { Paper } from "@mui/material";
import { EPathTag } from "../../pages/main/roleManager/role/data/role.enum";
import { BasicTypography } from "shared/ui/Typography";

interface IMethodTag {
  type: EPathTag;
  className?: string;
}

const MethodTag: React.FC<IMethodTag> = ({ type, className }) => {
  let backgroundColor: string;

  switch (type) {
    case EPathTag.GET:
      backgroundColor = "#61affe";
      break;
    case EPathTag.POST:
      backgroundColor = "#49cc90";
      break;
    case EPathTag.PUT:
      backgroundColor = "#fca130";
      break;
    case EPathTag.DELETE:
      backgroundColor = "#f93e3e";
      break;
    default:
      backgroundColor = "transparent";
  }

  return (
    <Paper
      className={className}
      style={{
        backgroundColor,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <BasicTypography title={type} variant="caption" className="tag_title" />
    </Paper>
  );
};

export default MethodTag;
