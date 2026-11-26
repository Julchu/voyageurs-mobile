import { useEffect, useRef, useState } from "react";
import { Keyboard, Pressable, ScrollView, Text, TextInput, View } from "react-native";
import Animated, { useAnimatedKeyboard, useAnimatedStyle } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  createSearchBoxSessionToken,
  searchBoxRetrieve,
  searchBoxSuggest,
} from "@/components/map-box/utils/mapbox-search-box";
import { flyTo, mapCenter, useMapStore } from "@/components/map/map-store";
import { CONTROLS_WIDTH, PANEL_GAP, SEARCH_BAR_HEIGHT } from "@/components/map/map-panel-layout";
import { MapSearchIcon } from "@/components/ui/icons/map-icons";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { useSearches } from "@/hooks/use-searches";
import { useTripStore } from "@/providers/trip-store-provider";
import type { SearchSuggestion } from "@/types/mapbox";
import type { Place, PlaceSearch } from "@/types/place";
import { placeIdentity } from "@/utils/place-identity";
import { uniqueBy } from "@/utils/unique-by";

// Same limits as the web's address search.
const MIN_QUERY_LENGTH = 2;
const MAPBOX_SUGGESTION_LIMIT = 10;
const SUGGEST_DEBOUNCE_MS = 300;
const SUGGEST_TYPES = "poi,address,street,place,locality,neighborhood,postcode,region,country";
// Mapbox ends a session after retrieval, 180 seconds, or 50 suggestions.
const SESSION_MAX_AGE_MS = 170_000;
const SESSION_MAX_REQUESTS = 50;
// Placeholder name for a search saved without a place name. Show the query instead.
const SAVED_PLACE_NAME = "Saved place";

type AddressOption = Pick<Place, "name" | "streetAddress" | "areaAddress"> & { id: string } & (
    | { kind: "result"; mapboxId: string; sessionToken: string }
    | { kind: "recent"; search: PlaceSearch }
  );

const addressLine = ({ streetAddress, areaAddress }: AddressOption) =>
  [streetAddress, areaAddress].filter(Boolean).join(", ");

