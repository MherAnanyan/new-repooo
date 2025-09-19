import { Box } from "@mui/material";
import { APIProvider, Marker, Map } from "@vis.gl/react-google-maps";
import { GOOGLE_API_KEY } from "./GoogleMap/constants";

const ViewMap = ({ lat, lng }: { lat: string; lng: string }) => {
  const defaultProps = {
    center: {
      lat: parseFloat(lat),
      lng: parseFloat(lng),
    },
    zoom: 11,
  };

  return (
    <Box sx={{ height: "600px", width: "100%" }}>
      <APIProvider apiKey={GOOGLE_API_KEY}>
        <Map
          defaultCenter={defaultProps.center}
          defaultZoom={defaultProps.zoom}
          gestureHandling={"greedy"}
          disableDefaultUI={true}
          fullscreenControl
        >
          <Marker position={defaultProps.center} />
        </Map>
      </APIProvider>
    </Box>
  );
};

export default ViewMap;
