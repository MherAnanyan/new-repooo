import BasicSelect from "shared/ui/Select";
import { orderStateList, paymentMethodList } from "../data/constants";

const Filter = () => {
  return (
    <>
      <BasicSelect
        size="small"
        name="filters.orderState"
        label="Order State"
        options={orderStateList}
        defaultValue=""
        clearable
      />
      <BasicSelect
        size="small"
        name="filters.payment_method"
        label="Payment method"
        options={paymentMethodList}
        defaultValue=""
        clearable
      />
    </>
  );
};

export default Filter;
