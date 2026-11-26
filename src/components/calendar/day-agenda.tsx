import { cn } from "cn";
import { Pressable, Text, View } from "react-native";
import { sectionLabel } from "@/components/ui/button-styles";
import { compareSlots, dateLabel, parseDate, timeLabel, weekdays } from "@/utils/trip-time";
import type { SlotSchedule } from "./use-slot-schedule";

type Props = {
  schedule: SlotSchedule;
  selectedId?: string;
  disabled: boolean;
  onSelect: (id: string) => void;
};

/** Each trip day with its time slots in order. The phone stand-in for the web's week grid. */
export const DayAgenda = ({ schedule, selectedId, disabled, onSelect }: Props) => {
  const sorted = [...schedule.slots].sort(compareSlots);

  return (
    <View className="gap-4">
      {schedule.dates.map((date) => {
        const slots = sorted.filter((slot) => slot.date === date);
        return (
          <View key={date} className="gap-2">
            <Text className={sectionLabel}>
              {weekdays[parseDate(date).getUTCDay()]} · {dateLabel(date, false)}
            </Text>
            {slots.length ? (
              slots.map((slot) => (
                <Pressable
                  key={slot.id}
                  disabled={disabled}
                  onPress={() => onSelect(slot.stopId)}
                  className={cn(
                    "flex-row items-center gap-3 rounded-2xl border px-4 py-3",
                    slot.stopId === selectedId ? "border-blue-300 bg-blue-50" : "border-neutral-100 bg-white",
                    !schedule.isValid(slot) && "border-amber-300 bg-amber-50",
                  )}
                >
                  <Text className="w-28 text-sm font-semibold text-blue-500">
                    {timeLabel(slot.startMinute)}–{timeLabel(slot.endMinute)}
                  </Text>
                  <Text numberOfLines={1} className="flex-1 text-sm text-neutral-900">
                    {schedule.nameOf(slot.stopId)}
                  </Text>
                  {slot.locked ? <Text className="text-xs text-neutral-500">Reserved</Text> : null}
                </Pressable>
              ))
            ) : (
              <Text className="text-sm text-neutral-400">Nothing planned.</Text>
            )}
          </View>
        );
      })}
    </View>
  );
};
