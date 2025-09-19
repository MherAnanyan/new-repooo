import { useCallback, useEffect } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { useLocation, useNavigate, useParams } from "react-router";
import { addMinutes } from "date-fns";
import { useAsyncDispatch } from "shared/hooks/useAsyncDispatch";
import {
  ECouponType,
  ECurrencies,
  EDiscountType,
  EFormMode,
  EProductType,
  ERequestStatus,
} from "store/enums";
import { ICustomerGroup } from "store/interface/customerGroup";
import {
  IAddDiscount,
  IDiscount,
  IDiscountCondition,
  IDiscountCustomerGroup,
  IUpdateDiscount,
} from "store/interface/discount";
import { IOrganization } from "store/interface/organization";
import { getCustomerGroups } from "store/slices/customerGroup";
import {
  addDiscount,
  getDiscountById,
  updateDiscount,
} from "store/slices/discount";
import { EConditionMatchOption } from "../data/constants";
import AddEditDiscountView from "./AddEditDiscountView";
import useToast from "shared/hooks/useToast";
import { getAllEventOrganizations } from "store/slices/event";
import { IEvent } from "store/interface/event";

interface IFormValues {
  type: EDiscountType;
  product_type: EProductType;
  name: string;
  description: string;
  customer_groups: ICustomerGroup[];
  organization: IOrganization | null;
  event: IEvent | null;
  coupon_codes: string[];
  isTotalUsageLimited: boolean;
  total_usage: number | "";
  is_one_usage_per_customer: boolean;
  coupon_type: ECouponType;
  amount: string;
  currency: string;
  coupon_count: string | number;
  prefix: string;
  from_date: Date;
  has_end_time: boolean;
  to_date: Date | null;
  coupon_code: string;
  condition_type: string;
  conditions: IDiscountCondition[];
  coupon_old_count: string | number;
}

