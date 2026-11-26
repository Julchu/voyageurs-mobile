import Mapbox, { Camera, CircleLayer, MapView, MarkerView, VectorSource } from "@rnmapbox/maps";
import { Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { HEADER_HEIGHT } from "@/components/header/header";
import { useMapStore } from "@/components/map/map-store";
import { useTripStore } from "@/providers/trip-store-provider";
import type { Place } from "@/types/place";

Mapbox.setAccessToken(process.env.EXPO_PUBLIC_MAPBOX_TOKEN ?? "");

const STANDARD_STYLE = "mapbox://styles/mapbox/standard";
const DEFAULT_CENTER = [-79.387054, 43.642567];

/** A partial place from a tapped POI. Mirrors the web's placeFromFeature. */
const placeFromFeature = ({ id, geometry, properties }: GeoJSON.Feature): Place | null => {
  if (geometry.type !== "Point") return null;
  const [lng, lat] = geometry.coordinates;
  const name = properties?.name_en || properties?.name;
  if (typeof lng !== "number" || typeof lat !== "number") return null;
  if (typeof name !== "string" || !name) return null;

  return {
    id: typeof id === "number" ? id : undefined,
    name,
    category: typeof properties?.class === "string" ? properties.class : "",
    streetAddress: "",
    areaAddress: "",
    coordinates: { lat, lng },
  };
};

/** The map, with a numbered marker per trip stop. */
export const TripMap = () => {
  const insets = useSafeAreaInsets();
  const setCamera = useMapStore((state) => state.setCamera);
  const stops = useTripStore(({ currentTrip }) => currentTrip.stops);
  const addStop = useTripStore((state) => state.addStop);

  // shortcut: a tap adds the place straight away, upgrade to the place card once it's ported.
  const onPoiPress = ({ features }: { features: GeoJSON.Feature[] }) => {
    const place = features.map(placeFromFeature).find((hit) => hit !== null);
    if (place) addStop(place);
  };

  return (
    <MapView
      style={{ flex: 1 }}
      styleURL={STANDARD_STYLE}
      scaleBarEnabled={false}
      logoPosition={{ top: insets.top + HEADER_HEIGHT, left: 16 }}
      attributionPosition={{ top: insets.top + HEADER_HEIGHT, right: 16 }}
    >
      <Camera ref={setCamera} defaultSettings={{ centerCoordinate: DEFAULT_CENTER, zoomLevel: 15.5 }} />
      {/* shortcut: rnmapbox can't tap Standard style POIs, so this taps an invisible copy of the same Streets POIs.
          It also catches POIs the map hides at this zoom; switch to featureset taps once rnmapbox supports them. */}
      <VectorSource id="poi-taps" url="mapbox://mapbox.mapbox-streets-v8" onPress={onPoiPress}>
        <CircleLayer id="poi-tap-areas" sourceLayerID="poi_label" style={{ circleRadius: 16, circleOpacity: 0 }} />
      </VectorSource>
      {/* rnmapbox drops a MarkerView that React moves, so a reordered stop remounts its marker instead. */}
      {stops.map((stop, index) => (
        <MarkerView key={`${stop.clientId}:${index}`} coordinate={[stop.coordinates.lng, stop.coordinates.lat]}>
          <View className="size-7 items-center justify-center rounded-full border-2 border-white bg-blue-700 shadow">
            <Text className="text-xs font-medium text-white">{index + 1}</Text>
          </View>
        </MarkerView>
      ))}
    </MapView>
  );
};
