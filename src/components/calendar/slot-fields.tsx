import { cn } from "cn";
import { useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { XIcon } from "@/components/ui/icons/close-icons";
import type { TimeSlot } from "@/types/trip-api";
import { dateLabel, SLOT_MINUTES, weekdays, parseDate } from "@/utils/trip-time";
import type { SlotTime } from "./calendar-time";
import { PickerField } from "./picker-field";

type Props = {
  stopName: string;
  slot?: TimeSlot;
  dates: string[];
  disabled: boolean;
  /** False for times that overlap another stop, are closed, or are outside the trip. */
  fits: (time: SlotTime) => boolean;
  onPlace: (time: SlotTime) => void;
  onReserve: () => void;
  onRemove: (slot: TimeSlot) => void;
  onClose: () => void;
};

/** The selected stop's day and time. Picking either places the stop right away, like the web. */
export const SlotFields = ({ stopName, slot, dates, disabled, fits, onPlace, onReserve, onRemove, onClose }: Props) => {
  const fromSlot = (): SlotTime => ({
    date: slot?.date ?? dates[0],
    startMinute: slot?.startMinute ?? 540,
    endMinute: slot?.endMinute ?? 570,
  });
  const [time, setTime] = useState(fromSlot);
  // Follow changes made elsewhere, like a reset.
  const slotKey = slot && `${slot.date}/${slot.startMinute}/${slot.endMinute}`;
  const [seenKey, setSeenKey] = useState(slotKey);
  if (slotKey !== seenKey) {
    setSeenKey(slotKey);
    setTime(fromSlot());
  }
  const invalid = time.endMinute <= time.startMinute;
  const locked = disabled || !!slot?.locked;
  // TODO: Add styled feedback for unavailable times and rejected placements.
  const change = (next: SlotTime) => {
    setTime(next);
    if (next.endMinute > next.startMinute) onPlace(next);
  };

  return (
    <View className="gap-3 rounded-3xl border border-blue-200 bg-blue-50/40 p-4">
      <View className="flex-row items-center gap-2">
        <Text numberOfLines={1} className="flex-1 text-base font-bold text-neutral-900">
          {slot ? "Move" : "Schedule"} {stopName}
        </Text>
        <Pressable accessibilityLabel="Stop placing" hitSlop={8} onPress={onClose} className="size-8 items-center justify-center rounded-full active:bg-neutral-100">
          <XIcon className="size-5 stroke-neutral-500" />
        </Pressable>
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerClassName="gap-2">
        {dates.map((date) => {
          const picked = date === time.date;
          const blocked = locked || (!invalid && !fits({ ...time, date }));
          return (
            <Pressable
              key={date}
              accessibilityRole="radio"
              accessibilityState={{ checked: picked, disabled: blocked }}
              disabled={blocked}
              onPress={() => change({ ...time, date })}
              className={cn(
                "items-center rounded-2xl px-3 py-2",
                picked ? "bg-blue-500" : "border border-neutral-200 bg-white",
                blocked && !picked && "opacity-40",
              )}
            >
              <Text className={cn("text-xs", picked ? "text-white" : "text-neutral-500")}>
                {weekdays[parseDate(date).getUTCDay()].slice(0, 3)}
              </Text>
              <Text className={cn("text-sm font-semibold", picked ? "text-white" : "text-neutral-900")}>
                {dateLabel(date, false)}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      <View className="flex-row items-center gap-2">
        <PickerField
          mode="time"
          label="Start time"
          value={time.startMinute}
          disabled={locked}
          // Keeps the slot's length when the start moves.
          onChange={(startMinute) =>
            change({ ...time, startMinute, endMinute: startMinute + Math.max(time.endMinute - time.startMinute, SLOT_MINUTES) })
          }
        />
        <Text className="text-neutral-500">–</Text>
        <PickerField mode="time" label="End time" value={time.endMinute} disabled={locked} onChange={(endMinute) => change({ ...time, endMinute })} />
      </View>

      {slot ? (
        <View className="flex-row gap-3">
          <Pressable
            disabled={disabled}
            onPress={onReserve}
            className="min-h-10 flex-1 items-center justify-center rounded-full border border-neutral-200 bg-white active:bg-neutral-50"
          >
            <Text className="text-sm font-semibold text-neutral-800">{slot.locked ? "Unreserve" : "Reserve"}</Text>
          </Pressable>
          <Pressable
            disabled={disabled || slot.locked}
            onPress={() => onRemove(slot)}
            className={cn("min-h-10 flex-1 items-center justify-center rounded-full bg-red-50 active:bg-red-100", slot.locked && "opacity-50")}
          >
            <Text className="text-sm font-semibold text-red-600">Remove time</Text>
          </Pressable>
        </View>
      ) : null}
    </View>
  );
};
