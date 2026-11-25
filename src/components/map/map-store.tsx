import type { Camera } from "@rnmapbox/maps";
import type { ComponentRef } from "react";
import { createStore } from "zustand";
import { createStoreContext } from "@/providers/create-store-context";
import type { Coordinates } from "@/types/place";

type CameraRef = ComponentRef<typeof Camera>;

type MapStore = {
  /** Null until the map's camera mounts. */
  camera: CameraRef | null;
  setCamera: (camera: CameraRef | null) => void;
};

const store = createStoreContext("useMapStore", () =>
  createStore<MapStore>()((set) => ({
    camera: null,
    setCamera: (camera) => set({ camera }),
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
