import {
  Box,
  Card,
  CardContent,
  Chip,
  Skeleton,
  Tooltip,
  Typography,
} from "@mui/material";
import Grid from "@mui/material/Grid2";
import { useEffect, useCallback, useState, useMemo } from "react";
import { useParams } from "react-router";
import { useAsyncDispatch } from "shared/hooks/useAsyncDispatch";
import {
  ECouponType,
  EDiscountState,
  EPaymentMethod,
  EProductType,
  ERequestStatus,
} from "store/enums";
import { IOrder } from "store/interface/order";
import { getOrderById } from "store/slices/order";
import { OrderState } from "./OrderState";
import { convertDateToString } from "shared/helpers";
import { getReservations, selectReservations } from "store/slices/reservation";
import { useSelector } from "react-redux";
import { selectCurrencies } from "store/slices/currency";
import ValueLabel from "shared/components/ValueKey";
import { IReservation } from "store/interface/reservation";
import MinimalisticTable from "shared/ui/MinimalisticTable";
import { orderDetailsProductsColumns } from "../data/column";
import useTranslation from "shared/hooks/useTranslation";
import { BasicTypography } from "shared/ui/Typography";
import { Info } from "@mui/icons-material";

const OrderDetail = () => {
  const { t } = useTranslation();
  const dispatch = useAsyncDispatch();
  const [orderData, setOrderData] = useState<IOrder | null>(null);
  const reservations = useSelector(selectReservations);
  const currencies = useSelector(selectCurrencies);
  const discountGridSize =
    orderData?.discounts && orderData?.discounts?.length > 1 ? 6 : 4;
  const { id } = useParams();

  const init = useCallback(async () => {
    if (id) {
      const { meta, payload } = await dispatch(getOrderById(id));
      if (meta.requestStatus !== ERequestStatus.FULFILLED) {
        return;
      }
      if (payload?.product_type === EProductType.Reservation) {
        await Promise.all([
          dispatch(getReservations({ filters: { order_id: payload?.id } })),
        ]);
      }

      setOrderData(payload as IOrder);
    }
  }, [dispatch, id]);

  const actualCurrency = useMemo(() => {
    if (orderData?.currency) {
      return currencies.find((i) => i.code === orderData?.currency);
    } else {
      return null;
    }
  }, [currencies, orderData?.currency]);

  const orderDetailsProductsColumnsData = useMemo(() => {
    return [
      ...orderDetailsProductsColumns,
      {
        label: "Amount",
        field: "amount",
        layout: (record: IReservation) => {
          if (actualCurrency?.code) {
            return (
              <div>
                {record?.discounted_amount ?? record?.amount}{" "}
                {actualCurrency?.code}
              </div>
            );
          }
          return <div />;
        },
      },
      {
        label: "Start",
        field: "from_date",
        layout: (record: IReservation) => {
          if (record?.from_date) {
            const date = convertDateToString(record?.from_date);
            return <div>{date}</div>;
          }
          return <div />;
        },
      },
      {
        label: "End",
        field: "to_date",
        layout: (record: IReservation) => {
          if (record?.to_date) {
            const date = convertDateToString(record?.to_date);
            return <div>{date}</div>;
          }

          return <div />;
        },
      },
    ];
  }, [actualCurrency]);

  useEffect(() => {
    init();
  }, [init]);

  return (
    <>
      {orderData ? (
        <>
          <BasicTypography title="Order Details" sx={{ mb: 3 }} variant="h2" />
          <Grid
            container
            spacing={2}
            sx={{ flexDirection: { xs: "column", lg: "row" }, mt: 3 }}
          >
            <Grid
              size={{ xs: 12, lg: 4 }}
              sx={{ display: "flex", flexDirection: "column" }}
            >
              <Card
                sx={{
                  minHeight: 280,
                  flexGrow: 1,
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                }}
              >
                <CardContent>
                  <Box
                    sx={{ display: "flex", justifyContent: "space-between" }}
                  >
                    <BasicTypography
                      title={`${t("Order")} #${orderData?.id || ""}`}
                      variant="h5"
                      sx={{ fontSize: { lg: 12, xl: 24 } }}
                    />
                    <OrderState state={orderData?.state || 1} />
                  </Box>
                  <ValueLabel
                    label={"Amount"}
                    value={`${orderData?.discounted_amount ?? orderData?.amount} ${actualCurrency?.code}`}
                  />
                  <ValueLabel
                    label={"Created Date"}
                    value={convertDateToString(orderData?.created_at || "")}
                  />
                </CardContent>
              </Card>
            </Grid>
            {orderData?.phone ||
            orderData?.email ||
            orderData?.customer_name ? (
              <Grid
                size={{ xs: 12, lg: 4 }}
                sx={{ display: "flex", flexDirection: "column" }}
              >
                <Card
                  sx={{
                    minHeight: 280,
                    flexGrow: 1,
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-between",
                  }}
                >
                  <CardContent>
                    <BasicTypography
                      title="Customer"
                      variant="h5"
                      sx={{ fontSize: { lg: 12, xl: 24 } }}
                    />
                    {orderData?.customer_name ? (
                      <ValueLabel
                        label={"Name"}
                        value={<Chip label={orderData?.customer_name} />}
                      />
                    ) : null}
                    {orderData?.phone && (
                      <ValueLabel
                        label={"Phone"}
                        value={<Chip label={orderData?.phone} />}
                      />
                    )}

                    {orderData?.email ? (
                      <ValueLabel
                        label={"Email"}
                        value={<Chip label={orderData?.email} />}
                      />
                    ) : null}
                  </CardContent>
                </Card>
              </Grid>
            ) : null}

            {orderData?.transaction && (
              <Grid
                size={{ xs: 12, lg: 4 }}
                sx={{ display: "flex", flexDirection: "column" }}
              >
                <Card
                  sx={{
                    minHeight: 280,
                    flexGrow: 1,
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-between",
                  }}
                >
                  <CardContent>
                    <Box
                      sx={{ display: "flex", justifyContent: "space-between" }}
                    >
                      <BasicTypography
                        title="Transaction"
                        variant="h5"
                        sx={{ fontSize: { lg: 12, xl: 24 } }}
                      />
                    </Box>
                    <ValueLabel
                      label={"ID"}
                      value={
                        <Box
                          sx={{ display: "flex", alignItems: "center", gap: 1 }}
                        >
                          <Typography variant="body2">
                            {orderData?.transaction?.id}
                          </Typography>
                          <Tooltip title="This is the transaction ID for the order. It can be used for tracking or reference purposes.">
                            <Info color="info" />
                          </Tooltip>
                        </Box>
                      }
                    />
                    <ValueLabel
                      label={"External ID"}
                      value={
                        orderData?.transaction?.external_transaction_id || ""
                      }
                    />

                    <ValueLabel
                      label={"Payment method"}
                      value={
                        Number(orderData?.amount) > 0
                          ? EPaymentMethod[
                              orderData?.transaction?.payment_method || 1
                            ]
                          : "FREE TICKET"
                      }
                    />

                    <ValueLabel
                      label={"Created Date"}
                      value={convertDateToString(
                        orderData?.transaction?.transaction_date || ""
                      )}
                    />
                    {orderData?.gift_card_used_amount ? (
                      <Box>
                        <ValueLabel
                          label={"Gift Card ID"}
                          value={orderData?.gift_card?.id}
                        />
                        <ValueLabel
                          label={"Gift Card code"}
                          value={orderData?.gift_card_code}
                        />
                        <ValueLabel
                          label={"Gift Card used amount"}
                          value={orderData?.gift_card_used_amount}
                        />
                      </Box>
                    ) : (
                      <></>
                    )}
                  </CardContent>
                </Card>
              </Grid>
            )}
            {orderData?.discounts && orderData?.discounts?.length > 0 && (
              <Grid
                size={{ xs: 12, lg: discountGridSize, xl: 4 }}
                sx={{ display: "flex", flexDirection: "column" }}
              >
                <Card
                  sx={{
                    minHeight: 280,
                    flexGrow: 1,
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-between",
                  }}
                >
                  <CardContent>
                    <>
                      <BasicTypography
                        title={t("Discounts")}
                        variant="h5"
                        sx={{ fontSize: { lg: 12, xl: 24 } }}
                      />
                      <Box
                        sx={{
                          display: "flex",
                          gap: 2,
                          mt: 2,
                        }}
                      >
                        {orderData?.discounts?.map(
                          ({
                            id,
                            name,
                            currency,
                            state,
                            total_usage,
                            amount,
                            coupon_type,
                          }) => {
                            return (
                              <Box
                                sx={{
                                  padding: 4,
                                  borderRadius: 2,
                                }}
                              >
                                <ValueLabel label={"ID"} value={id} />
                                <ValueLabel label={"name"} value={name} />
                                <ValueLabel
                                  label={"Discount State"}
                                  value={EDiscountState[state]}
                                />
                                <ValueLabel
                                  label={"Discount Type"}
                                  value={ECouponType[coupon_type]}
                                />
                                {coupon_type === 1 ? (
                                  <ValueLabel
                                    label={"amount"}
                                    value={`${amount} ${currency}`}
                                  />
                                ) : (
                                  <ValueLabel
                                    label={"Discount Percentage"}
                                    value={`${amount} %`}
                                  />
                                )}
                                <ValueLabel
                                  label={"total_usage"}
                                  value={total_usage || 0}
                                />
                              </Box>
                            );
                          }
                        )}
                      </Box>
                    </>
                  </CardContent>
                </Card>
              </Grid>
            )}
          </Grid>
          {reservations?.length ? (
            <Box sx={{ mt: 3 }}>
              <BasicTypography
                title="Reservations"
                sx={{ my: 2, mb: 2 }}
                variant="h5"
              />

              <MinimalisticTable<IReservation>
                columns={orderDetailsProductsColumnsData || []}
                gridData={reservations}
              />
            </Box>
          ) : null}
        </>
      ) : (
        <>
          <Skeleton animation="wave" width="100%" height={40} sx={{ mb: 1 }} />
          <Grid
            container
            spacing={2}
            sx={{ flexDirection: { xs: "column", lg: "row" }, mt: 3 }}
          >
            <Grid
              size={{ xs: 12, lg: 4 }}
              sx={{ display: "flex", flexDirection: "column" }}
            >
              <Skeleton
                animation="wave"
                width="100%"
                height={300}
                sx={{ mb: 3 }}
              />
            </Grid>
            <Grid
              size={{ xs: 12, lg: 4 }}
              sx={{ display: "flex", flexDirection: "column" }}
            >
              <Skeleton
                animation="wave"
                width="100%"
                height={300}
                sx={{ mb: 3 }}
              />
            </Grid>
            <Grid
              size={{ xs: 12, lg: 4 }}
              sx={{ display: "flex", flexDirection: "column" }}
            >
              <Skeleton
                animation="wave"
                width="100%"
                height={300}
                sx={{ mb: 3 }}
              />
            </Grid>
          </Grid>
          <Skeleton animation="wave" width="100%" height={600} />
        </>
      )}
    </>
  );
};

export default OrderDetail;
