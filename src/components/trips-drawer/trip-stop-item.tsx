import { Pressable, Text, View } from "react-native";
import type { TripStopDraft } from "@/types/trip-draft";

type TripStopItemProps = {
  stop: TripStopDraft;
  index: number;
  onPress: () => void;
  onRemove: () => void;
};

// TODO: port the web's SVG icons with react-native-svg.
export const TripStopItem = ({ stop, index, onPress, onRemove }: TripStopItemProps) => (
  <View className="flex-row items-center gap-2 px-3 py-2">
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`Show ${stop.name} on the map`}
      className="min-w-0 flex-1 flex-row items-center gap-3 rounded-2xl px-1.5 py-1 active:bg-neutral-50"
    >
      <View className="size-8 items-center justify-center rounded-full bg-blue-500">
        <Text className="text-sm font-semibold text-white">{index + 1}</Text>
      </View>
      <View className="min-w-0 flex-1">
        <Text numberOfLines={1} className="font-semibold text-neutral-950">
          {stop.name}
        </Text>
        <Text numberOfLines={1} className="text-sm text-neutral-500 capitalize">
          {stop.streetAddress || stop.category.replaceAll("_", " ") || "No address"}
        </Text>
      </View>
    </Pressable>
    <Pressable
      onPress={onRemove}
      hitSlop={8}
      accessibilityRole="button"
      accessibilityLabel={`Remove ${stop.name}`}
      className="size-9 items-center justify-center rounded-full active:bg-red-50"
    >
      <Text className="text-base text-red-500">✕</Text>
    </Pressable>
  </View>
);
