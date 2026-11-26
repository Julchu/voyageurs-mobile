import { cn } from "cn";
import { Pressable, Text, View } from "react-native";
import Sortable, { type CustomHandleProps } from "react-native-sortables";
import { FlyToIcon } from "@/components/ui/icons/map-icons";
import { MoveDownArrow, MoveUpArrow } from "@/components/ui/icons/move-icons";
import { PinRemoveIcon } from "@/components/ui/icons/pin-icons";
import { GripIcon, VerticalEllipsisIcon } from "@/components/ui/icons/stop-card-icons";
import { Menu, MenuContent, MenuItem, MenuTrigger } from "@/components/ui/menu";
import type { TripStopDraft } from "@/types/trip-draft";

export type StopActions = {
  open: (stop: TripStopDraft) => void;
  flyTo: (stop: TripStopDraft) => void;
  move: (from: number, to: number) => void;
  remove: (stop: TripStopDraft) => void;
};

type TripStopItemProps = {
  stop: TripStopDraft;
  index: number;
  isLast: boolean;
  /** Reordering shows only while editing, like the web. */
  editing?: boolean;
  handle?: CustomHandleProps["mode"];
  actions: StopActions;
};

const iconClass = "size-6 fill-none stroke-blue-500";

const StopActionsMenu = ({ stop, index, isLast, actions }: TripStopItemProps) => (
  <Menu>
    <MenuTrigger
      accessibilityLabel={`Actions for ${stop.name}`}
      hitSlop={8}
      className="size-9 items-center justify-center rounded-full active:bg-blue-50"
    >
      <VerticalEllipsisIcon className="size-6 fill-blue-500" />
    </MenuTrigger>
    <MenuContent>
      <MenuItem
        icon={<FlyToIcon className={iconClass} />}
        label="Fly to location"
        onPress={() => actions.flyTo(stop)}
      />
      {index !== 0 ? (
        <MenuItem
          icon={<MoveUpArrow className={iconClass} />}
          label="Move Up"
          onPress={() => actions.move(index, index - 1)}
        />
      ) : null}
      {!isLast ? (
        <MenuItem
          icon={<MoveDownArrow className={iconClass} />}
          label="Move Down"
          onPress={() => actions.move(index, index + 1)}
        />
      ) : null}
      <MenuItem
        icon={<PinRemoveIcon className="size-6 fill-none stroke-red-500" />}
        label="Remove"
        onPress={() => actions.remove(stop)}
      />
    </MenuContent>
  </Menu>
);

/** The web's grip. Dragging it reorders the stop; the rest of the row still scrolls and moves the sheet. */
const StopDragHandle = ({ name, mode }: { name: string; mode: CustomHandleProps["mode"] }) => (
  <Sortable.Handle mode={mode}>
    <View
      accessibilityLabel={`Reorder ${name}`}
      className={mode === "draggable" ? "size-8 items-center justify-center" : "size-8 items-center justify-center opacity-40"}
    >
      <GripIcon className="size-5 fill-neutral-400" />
    </View>
  </Sortable.Handle>
);

export const TripStopItem = (props: TripStopItemProps) => {
  const { stop, index, editing, handle = "draggable", actions } = props;

  return (
    <View className={cn("flex-row items-center gap-2 bg-white py-2 pr-3", editing ? "pl-1" : "pl-3")}>
      {editing ? <StopDragHandle name={stop.name} mode={handle} /> : null}
      <Pressable
        onPress={() => actions.open(stop)}
        accessibilityRole="button"
        accessibilityLabel={`Open ${stop.name}`}
        className="min-w-0 flex-1 flex-row items-center gap-3 rounded-2xl px-1.5 py-1 active:bg-neutral-50"
      >
        <View className="size-8 items-center justify-center rounded-full bg-blue-500">
          <Text className="text-sm font-semibold text-white">{index + 1}</Text>
        </View>
        <View className="min-w-0 flex-1">
          <Text numberOfLines={1} className="font-semibold text-neutral-950">
            {stop.name}
          </Text>
          <Text numberOfLines={1} className="text-sm text-neutral-500 capitalize">
            {stop.streetAddress || stop.category.replaceAll("_", " ") || "No address"}
          </Text>
        </View>
      </Pressable>
      <StopActionsMenu {...props} />
    </View>
  );
};
