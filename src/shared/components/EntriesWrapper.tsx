import { Box } from "@mui/material";
import Grid from "@mui/material/Grid2";
import { ReactNode, useCallback } from "react";
import { useFormContext, useWatch } from "react-hook-form";
import { useSelector } from "react-redux";
import BasicSelect from "shared/ui/Select";
import { BasicTypography } from "shared/ui/Typography";
import { selectLanguages } from "store/slices/common";

interface IProps {
  children: ReactNode;
  hasMT?: boolean;
}

const EntriesWrapper = ({ children, hasMT = true }: IProps) => {
  const languagesList = useSelector(selectLanguages);
  const { reset, watch, control } = useFormContext();

  const watchEntries = useWatch({ control, name: "entries" });

  const changeLanguage = useCallback(
    (value: number | string) => {
      const entryValue = watchEntries?.[value];
      reset({
        ...watch(),
        entries: {
          ...watchEntries,
          [value]: {
            ...entryValue,
            ...(entryValue?.id ? { id: entryValue.id } : {}),
          },
        },
      });
    },
    [reset, watch, watchEntries]
  );

  return (
    <Box
      sx={{
        mt: hasMT ? 4 : 0,
        padding: 2,
        borderRadius: 2,
        border: "1px solid #ede8e8",
        p: 2,
        boxShadow: "0 30px 27px rgb(0 0 0 / 6%)",
        display: "flex",
        flexDirection: "column",
      }}
    >
      <Grid container spacing={2} mb={4}>
        <Grid size={{ xs: 8, xl: 8 }}>
          <BasicTypography
            title="Please fill required fields with all languages"
            sx={{ mb: 2 }}
            fontSize={18}
          />
        </Grid>
        <Grid size={{ xs: 4, xl: 4 }}>
          <BasicSelect
            label={"Lang"}
            options={languagesList}
            name={"lang"}
            size="small"
            onChangeCB={changeLanguage}
          />
        </Grid>
      </Grid>

      <>{children}</>
    </Box>
  );
};

export default EntriesWrapper;
