import DateTimePicker, { DateTimePickerAndroid } from "@react-native-community/datetimepicker";
import { cn } from "cn";
import { Platform, Pressable, Text } from "react-native";
import { atMinute, dateLabel, dayOf, SLOT_MINUTES, timeLabel } from "@/utils/trip-time";

// Trip dates and minutes are UTC wall-clock values, like the web, so the pickers run in UTC too.
const TIME_DATE = "2000-01-02";
const minuteOf = (date: Date) =>
  Math.round((date.getUTCHours() * 60 + date.getUTCMinutes()) / SLOT_MINUTES) * SLOT_MINUTES;

type Props = {
  label: string;
  disabled?: boolean;
} & (
  | { mode: "date"; value: string; min?: string; max?: string; onChange: (date: string) => void }
  | { mode: "time"; value: number; min?: never; max?: never; onChange: (minute: number) => void }
);

/** A native date or time picker: iOS's compact button, Android's dialog. Times snap to the half hour. */
export const PickerField = (props: Props) => {
  const { label, disabled, mode } = props;
  const value = props.mode === "date" ? atMinute(props.value, 0) : atMinute(TIME_DATE, props.value);
  const range = {
    minimumDate: props.min ? atMinute(props.min, 0) : undefined,
    maximumDate: props.max ? atMinute(props.max, 0) : undefined,
  };
  const change = (date: Date) =>
    props.mode === "date" ? props.onChange(dayOf(date)) : props.onChange(minuteOf(date));

  if (Platform.OS === "ios")
    return (
      <DateTimePicker
        accessibilityLabel={label}
        mode={mode}
        display="compact"
        value={value}
        {...range}
        disabled={disabled}
        minuteInterval={SLOT_MINUTES}
        timeZoneName="UTC"
        onChange={(_, date) => date && change(date)}
      />
    );

  return (
    <Pressable
      accessibilityLabel={label}
      disabled={disabled}
      onPress={() =>
        DateTimePickerAndroid.open({
          mode,
          value,
          ...range,
          timeZoneName: "UTC",
          onChange: (event, date) => event.type === "set" && date && change(date),
        })
      }
      className={cn("rounded-lg bg-neutral-100 px-3 py-1.5", disabled && "opacity-50")}
    >
      <Text className="text-base text-neutral-900">
        {props.mode === "date" ? dateLabel(props.value) : timeLabel(props.value)}
      </Text>
    </Pressable>
  );
};
