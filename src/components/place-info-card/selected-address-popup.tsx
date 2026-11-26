import { cn } from "cn";
import { Image } from "expo-image";
import { useEffect, useState } from "react";
import { Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { fetchTripadvisorPhotos } from "@/api/tripadvisor-photos";
import { resolveMapboxPlace } from "@/components/map-box/utils/poi-click-place";
import { CONTROLS_WIDTH, PANEL_GAP, SEARCH_BAR_HEIGHT } from "@/components/map/map-panel-layout";
import { openTripDrawer } from "@/components/trips-drawer/trip-drawer";
import { XIcon } from "@/components/ui/icons/close-icons";
import { MapAddIcon } from "@/components/ui/icons/map-icons";
import { useTripStore } from "@/providers/trip-store-provider";
import { useUserStore } from "@/providers/user-store-provider";
import type { Place } from "@/types/place";
import { placeIdentity } from "@/utils/place-identity";
import { PlaceCategoryBadge } from "./place-category-badge";
import { PLACE_PLACEHOLDERS } from "./place-placeholders";
import { TripadvisorPhotoCredits } from "./tripadvisor-credits";
import { getPlacePlaceholder } from "./utils/place-category";
import { openPlacePopup, usePlacePopup } from "./utils/place-popup-handle";

type LookupState = {
  status: "loading" | "ready" | "error";
  attempt: number;
};

const PlaceCard = ({ payload }: { payload: Place }) => {
  const addStop = useTripStore(({ addStop }) => addStop);
  const [place, setPlace] = useState(payload);
  const [lookup, setLookup] = useState<LookupState>({
    status: payload.placeInfoLoaded ? "ready" : "loading",
    attempt: 0,
  });
  const [failedPhotos, setFailedPhotos] = useState<string[]>([]);
  const signedIn = useUserStore(({ userInfo }) => !!userInfo);

  // POIs load Places details on open; addresses already have their search fields.
  useEffect(() => {
    if (payload.placeInfoLoaded) return;
    const controller = new AbortController();
    const { signal } = controller;
    void (async () => {
      const found = await resolveMapboxPlace(payload, signal);
      if (signal.aborted) return;
      if (found) setPlace(found);
      setLookup((current) => ({ ...current, status: found ? "ready" : "error" }));

      // Tripadvisor is billed per lookup: signed-in only, only after a found place with no Mapbox photos.
      if (!found || !signedIn || found.photos?.length) return;
      const photos = await fetchTripadvisorPhotos(found, signal);
      if (photos && !signal.aborted) setPlace({ ...found, ...photos });
    })();
    return () => controller.abort();
  }, [payload, lookup.attempt, signedIn]);

  const photo = place.photos?.find((photo) => !failedPhotos.includes(photo.url));
  const lookingUp = lookup.status === "loading";
  const addressPending = lookingUp && !place.streetAddress;

  return (
    <View className="h-full overflow-hidden rounded-3xl bg-white shadow">
      <View className="min-h-12 flex-1 bg-neutral-100">
        <Image
          source={photo ? { uri: photo.url } : PLACE_PLACEHOLDERS[getPlacePlaceholder(place)]}
          accessibilityLabel={photo ? place.name : undefined}
          contentFit="cover"
          style={{ flex: 1 }}
          onError={photo ? () => setFailedPhotos((failed) => [...failed, photo.url]) : undefined}
        />
        {photo ? <TripadvisorPhotoCredits photo={photo} tripadvisorUrl={place.tripadvisorUrl} /> : null}
      </View>
      <Pressable
        accessibilityLabel="Close place card"
        onPress={openPlacePopup.close}
        hitSlop={8}
        className="absolute top-3 right-3 rounded-full bg-white/95 p-2 shadow-sm active:bg-white"
      >
        <XIcon className="size-5 fill-blue-500 stroke-blue-500" />
      </Pressable>

      <View className="shrink-0 p-4">
        <Text numberOfLines={1} className="text-xl leading-tight font-semibold text-neutral-950">
          {place.name}
        </Text>
        <Text className={cn("mt-2 text-sm text-neutral-600", !addressPending && place.streetAddress && "capitalize")}>
          {addressPending ? "Loading place…" : place.streetAddress || "Street address unavailable"}
        </Text>
        <Text className={cn("mt-1 text-sm text-neutral-600", !lookingUp && place.areaAddress && "capitalize")}>
          {lookingUp && !place.areaAddress ? "Loading place…" : place.areaAddress || "Area address unavailable"}
        </Text>

        {lookup.status === "error" ? (
          <View className="mt-3 flex-row gap-1">
            <Text className="text-sm text-neutral-500">Couldn’t load place information.</Text>
            <Pressable onPress={() => setLookup(({ attempt }) => ({ status: "loading", attempt: attempt + 1 }))}>
              <Text className="text-sm text-blue-600">Retry</Text>
            </Pressable>
          </View>
        ) : null}

        <View className="mt-4 flex-row items-center gap-3">
          <PlaceCategoryBadge category={place.category} className="max-w-[45%]" />
          <Pressable
            disabled={lookingUp}
            onPress={() => {
              addStop(place);
              openPlacePopup.close();
              openTripDrawer();
            }}
            className={cn(
              "ml-auto h-10 flex-row items-center justify-center gap-2 rounded-full bg-blue-600 px-3 active:bg-blue-700",
              lookingUp && "opacity-50",
            )}
          >
            <MapAddIcon className="size-5 fill-none stroke-white" />
            <Text className="text-sm font-medium text-white">Add to trip</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
};

/** The web's place card, in the drawer's spot over the map. The map stays usable around it. */
export const SelectedAddressPopup = () => {
  const insets = useSafeAreaInsets();
  const payload = usePlacePopup();
  if (!payload) return null;

  return (
    <View
      className="absolute h-1/2"
      style={{
        left: CONTROLS_WIDTH,
        right: PANEL_GAP,
        bottom: insets.bottom + PANEL_GAP + SEARCH_BAR_HEIGHT + PANEL_GAP,
      }}
    >
      <PlaceCard key={placeIdentity(payload)} payload={payload} />
    </View>
  );
};
