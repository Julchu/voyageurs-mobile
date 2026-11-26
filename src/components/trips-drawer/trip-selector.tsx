import { Text, View } from "react-native";
import { useShallow } from "zustand/react/shallow";
import { CaretDownIcon } from "@/components/ui/icons/caret-icons";
import { MapCurrentIcon } from "@/components/ui/icons/map-icons";
import { PinPencilIcon } from "@/components/ui/icons/pin-icons";
import { Menu, MenuContent, MenuItem, MenuTrigger } from "@/components/ui/menu";
import { useTripStore } from "@/providers/trip-store-provider";

/** The trip's name as a menu of the user's trips, plus New Trip. Like the web's TripSelector. */
export const TripSelector = () => {
  const { trips, selectTrip, currentTrip, createTrip } = useTripStore(
    useShallow(({ trips, selectTrip, currentTrip, createTrip }) => ({ trips, selectTrip, currentTrip, createTrip })),
  );

  const currentValue = currentTrip.publicId ?? currentTrip.clientId;
  // The draft's name wins over the saved one; an unsaved draft is listed first.
  const options = trips.map(({ publicId, name }) => ({
    value: publicId,
    label: publicId === currentValue ? currentTrip.name : name,
  }));
  const listed = options.some(({ value }) => value === currentValue)
    ? options
    : [{ value: currentValue, label: currentTrip.name }, ...options];

  return (
    <Menu>
      <MenuTrigger accessibilityLabel="Select trip" className="min-w-0 flex-row items-center gap-2 self-start">
        <Text numberOfLines={1} className="shrink text-xl font-bold text-neutral-950">
          {currentTrip.name.trim() || "My Trip"}
        </Text>
        <CaretDownIcon className="size-6 shrink-0 fill-none stroke-blue-500" />
      </MenuTrigger>
      <MenuContent align="start">
        {listed.map(({ value, label }) => (
          <MenuItem
            key={value}
            icon={
              <View className="size-6">
                {value === currentValue ? <MapCurrentIcon className="size-6 fill-none stroke-green-500" /> : null}
              </View>
            }
            label={label || "My Trip"}
            onPress={() => value !== currentValue && selectTrip(value)}
          />
        ))}
        <MenuItem
          icon={<PinPencilIcon className="size-6 fill-green-500 stroke-green-500" />}
          label="New Trip"
          onPress={() => createTrip("New Trip")}
        />
      </MenuContent>
    </Menu>
  );
};
