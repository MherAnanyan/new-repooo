import Grid from "@mui/material/Grid2";
import BasicSelect from "shared/ui/Select";
import InputField from "shared/ui/TextInput";
import { ECouponType, EDiscountState, EDiscountType } from "store/enums";

const discountTypeList = [
  { id: EDiscountType.Automatic, name: "Automatic" },
  { id: EDiscountType.Loyalty, name: "Loyalty" },
  { id: EDiscountType.Manual, name: "Manual" },
];

const discountValueList = [
  { id: ECouponType.Fixed, name: "Fixed" },
  { id: ECouponType.Percentage, name: "Percentage" },
];

const discountStateList = [
  { id: EDiscountState.Active, name: "Active" },
  { id: EDiscountState.Draft, name: "Draft" },
  { id: EDiscountState.Terminated, name: "Terminated" },
];

const Filter = () => {
  return (
    <Grid container spacing={2} size={12}>
      <Grid size={{ xs: 12, sm: 3 }}>
        <BasicSelect
          size="small"
          name="filters.discount_type"
          label="Discount type"
          options={discountTypeList}
          defaultValue=""
          clearable
        />
      </Grid>
      <Grid size={{ xs: 12, sm: 3 }}>
        <BasicSelect
          size="small"
          name="filters.coupon_type"
          label="Discount value"
          options={discountValueList}
          defaultValue=""
          clearable
        />
      </Grid>
      <Grid size={{ xs: 12, sm: 3 }}>
        <InputField name="filters.promocode" label="Promo Code" />
      </Grid>
      <Grid size={{ xs: 12, sm: 3 }}>
        <BasicSelect
          size="small"
          name="filters.state"
          label="Discount state"
          options={discountStateList}
          defaultValue=""
          clearable
        />
      </Grid>
    </Grid>
  );
};

export default Filter;
