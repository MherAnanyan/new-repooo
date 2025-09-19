import { Dispatch, Fragment, ReactNode, SetStateAction } from "react";
import { useSelector } from "react-redux";
import {
  Box,
  Button,
  MobileStepper,
  Step,
  StepButton,
  Stepper,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import { useFormContext, useWatch } from "react-hook-form";
import { EPropertyStepperComponents } from "pages/main/booking/property/enum";
import { KeyboardArrowLeft, KeyboardArrowRight } from "@mui/icons-material";
import { selectButtonLoadingState } from "store/slices/common";
import { BasicTypography } from "../Typography";
import useToast from "shared/hooks/useToast";

interface IProps {
  steps: string[];
  components: {
    [key: number]: ReactNode;
  };
  mode?: "add" | "edit";
  nextBackButtonCB?: (step?: number) => boolean | undefined;

  activeStep: number;
  setActiveStep: (step: number | ((prevActiveStep: number) => number)) => void;
  completed: {
    [k: number]: boolean;
  };
  setCompleted: Dispatch<
    SetStateAction<{
      [k: number]: boolean;
    }>
  >;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  submit: any;
}

const BasicStepper = ({
  steps,
  components,
  nextBackButtonCB,
  activeStep,
  setActiveStep,
  submit,
  completed,
  setCompleted,
  mode,
}: IProps) => {
  const { toastError } = useToast();
  const totalSteps = () => {
    return steps.length;
  };
  const theme = useTheme();
  const stepperOrientationFlag = useMediaQuery(theme.breakpoints.down("xl"));
  const showSteps = useMediaQuery(theme.breakpoints.up("sm"));
  const stepperOrientation = stepperOrientationFlag ? "vertical" : "horizontal";
  const isButtonLoading = useSelector(selectButtonLoadingState);
  // const isLastStep = activeStep === totalSteps() - 1;
  const methods = useFormContext();

  const {
    formState: { errors },
    control,
  } = methods;

  const completedSteps = () => {
    return Object.keys(completed).length;
  };

  const lastStepFunc = () => {
    return activeStep === totalSteps() - 1;
  };

  const isLastStep = lastStepFunc();

  const allStepsCompleted = () => {
    return completedSteps() === totalSteps();
  };

  const watchSelectedFacilities = useWatch({
    control,
    name: "selectedFacilities",
  });

  const handleNext = () => {
    if (Object.keys(errors).length > 0) {
      return;
    }
    const newActiveStep =
      isLastStep && !allStepsCompleted()
        ? steps.findIndex((_, i) => !(i in completed))
        : activeStep + 1;
    setTimeout(() => {
      setActiveStep(newActiveStep);
    }, 200);
  };
  const handleBack = () => {
    if (activeStep === EPropertyStepperComponents.Facilities) {
      nextBackButtonCB?.(activeStep);
    }
    if (
      Object.keys(errors).length > 0 ||
      (activeStep === EPropertyStepperComponents.Facilities &&
        !watchSelectedFacilities?.length)
    ) {
      return;
    }

    setActiveStep((prevActiveStep) => prevActiveStep - 1);
  };

  const handleComplete = async () => {
    const res = nextBackButtonCB?.();
    if (res) {
      const newCompleted = completed;
      newCompleted[activeStep] = true;
      setCompleted(newCompleted);
      handleNext();
    }
  };

  const toStepNavigate = (step) => {
    if (mode === "add" || Object.keys(errors).length) {
      return;
    }
    if (
      activeStep === EPropertyStepperComponents.Facilities &&
      !watchSelectedFacilities?.length
    ) {
      toastError("Please select at least one facility");
      return;
    }

    setActiveStep(step);
  };

  return (
    <Box
      sx={{
        display: { xs: "flex", xl: "initial" },
        flexDirection: { xs: "column", sm: "row" },
      }}
    >
      {!showSteps && (
        <BasicTypography
          title={steps?.[activeStep]}
          variant="h6"
          sx={{ textAlign: "center" }}
        />
      )}
      {showSteps ? (
        <Stepper
          variant="outlined"
          nonLinear
          activeStep={activeStep}
          orientation={stepperOrientation}
          sx={{
            position: "sticky",
            top: 0,
            "& .MuiStepConnector-root": { flex: { xs: "none", xl: "auto" } },
          }}
        >
          {steps.map((label, index) => (
            <Step
              key={label}
              completed={
                activeStep !== index && mode === "add" && completed[index]
              }
            >
              <StepButton
                disabled={mode === "add"}
                onClick={() => toStepNavigate(index)}
                color="inherit"
                sx={{ flex: "none" }}
              >
                <BasicTypography title={label} variant="caption" />
              </StepButton>
            </Step>
          ))}
        </Stepper>
      ) : (
        <MobileStepper
          variant="dots"
          steps={steps?.length}
          position="static"
          activeStep={activeStep}
          nextButton={
            <Button
              size="small"
              onClick={handleNext}
              disabled={activeStep === steps?.length - 1}
            >
              Next
              {theme.direction === "rtl" ? (
                <KeyboardArrowLeft />
              ) : (
                <KeyboardArrowRight />
              )}
            </Button>
          }
          backButton={
            <Button
              size="small"
              onClick={handleBack}
              disabled={activeStep === 0}
            >
              {theme.direction === "rtl" ? (
                <KeyboardArrowRight />
              ) : (
                <KeyboardArrowLeft />
              )}
              Back
            </Button>
          }
        />
      )}

      <Box
        sx={{
          ml: { xs: 0, sm: 10, xl: 0 },
          mt: { xs: 1, sm: 0 },
          width: "100%",
        }}
      >
        {allStepsCompleted() ? (
          <Fragment>
            <BasicTypography
              title="all_steps_completed	
"
              sx={{ mt: 2, mb: 1 }}
            />

            <Box sx={{ display: "flex", flexDirection: "row", pt: 2 }}>
              <Box sx={{ flex: "1 1 auto" }} />
            </Box>
          </Fragment>
        ) : (
          <Fragment>
            <Box sx={{ pt: { xs: 0, xl: 8 }, pb: { xs: 0, xl: 3 } }}>
              {components[activeStep]}
            </Box>
            <Box sx={{ display: "flex", flexDirection: "row", pt: 2 }}>
              {activeStep !== 0 ? (
                <Button
                  color="inherit"
                  disabled={activeStep === 0}
                  onClick={handleBack}
                  sx={{ mr: 1 }}
                >
                  Back
                </Button>
              ) : (
                <div />
              )}
              <Box sx={{ flex: "1 1 auto" }} />
              <Button
                onClick={isLastStep ? submit : handleComplete}
                disabled={isButtonLoading}
              >
                {isLastStep ? "Finish" : "Next"}
              </Button>
              {mode !== "add" && !isLastStep && (
                <Button onClick={submit}>Save</Button>
              )}
            </Box>
          </Fragment>
        )}
      </Box>
    </Box>
  );
};

export default BasicStepper;
