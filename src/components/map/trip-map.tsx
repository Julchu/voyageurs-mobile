import Mapbox, {
  Camera,
  CircleLayer,
  MapView,
  MarkerView,
  StyleImport,
  VectorSource,
} from "@rnmapbox/maps";
import { Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { HEADER_HEIGHT } from "@/components/header/header";
import { placeFromFeature } from "@/components/map-box/utils/poi-click-place";
import { useMapStore } from "@/components/map/map-store";
import { openPlacePopup } from "@/components/place-info-card/utils/place-popup-handle";
import { MapPinFilled } from "@/components/ui/icons/pin-icons";
import { useTripStore } from "@/providers/trip-store-provider";
import { useUserStore } from "@/providers/user-store-provider";

Mapbox.setAccessToken(process.env.EXPO_PUBLIC_MAPBOX_TOKEN ?? "");

const STANDARD_STYLE = "mapbox://styles/mapbox/standard";
const DEFAULT_CENTER = [-79.387054, 43.642567];

// Same Standard config as the web's buildStandardStyle.
const BASEMAP_CONFIG = {
  showPointOfInterestLabels: true,
  show3dBuildings: true,
  show3dLandmarks: true,
  show3dFacades: true,
  show3dTrees: false,
  showIndoor: false,
  showHdRoads: true,
  showPlaceLabels: true,
  showRoadLabels: true,
  showTransitLabels: true,
  showLandmarkIcons: true,
  showLandmarkIconLabels: true,
  showIndoorLabels: true,
  showPedestrianRoads: true,
};

/** The map, with a numbered marker per trip stop and a pin at the user's last location. */
export const TripMap = () => {
  const insets = useSafeAreaInsets();
  const setMap = useMapStore((state) => state.setMap);
  const setCamera = useMapStore((state) => state.setCamera);
  const mapTime = useMapStore((state) => state.mapTime);
  const performanceMode = useMapStore((state) => state.performanceMode);
  const lastLocation = useUserStore((state) => state.lastLocation);
  const stops = useTripStore(({ currentTrip }) => currentTrip.stops);

  // The card looks up address, photos, and category, like a web POI click.
  const onPoiPress = ({ features }: { features: GeoJSON.Feature[] }) => {
    const place = features.map(placeFromFeature).find((hit) => hit !== null);
    if (place) openPlacePopup.openWithPayload(place);
  };

  return (
    <MapView
      ref={setMap}
      style={{ flex: 1 }}
      styleURL={STANDARD_STYLE}
      scaleBarEnabled={false}
      logoPosition={{ top: insets.top + HEADER_HEIGHT, left: 16 }}
      attributionPosition={{ top: insets.top + HEADER_HEIGHT, right: 16 }}
    >
      <StyleImport
        id="basemap"
        existing
        config={{ ...BASEMAP_CONFIG, lightPreset: mapTime, show3dObjects: !performanceMode }}
      />
      <Camera ref={setCamera} defaultSettings={{ centerCoordinate: DEFAULT_CENTER, zoomLevel: 15.5 }} />
      {/* shortcut: rnmapbox can't tap Standard style POIs, so this taps an invisible copy of the same Streets POIs.
          It also catches POIs the map hides at this zoom; switch to featureset taps once rnmapbox supports them. */}
      <VectorSource id="poi-taps" url="mapbox://mapbox.mapbox-streets-v8" onPress={onPoiPress}>
        <CircleLayer id="poi-tap-areas" sourceLayerID="poi_label" style={{ circleRadius: 16, circleOpacity: 0 }} />
      </VectorSource>
      {lastLocation ? (
        <MarkerView coordinate={[lastLocation.lng, lastLocation.lat]}>
          {/* The web's AnimatedPinFilledIcon pings the SVG itself; Reanimated can only animate the View around it. */}
          <View className="size-6">
            <View className="absolute animate-ping">
              <MapPinFilled className="size-6 fill-blue-500 stroke-none" />
            </View>
            <MapPinFilled className="size-6 fill-blue-500 stroke-none" />
          </View>
        </MarkerView>
      ) : null}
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
