import { Card, CardContent } from "@mui/material";
import { JSX } from "react";

const MediaImageWrapper = ({ children }: { children: JSX.Element }) => {
  return (
    <Card
      sx={{
        borderRadius: 1,
        height: 200,
        position: "relative",
      }}
    >
      <CardContent
        sx={{
          p: 1,
          alignContent: "center",
          "&:last-child": {
            pb: 0,
          },
          height: 200,
        }}
      >
        {children}
      </CardContent>
    </Card>
  );
};

export default MediaImageWrapper;
