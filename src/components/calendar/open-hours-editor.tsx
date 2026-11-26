import { cn } from "cn";
import { Pressable, Text, View } from "react-native";
import { badge } from "@/components/ui/button-styles";
import { XIcon } from "@/components/ui/icons/close-icons";
import { ArrowLeftIcon, InfoIcon, PinIcon } from "@/components/ui/icons/planner-icons";
import { useTripStore } from "@/providers/trip-store-provider";
import type { AvailabilityWindow } from "@/types/trip-api";
import type { TripStopDraft } from "@/types/trip-draft";
import { stopId } from "@/utils/trip-stop";
import { weekdays } from "@/utils/trip-time";
import { toBlocks, toWindows } from "./open-hours";
import { PickerField } from "./picker-field";

const NEW_HOURS = { startMinute: 540, endMinute: 1020 };

type Props = { stop: TripStopDraft; disabled: boolean; onBack: () => void };

/** Weekly open hours for one stop's place: a list of times per weekday, instead of the web's drag grid. */
export const OpenHoursEditor = ({ stop, disabled, onBack }: Props) => {
  const setOpenHours = useTripStore((state) => state.setOpenHours);
  const windows = stop.availability;
  // Round-tripping through blocks sorts the windows and joins overlaps, like the web grid.
  const save = (next: AvailabilityWindow[]) => setOpenHours(stopId(stop), toWindows(toBlocks(next)));
  const replace = (old: AvailabilityWindow, next: AvailabilityWindow) =>
    save(windows.map((window) => (window === old ? next : window)));

  return (
    <View className="gap-4">
      <View className="flex-row flex-wrap items-center gap-3">
        <Pressable onPress={onBack} className="min-h-10 flex-row items-center gap-2 rounded-full border border-neutral-200 px-4 active:bg-neutral-50">
          <ArrowLeftIcon className="size-4 stroke-neutral-800" />
          <Text className="text-sm font-semibold text-neutral-800">Calendar</Text>
        </Pressable>
        <View className={cn(badge, "flex-row")}>
          <PinIcon className="size-4 stroke-blue-600" />
          <Text numberOfLines={1} className="shrink text-sm font-semibold text-blue-600">
            {stop.name}
          </Text>
        </View>
      </View>
      <Text className="text-2xl font-bold text-neutral-900">Open hours</Text>
      <View className="flex-row items-center gap-2">
        <InfoIcon className="size-4 stroke-neutral-500" />
        <Text className="flex-1 text-sm text-neutral-500">No hours = open anytime</Text>
        {windows.length ? (
          <Pressable disabled={disabled} onPress={() => save([])}>
            <Text className="text-sm font-medium text-red-600">Clear all</Text>
          </Pressable>
        ) : null}
      </View>

      {weekdays.map((name, day) => (
        <View key={name} className="gap-2 border-t border-neutral-100 pt-3">
          <View className="flex-row items-center justify-between">
            <Text className="font-semibold text-neutral-900">{name}</Text>
            <Pressable disabled={disabled} onPress={() => save([...windows, { day, ...NEW_HOURS }])}>
              <Text className="text-sm font-medium text-blue-600">+ Add hours</Text>
            </Pressable>
          </View>
          {windows
            .filter((window) => window.day === day)
            .map((window) => (
              <View key={`${window.startMinute}-${window.endMinute}`} className="flex-row items-center gap-2">
                <PickerField
                  mode="time"
                  label={`${name} opens`}
                  value={window.startMinute}
                  disabled={disabled}
                  onChange={(startMinute) => startMinute < window.endMinute && replace(window, { ...window, startMinute })}
                />
                <Text className="text-neutral-500">–</Text>
                <PickerField
                  mode="time"
                  label={`${name} closes`}
                  value={window.endMinute}
                  disabled={disabled}
                  onChange={(endMinute) => endMinute > window.startMinute && replace(window, { ...window, endMinute })}
                />
                <Pressable
                  accessibilityLabel={`Remove ${name} hours`}
                  disabled={disabled}
                  hitSlop={8}
                  onPress={() => save(windows.filter((item) => item !== window))}
                  className="ml-auto size-8 items-center justify-center rounded-full active:bg-red-50"
                >
                  <XIcon className="size-4 stroke-red-500" />
                </Pressable>
              </View>
            ))}
        </View>
      ))}
    </View>
  );
};
