import { cn } from "cn";
import { Pressable, Text, View } from "react-native";
import { stopNumber } from "@/components/ui/button-styles";
import { ClockIcon, CopyIcon } from "@/components/ui/icons/planner-icons";
import type { TripStopDraft } from "@/types/trip-draft";
import { dateLabel, timeLabel } from "@/utils/trip-time";
import { stopId } from "@/utils/trip-stop";
import type { SlotSchedule } from "./use-slot-schedule";

type Props = {
  schedule: SlotSchedule;
  selectedId?: string;
  disabled: boolean;
  onSelect: (id: string) => void;
  onEditHours: (id: string) => void;
  onDuplicate: (stop: TripStopDraft) => void;
};

/** The trip's stops in order. Tap one to schedule it. */
export const CalendarStopList = ({ schedule, selectedId, disabled, onSelect, onEditHours, onDuplicate }: Props) => (
  <View className="gap-1">
    {schedule.stops.map((stop, index) => {
      const id = stopId(stop);
      const slot = schedule.slotsByStop.get(id);
      const selected = id === selectedId;
      return (
        <View key={stop.clientId} className={cn("flex-row items-center gap-2 rounded-2xl px-2 py-2", selected && "bg-blue-50")}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Schedule ${stop.name}`}
            disabled={disabled || !schedule.dates.length}
            onPress={() => onSelect(id)}
            className="min-w-0 flex-1 flex-row items-center gap-3"
          >
            <View className={cn(stopNumber(!!slot), "size-8")}>
              <Text className={cn("text-sm font-semibold", slot ? "text-white" : "text-neutral-400")}>{index + 1}</Text>
            </View>
            <View className="min-w-0 flex-1">
              <Text numberOfLines={1} className="font-semibold text-neutral-950">
                {stop.name}
              </Text>
              <Text className={cn("text-sm", slot ? "font-semibold text-blue-500" : "text-neutral-400")}>
                {slot
                  ? `${dateLabel(slot.date, false)} · ${timeLabel(slot.startMinute)}–${timeLabel(slot.endMinute)}${slot.locked ? " · Reserved" : ""}`
                  : "Not scheduled"}
              </Text>
            </View>
          </Pressable>
          <Pressable
            accessibilityLabel={`Duplicate ${stop.name}`}
            disabled={disabled}
            hitSlop={4}
            onPress={() => onDuplicate(stop)}
            className="size-9 items-center justify-center rounded-full active:bg-neutral-100"
          >
            <CopyIcon className="size-5 stroke-neutral-500" />
          </Pressable>
          <Pressable
            accessibilityLabel={`Open hours for ${stop.name}`}
            hitSlop={4}
            onPress={() => onEditHours(id)}
            className="size-9 items-center justify-center rounded-full active:bg-neutral-100"
          >
            <ClockIcon className={cn("size-5", stop.availability.length ? "stroke-blue-500" : "stroke-neutral-500")} />
          </Pressable>
        </View>
      );
    })}
  </View>
);
