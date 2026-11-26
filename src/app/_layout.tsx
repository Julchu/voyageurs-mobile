// Must load before the shared stores.
import "../polyfills";
import "../global.css";
import { PortalHost } from "@rn-primitives/portal";
import { Stack } from "expo-router";
import { Fragment } from "react";
import { Platform } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { FullWindowOverlay } from "react-native-screens";
import { Header } from "@/components/header/header";
import { MapStoreProvider } from "@/components/map/map-store";
import { SearchStoreProvider } from "@/providers/search-store-provider";
import { StopDetailsStoreProvider } from "@/providers/stop-details-store-provider";
import { TripStoreProvider } from "@/providers/trip-store-provider";
import { UserStoreProvider } from "@/providers/user-store-provider";

// On iOS, menus open in their own window so the bottom sheet's gestures can't swallow taps outside them.
const MenuWindow = Platform.OS === "ios" ? FullWindowOverlay : Fragment;

// TODO: sign in, then pass the user and their saved trips and searches here.
export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <UserStoreProvider userInfo={null}>
        <SearchStoreProvider searches={[]} searchesServerLoaded={false}>
          <TripStoreProvider trips={[]} tripsServerLoaded={false}>
            <StopDetailsStoreProvider>
              {/* App-wide so planner pages can move the map that stays mounted under them. */}
              <MapStoreProvider>
                {/* The map stays mounted under the planner card. A contained modal keeps the header drawn above it.
            Singular: switching planner pages reuses the one card instead of stacking another. */}
                <Stack screenOptions={{ headerShown: false }}>
                  <Stack.Screen
                    name="(planner)"
                    dangerouslySingular
                    options={{
                      presentation: "containedTransparentModal",
                      animation: "fade",
                    }}
                  />
                </Stack>
                <Header />
                <MenuWindow>
                  <PortalHost />
                </MenuWindow>
              </MapStoreProvider>
            </StopDetailsStoreProvider>
          </TripStoreProvider>
        </SearchStoreProvider>
      </UserStoreProvider>
    </GestureHandlerRootView>
  );
}
