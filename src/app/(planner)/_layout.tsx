import { router, Slot } from "expo-router";
import { Pressable, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { HEADER_HEIGHT } from "@/components/header/header";

/** Planner pages open as a card over the map, under the header, like the web. Tapping outside the card goes back to the map. */
export default function PlannerLayout() {
  const insets = useSafeAreaInsets();

  return (
    <View className="flex-1">
      <Pressable
        accessibilityLabel="Back to map"
        onPress={() => router.dismissTo("/")}
        className="absolute inset-0"
      />
      <View
        className="absolute inset-x-4 overflow-hidden rounded-3xl bg-white shadow-xl shadow-neutral-900/10"
        style={{ top: insets.top + HEADER_HEIGHT, bottom: insets.bottom + 16 }}
      >
        <Slot />
      </View>
    </View>
  );
}
