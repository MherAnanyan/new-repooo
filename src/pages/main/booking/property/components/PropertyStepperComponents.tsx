import { useMemo } from "react";
import { useSelector } from "react-redux";
import BasicStepper from "shared/ui/Stepper";
import { selectLanguages } from "store/slices/common";
import { selectFacilityGroupWithFacilities } from "store/slices/facilityGroup";
import { propertyAddEditSteps } from "../data/constants";
import { EPropertyStepperComponents } from "../enum";
import { IPropertyStepperComponentProps } from "../interface";
import PropertyAddressComponent from "./steps/PropertyAddressComponent";
import { PropertyEntryComponent } from "./steps/PropertyEntryComponent";
import PropertyFacilityComponent from "./steps/PropertyFacilityComponent";
import PropertyInfoComponent from "./steps/PropertyInfoComponent";
import PropertySpecificationComponent from "./steps/PropertySpecificationComponent";

const PropertyStepperComponents = (props: IPropertyStepperComponentProps) => {
  const {
    lat,
    lng,
    watchLang,
    specificationComponent,
    activeStep,
    setActiveStep,
    selectFacility,
    setCompleted,
    completed,
    watchSelectedFacilities,
    nextBackButtonCB,
    finishStepsCb,
    setModalOpen,
    mode,
  } = props;
  const isLocationSelected = lat && lng;
  const languages = useSelector(selectLanguages);
  const facilitiesGrouped = useSelector(selectFacilityGroupWithFacilities);

  const { PropertyEntries } = PropertyEntryComponent({ watchLang, languages });

  const { PropertyInfo } = PropertyInfoComponent({ mode });

  const { PropertySpecification } = PropertySpecificationComponent({
    specificationComponent,
  });

  const { PropertyAddress } = PropertyAddressComponent({
    isLocationSelected: isLocationSelected,
    setModalOpen,
  });

  const { PropertyFacilities } = PropertyFacilityComponent({
    facilitiesGrouped,
    selectFacility,
    watchSelectedFacilities,
  });

  const stepperComponents = useMemo(() => {
    return {
      [EPropertyStepperComponents.Details]: PropertyEntries,
      [EPropertyStepperComponents.Info]: PropertyInfo,
      [EPropertyStepperComponents.Specs]: PropertySpecification,
      [EPropertyStepperComponents.Facilities]: PropertyFacilities,
      [EPropertyStepperComponents.Address]: PropertyAddress,
    };
  }, [
    PropertyAddress,
    PropertyEntries,
    PropertyFacilities,
    PropertyInfo,
    PropertySpecification,
  ]);

  return (
    <BasicStepper
      activeStep={activeStep}
      setActiveStep={setActiveStep}
      steps={propertyAddEditSteps}
      components={stepperComponents}
      nextBackButtonCB={nextBackButtonCB}
      submit={finishStepsCb}
      completed={completed}
      setCompleted={setCompleted}
      mode={mode}
    />
  );
};

export default PropertyStepperComponents;
