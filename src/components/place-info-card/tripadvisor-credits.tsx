import { Linking, Pressable, Text, View } from "react-native";
import type { PlacePhoto } from "@/types/place";

/**
 * Required Tripadvisor attribution for a displayed photo: the author plus a link back to the location page.
 * TODO: replace the text mark with the official logo asset from Tripadvisor's partner brand guidelines before shipping.
 */
export const TripadvisorPhotoCredits = ({
  photo,
  tripadvisorUrl,
}: {
  photo: PlacePhoto;
  tripadvisorUrl?: string;
}) => {
  if (photo.provider !== "tripadvisor" || !tripadvisorUrl) return null;

  return (
    <View className="absolute inset-x-0 bottom-0 flex-row items-center gap-2 bg-black/45 px-5 py-1">
      {photo.author ? (
        <Text numberOfLines={1} className="shrink text-xs text-white">
          Photo: {photo.author}
        </Text>
      ) : null}
      <Pressable accessibilityRole="link" onPress={() => Linking.openURL(tripadvisorUrl)} className="ml-auto">
        <Text className="text-xs font-semibold text-white">View on Tripadvisor</Text>
      </Pressable>
    </View>
  );
};
