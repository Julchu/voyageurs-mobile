import * as DropdownMenu from "@rn-primitives/dropdown-menu";
import type { ReactNode } from "react";
import { StyleSheet, Text } from "react-native";

// Same look as the web's popupSurface and menuItem. Hover styles become pressed styles.
export const Menu = DropdownMenu.Root;
export const MenuTrigger = DropdownMenu.Trigger;

type MenuContentProps = { children: ReactNode; align?: "start" | "center" | "end" };

/** The popup. Tapping outside it closes the menu. */
export const MenuContent = ({ children, align = "end" }: MenuContentProps) => (
  <DropdownMenu.Portal>
    <DropdownMenu.Overlay style={StyleSheet.absoluteFill}>
      <DropdownMenu.Content
        align={align}
        sideOffset={8}
        className="min-w-48 rounded-2xl bg-white p-2 shadow-xl shadow-neutral-900/20"
      >
        {children}
      </DropdownMenu.Content>
    </DropdownMenu.Overlay>
  </DropdownMenu.Portal>
);

type MenuItemProps = { icon?: ReactNode; label: string; onPress: () => void };

export const MenuItem = ({ icon, label, onPress }: MenuItemProps) => (
  <DropdownMenu.Item
    onPress={onPress}
    className="flex-row items-center gap-2 rounded-xl p-2 active:bg-blue-50"
  >
    {icon}
    <Text className="text-sm text-neutral-950">{label}</Text>
  </DropdownMenu.Item>
);