const AddEditDiscount = () => {
  const { toastSuccess, toastError } = useToast();
  const dispatch = useAsyncDispatch();
  const params: { id?: string } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const addMode: boolean = location.state === EFormMode.ADD;

  const methods = useForm<IFormValues>({
    defaultValues: {
      type: EDiscountType.Manual,
      product_type: EProductType.Ticket,
      name: "",
      description: "",
      customer_groups: [],
      organization: null,
      coupon_codes: [],
      isTotalUsageLimited: false,
      total_usage: 0,
      is_one_usage_per_customer: false,
      coupon_type: ECouponType.Fixed,
      amount: "",
      currency: ECurrencies.AMD,
      coupon_count: 1,
      prefix: "",
      from_date: addMinutes(new Date(), 5),
      coupon_code: "",
      has_end_time: false,
      to_date: null,
      condition_type: EConditionMatchOption.All,
      conditions: [],
      coupon_old_count: 0,
    },
  });

  const { reset } = methods;

  const onSubmit = async (data: IFormValues) => {
    if (data.type === EDiscountType.Loyalty && !data.coupon_codes?.length) {
      toastError("generate_coupon_first");

      return;
    }
    let couponCodes: string[];
    switch (data.type) {
      case EDiscountType.Manual:
        couponCodes = [data.coupon_code];
        break;
      case EDiscountType.Loyalty:
        couponCodes = data.coupon_codes;
        break;
      default:
        couponCodes = [];
    }
    const mappedCustomerGroups: IDiscountCustomerGroup[] =
      data.customer_groups.map((g) => {
        return { group_id: g.id, name: g.title };
      });

    const mappedConditions = data.conditions.map((c) => {
      return {
        ...c,
        value: c.value.toString(),
      };
    });
    const requestData: IAddDiscount = {
      ...(data.coupon_type === ECouponType.Fixed
        ? { currency: data.currency }
        : {}),
      organization_id: data?.organization?.id || null,
      all_condition_match: data.condition_type === EConditionMatchOption.All,
      customer_groups: mappedCustomerGroups,
      from_date: data.from_date.toISOString(),
      to_date:
        data.has_end_time && data.to_date ? data.to_date.toISOString() : null,
      total_usage: data.isTotalUsageLimited ? Number(data?.total_usage) : null,
      coupons: couponCodes,
      coupon_type: Number(data.coupon_type),
      event_id: data.event?.id || null,
      conditions: mappedConditions,
      amount: data.amount,
      type: data.type,
      description: data.description,
      is_one_usage_per_customer: data.is_one_usage_per_customer,
      name: data.name,
      product_type: data.product_type,
    };

    if (!addMode && params?.id) {
      const editRequestData: IUpdateDiscount = {
        prefix: data.type === EDiscountType.Loyalty ? data?.prefix : null,
        coupon_count:
          data.type === EDiscountType.Loyalty
            ? Number(data?.coupon_count) - Number(data?.coupon_old_count)
            : null,
        coupons: couponCodes,
        to_date:
          data.has_end_time && data.to_date ? data.to_date.toISOString() : null,
      };
      const { meta } = await dispatch(
        updateDiscount({ body: editRequestData, id: params?.id })
      );
      if (meta.requestStatus !== ERequestStatus.FULFILLED) {
        return;
      }
    } else {
      const { meta } = await dispatch(addDiscount(requestData));
      if (meta.requestStatus !== ERequestStatus.FULFILLED) {
        return;
      }
    }
    toastSuccess("Success");
    navigate(-1);
  };

  const init = useCallback(async () => {
    const [groups, organizationRes] = await Promise.all([
      dispatch(getCustomerGroups()),
      dispatch(getAllEventOrganizations()),
    ]);

    if (!addMode && params?.id) {
      const { meta, payload } = await dispatch(getDiscountById(params?.id));
      if (meta.requestStatus !== ERequestStatus.FULFILLED) {
        return;
      }
      const typedPayload = payload as IDiscount;
      const customerGroupList: ICustomerGroup[] = [];
      const organization_id = organizationRes?.payload?.find(
        (o) => o.id === typedPayload?.organization_id
      );
      typedPayload?.customer_groups.forEach((g) => {
        const item = groups?.payload?.find((i) => i.id === g.group_id);
        if (item) {
          customerGroupList.push(item);
        }
      });

      const couponCodeList: string[] = typedPayload?.coupons?.length
        ? typedPayload?.coupons?.map((c) => c.coupon_code)
        : [];
      const prefix = couponCodeList?.[0]?.split("-")?.[0];
      reset({
        type: typedPayload?.type,
        product_type: typedPayload?.product_type,
        name: typedPayload?.name,
        description: typedPayload?.description,
        customer_groups: customerGroupList,
        organization: organization_id,
        coupon_codes:
          typedPayload?.type === EDiscountType.Loyalty ? couponCodeList : [],
        coupon_code:
          typedPayload?.type === EDiscountType.Manual
            ? couponCodeList?.[0]
            : "",
        isTotalUsageLimited: !!typedPayload?.total_usage,
        total_usage: typedPayload?.total_usage || "",
        is_one_usage_per_customer: typedPayload?.is_one_usage_per_customer,
        amount: typedPayload?.amount,
        currency: typedPayload?.currency || "",
        coupon_type: typedPayload?.coupon_type,
        prefix: typedPayload?.type === EDiscountType.Loyalty ? prefix : "",
        coupon_count:
          typedPayload?.type === EDiscountType.Loyalty
            ? couponCodeList?.length.toString()
            : "",
        from_date: new Date(typedPayload?.from_date),
        to_date: typedPayload?.to_date ? new Date(typedPayload?.to_date) : null,
        has_end_time: !!typedPayload?.to_date,
        conditions: typedPayload?.conditions || [],
        coupon_old_count:
          typedPayload?.type === EDiscountType.Loyalty
            ? couponCodeList?.length.toString()
            : "",
      });
    }
  }, [addMode, dispatch, params?.id, reset]);

  useEffect(() => {
    init();
  }, [init]);

  return (
    <FormProvider {...methods}>
      <AddEditDiscountView onSubmit={onSubmit} addMode={addMode} />
    </FormProvider>
  );
};

export default AddEditDiscount;
