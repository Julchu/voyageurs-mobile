import { Pressable, Text, View } from "react-native";
import { CalendarIcon } from "@/components/ui/icons/planner-icons";
import { dayOf } from "@/utils/trip-time";
import { PickerField } from "./picker-field";

type Props = {
  startDate: string | null;
  endDate: string | null;
  disabled: boolean;
  onChange: (startDate: string | null, endDate: string | null) => void;
};

/** The trip's first and last day. The end can't be before the start. */
export const TripDateRange = ({ startDate, endDate, disabled, onChange }: Props) => {
  if (!startDate || !endDate)
    return (
      <Pressable
        disabled={disabled}
        onPress={() => {
          // The user's local day, written as a trip date (trip dates are UTC wall-clock).
          const now = new Date();
          const today = dayOf(new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())));
          onChange(startDate ?? today, endDate ?? startDate ?? today);
        }}
        className="min-h-10 flex-row items-center justify-center gap-2 rounded-full border border-neutral-200 px-5 active:bg-neutral-50"
      >
        <CalendarIcon className="size-5 stroke-neutral-800" />
        <Text className="text-sm font-semibold text-neutral-800">Choose trip dates</Text>
      </Pressable>
    );

  return (
    <View className="flex-row flex-wrap items-center gap-2">
      <CalendarIcon className="size-5 stroke-neutral-500" />
      <PickerField
        mode="date"
        label="Trip start"
        value={startDate}
        disabled={disabled}
        onChange={(start) => onChange(start, start > endDate ? start : endDate)}
      />
      <Text className="text-neutral-500">–</Text>
      <PickerField mode="date" label="Trip end" value={endDate} min={startDate} disabled={disabled} onChange={(end) => onChange(startDate, end)} />
      <Pressable disabled={disabled} onPress={() => onChange(null, null)} className="ml-auto">
        <Text className="text-sm font-medium text-red-600">Clear</Text>
      </Pressable>
    </View>
  );
};
