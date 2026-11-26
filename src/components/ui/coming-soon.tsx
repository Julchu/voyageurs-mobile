import { router } from "expo-router";
import { Pressable, Text, View } from "react-native";

/** Placeholder for planner pages that aren't ported yet. */
export const ComingSoon = ({ title }: { title: string }) => (
  <View className="flex-1 items-center justify-center gap-3 p-8">
    <Text className="text-center font-medium text-neutral-950">{title} is on its way.</Text>
    <Pressable
      onPress={() => router.dismissTo("/")}
      className="rounded-lg bg-blue-500 px-4 py-2 active:bg-blue-600"
    >
      <Text className="text-sm text-white">Back to the map</Text>
    </Pressable>
  </View>
);
