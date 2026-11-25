import BottomSheet, { BottomSheetFlatList } from "@gorhom/bottom-sheet";
import { Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { flyTo, useMapStore } from "@/components/map/map-store";
import { TripStopItem } from "@/components/trips-drawer/trip-stop-item";
import { useTripStore } from "@/providers/trip-store-provider";
import type { TripDraft } from "@/types/trip-draft";
import { stopCountLabel, stopId } from "@/utils/trip-stop";
import { dateLabel } from "@/utils/trip-time";

const SNAP_POINTS = ["15%", "50%", "90%"];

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
    <Text className="mt-0.5 text-sm font-medium text-neutral-500">{tripSummary(trip)}</Text>
  </View>
);

/** The trip's stops in a sheet over the map. The map stays usable behind it. */
export const TripDrawer = () => {
  const insets = useSafeAreaInsets();
  const camera = useMapStore((state) => state.camera);
  const trip = useTripStore(({ currentTrip }) => currentTrip);
  const removeStop = useTripStore((state) => state.removeStop);

  return (
    <BottomSheet
      index={1}
      snapPoints={SNAP_POINTS}
      enableDynamicSizing={false}
      detached
      bottomInset={insets.bottom + 8}
      style={{ marginHorizontal: 16 }}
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
            onPress={() => flyTo(camera, item.coordinates)}
            onRemove={() => removeStop(stopId(item))}
          />
        )}
      />
    </BottomSheet>
  );
};
