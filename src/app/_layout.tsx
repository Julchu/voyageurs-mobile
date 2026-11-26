// Must load before the shared stores.
import "../polyfills";
import "../global.css";
import { PortalHost } from "@rn-primitives/portal";
import { Stack } from "expo-router";
import { Fragment, useEffect } from "react";
import { Platform, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { FullWindowOverlay } from "react-native-screens";
import { useSession } from "@/auth/session";
import { Header } from "@/components/header/header";
import { MapStoreProvider } from "@/components/map/map-store";
import { SearchStoreProvider } from "@/providers/search-store-provider";
import { StopDetailsStoreProvider } from "@/providers/stop-details-store-provider";
import { TripStoreProvider } from "@/providers/trip-store-provider";
import { UserStoreProvider } from "@/providers/user-store-provider";

// On iOS, menus open in their own window so the bottom sheet's gestures can't swallow taps outside them.
const MenuWindow = Platform.OS === "ios" ? FullWindowOverlay : Fragment;

export default function RootLayout() {
  const { status, user, trips, searches, load } = useSession();

  useEffect(() => {
    void load();
  }, [load]);

  // Brief: reading the Keychain, then the user's data when signed in (5s timeout).
  if (status === "loading") return <View className="flex-1 bg-gray-100" />;

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      {/* Signing in or out remounts every store from the session, like the web's full page load after login. */}
      <UserStoreProvider key={user?.publicId ?? "signed-out"} userInfo={user}>
        <SearchStoreProvider searches={searches} searchesServerLoaded={!!user}>
          <TripStoreProvider trips={trips} tripsServerLoaded={!!user}>
            <StopDetailsStoreProvider>
              {/* App-wide so planner pages can move the map that stays mounted under them. */}
              <MapStoreProvider>
                {/* The map stays mounted under the planner card. A contained modal keeps the header drawn above it.
                    Singular: switching planner pages reuses the one card instead of stacking another. */}
                <Stack screenOptions={{ headerShown: false }}>
                  <Stack.Screen
                    name="(planner)"
                    dangerouslySingular
                    options={{ presentation: "containedTransparentModal", animation: "fade" }}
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
