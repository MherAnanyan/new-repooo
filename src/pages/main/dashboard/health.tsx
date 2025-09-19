import { FiberManualRecord, RefreshOutlined } from "@mui/icons-material";
import { Box, Card, CardContent, Button } from "@mui/material";
import { useCallback, useEffect } from "react";
import { useSelector } from "react-redux";
import { useAsyncDispatch } from "shared/hooks/useAsyncDispatch";
import useToast from "shared/hooks/useToast";
import { BasicTypography } from "shared/ui/Typography";
import { getIdentityHealth, selectIdentityHealth } from "store/slices/auth";
import { getResourcesHealth, selectResourcesHealth } from "store/slices/city";
import { getCustomerHealth, selectCustomerHealth } from "store/slices/customer";
import { getEventHealth, selectEventHealth } from "store/slices/event";
import { getOrderHealth, selectOrderHealth } from "store/slices/order";
import {
  // getBookingHealth,
  selectBookingHealth,
} from "store/slices/reservation";

const HealthCard = () => {
  const dispatch = useAsyncDispatch();
  const { toastSuccess } = useToast();

  const booking_micro_health = useSelector(selectBookingHealth);
  const resources_micro_health = useSelector(selectResourcesHealth);
  const order_micro_health = useSelector(selectOrderHealth);
  const customer_micro_health = useSelector(selectCustomerHealth);
  const identity_micro_health = useSelector(selectIdentityHealth);
  const event_micro_health = useSelector(selectEventHealth);

  const init = useCallback(() => {
    Promise.all([
      // dispatch(getBookingHealth()),
      dispatch(getResourcesHealth()),
      dispatch(getOrderHealth()),
      dispatch(getCustomerHealth()),
      dispatch(getIdentityHealth()),
      dispatch(getEventHealth()),
    ]);
  }, [dispatch]);

  const refetchState = async () => {
    await init();
    toastSuccess("Refetched states");
  };

  useEffect(() => {
    init();
  }, [init]);

  return (
    <Box my={4}>
      <Box my={1} mt={4} display={"flex"} alignItems={"center"}>
        <BasicTypography title="health_state" variant="h4" />
        <Box ml={2}>
          <Button onClick={refetchState}>
            <RefreshOutlined />
          </Button>
        </Box>
      </Box>
      <Box sx={{ display: "flex", flexFlow: "wrap" }} gap={2}>
        <Box flex={1}>
          <Card>
            <CardContent>
              <BasicTypography
                title="Orders"
                gutterBottom
                sx={{
                  color: "text.secondary",
                  fontSize: 16,
                  fontWeight: "600",
                }}
              />

              <BasicTypography variant="h3" component="div">
                <FiberManualRecord
                  color={order_micro_health ? "success" : "error"}
                />
              </BasicTypography>
            </CardContent>
          </Card>
        </Box>
        <Box flex={1}>
          <Card>
            <CardContent>
              <BasicTypography
                title="Booking"
                gutterBottom
                sx={{
                  color: "text.secondary",
                  fontSize: 16,
                  fontWeight: "600",
                }}
              />

              <BasicTypography variant="h3" component="div">
                <FiberManualRecord
                  color={booking_micro_health ? "success" : "error"}
                />
              </BasicTypography>
            </CardContent>
          </Card>
        </Box>
        <Box flex={1}>
          <Card>
            <CardContent>
              <BasicTypography
                title="Event"
                gutterBottom
                sx={{
                  color: "text.secondary",
                  fontSize: 16,
                  fontWeight: "600",
                }}
              />

              <BasicTypography variant="h3" component="div">
                <FiberManualRecord
                  color={event_micro_health ? "success" : "error"}
                />
              </BasicTypography>
            </CardContent>
          </Card>
        </Box>
        <Box flex={1}>
          <Card>
            <CardContent>
              <BasicTypography
                title="Customer"
                gutterBottom
                sx={{
                  color: "text.secondary",
                  fontSize: 16,
                  fontWeight: "600",
                }}
              />
              <BasicTypography variant="h3" component="div">
                <FiberManualRecord
                  color={customer_micro_health ? "success" : "error"}
                />
              </BasicTypography>
            </CardContent>
          </Card>
        </Box>
        <Box flex={1}>
          <Card>
            <CardContent>
              <BasicTypography
                title="Identity"
                gutterBottom
                sx={{
                  color: "text.secondary",
                  fontSize: 16,
                  fontWeight: "600",
                }}
              />

              <BasicTypography variant="h3" component="div">
                <FiberManualRecord
                  color={identity_micro_health ? "success" : "error"}
                />
              </BasicTypography>
            </CardContent>
          </Card>
        </Box>
        <Box flex={1}>
          <Card>
            <CardContent>
              <BasicTypography
                title="Resources"
                gutterBottom
                sx={{
                  color: "text.secondary",
                  fontSize: 16,
                  fontWeight: "600",
                }}
              />

              <BasicTypography variant="h3" component="div">
                <FiberManualRecord
                  color={resources_micro_health ? "success" : "error"}
                />
              </BasicTypography>
            </CardContent>
          </Card>
        </Box>
      </Box>
    </Box>
  );
};

export default HealthCard;
