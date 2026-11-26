import type { Camera, MapView } from "@rnmapbox/maps";
import type { ComponentRef } from "react";
import { createStore } from "zustand";
import { createStoreContext } from "@/providers/create-store-context";
import type { Coordinates } from "@/types/place";
import { mapTimeFromDate, type MapTimeType } from "@/utils/map-time";

type CameraRef = ComponentRef<typeof Camera>;

type MapStore = {
  /** Null until the map mounts. */
  map: MapView | null;
  camera: CameraRef | null;
  /** Standard style light preset; the web picks it from the local time too. */
  mapTime: MapTimeType;
  /** Hides 3D objects to save battery. */
  performanceMode: boolean;
  setMap: (map: MapView | null) => void;
  setCamera: (camera: CameraRef | null) => void;
  setMapTime: (mapTime: MapTimeType) => void;
  setPerformanceMode: (performanceMode: boolean) => void;
};

const store = createStoreContext("useMapStore", () =>
  createStore<MapStore>()((set) => ({
    map: null,
    camera: null,
    mapTime: mapTimeFromDate(),
    performanceMode: false,
    setMap: (map) => set({ map }),
    setCamera: (camera) => set({ camera }),
    setMapTime: (mapTime) => set({ mapTime }),
    setPerformanceMode: (performanceMode) => set({ performanceMode }),
  })),
);

export const MapStoreProvider = store.Provider;
export const useMapStore = store.useSelector;

export const flyTo = (camera: CameraRef | null, { lat, lng }: Coordinates) =>
  camera?.setCamera({
    centerCoordinate: [lng, lat],
    zoomLevel: 15,
    animationMode: "flyTo",
    animationDuration: 1000,
  });

/** The map's center, for search results near what the user is looking at. */
export const mapCenter = async (map: MapView | null): Promise<Coordinates | undefined> => {
  const center = await map?.getCenter();
  return center && { lng: center[0], lat: center[1] };
};
