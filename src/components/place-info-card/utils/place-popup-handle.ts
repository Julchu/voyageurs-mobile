import { createStore, useStore } from "zustand";
import type { Place } from "@/types/place";

const popupStore = createStore<{ place: Place | null }>(() => ({ place: null }));

// Same name and call as the web's Dialog handle, so the map, search, and drawer port unchanged.
export const openPlacePopup = {
  openWithPayload: (place: Place) => popupStore.setState({ place }),
  close: () => popupStore.setState({ place: null }),
};

export const usePlacePopup = () => useStore(popupStore, ({ place }) => place);
