// Must load before the shared stores.
import "../polyfills";
import "../global.css";
import { Stack } from "expo-router";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { TripStoreProvider } from "@/providers/trip-store-provider";

// TODO: sign in, then pass the user's saved trips here.
export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <TripStoreProvider trips={[]} tripsServerLoaded={false}>
        <Stack screenOptions={{ headerShown: false }} />
      </TripStoreProvider>
    </GestureHandlerRootView>
  );
}
