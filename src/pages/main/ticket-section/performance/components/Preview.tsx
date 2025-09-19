import {
  PricingForCategory,
  PricingForObjects,
  SeatsioSeatingChart,
} from "@seatsio/seatsio-react";
import { useParams } from "react-router";
import { publicKey } from "../data/constants";
import { useCallback, useEffect, useMemo, useState } from "react";
import { ERequestStatus } from "store/enums";
import { getPerformanceById } from "store/slices/performance";
import { useAsyncDispatch } from "shared/hooks/useAsyncDispatch";
import { IPerformance } from "store/interface/performance";
import { Box, Typography } from "@mui/material";

const PerformancePreview = () => {
  const [data, setData] = useState<IPerformance | null>();

  const params = useParams();

  const dispatch = useAsyncDispatch();

  const init = useCallback(async () => {
    if (params?.id) {
      const { meta, payload } = await dispatch(getPerformanceById(params.id));
      if (meta.requestStatus !== ERequestStatus.FULFILLED) {
        return;
      }
      setData(payload);
    }
  }, [params]);

  useEffect(() => {
    init();
  }, [init]);

  const pricing: (PricingForCategory | PricingForObjects)[] = useMemo(() => {
    return (
      data?.event.ticket_types.map((i) => {
        return {
          category: i.category_key,
          price: Number(i.price),
        };
      }) || []
    );
  }, [data?.event.ticket_types]);

  return (
    <Box>
      <Box my={2}>
        <Typography variant="h2">Preview for {data?.event_name}</Typography>
      </Box>
      <SeatsioSeatingChart
        workspaceKey={publicKey}
        event={data?.performance_key}
        pricing={pricing}
        priceFormatter={(price) => `${price} ${data?.currency}`}
        region="eu"
      />
    </Box>
  );
};

export default PerformancePreview;
