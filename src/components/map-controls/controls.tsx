import * as Location from "expo-location";
import { useState } from "react";
import { Pressable, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { flyTo, useMapStore } from "@/components/map/map-store";
import { PANEL_GAP } from "@/components/map/map-panel-layout";
import {
  DawnIcon,
  DayIcon,
  DuskIcon,
  LocationIcon,
  NightIcon,
  NorthIcon,
  PowerIcon,
} from "@/components/ui/icons/control-icons";
import { useUserStore } from "@/providers/user-store-provider";
import { MapTimeEnum, MapTimeValues } from "@/utils/map-time";

const controlButton = "size-10 items-center justify-center rounded-full bg-blue-500/50 active:bg-blue-500";

const mapTimeIcons = {
  [MapTimeEnum.DAWN]: DawnIcon,
  [MapTimeEnum.DAY]: DayIcon,
  [MapTimeEnum.DUSK]: DuskIcon,
  [MapTimeEnum.NIGHT]: NightIcon,
};

/** The web's map toolbar: find me and point north; lighting and performance mode when signed in. */
export const Controls = () => {
  const insets = useSafeAreaInsets();
  const camera = useMapStore((state) => state.camera);
  const mapTime = useMapStore((state) => state.mapTime);
  const setMapTime = useMapStore((state) => state.setMapTime);
  const performanceMode = useMapStore((state) => state.performanceMode);
  const setPerformanceMode = useMapStore((state) => state.setPerformanceMode);
  const signedIn = useUserStore(({ userInfo }) => !!userInfo);
  const setLastLocation = useUserStore((state) => state.setLastLocation);
  const [locating, setLocating] = useState(false);

  const locate = async () => {
    setLocating(true);
    try {
      // TODO: tell the user when location access is off.
      const { granted } = await Location.requestForegroundPermissionsAsync();
      if (!granted) return;
      const { coords } = await Location.getCurrentPositionAsync();
      const location = { lat: coords.latitude, lng: coords.longitude };
      setLastLocation(location);
      flyTo(camera, location);
    } catch (error) {
      console.error("Error geolocating", error);
    } finally {
      setLocating(false);
    }
  };

  const nextMapTime = () =>
    setMapTime(MapTimeValues[(MapTimeValues.indexOf(mapTime) + 1) % MapTimeValues.length]);

  const MapTimeIcon = mapTimeIcons[mapTime];

  return (
    <View className="absolute left-4 gap-4" style={{ bottom: insets.bottom + PANEL_GAP }}>
      <Pressable
        className={controlButton}
        accessibilityLabel="Find my location"
        accessibilityState={{ busy: locating }}
        onPress={locate}
      >
        <LocationIcon className={locating ? "size-6 stroke-white opacity-50" : "size-6 stroke-white"} />
      </Pressable>

      <Pressable
        className={controlButton}
        accessibilityLabel="Point map north"
        onPress={() => camera?.setCamera({ heading: 0, animationDuration: 2000 })}
      >
        <NorthIcon className="size-6 stroke-white" />
      </Pressable>

      {signedIn ? (
        <Pressable
          className={controlButton}
          accessibilityLabel={`Change map lighting (${mapTime})`}
          onPress={nextMapTime}
        >
          <MapTimeIcon className="size-6 fill-none stroke-white" />
        </Pressable>
      ) : null}

      {signedIn ? (
        <Pressable
          className={controlButton}
          accessibilityLabel="Performance mode"
          accessibilityState={{ selected: performanceMode }}
          onPress={() => setPerformanceMode(!performanceMode)}
        >
          <PowerIcon className="size-6 stroke-white" crossed={!performanceMode} />
        </Pressable>
      ) : null}
    </View>
  );
};
