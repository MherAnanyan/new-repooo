import { Fragment, useCallback, useEffect, useMemo, useState } from "react";
import { Box, Typography } from "@mui/material";
import Grid from "@mui/material/Grid2";
import { format } from "date-fns";
import ValueLabel from "shared/components/ValueKey";
import useTranslation from "shared/hooks/useTranslation";
import { useAsyncDispatch } from "shared/hooks/useAsyncDispatch";
import SharedSwitch from "shared/ui/Switch";
import { DiscountState } from "./DiscountState";
import { IDiscount } from "store/interface/discount";
import { getDiscountById } from "store/slices/discount";
import {
  EConditionType,
  ECouponType,
  EDiscountConditionType,
  EDiscountType,
  EPaymentMethod,
  ERequestStatus,
} from "store/enums";
import { BasicTypography } from "shared/ui/Typography";
import ButtonLoader from "shared/ui/ButtonLoader";
import toast from "react-hot-toast";
import { FormProvider, useForm } from "react-hook-form";
import { convertDateToString } from "shared/helpers";

const DiscountDetail = ({ discountId }) => {
  const { t } = useTranslation();

  const dispatch = useAsyncDispatch();
  const methods = useForm({
    defaultValues: {
      all_condition_match: false,
      is_one_usage_per_customer: false,
    },
  });

  const { reset } = methods;
  const [discountData, setDiscountData] = useState<IDiscount | null>(null);
  const [showMore, setShowMore] = useState(false);

  const {
    amount,
    coupon_type = 0,
    currency,
    description,
    from_date = null,
    name,
    organization_id,
    state = 0,
    to_date = null,
    total_usage,
    type = 0,
    used_count,
    customer_groups,
    coupons,
    event_id,
    conditions,
  } = discountData ?? {};

  const couponCodeList = useMemo(() => {
    if (!coupons?.length) {
      return [];
    }
    const couponsLengthByShowMore = showMore ? coupons : coupons.slice(0, 10);
    return couponsLengthByShowMore?.map((c) => c.coupon_code);
  }, [coupons, showMore]);

  const handleCopy = (couponCode) => {
    navigator.clipboard
      .writeText(couponCode)
      .then(() => {
        toast.success(t("coupon_code_copied"));
      })
      .catch(() => {
        toast.error(t("coupon_code_copy_failed"));
      });
  };

  const init = useCallback(async () => {
    if (discountId) {
      const { meta, payload } = await dispatch(getDiscountById(discountId));
      if (meta.requestStatus !== ERequestStatus.FULFILLED) {
        return;
      }
      const typedPayload = payload as IDiscount;
      setDiscountData(typedPayload);
      reset({
        all_condition_match: typedPayload.all_condition_match,
        is_one_usage_per_customer: typedPayload.is_one_usage_per_customer,
      });
    }
  }, [discountId, dispatch, reset]);

  useEffect(() => {
    init();
  }, [init]);

  return (
    <FormProvider {...methods}>
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <ValueLabel label={"Name"} value={name} />
        <DiscountState state={state} />
      </Box>
      <ValueLabel
        label={"Description"}
        value={description ? description : "-"}
      />
      <ValueLabel label={"Organization Id"} value={organization_id} />
      <ValueLabel label={"Event Id"} value={event_id} />
      <ValueLabel
        label={"Amount"}
        value={`${amount} ${coupon_type === ECouponType.Fixed ? currency : "%"}`}
      />
      <ValueLabel label={"Discount Type"} value={t(EDiscountType[type])} />
      <ValueLabel label={"Coupon Type"} value={t(ECouponType[coupon_type])} />
      <ValueLabel
        label={"Used Count/Total usage"}
        value={`${used_count || 0} / ${total_usage || Infinity}`}
      />
      <ValueLabel
        label={"Customer Groups"}
        value={customer_groups?.map((i) => `${i.name} (${i.id})`).join(", ")}
      />
      {from_date && (
        <ValueLabel
          label={"Start"}
          value={convertDateToString(from_date || "0")}
        />
      )}

      <ValueLabel
        label={"End"}
        value={to_date ? format(to_date, "dd/MM/yyyy hh:mm") : "-"}
      />

      <Box sx={{ display: "flex", flexDirection: "column" }}>
        <Typography fontWeight={"bold"}>{t("Settings")}</Typography>
        <Box sx={{ display: "flex", alignItems: "center" }}>
          <SharedSwitch
            readOnly
            name="all_condition_match"
            label={t("all_conditions_match")}
          />
        </Box>

        <Box sx={{ display: "flex", alignItems: "center" }}>
          <SharedSwitch
            readOnly
            name="is_one_usage_per_customer"
            label={t("limit_one_use_per_customer")}
          />
        </Box>
      </Box>
      {conditions?.length && (
        <Box sx={{ display: "flex", flexDirection: "column", my: 2 }}>
          <Typography fontWeight={"bold"}>{t("Conditions")}</Typography>
          <Grid container spacing={1}>
            <Grid size={4}>
              <BasicTypography
                fontWeight={700}
                variant="subtitle2"
                title={"Condition Type"}
              />
            </Grid>
            <Grid size={4}>
              <BasicTypography
                title={"Operator"}
                fontWeight={700}
                variant="subtitle2"
              />
            </Grid>
            <Grid size={4}>
              <BasicTypography
                title={"value"}
                fontWeight={700}
                variant="subtitle2"
              />
            </Grid>
            {conditions?.map((item) => {
              const conditionValue =
                item.condition === EDiscountConditionType.PaymentMethod
                  ? EPaymentMethod[item.value]
                  : item.condition === EDiscountConditionType.SubTotal
                    ? `${item.value} AMD`
                    : item?.value;
              return (
                <Fragment key={item.id}>
                  <Grid size={4}>
                    <BasicTypography
                      title={EDiscountConditionType[item.condition]}
                    />
                  </Grid>
                  <Grid size={4}>
                    <BasicTypography title={EConditionType[item.operator]} />
                  </Grid>
                  <Grid size={4}>
                    <BasicTypography title={conditionValue} />
                  </Grid>
                </Fragment>
              );
            })}
          </Grid>
        </Box>
      )}
      <Box sx={{ width: "100%", display: "flex", flexDirection: "column" }}>
        <Typography fontWeight={"bold"} mb={1}>
          {t("Coupons")}
        </Typography>
        {couponCodeList?.length ? (
          <Grid container spacing={1}>
            {couponCodeList?.map((couponCode, index) => {
              return (
                <Grid size={4} key={index}>
                  <BasicTypography
                    sx={{ cursor: "pointer" }}
                    key={couponCode}
                    onClick={() => handleCopy(couponCode)}
                  >
                    <b>{index + 1}</b> : {couponCode}
                  </BasicTypography>
                </Grid>
              );
            })}
          </Grid>
        ) : (
          "-"
        )}
        {discountData?.coupons && discountData?.coupons?.length > 10 && (
          <Box
            sx={{
              width: "100%",
              my: 1,
              justifyContent: "flex-end",
              display: "flex",
            }}
          >
            <ButtonLoader onClick={() => setShowMore((prev) => !prev)}>
              <Typography>{t(showMore ? "Show less" : "show More")}</Typography>
            </ButtonLoader>
          </Box>
        )}
      </Box>
    </FormProvider>
  );
};

export default DiscountDetail;
