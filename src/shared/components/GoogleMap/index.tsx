import {
  APIProvider,
  ControlPosition,
  Map,
  Marker,
} from "@vis.gl/react-google-maps";
import { CustomMapControl } from "./MapControl";
import MapHandler from "./MapHandler";
import { useState } from "react";
import { GOOGLE_API_KEY } from "./constants";

const SimpleMap = ({ lat, lng, mapClickCb }) => {
  const [selectedPlace, setSelectedPlace] =
    useState<google.maps.places.PlaceResult | null>(null);
  const defaultProps = {
    center: { lat: 40.17774173546098, lng: 44.51264052477222 },
    zoom: 11,
  };

  const handleMapClick = async ({ detail: { latLng } }) => {
    const { lat, lng } = latLng;
    mapClickCb?.({ lat, lng });
  };

  return (
    <APIProvider apiKey={GOOGLE_API_KEY}>
      <Map
        style={{ height: "500px", width: "100%" }}
        defaultCenter={defaultProps.center}
        defaultZoom={defaultProps.zoom}
        gestureHandling={"greedy"}
        disableDefaultUI={true}
        onClick={handleMapClick}
        fullscreenControl
      >
        <CustomMapControl
          controlPosition={ControlPosition.TOP_LEFT}
          onPlaceSelect={setSelectedPlace}
        />

        <MapHandler place={selectedPlace} />
        <Marker position={{ lat, lng }} />
      </Map>
    </APIProvider>
  );
};

export default SimpleMap;
