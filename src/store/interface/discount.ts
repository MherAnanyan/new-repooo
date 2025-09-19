import {
  ECouponType,
  EDiscountState,
  EDiscountType,
  EProductType,
} from "store/enums";

export interface IDiscountInitialState {}

export interface IDiscountCondition {
  id?: number;
  condition: number | string;
  operator: number | string;
  value: string;
}

export interface IDiscountCoupons {
  id: number;
  coupon_code: string;
}

export interface IDiscountCustomerGroup {
  id?: number;
  group_id: number;
  name: string;
}

export interface IDiscount {
  id: number;
  type: EDiscountType;
  product_type: EProductType;
  state: EDiscountState;
  organization_id: number | null;
  event_id: number | null;
  name: string;
  description: string;
  amount: string;
  currency: string;
  coupon_type: ECouponType;
  from_date: string;
  to_date: string;
  total_usage: number | null;
  is_one_usage_per_customer: boolean;
  all_condition_match: boolean;
  used_count?: number;
  conditions: IDiscountCondition[];
  coupons?: IDiscountCoupons[];
  customer_groups: IDiscountCustomerGroup[];
}

export interface IAddDiscount {
  type: EDiscountType;
  organization_id: number | null;
  event_id: number | null;
  name: string;
  description: string;
  amount: string;
  currency?: string;
  coupon_type: ECouponType;
  from_date: string;
  to_date: string | null;
  total_usage: number | null;
  is_one_usage_per_customer: boolean;
  all_condition_match: boolean;
  conditions: IDiscountCondition[];
  coupons: string[] | null;
  customer_groups: IDiscountCustomerGroup[];
  product_type: EProductType;
}

export interface IUpdateDiscount {
  coupon_count: string | number | null;
  prefix: string | null;
  coupons: string[] | null;
  to_date: string | null;
}

export interface IUpdateDiscountState {
  id: number;
  state: EDiscountState;
}
