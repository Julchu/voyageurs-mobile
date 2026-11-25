#!/bin/sh
# Copies the web app's platform-free trip code. Edit these files in voyageurs-fe, then rerun.
# shortcut: plain copies, upgrade to a shared pnpm workspace package once both apps live in one repo.
set -eu

FE="$(dirname "$0")/../../voyageurs-fe/src"
APP="$(dirname "$0")/../src"

for file in \
  api/client.ts \
  api/trips.ts \
  providers/create-store-context.tsx \
  providers/trip-store-provider.tsx \
  stores/trip-edits.ts \
  stores/trip-save.ts \
  stores/trip-store.ts \
  stores/utils/collection-load.ts \
  types/place.ts \
  types/trip-api.ts \
  types/trip-draft.ts \
  utils/errors.ts \
  utils/place-record.ts \
  utils/trip-scheduler.ts \
  utils/trip-stop.ts \
  utils/trip-sync.ts \
  utils/trip-time.ts
do
  mkdir -p "$APP/$(dirname "$file")"
  cp "$FE/$file" "$APP/$file"
done
