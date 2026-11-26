import { View } from "react-native";
import { AddressSearch } from "@/components/location-search-box/address-search";
import { TripMap } from "@/components/map/trip-map";
import { Controls } from "@/components/map-controls/controls";
import { SelectedAddressPopup } from "@/components/place-info-card/selected-address-popup";
import { TripDrawer } from "@/components/trips-drawer/trip-drawer";

export default function MapScreen() {
  return (
    <View className="flex-1 bg-gray-100">
      <TripMap />
      <TripDrawer />
      <Controls />
      <SelectedAddressPopup />
      <AddressSearch />
    </View>
  );
}
