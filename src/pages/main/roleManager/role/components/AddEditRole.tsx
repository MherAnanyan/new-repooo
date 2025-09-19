import { useCallback, useEffect, useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { useSelector } from "react-redux";
import { useLocation, useNavigate, useParams } from "react-router";
import {
  getPermissionGroup,
  getPermissions,
  selectPermission,
  selectPermissionsList,
} from "store/slices/permission";
import {
  Box,
  Checkbox,
  FormControlLabel,
  Stack,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import Grid from "@mui/material/Grid2";
import { EFormMode, ERequestStatus } from "store/enums";
import { addRole, editRole, getRoleById } from "store/slices/role";
import { IPermissions, PermissionsGroup } from "store/interface/permission";
import { IRole } from "store/interface/role";
import ButtonLoader from "shared/ui/ButtonLoader";
import InputField from "shared/ui/TextInput";
import { useAsyncDispatch } from "shared/hooks/useAsyncDispatch";
import { getUserProfile } from "store/slices/user";
import { checkSubset } from "shared/helpers";
import {
  requiredCharacterLength,
  requiredRules,
} from "shared/helpers/validators";
import SharedDialog from "shared/ui/Dialog";
import { alwaysActivePermission } from "routes/constants";
import PermissionList from "./PermissionList";
import PermissionGroupItem from "./PermissionGroupItem";
import { BasicTypography } from "shared/ui/Typography";
import useToast from "shared/hooks/useToast";

interface IFormValues {
  name: string;
  checkedPermissionIds: number[];
}

const extractIds = (data: IPermissions): number[] => {
  const ids: number[] = [];
  for (const key in data) {
    if (Object.prototype.hasOwnProperty.call(data, key)) {
      const items: PermissionsGroup[] = data[key];
      items?.forEach((item: PermissionsGroup) => {
        ids.push(item.id);
      });
    }
  }
  return ids;
};

export default function AddEditRole() {
  const { toastSuccess, toastError } = useToast();
  const theme = useTheme();
  const isXs = useMediaQuery(theme.breakpoints.down("sm"));
  const [isModalOpen, setModalOpen] = useState(false);
  const [loading, setLoading] = useState<boolean>(false);
  const [selectedTab, setSelectedTab] = useState<string | null>(null);
  const dispatch = useAsyncDispatch();
  const navigate = useNavigate();
  const permissionsList = useSelector(selectPermissionsList);
  const permissionGroups = useSelector(selectPermission);
  const activePermissionId =
    permissionsList?.find(
      (p) =>
        p.method === alwaysActivePermission.method &&
        p.path === alwaysActivePermission.path
    )?.id || 0;

  const params: { id?: string } = useParams();
  const roleId: string | undefined = params.id;
  const location = useLocation();

  const addMode: boolean = location.state === EFormMode.ADD;

  const disable: boolean = loading;

  const methods = useForm<IFormValues>({
    defaultValues: { name: "", checkedPermissionIds: [] },
    mode: "onBlur",
  });

  const { handleSubmit, reset, setValue, watch } = methods;

  const watchCheckedPermissionIds = watch("checkedPermissionIds");

  const saveHandler = async (formData: IFormValues) => {
    const { checkedPermissionIds = [], name } = formData;
    if (!checkedPermissionIds.length) {
      toastError("PermissionIds must contain at least 1 element");
      return;
    }

    setLoading(true);
    const payload = { permissionIds: checkedPermissionIds, name };

    if (addMode) {
      const { meta } = await dispatch(addRole(payload));
      if (meta.requestStatus !== ERequestStatus.FULFILLED) {
        setLoading(false);
        return;
      }
      toastSuccess("Success");
    } else {
      if (roleId) {
        const { meta } = await dispatch(
          editRole({ id: roleId, formData: payload })
        );
        const userProfileAction = await dispatch(getUserProfile());

        if (meta.requestStatus !== ERequestStatus.FULFILLED) {
          setLoading(false);
          return;
        }
        if (userProfileAction.meta.requestStatus !== ERequestStatus.FULFILLED) {
          setLoading(false);
          return;
        }
        toastSuccess("Success");
      }
    }
    navigate(-1);
    setLoading(false);
  };

  const handleSelectAll = () => {
    const allChecked: boolean =
      watchCheckedPermissionIds?.length === extractedPermissionsIds?.length;
    if (allChecked) {
      setValue("checkedPermissionIds", [activePermissionId]);
    } else {
      setValue(
        "checkedPermissionIds",
        extractedPermissionsIds.includes(activePermissionId)
          ? extractedPermissionsIds
          : [...extractedPermissionsIds, activePermissionId]
      );
    }
  };

  const handleChange = (ids: number[], val) => {
    if (!val) {
      const filteredPerms = watchCheckedPermissionIds?.filter(
        (p) => !ids.includes(p)
      );
      if (!filteredPerms.includes(activePermissionId)) {
        filteredPerms.push(activePermissionId);
      }
      setValue("checkedPermissionIds", filteredPerms);
    } else {
      const newCheckedIds = [...watchCheckedPermissionIds, ...ids];
      if (!newCheckedIds.includes(activePermissionId)) {
        newCheckedIds.push(activePermissionId);
      }
      setValue("checkedPermissionIds", newCheckedIds);
    }
  };

  const extractedPermissionsIds: number[] = extractIds(permissionGroups);

  const handleSelectTab = (label: string) => {
    setSelectedTab(label);
    if (isXs) {
      setModalOpen(true);
    }
  };

  const fetchPermissions = useCallback(async () => {
    const [groupedPermissions, perms] = await Promise.all([
      dispatch(getPermissionGroup()),
      dispatch(getPermissions()),
    ]);
    const { meta } = groupedPermissions;
    if (meta.requestStatus !== ERequestStatus.FULFILLED) {
      return;
    }
    if (!addMode) {
      const { meta, payload } = await dispatch(getRoleById(Number(roleId)));
      if (meta.requestStatus !== ERequestStatus.FULFILLED) {
        return;
      }
      const typedPayload = payload as IRole;
      reset({ name: typedPayload?.name, checkedPermissionIds: [] });

      if (typedPayload?.permissions?.length) {
        const checkedRoleIds: number[] = typedPayload?.permissions.map(
          (permission: PermissionsGroup) => permission.id
        );
        setValue("checkedPermissionIds", checkedRoleIds);
      }
    } else {
      if (perms?.payload?.length) {
        if (activePermissionId) {
          setValue("checkedPermissionIds", [activePermissionId as number]);
        }
      }
    }
  }, [dispatch, addMode, roleId, reset, setValue, activePermissionId]);

  const checkAllCheckedInGroup = useCallback(
    (label) => {
      const actualIds = permissionGroups[label].map((i) => i.id);

      if (actualIds?.length && watchCheckedPermissionIds?.length) {
        return checkSubset(watchCheckedPermissionIds, actualIds);
      } else {
        return false;
      }
    },
    [permissionGroups, watchCheckedPermissionIds]
  );

  useEffect(() => {
    fetchPermissions();
  }, [fetchPermissions]);

  return (
    <FormProvider {...methods}>
      <Grid container sx={{ my: 4 }}>
        <Grid size={{ xs: 12, sm: 3 }}>
          <InputField
            name="name"
            label="Role name"
            rules={{ ...requiredRules, ...requiredCharacterLength }}
            disabled={disable}
          />
        </Grid>

        <Grid size={{ xs: 12, sm: 3 }}>
          <FormControlLabel
            label={
              <BasicTypography
                title="Check all permissions"
                variant="caption"
              />
            }
            sx={{ width: "100%", marginLeft: { xs: 0, sm: 2 } }}
            control={
              <Checkbox
                checked={
                  watchCheckedPermissionIds?.length ===
                  extractedPermissionsIds?.length
                }
                onChange={handleSelectAll}
              />
            }
          />
        </Grid>
        <Grid
          sx={{
            display: "flex",
            justifyContent: "flex-end",
            alignItems: "center",
          }}
          size={{ xs: 12, sm: 6 }}
        >
          <ButtonLoader
            isLoading={loading}
            children={<BasicTypography title="Save" variant="button" />}
            onClick={handleSubmit(saveHandler)}
          />
        </Grid>
      </Grid>

      <Box sx={{ display: "flex" }}>
        <Box flex={1} sx={{ height: "76vh", overflowY: "scroll" }}>
          {permissionGroups ? (
            <Stack>
              {Object.keys(permissionGroups).map((label, index) => {
                return (
                  <PermissionGroupItem
                    onChange={() => handleSelectTab(label)}
                    active={label === selectedTab}
                    areAllChecked={checkAllCheckedInGroup(label)}
                    label={label}
                    key={index}
                  />
                );
              })}
            </Stack>
          ) : null}
        </Box>
        {isXs ? (
          <SharedDialog
            open={isModalOpen}
            setOpen={setModalOpen}
            handleCloseCb={() => setModalOpen(false)}
            textConfig={{ title: `${selectedTab}` }}
            hasActions={false}
          >
            <Box flex={3}>
              {selectedTab && (
                <>
                  <PermissionList
                    handleChange={handleChange}
                    data={permissionGroups[selectedTab]}
                    checkedPermissionsIds={watchCheckedPermissionIds}
                  />
                </>
              )}
            </Box>
          </SharedDialog>
        ) : (
          <Box flex={3}>
            {selectedTab && (
              <>
                <BasicTypography
                  title={selectedTab}
                  variant="h5"
                  sx={{ p: 2, ml: 6 }}
                />
                <PermissionList
                  handleChange={handleChange}
                  data={permissionGroups[selectedTab]}
                  checkedPermissionsIds={watchCheckedPermissionIds}
                />
              </>
            )}
          </Box>
        )}
      </Box>
    </FormProvider>
  );
}
