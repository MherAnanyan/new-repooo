import { useMap } from "@vis.gl/react-google-maps";
import { useEffect, memo } from "react";

interface Props {
  place: google.maps.places.PlaceResult | null;
}

function MapHandler({ place }: Props) {
  const map = useMap();

  useEffect(() => {
    if (!map || !place) return;

    if (place.geometry?.viewport) {
      map.fitBounds(place.geometry?.viewport);
    }
  }, [map, place]);

  return null;
}

// Export the named component with memoization
const MemoizedMapHandler = memo(MapHandler);

export default MemoizedMapHandler;
