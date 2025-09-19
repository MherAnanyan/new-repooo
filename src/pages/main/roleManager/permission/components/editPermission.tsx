import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { Box, Paper } from "@mui/material";
import Grid from "@mui/material/Grid2";
import { FormProvider, useForm } from "react-hook-form";
import { useNavigate, useParams } from "react-router";
import { useAsyncDispatch } from "shared/hooks/useAsyncDispatch";
import InputField from "shared/ui/TextInput";
import ButtonLoader from "shared/ui/ButtonLoader";
import MethodTag from "shared/components/methodTag";

import {
  getPermissionGroup,
  selectCurrentPermissionGroup,
  selectPermission,
  updatePermission,
} from "store/slices/permission";
import { ITablePermissionsData } from "store/interface/permission";
import { ERequestStatus } from "store/enums";

import "../style.css";
import { BasicTypography } from "shared/ui/Typography";
import useToast from "shared/hooks/useToast";

export default function AddEditPermission() {
  const { toastSuccess } = useToast();
  const [loading, setLoading] = useState(false);
  const dispatch = useAsyncDispatch();
  const navigate = useNavigate();
  const params = useParams();
  const currentPermissionGroupName = params?.id || "";

  const allPermissionGroups = useSelector(selectPermission);
  const storePermissionGroup = useSelector(selectCurrentPermissionGroup);
  const isPermissionGroupInStore =
    storePermissionGroup &&
    storePermissionGroup[0]?.name &&
    Object.keys(storePermissionGroup)?.length;

  const defaultPermissionGroup = {
    name: currentPermissionGroupName,
    permissions: allPermissionGroups[currentPermissionGroupName] || [],
  };

  const selectedPermissionGroup = isPermissionGroupInStore
    ? storePermissionGroup
    : defaultPermissionGroup;

  const methods = useForm<ITablePermissionsData>({
    defaultValues: { name: "", permissions: [] },
    mode: "onBlur",
  });
  const {
    reset,
    handleSubmit,
    getValues,
    watch,
    formState: { isDirty },
  } = methods;

  const formState = watch();

  const onSave = async () => {
    setLoading(true);
    const updatedPermissions = getValues("permissions");
    const formData = updatedPermissions.map(({ id, description }) => ({
      id,
      description: description?.trim(),
    }));
    const { meta } = await dispatch(
      updatePermission({ permissions: formData })
    );
    if (meta.requestStatus !== ERequestStatus.FULFILLED) {
      setLoading(false);
      return;
    }
    toastSuccess("Success");
    navigate(-1);

    setLoading(false);
  };

  useEffect(() => {
    if (!isPermissionGroupInStore) {
      dispatch(getPermissionGroup());
    }
  }, [dispatch, isPermissionGroupInStore]);

  useEffect(() => {
    const updatedDefaultValues = {
      name: currentPermissionGroupName,
      permissions: selectedPermissionGroup?.permissions,
    };
    reset(updatedDefaultValues);
  }, [currentPermissionGroupName, reset, selectedPermissionGroup?.permissions]);

  return (
    <FormProvider {...methods}>
      <Box
        className="edit_content_box"
        sx={{ overflowX: { xs: "auto", sm: "visible" }, width: "100%" }}
      >
        <Box
          className="permission_group_card"
          sx={{ maxWidth: "100%", overflow: { xs: "auto" } }}
          key={currentPermissionGroupName}
        >
          <Box sx={{ display: "flex", justifyContent: "space-between" }}>
            <BasicTypography title={currentPermissionGroupName} variant="h4" />
            <ButtonLoader
              isLoading={loading}
              children={<BasicTypography title="Save" variant="button" />}
              onClick={handleSubmit(onSave)}
              disabled={!isDirty}
            />
          </Box>

          <Grid container columnSpacing={2}>
            {formState?.permissions?.map((permission, index) => (
              <Grid key={permission.id} alignItems="center" size={12}>
                <Paper
                  sx={{ display: "flex", alignItems: "center" }}
                  elevation={3}
                  className="card_item"
                >
                  <Grid size={4}>
                    <BasicTypography title={permission.path} />
                  </Grid>
                  <Grid size={2}>
                    <MethodTag type={permission.method} />
                  </Grid>
                  <Grid size={6}>
                    <InputField
                      name={`permissions[${index}].description`}
                      label={"Description"}
                      requireFormatValidation={false}
                    />
                  </Grid>
                </Paper>
              </Grid>
            ))}
          </Grid>
        </Box>
      </Box>
    </FormProvider>
  );
}
