import { Image } from "expo-image";
import { router } from "expo-router";
import { useState } from "react";
import { Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { signInAvailable, useSession } from "@/auth/session";
import { openTripDrawer } from "@/components/trips-drawer/trip-drawer";
import { useLogout } from "@/hooks/use-logout";
import { useUserStore } from "@/providers/user-store-provider";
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

/** The user's photo, or their initials, or a person icon when signed out. Like the web's UserAvatar. */
const UserAvatar = () => {
  const userInfo = useUserStore(({ userInfo }) => userInfo);
  if (!userInfo) return <UserFilledIcon className="size-6 fill-white" />;

  const initials = userInfo.name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0])
    .join("");

  return userInfo.image ? (
    <Image source={{ uri: userInfo.image }} accessibilityLabel={userInfo.name} style={{ width: 48, height: 48, borderRadius: 24 }} />
  ) : (
    <Text className="font-bold tracking-widest text-white">{initials}</Text>
  );
};

const UserMenu = () => {
  const signedIn = useUserStore(({ userInfo }) => !!userInfo);
  const signIn = useSession((state) => state.signIn);
  const forget = useSession((state) => state.forget);
  const logout = useLogout();
  const [busy, setBusy] = useState(false);

  const run = async (action: () => Promise<void>) => {
    if (busy) return;
    setBusy(true);
    await action();
    setBusy(false);
  };

  return (
    <Menu>
      <MenuTrigger
        accessibilityLabel="User menu"
        className="size-12 items-center justify-center overflow-hidden rounded-full bg-blue-500 opacity-80 active:opacity-100"
      >
        <UserAvatar />
      </MenuTrigger>
      <MenuContent>
        <MenuLabel>Trips</MenuLabel>
        <MenuItem label="Trip" onPress={openTripDrawer} />
        <MenuLabel>Account</MenuLabel>
        {signedIn ? (
          <MenuItem
            label="Logout"
            disabled={busy}
            // The web's useLogout clears the stores; forget drops this device's tokens and remounts signed out.
            onPress={() => void run(async () => {
              await logout();
              await forget();
            })}
          />
        ) : (
          <MenuItem
            icon={<GoogleIcon />}
            label="Sign in with Google"
            disabled={busy || !signInAvailable}
            onPress={() => void run(signIn)}
          />
        )}
      </MenuContent>
    </Menu>
  );
};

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
