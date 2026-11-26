import BottomSheet, { BottomSheetFooter, BottomSheetScrollView, BottomSheetTextInput } from "@gorhom/bottom-sheet";
import { router } from "expo-router";
import { type ComponentRef, createRef, useState } from "react";
import { Text, View } from "react-native";
import Sortable from "react-native-sortables";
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
import { TripSelector } from "@/components/trips-drawer/trip-selector";
import { EditorFooter } from "@/components/ui/editor-footer";
import { XIcon } from "@/components/ui/icons/close-icons";
import { PencilPinIcon, PinMenuButton } from "@/components/ui/icons/pin-icons";
import { Menu, MenuContent, MenuItem, MenuTrigger } from "@/components/ui/menu";
import { useTripDraft } from "@/hooks/use-trip-draft";
import { useTripStore } from "@/providers/trip-store-provider";
import { useUserStore } from "@/providers/user-store-provider";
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

const TripDrawerMenu = ({ onEdit }: { onEdit: () => void }) => (
  <Menu>
    <MenuTrigger accessibilityLabel="Trip menu" className="size-11 items-center justify-center rounded-full bg-blue-500 active:bg-green-500">
      <PinMenuButton className="size-6 fill-none stroke-white" />
    </MenuTrigger>
    <MenuContent>
      <MenuItem icon={<PencilPinIcon className="size-6 fill-blue-500" />} label="Edit Trip" onPress={onEdit} />
      <MenuItem
        icon={<XIcon className="size-6 stroke-red-500" />}
        label="Close"
        onPress={() => tripDrawerRef.current?.snapToIndex(0)}
      />
    </MenuContent>
  </Menu>
);

/** Title, summary and menu; the name is editable until the trip is saved, or after Edit Trip. Like the web's TripContent. */
const TripHeader = ({ editing, isSaving, onEdit }: { editing: boolean; isSaving: boolean; onEdit: () => void }) => {
  const signedIn = useUserStore(({ userInfo }) => !!userInfo);
  const trip = useTripStore(({ currentTrip }) => currentTrip);
  const renameTrip = useTripStore((state) => state.renameTrip);

  return (
    <View className="border-b border-neutral-100 pb-4">
      <View className="flex-row items-center gap-3 px-5 pt-1">
        <View className="min-w-0 flex-1">
          {signedIn ? (
            <TripSelector />
          ) : (
            <Text numberOfLines={1} className="text-xl font-bold text-neutral-950">
              {trip.name.trim() || "My Trip"}
            </Text>
          )}
          <Text className="mt-0.5 text-sm font-medium text-neutral-500">{tripSummary(trip)}</Text>
        </View>
        <TripDrawerMenu onEdit={onEdit} />
      </View>
      {editing ? (
        <View className="px-5 pt-4">
          {/* gorhom's input keeps the sheet above the keyboard. */}
          <BottomSheetTextInput
            placeholder="Name your trip"
            accessibilityLabel="Trip name"
            value={trip.name}
            onChangeText={renameTrip}
            maxLength={255}
            editable={!isSaving}
            style={{ height: 40, borderRadius: 12, borderWidth: 1, borderColor: "#e5e5e5", paddingHorizontal: 12, fontSize: 16 }}
          />
        </View>
      ) : null}
    </View>
  );
};

/** The trip's stops in a sheet over the map. The map stays usable behind it. */
export const TripDrawer = () => {
  const insets = useSafeAreaInsets();
  const camera = useMapStore((state) => state.camera);
  const signedIn = useUserStore(({ userInfo }) => !!userInfo);
  const [isEditingTrip, setIsEditingTrip] = useState(false);
  const { trip, isDirty, isSaving, canSave, save, reset } = useTripDraft();
  const editing = !signedIn || !trip.publicId || isEditingTrip;
  const moveStop = useTripStore((state) => state.moveStop);
  const removeStop = useTripStore((state) => state.removeStop);
  const [drops, setDrops] = useState(0);
  const slotsByStop = new Map(trip.timeSlots.map((slot) => [slot.stopId, slot]));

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
        footerComponent={(props) => (
          <BottomSheetFooter {...props}>
            <EditorFooter
              isDirty={isDirty}
              isEditing={isEditingTrip}
              isSaving={isSaving}
              canSave={canSave}
              resetLabel="Restore"
              // A failed save keeps the editor open so the name can be fixed.
              onSave={() => void save().then((saved) => saved && setIsEditingTrip(false))}
              onReset={() => {
                reset();
                setIsEditingTrip(false);
              }}
            />
          </BottomSheetFooter>
        )}
      >
        <BottomSheetScrollView keyboardShouldPersistTaps="handled">
          <TripHeader editing={editing} isSaving={isSaving} onEdit={() => setIsEditingTrip(true)} />
          {trip.stops.length ? (
            <Sortable.Grid
              // Redraws from the store after each drop, so a move the store rejects snaps back.
              key={drops}
              data={trip.stops}
              keyExtractor={(stop) => stop.clientId}
              // Drags start only from a row's grip, right away, so they claim the touch before the sheet's own pan.
              customHandle
              dragActivationDelay={0}
              overDrag="vertical"
              onDragEnd={({ fromIndex, toIndex }) => {
                if (fromIndex !== toIndex) moveStop(fromIndex, toIndex);
                setDrops((count) => count + 1);
              }}
              renderItem={({ item, index }) => (
                <TripStopItem
                  stop={item}
                  index={index}
                  isLast={index === trip.stops.length - 1}
                  editing={editing}
                  // Like the web: nothing moves while saving, and a reserved stop holds its place.
                  handle={isSaving ? "non-draggable" : slotsByStop.get(stopId(item))?.locked ? "fixed-order" : "draggable"}
                  actions={actions}
                />
              )}
            />
          ) : (
            <Text className="px-5 pt-3 text-sm text-neutral-500">Tap a place on the map to add it to this trip.</Text>
          )}
        </BottomSheetScrollView>
      </BottomSheet>
    </View>
  );
};
