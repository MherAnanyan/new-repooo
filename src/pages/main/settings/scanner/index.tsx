import { useEffect, useState } from "react";
import { useSearchParams } from "react-router";
import { Box, Typography } from "@mui/material";
import { IDetectedBarcode, Scanner } from "@yudiel/react-qr-scanner";
import { applyTicket, checkTickets } from "store/slices/ticket";
import { ERequestStatus, ETicketState } from "store/enums";
import { ITicketCheckResponse } from "store/interface/ticket";
import { useAsyncDispatch } from "shared/hooks/useAsyncDispatch";
import { BasicTypography } from "shared/ui/Typography";
import { useAudioUnlock } from "shared/hooks/useAudioHook";
import BasicSwipeableDrawer from "shared/ui/SwiprableDrawer";
import useTranslation from "shared/hooks/useTranslation";
import ButtonLoader from "shared/ui/ButtonLoader";
import SharedDialog from "shared/ui/Dialog";
import ValueLabel from "shared/components/ValueKey";

const TicketScannerPage = () => {
  const { t } = useTranslation();
  const [searchParams] = useSearchParams();
  const code = searchParams.get("code");

  const playBeep = useAudioUnlock("/beep.mp3");
  const dispatch = useAsyncDispatch();

  const [info, setInfo] = useState("");
  const [codes, setCodes] = useState<string[]>([]);
  const [ticketsData, setTicketsData] = useState<ITicketCheckResponse[]>([]);
  const [isDialogOpen, setDialogOpen] = useState(false);
  const drawerState = useState(false);
  const [, setOpen] = drawerState;

  const handleScan = async (data: IDetectedBarcode[]) => {
    playBeep();
    if (data?.length) {
      const codes = data.map((i) => {
        const raw = i.rawValue;

        // if it's a URL, try to extract ?code=...
        if (raw.includes("http")) {
          try {
            const url = new URL(raw);
            return url.searchParams.get("code") || raw; // fallback to raw if code param missing
          } catch {
            return raw; // not a valid URL, fallback
          }
        }

        // otherwise just return raw value
        return raw;
      });

      const { meta, payload } = await dispatch(checkTickets({ codes }));

      if (meta.requestStatus !== ERequestStatus.FULFILLED) {
        return;
      }

      setCodes(codes);
      setTicketsData(payload);
      setDialogOpen(true);
    }
  };

  const handleApply = async () => {
    playBeep();
    if (ticketsData && ticketsData?.length) {
      const { meta, error } = await dispatch(applyTicket({ codes }));
      if (meta.requestStatus !== ERequestStatus.FULFILLED) {
        setInfo(error?.response?.data?.message || "Error applying tickets");
        setOpen(true);
        return;
      }
      setCodes(codes);
      setOpen(true);
      setDialogOpen(false);
    }
  };

  const closeModalCb = () => {
    setDialogOpen(false);
  };

  const handleError = (error) => {
    console.error("QR Scanner error:", error);
  };

  useEffect(() => {
    playBeep();
    if (!code) {
      return;
    }
    const getSingleTicketInfo = async (code) => {
      const codes = [code];
      const { meta, payload } = await dispatch(checkTickets({ codes: codes }));
      if (meta.requestStatus !== ERequestStatus.FULFILLED) {
        return;
      }

      setCodes(codes);
      setTicketsData(payload);
      setDialogOpen(true);
    };
    getSingleTicketInfo(code);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [code, dispatch]);

  return (
    <>
      <BasicTypography title="Scanner" variant="h1" />
      <Box>
        {codes.map((i) => {
          return <Typography key={i}>{i}</Typography>;
        })}
      </Box>
      <Scanner
        onScan={handleScan}
        onError={handleError}
        allowMultiple
        scanDelay={2000}
        styles={{ container: { width: "100%", height: "auto" } }}
        sound
      />
      <BasicSwipeableDrawer drawerState={drawerState}>
        <Box
          sx={{
            padding: 2,
            minHeight: 200,
            textAlign: "center",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
          }}
        >
          <Typography variant="h6"> {t("Scan Result")}</Typography>
          <Box>
            {info ? (
              <Typography color="error">{info}</Typography>
            ) : (
              <Typography color="success.main">
                {t("tickets_applied")}
              </Typography>
            )}
            <ButtonLoader
              variant="contained"
              onClick={() => {
                setOpen(false);
                setInfo("");
                setCodes([]);
              }}
              sx={{ marginTop: 2 }}
            >
              {t("ok")}
            </ButtonLoader>
          </Box>
        </Box>
      </BasicSwipeableDrawer>
      <SharedDialog
        open={isDialogOpen}
        setOpen={setDialogOpen}
        handleCloseCb={closeModalCb}
        onSuccess={handleApply}
        textConfig={{ title: "Scanned Ticket" }}
      >
        <Box sx={{ p: 2, gap: 1, mb: 1 }}>
          {ticketsData?.map(({ amount, title, state, seat_code }) => {
            return (
              <Box sx={{ display: "flex", flexDirection: "column" }}>
                <ValueLabel
                  variant="body1"
                  label={"Status"}
                  value={ETicketState[state]}
                />
                <ValueLabel variant="body1" label={"Amount"} value={amount} />
                {seat_code && (
                  <ValueLabel
                    variant="body1"
                    label={"Seat"}
                    value={seat_code}
                  />
                )}
                <ValueLabel
                  variant="body1"
                  label={"Ticket Type"}
                  value={title}
                />
              </Box>
            );
          })}
        </Box>
      </SharedDialog>
    </>
  );
};

export default TicketScannerPage;
