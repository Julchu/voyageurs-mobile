import * as DropdownMenu from "@rn-primitives/dropdown-menu";
import { cn } from "cn";
import type { ReactNode } from "react";
import { StyleSheet, Text, View } from "react-native";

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

export const MenuLabel = ({ children }: { children: string }) => (
  <DropdownMenu.Label className="px-2 pt-1 text-xs font-medium tracking-widest text-neutral-500">
    {children}
  </DropdownMenu.Label>
);

type MenuItemProps = {
  icon?: ReactNode;
  label: string;
  description?: string;
  disabled?: boolean;
  onPress?: () => void;
};

export const MenuItem = ({ icon, label, description, disabled, onPress }: MenuItemProps) => (
  <DropdownMenu.Item
    onPress={onPress}
    disabled={disabled}
    className="flex-row items-center gap-2 rounded-xl p-2 active:bg-blue-50"
  >
    {icon}
    <View className="shrink">
      <Text className={cn("text-sm text-neutral-950", disabled && "text-neutral-500")}>
        {label}
      </Text>
      {description ? <Text className="text-sm text-neutral-500">{description}</Text> : null}
    </View>
  </DropdownMenu.Item>
);