/** The web's address bar: Mapbox suggestions while typing, recent searches when empty. Sits above the keyboard. */
export const AddressSearch = () => {
  const insets = useSafeAreaInsets();
  const keyboard = useAnimatedKeyboard();
  const map = useMapStore((state) => state.map);
  const camera = useMapStore((state) => state.camera);
  const addStop = useTripStore((state) => state.addStop);
  const { searches, logSearch } = useSearches();
  const sessionRef = useRef<{ token: string; startedAt: number; requests: number } | null>(null);
  const retrieveAbortRef = useRef<AbortController | null>(null);

  const [query, debounced, setQuery] = useDebouncedValue("", SUGGEST_DEBOUNCE_MS);
  const [open, setOpen] = useState(false);
  const [results, setResults] = useState<{
    query: string;
    hits: SearchSuggestion[];
    sessionToken: string;
    error?: string;
  } | null>(null);
  const [retrieveStatus, setRetrieveStatus] = useState<"idle" | "loading" | "error">("idle");

  const position = useAnimatedStyle(() => ({
    bottom: Math.max(keyboard.height.value, insets.bottom) + PANEL_GAP,
  }));

  useEffect(() => () => retrieveAbortRef.current?.abort(), []);

  useEffect(() => {
    const trimmed = debounced.trim();
    if (!open || query.trim() !== trimmed || trimmed.length < MIN_QUERY_LENGTH) return;

    if (
      !sessionRef.current ||
      Date.now() - sessionRef.current.startedAt >= SESSION_MAX_AGE_MS ||
      sessionRef.current.requests >= SESSION_MAX_REQUESTS
    ) {
      sessionRef.current = { token: createSearchBoxSessionToken(), startedAt: Date.now(), requests: 0 };
    }
    const session = sessionRef.current;
    session.requests += 1;

    const controller = new AbortController();
    // Read at request time so panning the map doesn't re-fire suggestions.
    void mapCenter(map)
      .then((proximity) =>
        searchBoxSuggest(trimmed, {
          sessionToken: session.token,
          proximity,
          types: SUGGEST_TYPES,
          limit: MAPBOX_SUGGESTION_LIMIT,
          signal: controller.signal,
        }),
      )
      .then((hits) => {
        if (!controller.signal.aborted) setResults({ query: trimmed, hits, sessionToken: session.token });
      })
      .catch(() => {
        if (!controller.signal.aborted)
          setResults({
            query: trimmed,
            hits: [],
            sessionToken: session.token,
            error: "Couldn’t load suggestions. Try typing again.",
          });
      });
    return () => controller.abort();
  }, [debounced, query, open, map]);

  // shortcut: a pick adds the place straight away, like a map tap, until the place card is ported.
  const choose = (place: Place) => {
    flyTo(camera, place.coordinates);
    addStop(place);
  };

  const selectOption = (option: AddressOption) => {
    if (retrieveStatus === "loading") return;
    const searchQuery = query.trim();
    Keyboard.dismiss();
    setQuery(option.name);
    setOpen(false);
    setResults(null);
    setRetrieveStatus("idle");

    if (option.kind === "recent") {
      choose(option.search);
      return;
    }

    const controller = new AbortController();
    retrieveAbortRef.current = controller;
    setRetrieveStatus("loading");
    sessionRef.current = null;
    void searchBoxRetrieve(option.mapboxId, {
      sessionToken: option.sessionToken,
      signal: controller.signal,
    }).then((place) => {
      if (controller.signal.aborted) return;
      setRetrieveStatus(place ? "idle" : "error");
      if (place) {
        choose(place);
        void logSearch({ ...place, query: searchQuery });
      }
    });
  };

  const trimmedQuery = query.trim();
  const pending = open && trimmedQuery.length >= MIN_QUERY_LENGTH && results?.query !== trimmedQuery;
  const hits: AddressOption[] =
    results?.query === trimmedQuery
      ? results.hits.map((hit) => ({ ...hit, id: hit.mapboxId, kind: "result", sessionToken: results.sessionToken }))
      : [];
  const recent = uniqueBy(searches, placeIdentity).map(
    (search): AddressOption => ({
      id: `recent:${placeIdentity(search)}`,
      name: search.name === SAVED_PLACE_NAME ? search.query : search.name,
      streetAddress: search.streetAddress,
      areaAddress: search.areaAddress,
      kind: "recent",
      search,
    }),
  );
  const options = trimmedQuery === "" ? recent : hits;
  const error = results?.query === trimmedQuery ? results.error : undefined;
  const status = pending
    ? "Searching…"
    : (error ??
      (trimmedQuery && trimmedQuery.length < MIN_QUERY_LENGTH
        ? `Type at least ${MIN_QUERY_LENGTH} characters to search.`
        : undefined));
  const disabled = retrieveStatus === "loading";
  const showPanel = open && !disabled && (trimmedQuery !== "" || options.length > 0);

  return (
    <Animated.View style={[{ position: "absolute", left: CONTROLS_WIDTH, right: PANEL_GAP }, position]}>
      {retrieveStatus === "error" ? (
        <Text className="mb-4 rounded-2xl bg-white p-2 text-base text-neutral-600 shadow">
          Error searching that location.
        </Text>
      ) : null}
      {showPanel ? (
        <ScrollView
          keyboardShouldPersistTaps="handled"
          className="mb-4 max-h-64 rounded-2xl bg-white p-2 shadow"
        >
          {status ? <Text className="px-3 py-2 text-base text-neutral-500">{status}</Text> : null}
          {!status && options.length === 0 ? (
            <Text className="px-3 py-2 text-base text-neutral-500">No locations found.</Text>
          ) : null}
          {options.map((option) => (
            <Pressable
              key={option.id}
              onPress={() => selectOption(option)}
              className="rounded-xl px-3 py-2 active:bg-blue-50"
            >
              <Text numberOfLines={1} className="text-base text-neutral-950">
                {option.name}
              </Text>
              {addressLine(option) ? (
                <Text numberOfLines={1} className="text-sm text-neutral-500">
                  {addressLine(option)}
                </Text>
              ) : null}
            </Pressable>
          ))}
        </ScrollView>
      ) : null}
      <View
        className="flex-row items-center gap-2 rounded-full bg-white px-3 shadow"
        style={{ height: SEARCH_BAR_HEIGHT }}
      >
        <MapSearchIcon className="size-5 fill-none stroke-blue-500" />
        <TextInput
          value={query}
          editable={!disabled}
          placeholder="Search places and addresses"
          accessibilityLabel="Search places and addresses"
          returnKeyType="search"
          className="h-full min-w-0 flex-1 text-base text-neutral-950"
          onFocus={() => setOpen(true)}
          onBlur={() => setOpen(false)}
          onChangeText={(value) => {
            setQuery(value);
            setResults(null);
            setRetrieveStatus("idle");
            setOpen(true);
          }}
          onSubmitEditing={() => {
            if (!pending && options[0]) selectOption(options[0]);
          }}
        />
      </View>
    </Animated.View>
  );
};
