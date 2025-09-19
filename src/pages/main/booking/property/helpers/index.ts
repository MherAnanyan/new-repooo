import { IAddPropertySpecs } from "store/interface/property";
import { ESpecificationType } from "store/interface/specification";

const parseSpecificationsForFieldFilling = (specs) => {
  const formattedSpecs = specs?.map((i) => {
    let val: string | Date;
    const condition = i?.specification?.id ? i?.specification?.type : i?.type;
    switch (condition) {
      case ESpecificationType.Boolean:
        val = i.value ? JSON.parse(i.value) : false;
        break;
      case ESpecificationType.Date:
        val = i.value ? new Date(i.value) : new Date();
        break;
      default:
        val = "";
    }
    return {
      specification: i?.specification?.id ? i?.specification?.id : i?.id,
      type: i?.specification?.id ? i?.specification?.type : i?.type,
      value: val,
      id: i.id,
    };
  });
  return formattedSpecs;
};

const parseSpecsDataForSubmitting = (specs) => {
  const formattedSpecs: IAddPropertySpecs[] = specs.map((s) => {
    let val: Date | string;
    switch (s.type) {
      case ESpecificationType.Boolean:
        val = s.value.toString();
        break;
      case ESpecificationType.Date:
        val = new Date(s.value);
        break;
      default:
        val = "";
    }
    return {
      specification: s.specification,
      value: val,
      id: s.id,
    };
  });
  return formattedSpecs;
};

export { parseSpecificationsForFieldFilling, parseSpecsDataForSubmitting };
