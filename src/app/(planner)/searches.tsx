import { router } from "expo-router";
import { Pressable, ScrollView, Text, View } from "react-native";
import { flyTo, useMapStore } from "@/components/map/map-store";
import { useSearches } from "@/hooks/use-searches";
import { useSearchStore } from "@/providers/search-store-provider";
import { useUserStore } from "@/providers/user-store-provider";
import type { PlaceSearch } from "@/types/place";

/** The search log, newest first. Tap one to see it on the map. */
export default function SearchesPage() {
  const userInfo = useUserStore(({ userInfo }) => userInfo);
  const { searches } = useSearches();
  const searchesLoadState = useSearchStore(({ searchesLoadState }) => searchesLoadState);
  const camera = useMapStore((state) => state.camera);

  const viewOnMap = ({ coordinates }: PlaceSearch) => {
    router.dismissTo("/");
    flyTo(camera, coordinates);
  };

  return (
    <ScrollView contentContainerClassName="gap-4 p-4">
      <Text className="text-lg font-medium tracking-widest text-neutral-950">Searches</Text>
      {!userInfo ? (
        <Text className="text-sm text-neutral-500">
          Sign in to keep this log on your account. Until then it stays on this device.
        </Text>
      ) : null}
      {searchesLoadState === "loading" ? <Text className="text-sm text-neutral-500">Loading searches</Text> : null}
      {searchesLoadState === "error" ? <Text className="text-sm text-red-600">Searches could not be loaded.</Text> : null}
      {searches.length === 0 && searchesLoadState === "loaded" ? (
        <Text className="text-sm text-neutral-500">Search an address on the map and it will show up here.</Text>
      ) : null}
      <View className="gap-3">
        {searches.map((search) => (
          <Pressable
            key={search.publicId ?? search.clientId}
            onPress={() => viewOnMap(search)}
            className="rounded-md border border-neutral-200 bg-white p-4 active:bg-neutral-50"
          >
            <Text className="text-sm font-medium text-neutral-950">{search.name}</Text>
            <Text className="text-sm text-neutral-500 capitalize">{search.streetAddress || search.query}</Text>
            <Text className="text-xs text-neutral-400">
              {search.query} · {new Date(search.searchedAt).toLocaleString()}
            </Text>
          </Pressable>
        ))}
      </View>
    </ScrollView>
  );
}
