import { JSX, useCallback, useState } from "react";
import { Box } from "@mui/material";
import { useFormContext, useWatch } from "react-hook-form";
import { useSelector } from "react-redux";
import { useAsyncDispatch } from "shared/hooks/useAsyncDispatch";
import { useEntries } from "shared/hooks/useEntries";
import BasicTimePicker from "shared/ui/MobileTimePicker";
import { IPropertyEntries } from "store/interface/property";
import { ESpecificationType } from "store/interface/specification";
import {
  selectButtonLoadingState,
  selectLanguages,
  setButtonLoading,
} from "store/slices/common";
import SimpleMap from "shared/components/GoogleMap";
import AlertDialog from "shared/components/alertDialog";
import SharedDialog from "shared/ui/Dialog";
import SharedSwitch from "shared/ui/Switch";
import { EFormMode } from "store/enums";
import PropertyStepperComponents from "./PropertyStepperComponents";
import { EPropertyStepperComponents } from "../enum";
import { BasicTypography } from "shared/ui/Typography";
import useToast from "shared/hooks/useToast";

interface IProps {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  onSubmit: any;
  mode: EFormMode;
}

const AddEditPropertyView = (props: IProps) => {
  const { toastError } = useToast();

  const { onSubmit, mode } = props;
  const [activeStep, setActiveStep] = useState(0);
  const [completed, setCompleted] = useState<{ [k: number]: boolean }>({});

  const [isModalOpen, setModalOpen] = useState(false);
  const languages = useSelector(selectLanguages);
  const isLoading = useSelector(selectButtonLoadingState);

  const dispatch = useAsyncDispatch();

  const methods = useFormContext();

  const {
    handleSubmit,
    control,
    setValue,
    setError,
    clearErrors,
    watch,
    trigger,
    formState: { errors },
  } = methods;

  const {
    notRegisteredLanguages,
    isSubmitConfirmationModalOpen,
    setSubmitConfirmationModalOpen,
    closeSubmitConfirmationModalCb,
    getEntries,
    setNotRegisteredLanguages,
  } = useEntries<IPropertyEntries>({ onSubmit, handleSubmit, control });

  const watchLang: number | string = useWatch({ control, name: "lang" });

  const watchSelectedFacilities = useWatch({
    control,
    name: "selectedFacilities",
  });

  const lat: number = useWatch({ control, name: "address.latitude" });

  const lng: number = useWatch({ control, name: "address.longitude" });

  const watchSpecsList = useWatch({ control, name: "specs" });

  //#region check if there are not registered property translation
  const checkTranslatedDetails = () => {
    const notRegisteredLanguages: string[] = [];
    getEntries?.forEach((entry) => {
      if (!entry.name) {
        const language = languages.find((l) => l.id === entry.language_id);
        if (language) {
          notRegisteredLanguages.push(language?.code);
        }
      }
    });
    if (notRegisteredLanguages?.length) {
      setNotRegisteredLanguages(notRegisteredLanguages);
      setSubmitConfirmationModalOpen(true);
      return false;
    } else {
      setActiveStep(activeStep + 1);
      return true;
    }
  };
  //#endregion

  const nextBackButtonCB = (step = activeStep) => {
    if (watch("selectedFacilities")?.length) {
      clearErrors("selectedFacilities");
      trigger("selectedFacilities");
    }

    if (Object.keys(errors).length > 0) {
      return false;
    }

    if (step === EPropertyStepperComponents.Details) {
      if (!watch(`entries.${watchLang}.name`)) {
        trigger([
          `entries.${watchLang}.name`,
          `entries.${watchLang}.description`,
        ]);
        return false;
      }
      const res = checkTranslatedDetails();
      if (!res) {
        return false;
      }
    }
    if (step === EPropertyStepperComponents.Info) {
      if (!watch(`phone`) || !watch(`email`)) {
        trigger([`phone`, `email`]);
        trigger();

        return false;
      }
    }
    if (step === EPropertyStepperComponents.Specs) {
      const hasAtLeastOneSelectedMeal = watch("mealTypeList").some(
        (m) => Number(m?.amount) > 0 || m?.included
      );
      if (watch("meal_serving") && !hasAtLeastOneSelectedMeal) {
        toastError("Please select at least one meal type");
        return false;
      }

      if (watch("meal_serving") && !watch("currency")) {
        trigger("currency");
        return false;
      }
      return true;
    }
    if (step === EPropertyStepperComponents.Facilities) {
      if (!watch("selectedFacilities")?.length) {
        setError("selectedFacilities", { message: "Facilities is required" });
        toastError("Please select at least one facility");
        return false;
      }
    }
    if (step === EPropertyStepperComponents.Address) {
      if (!lat || !lng) {
        toastError("Please select property location");
        return false;
      }
      if (
        watch("address") &&
        Object.values(watch("address")).some((item) => !item)
      ) {
        trigger();
        return false;
      }
    }

    return true;
  };

  const finishStepsCb = () => {
    if (Object.keys(errors).length > 0) {
      toastError("Please fill all required fields");
      return;
    }
    const res = nextBackButtonCB();
    if (res) {
      onSubmit?.();
    }
  };

  const goToNextStep = () => {
    dispatch(setButtonLoading(true));
    const newCompleted = completed;
    newCompleted[activeStep] = true;
    setCompleted(newCompleted);
    setActiveStep(activeStep + 1);
    setTimeout(() => {
      dispatch(setButtonLoading(false));
    }, 200);
  };

  const mapClickCb = ({ lat, lng }) => {
    setValue("address.latitude", lat);
    setValue("address.longitude", lng);
  };

  // #region select facility function
  const selectFacility = useCallback(
    (facility: number) => {
      if (watchSelectedFacilities.includes(facility)) {
        const filteredFacilities = watchSelectedFacilities.filter(
          (f) => f !== Number(facility)
        );
        setValue("selectedFacilities", filteredFacilities);
      } else {
        const newFacilities = [...watchSelectedFacilities, facility];
        setValue("selectedFacilities", newFacilities);
      }
    },
    [setValue, watchSelectedFacilities]
  );
  // #endregion

  // #region specification dynamic component
  const specificationComponent = useCallback(
    (index: number) => {
      const spec = watchSpecsList[index];
      let component: JSX.Element;
      switch (spec?.type) {
        case ESpecificationType.Boolean:
          component = (
            <SharedSwitch
              name={`specs[${index}].value`}
              label={spec.value ? "Yes" : "No"}
            />
          );
          break;
        case ESpecificationType.Date:
          component = (
            <BasicTimePicker
              name={`specs[${index}].value`}
              rules={{ required: { value: true, message: "Required" } }}
              defaultValue={new Date()}
            />
          );
          break;
        default:
          component = <></>;
      }
      return component;
    },
    [watchSpecsList]
  );
  // #endregion

  return (
    <>
      <form onSubmit={handleSubmit(onSubmit)}>
        <Box sx={{ display: "flex", flexDirection: "column" }}>
          <BasicTypography
            variant="h3"
            sx={{
              my: { xs: 2, sm: 4 },
              mb: 4,
              textAlign: { xs: "center", sm: "start" },
            }}
            title={"Property details"}
          />
          <PropertyStepperComponents
            lat={lat}
            lng={lng}
            watchLang={watchLang}
            specificationComponent={specificationComponent}
            selectFacility={selectFacility}
            activeStep={activeStep}
            setActiveStep={setActiveStep}
            nextBackButtonCB={nextBackButtonCB}
            finishStepsCb={finishStepsCb}
            completed={completed}
            setCompleted={setCompleted}
            watchSelectedFacilities={watchSelectedFacilities}
            setModalOpen={setModalOpen}
            mode={mode}
          />
        </Box>
      </form>
      <AlertDialog
        variant="warning"
        open={isSubmitConfirmationModalOpen}
        setOpen={setSubmitConfirmationModalOpen}
        onSuccess={goToNextStep}
        handleCloseCb={closeSubmitConfirmationModalCb}
        isLoading={isLoading}
        textConfig={{
          title: "Create property",
          description: undefined,
          messageTop: `There are unregistered languages :${notRegisteredLanguages}`,
          messageBottom:
            "Are you sure you want continue without filling all fields ?",
        }}
      />

      <SharedDialog
        open={isModalOpen}
        setOpen={setModalOpen}
        textConfig={{ title: "Select coordinates" }}
        hasActions={false}
      >
        <SimpleMap mapClickCb={mapClickCb} lat={lat} lng={lng} />
      </SharedDialog>
    </>
  );
};

export default AddEditPropertyView;
