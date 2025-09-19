import {
  Paper,
  Tooltip,
  Box,
  FormControlLabel,
  Checkbox,
  Chip,
} from "@mui/material";
import Grid from "@mui/material/Grid2";
import { useMemo } from "react";
import { useSelector } from "react-redux";
import { Fragment } from "react/jsx-runtime";
import { alwaysActivePermission } from "routes/constants";
import MethodTag from "shared/components/methodTag";
import { checkSubset } from "shared/helpers";
import { BasicTypography } from "shared/ui/Typography";
import { PermissionsGroup } from "store/interface/permission";
import { selectUserProfile } from "store/slices/user";

const PermissionList = ({ data, handleChange, checkedPermissionsIds }) => {
  const permissionIds = data.map((i) => i.id);
  const userProfile = useSelector(selectUserProfile);

  const allChecked = checkSubset(checkedPermissionsIds, permissionIds);

  const disabledOptionId = useMemo(() => {
    if (userProfile?.role?.permissions) {
      const activePermission = userProfile?.role?.permissions.find(
        (p) =>
          p.method === alwaysActivePermission.method &&
          p.path === alwaysActivePermission.path
      );
      if (activePermission) {
        return activePermission?.id;
      }
    }
  }, [userProfile?.role?.permissions]);

  return (
    <Box sx={{ p: { xs: 0.5, md: 2 }, ml: { xs: 0, sm: 2 } }} component={Paper}>
      <Box sx={{ m: { xs: 0, sm: 0.5 }, p: 0 }}>
        <FormControlLabel
          label={
            <BasicTypography title="Check all in this group" variant="body2" />
          }
          control={
            <Checkbox
              checked={allChecked}
              onChange={(e) => handleChange(permissionIds, e.target.checked)}
            />
          }
        />
      </Box>
      <Grid container>
        {data.map((item: PermissionsGroup) => (
          <Fragment key={item.id}>
            <Grid size={{ xs: 7, md: 6, xl: 4 }}>
              <Box p={1}>
                <Tooltip title={item?.description} placement="top-start">
                  <Chip
                    sx={{ fontSize: 16, fontWeight: "600" }}
                    label={
                      <BasicTypography
                        title={item.path}
                        sx={{ fontSize: { xs: 10, sm: "1.125rem" } }}
                        fontWeight="bold"
                      />
                    }
                  />
                </Tooltip>
              </Box>
            </Grid>
            <Grid size={{ xs: 3, md: 2, xl: 1.5 }}>
              <Box
                sx={{
                  width: { xs: 40, sm: 80 },
                  py: 1,
                  flexDirection: "row-reverse",
                }}
              >
                <MethodTag type={item.method} />
              </Box>
            </Grid>
            <Grid size={{ xs: 1, md: 2, xl: 4 }}>
              <Box py={0.5}>
                <FormControlLabel
                  label=""
                  control={
                    <Checkbox
                      checked={checkedPermissionsIds?.includes(item.id)}
                      disabled={item.id === disabledOptionId}
                      onChange={(e) =>
                        handleChange([item.id], e.target.checked)
                      }
                    />
                  }
                />
              </Box>
            </Grid>
          </Fragment>
        ))}
      </Grid>
    </Box>
  );
};

export default PermissionList;
