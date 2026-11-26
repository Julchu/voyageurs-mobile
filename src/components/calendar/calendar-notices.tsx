import { Pressable, Text, View } from "react-native";
import type { TimeSlot } from "@/types/trip-api";
import { timeLabel } from "@/utils/trip-time";

export const NoDatesState = () => (
  <View className="items-center gap-2 p-6">
    <View className="mb-2 size-12 items-center justify-center rounded-2xl bg-blue-50">
      <Text className="text-xl">📅</Text>
    </View>
    <Text className="text-sm font-medium text-neutral-900">Give your trip a little time.</Text>
    <Text className="max-w-sm text-center text-xs leading-relaxed text-neutral-500">
      Choose a start and end date to begin planning. You can edit each stop’s weekly open hours anytime.
    </Text>
  </View>
);

type OutsideDatesNoticeProps = {
  slots: TimeSlot[];
  nameOf: (stopId: string) => string;
  disabled: boolean;
  onRemove: (slot: TimeSlot) => void;
};

export const OutsideDatesNotice = ({ slots, nameOf, disabled, onRemove }: OutsideDatesNoticeProps) => (
  <View className="rounded-2xl border border-amber-100 bg-amber-50 px-4 py-3">
    <Text className="mb-2 text-xs text-amber-800">Time slots outside the selected dates</Text>
    {slots.map((slot) => (
      <View key={slot.id} className="flex-row items-center justify-between gap-2 py-1">
        <Text className="flex-1 text-xs text-amber-900">
          {nameOf(slot.stopId)} · {slot.date} · {timeLabel(slot.startMinute)}
        </Text>
        <Pressable disabled={disabled} onPress={() => onRemove(slot)}>
          <Text className="text-xs text-amber-900 underline">Remove time slot</Text>
        </Pressable>
      </View>
    ))}
  </View>
);
