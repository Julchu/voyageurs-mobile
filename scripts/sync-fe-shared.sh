#!/bin/sh
# Copies the web app's platform-free trip code. Edit these files in voyageurs-fe, then rerun.
# shortcut: plain copies, upgrade to a shared pnpm workspace package once both apps live in one repo.
set -eu

FE="$(dirname "$0")/../../voyageurs-fe/src"
APP="$(dirname "$0")/../src"

for file in \
  api/client.ts \
  api/searches.ts \
  api/trips.ts \
  components/map-box/utils/mapbox-api.ts \
  components/map-box/utils/mapbox-place-parsing.ts \
  components/map-box/utils/mapbox-search-box.ts \
  hooks/use-debounced-value.ts \
  hooks/use-searches.ts \
  providers/create-store-context.tsx \
  providers/search-store-provider.tsx \
  providers/trip-store-provider.tsx \
  providers/user-store-provider.tsx \
  stores/search-store.ts \
  stores/trip-edits.ts \
  stores/trip-save.ts \
  stores/trip-store.ts \
  stores/user-store.ts \
  stores/utils/collection-load.ts \
  types/mapbox.ts \
  types/place.ts \
  types/trip-api.ts \
  types/trip-draft.ts \
  types/user.ts \
  utils/errors.ts \
  utils/map-time.ts \
  utils/place-identity.ts \
  utils/place-record.ts \
  utils/trip-scheduler.ts \
  utils/trip-stop.ts \
  utils/trip-sync.ts \
  utils/trip-time.ts \
  utils/unique-by.ts
do
  mkdir -p "$APP/$(dirname "$file")"
  cp "$FE/$file" "$APP/$file"
done
