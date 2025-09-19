import { Box, Chip } from "@mui/material";
import { convertDateToString } from "shared/helpers";
import {
  ECouponType,
  EDiscountState,
  EDiscountType,
  EProductType,
} from "store/enums";
import { IDiscount } from "store/interface/discount";

export const columns = [
  { label: "Id", field: "id" },
  { label: "Name", field: "name" },
  { label: "Description", field: "description" },

  {
    label: "Discount/Product",
    field: "type",
    layout: (record: IDiscount) => {
      return (
        <Box display={"flex"}>
          <div>{EDiscountType[record.type]}</div>/
          <div>{EProductType[record.product_type]}</div>
        </Box>
      );
    },
  },
  {
    label: "Discount value",
    field: "discount_value",
    layout: (record: IDiscount) => {
      if (record.coupon_type === ECouponType.Fixed) {
        return <div>{record.amount} AMD</div>;
      } else {
        return <div>{record.amount} %</div>;
      }
    },
  },
  {
    label: "State",
    field: "State",
    layout: (record: IDiscount) => {
      let stateColor;
      switch (record.state) {
        case EDiscountState.Active:
          stateColor = "var(--mui-palette-success-500)";
          break;
        case EDiscountState.Draft:
          stateColor = "var(--mui-palette-warning-500)";
          break;
        case EDiscountState.Terminated:
          stateColor = "var(--mui-palette-error-500)";
          break;
      }

      return (
        <Box>
          <Chip
            label={EDiscountState[record.state]}
            sx={{
              backgroundColor: stateColor,
              color: "white",
              fontWeight: 600,
            }}
          />
        </Box>
      );
    },
  },
  {
    label: "Start date",
    field: "from_date",
    layout: (record: IDiscount) => {
      if (record?.from_date) {
        const date = convertDateToString(record?.from_date);
        return <div>{date}</div>;
      }
      return <div />;
    },
  },
  {
    label: "End date",
    field: "to_date",
    layout: (record: IDiscount) => {
      let date = "-";
      if (record?.to_date) {
        date = convertDateToString(record?.to_date);
      }

      return <div>{date}</div>;
    },
  },
  {
    label: "Used Count/Total Limit",
    field: "used_count",
    layout: (record: IDiscount) => {
      return (
        <div>
          {record.used_count || 0} / {record.total_usage || Infinity}{" "}
        </div>
      );
    },
  },
];
