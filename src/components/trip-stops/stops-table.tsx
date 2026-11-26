import { cn } from "cn";
import { router } from "expo-router";
import { useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { flyTo, useMapStore } from "@/components/map/map-store";
import { EditorFooter } from "@/components/ui/editor-footer";
import { badge } from "@/components/ui/button-styles";
import { CaretDownIcon } from "@/components/ui/icons/caret-icons";
import { CloudCheckIcon } from "@/components/ui/icons/planner-icons";
import { type StopDetailsRow, useStopDetails } from "@/hooks/use-stop-details";
import type { StopDetails } from "@/types/trip-api";
import { StopDetailField } from "./stop-detail-fields";
import { chip, reservationLabel, reservationTone } from "./styles";

// The web's columns, minus the stop itself, in the same order.
const DETAIL_FIELDS: [keyof StopDetails, string][] = [
  ["category", "Category"],
  ["type", "Type / cuisine"],
  ["details", "Details / extra"],
  ["notes", "Notes"],
  ["url", "Website"],
  ["reservations", "Reservation"],
  ["price", "Price / person"],
];

const StopSummary = ({ stop, count }: Pick<StopDetailsRow, "count"> & { stop: StopDetailsRow["place"] }) => (
  <View className="min-w-0 flex-1">
    <View className="flex-row flex-wrap items-center gap-x-2 gap-y-1">
      <Text className="text-base font-bold text-neutral-900">{stop.name}</Text>
      {count > 1 ? (
        <Text accessibilityLabel={`${count} stops in this trip are at this place`} className={cn(badge, "px-2 py-0.5 text-xs")}>
          ×{count}
        </Text>
      ) : null}
    </View>
    {stop.streetAddress || stop.areaAddress ? (
      <Text className="mt-1 text-sm text-neutral-500">{stop.streetAddress || stop.areaAddress}</Text>
    ) : null}
  </View>
);

/** Type and reservation at a glance, on collapsed cards. */
const RowChips = ({ details }: { details: StopDetails }) => {
  const reservation = details.reservations ?? "";
  return (
    <View className="mt-3 flex-row flex-wrap gap-2">
      {details.type ? <Text className={cn(chip, "overflow-hidden bg-neutral-100 text-neutral-600")}>{details.type}</Text> : null}
      <Text className={cn(chip, "overflow-hidden", reservationTone[reservation])}>{reservationLabel[reservation]}</Text>
    </View>
  );
};

/** The web's stops page on phones: one card per place, opened to edit its details. */
export const StopsTable = () => {
  const { trip, rows, edit, isDirty, isSaving, canSave, save, reset } = useStopDetails();
  const [openKeys, setOpenKeys] = useState<string[]>([]);

  const toggle = (key: string) =>
    setOpenKeys((keys) => (keys.includes(key) ? keys.filter((open) => open !== key) : [...keys, key]));

  const camera = useMapStore((state) => state.camera);
  const viewOnMap = ({ coordinates }: StopDetailsRow["place"]) => {
    router.dismissTo("/");
    flyTo(camera, coordinates);
  };

  return (
    <View accessibilityLabel="Trip stop details" className="flex-1 bg-white">
      <View className="flex-row flex-wrap items-center gap-3 px-4 pt-5 pb-4">
        <Text className="text-3xl font-bold text-neutral-900">Stops</Text>
        <Text className={badge}>{rows.length} unique</Text>
        {canSave && !isDirty && !isSaving ? (
          <View className="ml-auto flex-row items-center gap-2">
            <CloudCheckIcon className="size-5 stroke-emerald-500" />
            <Text className="text-sm text-neutral-500">Saved</Text>
          </View>
        ) : null}
      </View>

      {trip.stops.length ? (
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerClassName="gap-3 px-4 pb-4">
          {rows.map((row) => {
            const open = openKeys.includes(row.key);
            return (
              <View
                key={row.key}
                className={cn("overflow-hidden rounded-3xl border bg-white", open ? "border-blue-200" : "border-neutral-200")}
              >
                <Pressable
                  accessibilityRole="button"
                  accessibilityState={{ expanded: open }}
                  onPress={() => toggle(row.key)}
                  className="flex-row items-start gap-3 px-5 py-4"
                >
                  <View className="min-w-0 flex-1">
                    <StopSummary stop={row.place} count={row.count} />
                    {open ? null : <RowChips details={row.details} />}
                  </View>
                  <View className={cn("size-10 items-center justify-center rounded-full", open && "bg-blue-50")}>
                    <CaretDownIcon
                      className={cn("size-5 fill-none", open ? "rotate-180 stroke-blue-500" : "stroke-neutral-500")}
                    />
                  </View>
                </Pressable>
                {open ? (
                  <View className="gap-5 border-t border-neutral-100 px-5 pt-4 pb-5">
                    {DETAIL_FIELDS.map(([field, label]) => (
                      <StopDetailField
                        key={field}
                        field={field}
                        label={label}
                        details={row.details}
                        // TODO: Hint that new places get details after the trip is saved.
                        disabled={isSaving || !row.editable}
                        onChange={(patch) => edit(row, patch)}
                      />
                    ))}
                    <Pressable onPress={() => viewOnMap(row.place)}>
                      <Text className="text-sm font-semibold text-blue-600">View on map</Text>
                    </Pressable>
                  </View>
                ) : null}
              </View>
            );
          })}
        </ScrollView>
      ) : (
        <View className="flex-1 items-center justify-center gap-3 p-8">
          <Text className="text-center font-medium text-neutral-900">Your next trip starts with a place.</Text>
          <Text className="max-w-sm text-center text-sm text-neutral-500">
            Add stops from the map, or choose a saved trip from the trip drawer.
          </Text>
          <Pressable onPress={() => router.dismissTo("/")} className="mt-2 min-h-10 justify-center rounded-full bg-blue-500 px-5">
            <Text className="text-sm font-semibold text-white">Explore the map</Text>
          </Pressable>
        </View>
      )}

      <EditorFooter
        isDirty={isDirty}
        isEditing={openKeys.length > 0}
        isSaving={isSaving}
        canSave={canSave}
        onSave={() => void save().then(() => setOpenKeys([]))}
        onReset={() => {
          reset();
          setOpenKeys([]);
        }}
      />
    </View>
  );
};
