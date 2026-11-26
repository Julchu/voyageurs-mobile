import BottomSheet, { BottomSheetFlatList } from "@gorhom/bottom-sheet";
import { router } from "expo-router";
import { type ComponentRef, createRef } from "react";
import { Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  CONTROLS_WIDTH,
  PANEL_GAP,
  SEARCH_BAR_HEIGHT,
} from "@/components/map/map-panel-layout";
import { flyTo, useMapStore } from "@/components/map/map-store";
import { openPlacePopup } from "@/components/place-info-card/utils/place-popup-handle";
import {
  type StopActions,
  TripStopItem,
} from "@/components/trips-drawer/trip-stop-item";
import { useTripStore } from "@/providers/trip-store-provider";
import type { TripDraft } from "@/types/trip-draft";
import { stopCountLabel, stopId } from "@/utils/trip-stop";
import { dateLabel } from "@/utils/trip-time";

const SNAP_POINTS = ["15%", "50%", "90%"];

// One drawer per app, like the web's tripDrawerHandle.
const tripDrawerRef = createRef<ComponentRef<typeof BottomSheet>>();

/** Back to the map with the drawer half open. */
export const openTripDrawer = () => {
  router.dismissTo("/");
  tripDrawerRef.current?.snapToIndex(1);
};

/** "Nov 18 – Nov 28 · 8 stops", or just the stop count before dates are set. */
const tripSummary = ({ startDate, endDate, stops }: TripDraft) => {
  const count = stopCountLabel(stops.length);
  return startDate && endDate
    ? `${dateLabel(startDate, false)} – ${dateLabel(endDate, false)} · ${count}`
    : count;
};

const TripHeader = ({ trip }: { trip: TripDraft }) => (
  <View className="border-b border-neutral-100 px-5 pt-1 pb-4">
    <Text numberOfLines={1} className="text-xl font-bold text-neutral-950">
      {trip.name.trim() || "My Trip"}
    </Text>
    <Text className="mt-0.5 text-sm font-medium text-neutral-500">
      {tripSummary(trip)}
    </Text>
  </View>
);

/** The trip's stops in a sheet over the map. The map stays usable behind it. */
export const TripDrawer = () => {
  const insets = useSafeAreaInsets();
  const camera = useMapStore((state) => state.camera);
  const trip = useTripStore(({ currentTrip }) => currentTrip);
  const moveStop = useTripStore((state) => state.moveStop);
  const removeStop = useTripStore((state) => state.removeStop);

  const actions: StopActions = {
    open: (stop) => openPlacePopup.openWithPayload(stop),
    flyTo: (stop) => flyTo(camera, stop.coordinates),
    move: moveStop,
    remove: (stop) => removeStop(stopId(stop)),
  };

  return (
    // Clips the sheet above the search bar, like the web's floating panel. The sheet stays `detached`:
    // without it, gorhom masks the content to a measured height and taps inside the list stop working.
    <View
      pointerEvents="box-none"
      className="absolute top-0 overflow-hidden rounded-b-3xl"
      style={{
        left: CONTROLS_WIDTH,
        right: PANEL_GAP,
        bottom: insets.bottom + PANEL_GAP + SEARCH_BAR_HEIGHT + PANEL_GAP,
      }}
    >
      <BottomSheet
        ref={tripDrawerRef}
        index={1}
        snapPoints={SNAP_POINTS}
        enableDynamicSizing={false}
        detached
        backgroundStyle={{ borderRadius: 24 }}
        handleIndicatorStyle={{ width: 48, backgroundColor: "#d4d4d4" }}
      >
        <BottomSheetFlatList
          data={trip.stops}
          keyExtractor={(stop) => stop.clientId}
          ListHeaderComponent={<TripHeader trip={trip} />}
          ListEmptyComponent={
            <Text className="px-5 pt-3 text-sm text-neutral-500">
              Tap a place on the map to add it to this trip.
            </Text>
          }
          renderItem={({ item, index }) => (
            <TripStopItem
              stop={item}
              index={index}
              isLast={index === trip.stops.length - 1}
              actions={actions}
            />
          )}
        />
      </BottomSheet>
    </View>
  );
};
