import { SeatsioDesigner } from "@seatsio/seatsio-react";
import { secretKey } from "../../performance/data/constants";

const EditChartConfig = ({ updateData }) => {
  return (
    <SeatsioDesigner
      secretKey={secretKey}
      chartKey={updateData?.key}
      region="eu"
      // features={{ readOnly: ["categoryList"] }}
    />
  );
};

export default EditChartConfig;
