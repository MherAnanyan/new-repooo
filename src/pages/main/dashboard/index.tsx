import { Box, Card, CardContent } from "@mui/material";
import Grid from "@mui/material/Grid2";
import { useCallback, useEffect } from "react";
import { useSelector } from "react-redux";
import { useAsyncDispatch } from "shared/hooks/useAsyncDispatch";
import {
  ECustomerRegisteredState,
  EReservationState,
  EUserRole,
} from "store/enums";
import {
  getCustomersDashboardData,
  getSoldInfoData,
  selectCustomerDashboardData,
  selectTicketSoldInfo,
} from "store/slices/customer";
import {
  // getReservationDashboardData,
  selectReservationDashboardData,
} from "store/slices/reservation";
import HealthCard from "./health";
import { selectUserProfile } from "store/slices/user";
import useUserPermission from "shared/hooks/useUserPermission";
import { EPermissions } from "resources/permissions.enum";
import useTranslation from "shared/hooks/useTranslation";
import { BasicTypography } from "shared/ui/Typography";
import ValueLabel from "shared/components/ValueKey";
import { formatAmount } from "../ticket-section/eventOrganizations/components/helpers";

const DashboardPage = () => {
  const { t } = useTranslation();

  const dispatch = useAsyncDispatch();
  const { hasPermission } = useUserPermission();
  const customersData = useSelector(selectCustomerDashboardData);
  const reservationsData = useSelector(selectReservationDashboardData);
  const ticket_sold_info = useSelector(selectTicketSoldInfo);
  const profile = useSelector(selectUserProfile);

  const hasCustomerDataPermission = hasPermission(
    EPermissions.GetCustomerCount
  );
  const hasReservationDataPermission = hasPermission(
    EPermissions.GetReservationsCount
  );

  const init = useCallback(() => {
    const actions = [
      ...(hasCustomerDataPermission
        ? [dispatch(getCustomersDashboardData()), dispatch(getSoldInfoData())]
        : []),
      // ...(hasReservationDataPermission
      //   ? [dispatch(getReservationDashboardData())]
      //   : []),
    ];
    dispatch(Promise.all(actions));
  }, [dispatch, hasCustomerDataPermission]);

  useEffect(() => {
    init();
  }, [init]);

  return (
    <Box>
      {hasCustomerDataPermission ? (
        <Box my={4}>
          <BasicTypography title="customers" sx={{ my: 2 }} variant="h4" />
          <Box sx={{ display: "flex", flexFlow: "wrap", mt: 2 }} gap={2}>
            {customersData?.map((item, index) => {
              return (
                <Box flex={1} key={index}>
                  <Card>
                    <CardContent>
                      <BasicTypography
                        title={t(ECustomerRegisteredState[item.state])}
                        gutterBottom
                        sx={{ color: "text.secondary", fontSize: 14 }}
                      />
                      <BasicTypography
                        title={item.quantity}
                        variant="h3"
                        component="div"
                      />
                    </CardContent>
                  </Card>
                </Box>
              );
            })}
          </Box>
        </Box>
      ) : (
        ""
      )}

      {ticket_sold_info ? (
        <Box my={4}>
          <BasicTypography title="Ticket Sales" sx={{ my: 2 }} variant="h4" />
          <Box sx={{ display: "flex", flexFlow: "wrap", mt: 2 }} gap={2}>
            {Object.values(ticket_sold_info)?.map((item, index) => {
              const title =
                index === 0
                  ? "Today"
                  : index === 1
                    ? "Last 7 Days"
                    : "This Month";
              return (
                <Box flex={1} key={index}>
                  <Card>
                    <CardContent>
                      <BasicTypography
                        title={title}
                        gutterBottom
                        sx={{ color: "text.secondary", fontSize: 14 }}
                      />
                      <Grid container>
                        <Grid size={{ xs: 6 }}>
                          <ValueLabel label="Count" value={item.count} />
                          <ValueLabel
                            label="Amount with all discounts"
                            value={formatAmount(item.discounted)}
                          />
                        </Grid>
                        <Grid size={{ xs: 6 }}>
                          <ValueLabel
                            label="Gross Amount"
                            value={formatAmount(item.amount)}
                          />

                          <ValueLabel
                            label="Discounted Amount"
                            value={formatAmount(item.amount - item.discounted)}
                          />
                        </Grid>
                      </Grid>
                    </CardContent>
                  </Card>
                </Box>
              );
            })}
          </Box>
        </Box>
      ) : null}

      {hasReservationDataPermission && reservationsData?.length > 0 ? (
        <Box my={4}>
          <BasicTypography
            title="Reservations"
            sx={{ my: 2, mt: 4 }}
            variant="h4"
          />

          <Box sx={{ display: "flex", flexFlow: "wrap", mt: 2 }} gap={2}>
            {reservationsData?.map((item, index) => {
              return (
                <Box flex={1} key={index}>
                  <Card>
                    <CardContent>
                      <BasicTypography
                        title={t(EReservationState[item.state])}
                        gutterBottom
                        sx={{ color: "text.secondary", fontSize: 14 }}
                      />
                      <BasicTypography
                        title={item.quantity}
                        variant="h3"
                        component="div"
                      />
                    </CardContent>
                  </Card>
                </Box>
              );
            })}
          </Box>
        </Box>
      ) : (
        ""
      )}

      {profile?.role?.id === EUserRole.SuperAdmin && <HealthCard />}
    </Box>
  );
};

export default DashboardPage;
