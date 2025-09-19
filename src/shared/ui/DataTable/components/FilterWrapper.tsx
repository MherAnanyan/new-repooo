import { Box } from "@mui/material";
import Grid from "@mui/material/Grid2";
import { ReactNode } from "react";
import { FormProvider, useFormContext } from "react-hook-form";
import { defaultFilterValues } from "resources/index";
import ButtonLoader from "shared/ui/ButtonLoader";
import { BasicTypography } from "shared/ui/Typography";
import { IGridRequest } from "store/interface";
import DefaultFilter from "./DefaultFilter";

const FilterWrapper = ({
  fetchData,
  children,
  showSearch = true,
}: {
  fetchData: (otherParams: IGridRequest) => void;
  children: ReactNode;
  showSearch?: boolean;
}) => {
  const methods = useFormContext();
  const {
    watch,
    reset,
    handleSubmit,
    formState: { dirtyFields },
  } = methods;

  const resetFilters = () => {
    reset({ ...defaultFilterValues });
    fetchData({ ...watch() });
  };

  const applyFilters = () => {
    methods.setValue("pageNumber", 1);
    const values = { ...watch(), pageNumber: 1, additional: {} };

    fetchData(values);
  };

  return (
    <form onSubmit={handleSubmit(applyFilters)}>
      <FormProvider {...methods}>
        <Grid container spacing={2} size={12}>
          <Grid size={{ xs: 12, md: 6 }}>
            <Box sx={{ display: "flex", gap: 2, width: "100%" }}>
              {showSearch && <DefaultFilter />}
              {children}
            </Box>
          </Grid>
          <Grid size={{ xs: 12, sm: 2, md: 6 }}>
            <Box
              sx={{
                display: "flex",
                gap: 2,
                mr: 2,
                justifyContent: { xs: "initial", md: "flex-end" },
                flexDirection: "row",
              }}
            >
              <ButtonLoader
                isLoading={false}
                variant="outlined"
                onClick={resetFilters}
                disabled={!Object.values(dirtyFields)?.length}
              >
                <BasicTypography title="Reset" variant="button" />
              </ButtonLoader>
              <ButtonLoader
                isLoading={false}
                variant="outlined"
                type="submit"
                onClick={handleSubmit(applyFilters)}
                disabled={!Object.values(dirtyFields)?.length}
              >
                <BasicTypography title="Apply" variant="button" />
              </ButtonLoader>
            </Box>
          </Grid>
        </Grid>
      </FormProvider>
    </form>
  );
};

export default FilterWrapper;
