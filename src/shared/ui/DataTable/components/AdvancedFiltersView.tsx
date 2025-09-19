import FilterAltIcon from "@mui/icons-material/FilterAlt";
import { Drawer, Box, Stack, Button } from "@mui/material";
import { ReactNode } from "react";
import { useFormContext, FormProvider } from "react-hook-form";
import ButtonLoader from "shared/ui/ButtonLoader";
import CrossIcon from "@mui/icons-material/Close";
import { BasicTypography } from "shared/ui/Typography";

interface IProps {
  open: boolean;
  setOpen: (val: boolean) => void;
  children: ReactNode;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  applyFilters: (values: any) => void;
  resetFilters: () => void;
}

const AdvancedFiltersView = ({
  open,
  setOpen,
  children,
  resetFilters,
  applyFilters,
}: IProps) => {
  const methods = useFormContext();
  const { handleSubmit } = methods;

  const toggleDrawer = (newOpen: boolean) => () => {
    setOpen(newOpen);
  };

  const handleClose = () => {
    setOpen(false);
  };

  return (
    <>
      <ButtonLoader
        startIcon={<FilterAltIcon />}
        isLoading={false}
        onClick={toggleDrawer(true)}
      >
        <BasicTypography title="Filters" variant="button" />
      </ButtonLoader>
      <Drawer
        open={open}
        onClose={toggleDrawer(false)}
        anchor="right"
        slotProps={{
          paper: {
            sx: {
              width: { xs: "100%", sm: "var(--MobileNav-width)" },
              display: "flex",
              flexDirection: "column",
              maxWidth: "100%",
              scrollbarWidth: "none",
              zIndex: "var(--MobileNav-zIndex)",
              "&::-webkit-scrollbar": { display: "none" },
              height: { xs: "100%", sm: "calc(100dvh - 20px)" },
              marginTop: { xs: 0, sm: "10px" },
              borderRadius: { xs: 0, sm: "12px" },

              marginRight: { xs: 0, sm: "12px" },
            },
          },
        }}
      >
        <form onSubmit={handleSubmit(applyFilters)}>
          <Box
            sx={{
              mb: 3,
              position: "sticky",
              top: 0,
              zIndex: 2,
              p: 3,
              borderBottom: "1px solid",
              borderColor: "var(--mui-palette-divider)",
            }}
          >
            <Box
              display="flex"
              alignItems="center"
              justifyContent={"space-between"}
            >
              <BasicTypography title="Advanced filters" variant="h5" />
              <Button onClick={handleClose}>
                <CrossIcon fontSize="medium" />
              </Button>
            </Box>
          </Box>
          <FormProvider {...methods}>
            <Box
              sx={{
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                gap: 4,
                p: 3,
              }}
            >
              <Stack spacing={2}>{children}</Stack>
            </Box>
            <Box
              sx={{
                display: "flex",
                gap: 2,
                justifyContent: "end",
                width: { xs: "100%", sm: "var(--MobileNav-width)" },
                zIndex: 2,
                position: "fixed",
                bottom: 10,
                px: 3,
                py: 2,
                borderBottomLeftRadius: "12px",
                borderBottomRightRadius: "12px",
                borderTop: "1px solid",
                borderColor: "var(--mui-palette-divider)",
              }}
            >
              <ButtonLoader
                isLoading={false}
                variant="outlined"
                onClick={resetFilters}
                fullWidth
              >
                <BasicTypography title="Reset" />
              </ButtonLoader>
              <ButtonLoader
                isLoading={false}
                variant="contained"
                type="submit"
                fullWidth
                onClick={handleSubmit(applyFilters)}
              >
                <BasicTypography title="Apply" />
              </ButtonLoader>
            </Box>
          </FormProvider>
        </form>
      </Drawer>
    </>
  );
};

export default AdvancedFiltersView;
