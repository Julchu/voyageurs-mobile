// Must load before the shared stores.
import "../polyfills";
import "../global.css";
import { PortalHost } from "@rn-primitives/portal";
import { Stack } from "expo-router";
import { Fragment } from "react";
import { Platform } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { FullWindowOverlay } from "react-native-screens";
import { TripStoreProvider } from "@/providers/trip-store-provider";

// On iOS, menus open in their own window so the bottom sheet's gestures can't swallow taps outside them.
const MenuWindow = Platform.OS === "ios" ? FullWindowOverlay : Fragment;

// TODO: sign in, then pass the user's saved trips here.
export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <TripStoreProvider trips={[]} tripsServerLoaded={false}>
        <Stack screenOptions={{ headerShown: false }} />
        <MenuWindow>
          <PortalHost />
        </MenuWindow>
      </TripStoreProvider>
    </GestureHandlerRootView>
  );
}
