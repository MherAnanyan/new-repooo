import { Box, Typography } from "@mui/material";
import { EventManagerMode } from "@seatsio/seatsio-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useParams } from "react-router";
import { useAsyncDispatch } from "shared/hooks/useAsyncDispatch";
import BasicTabs from "shared/ui/Tabs";
import { ERequestStatus } from "store/enums";
import { IPerformance } from "store/interface/performance";
import { getPerformanceById } from "store/slices/performance";
import { EEventManageConfigMode } from "../data/constants";
import EventManager from "shared/components/SeatsioEventManager";
import { JSX } from "react";

interface ITabsData {
  id: number;
  label: string;
  mode: EventManagerMode;
  children: JSX.Element;
}

const ManageEventChart = () => {
  const [data, setData] = useState<IPerformance | null>();
  const [currentMode, setCurrentMode] = useState<EventManagerMode>(
    "manageForSaleConfig"
  );

  const params = useParams();

  const dispatch = useAsyncDispatch();

  const changeCurrentMode = (index: number) => {
    const mode = eventManageConfigModeList.find((e) => e.id === index)?.mode;
    setCurrentMode(mode || "manageForSaleConfig");
  };

  const eventManageConfigModeList: ITabsData[] = useMemo(() => {
    return [
      {
        id: EEventManageConfigMode.manageForSaleConfig,
        label: "Availability",
        mode: "manageForSaleConfig",
        children: (
          <EventManager
            event_key={data?.performance_key || ""}
            mode={currentMode}
          />
        ),
      },
      // {
      //   id: EEventManageConfigMode.manageTableBooking,
      //   label: "Table Booking",
      //   mode: "manageTableBooking",
      //   children: (
      //     <EventManager event_key={data?.event_key || ""} mode={currentMode} />
      //   ),
      // },
      {
        id: EEventManageConfigMode.manageCategories,
        label: "Categories",
        mode: "manageCategories",
        children: (
          <EventManager
            event_key={data?.performance_key || ""}
            mode={currentMode}
          />
        ),
      },
      {
        id: EEventManageConfigMode.channels,
        label: "Channels",
        mode: "manageChannels",
        children: (
          <EventManager
            event_key={data?.performance_key || ""}
            mode={currentMode}
          />
        ),
      },
      // {
      //   id: EEventManageConfigMode.select,
      //   label: "Select",
      //   mode: "select",
      //   children: (
      //     <EventManager event_key={data?.event_key || ""} mode={currentMode} />
      //   ),
      // },
      // {
      //   id: EEventManageConfigMode.static,
      //   label: "Static",
      //   mode: "static",
      //   children: (
      //     <EventManager event_key={data?.event_key || ""} mode={currentMode} />
      //   ),
      // },
    ];
  }, [data?.performance_key, currentMode]);

  const init = useCallback(async () => {
    if (params?.id) {
      const { meta, payload } = await dispatch(getPerformanceById(params.id));
      if (meta.requestStatus !== ERequestStatus.FULFILLED) {
        return;
      }
      setData(payload);
    }
  }, [dispatch, params.id]);

  useEffect(() => {
    init();
  }, [init]);

  return (
    <Box>
      <Typography variant="h4" mb={4}>
        Event Config
      </Typography>
      <BasicTabs
        tabsData={eventManageConfigModeList}
        onChange={changeCurrentMode}
      />
    </Box>
  );
};

export default ManageEventChart;
