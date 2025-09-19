import { Add, DeleteForever } from "@mui/icons-material";
import { Box, Tooltip, useMediaQuery, useTheme } from "@mui/material";
import Grid from "@mui/material/Grid2";

import { useCallback, useMemo } from "react";
import { useFieldArray, useFormContext, useWatch } from "react-hook-form";
import { useSelector } from "react-redux";
import StyledSection from "shared/components/StyledSection";
import {
  requiredCharacterLength,
  requiredRules,
} from "shared/helpers/validators";
import ButtonLoader from "shared/ui/ButtonLoader";
import BasicSelect from "shared/ui/Select";
import InputField from "shared/ui/TextInput";
import { selectAllBeds } from "store/slices/bed";
import BedIcon from "@mui/icons-material/Bed";
import useTranslation from "shared/hooks/useTranslation";

const BedInfo = () => {
  const theme = useTheme();
  const isSm = useMediaQuery(theme.breakpoints.down("sm"));
  const { t } = useTranslation();

  const bedInfo = useSelector(selectAllBeds);
  const { control } = useFormContext();

  const removeBtnVariant = isSm ? "text" : "contained";

  const {
    fields: bedFields,
    append: bedAppend,
    remove: bedRemove,
  } = useFieldArray({ control, name: "unitBeds" });

  const watchUnitBeds = useWatch({ control, name: "unitBeds" });

  const unitBedsIds = useMemo(() => {
    return watchUnitBeds?.map((bed) => bed.bed);
  }, [watchUnitBeds]);

  const isOptionDisabled = useCallback(
    (option) => {
      return unitBedsIds.includes(option.id);
    },
    [unitBedsIds]
  );

  return (
    <StyledSection title="Beds">
      <Grid container rowGap={3} direction={"column"}>
        {bedFields?.map((bed, index) => {
          return (
            <Grid
              container
              key={bed.id}
              spacing={1}
              display="flex"
              alignItems="center"
            >
              <Grid
                size={{ xs: 12, md: 6 }}
                sx={{
                  display: "flex",
                  flexDirection: { xs: "column", sm: "row" },
                  justifyContent: "space-between",
                  gap: 2,
                }}
              >
                <BasicSelect
                  label={"Bed Type"}
                  options={bedInfo}
                  getLabel={(value) => {
                    if (value.is_split) {
                      return (
                        <Box sx={{ display: "flex", alignItems: "center" }}>
                          <Box mr={1}>{t(value.name)}</Box>
                          <Tooltip
                            placement="top"
                            title="This bed is splittable"
                          >
                            <BedIcon color="primary" />
                          </Tooltip>
                        </Box>
                      );
                    } else {
                      return t(value.name);
                    }
                  }}
                  name={`unitBeds[${index}].bed`}
                  isOptionDisabled={isOptionDisabled}
                  rules={requiredRules}
                />
                <InputField
                  name={`unitBeds[${index}].quantity`}
                  label={"Bed quantity"}
                  type="number"
                  requireFormatValidation={false}
                  rules={{
                    min: { value: 1, message: "Minimum Quantity is 1" },
                    max: { value: 10, message: "Maximum Quantity is 10" },
                    ...requiredCharacterLength,
                  }}
                />
                <ButtonLoader
                  sx={{
                    padding: { xs: "0", sm: "6px 16px;" },
                    minWidth: { xs: 20 },
                    alignSelf: "flex-end",
                  }}
                  onClick={() => bedRemove(index)}
                  isLoading={false}
                  disabled={bedFields?.length === 1}
                  variant={removeBtnVariant}
                >
                  <DeleteForever />
                </ButtonLoader>
              </Grid>
            </Grid>
          );
        })}
        <Grid container spacing={1}>
          <Grid
            size={{ xs: 12, md: 6 }}
            sx={{ display: "flex", justifyContent: "flex-end" }}
          >
            <ButtonLoader
              sx={{
                padding: { xs: "0", sm: "6px 16px;" },
                minWidth: { xs: 20 },
              }}
              onClick={() => bedAppend({ bed: "", quantity: 1 })}
              isLoading={false}
              disabled={bedFields?.length === bedInfo?.length}
              variant={removeBtnVariant}
            >
              <Add />
            </ButtonLoader>
          </Grid>
        </Grid>
      </Grid>
    </StyledSection>
  );
};

export default BedInfo;
