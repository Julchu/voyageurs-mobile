import { router } from "expo-router";
import { Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { openTripDrawer } from "@/components/trips-drawer/trip-drawer";
import { GoogleIcon } from "@/components/ui/icons/google-icon";
import { UserFilledIcon } from "@/components/ui/icons/person-icons";
import { Menu, MenuContent, MenuItem, MenuLabel, MenuTrigger } from "@/components/ui/menu";

/** Space the header takes below the safe area. Pages and map controls start under it. */
export const HEADER_HEIGHT = 80;

const NAV_LINKS = [
  { href: "/", title: "Map", description: "Plan a trip as an ordered list of places." },
  { href: "/searches", title: "Searches", description: "Saved address searches" },
  { href: "/stops", title: "Trip stops", description: "Edit details of your current trip stops" },
  { href: "/calendar", title: "Calendar", description: "Plan time slots and opening hours" },
] as const;

const NavMenu = () => (
  <Menu>
    <MenuTrigger className="rounded-full bg-blue-500/50 px-4 py-2 active:bg-blue-500">
      <Text className="text-2xl font-bold tracking-widest text-white">Voyageurs</Text>
    </MenuTrigger>
    <MenuContent align="start">
      {NAV_LINKS.map(({ href, title, description }) => (
        <MenuItem
          key={href}
          label={title}
          description={description}
          // The map is the stack's root: go back to it rather than stacking another map.
          onPress={() => (href === "/" ? router.dismissTo(href) : router.navigate(href))}
        />
      ))}
    </MenuContent>
  </Menu>
);

const UserMenu = () => (
  <Menu>
    <MenuTrigger
      accessibilityLabel="User menu"
      className="size-12 items-center justify-center rounded-full bg-blue-500 opacity-80 active:opacity-100"
    >
      <UserFilledIcon className="size-6 fill-white" />
    </MenuTrigger>
    <MenuContent>
      <MenuLabel>Trips</MenuLabel>
      <MenuItem label="Trip" onPress={openTripDrawer} />
      <MenuLabel>Account</MenuLabel>
      {/* TODO: sign in with Google once the backend accepts the iOS app. */}
      <MenuItem icon={<GoogleIcon />} label="Sign in with Google" disabled />
    </MenuContent>
  </Menu>
);

/** The web app's header: the logo opens page links, the avatar opens the user menu. Taps between them reach the map. */
export const Header = () => {
  const insets = useSafeAreaInsets();

  return (
    <View
      className="absolute inset-x-0 top-0 h-12 flex-row items-center justify-between px-4"
      style={{ marginTop: insets.top + 16, pointerEvents: "box-none" }}
    >
      <NavMenu />
      <UserMenu />
    </View>
  );
};
