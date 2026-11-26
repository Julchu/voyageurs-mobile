import { cn } from "cn";
import { ActivityIndicator, Pressable, Text, View } from "react-native";
import { CheckIcon } from "@/components/ui/icons/planner-icons";
import { ResetIcon } from "@/components/ui/icons/reset-icons";

type Props = {
  isDirty: boolean;
  isEditing?: boolean;
  isSaving: boolean;
  canSave: boolean;
  resetLabel?: string;
  saveLabel?: string;
  onSave: () => void;
  onReset: () => void;
};

const pill = "min-h-10 flex-1 flex-row items-center justify-center gap-2 rounded-full px-5";

/** The web's Reset / Save footer for an editor. Hidden until there is something to save. */
export const EditorFooter = ({
  isDirty,
  isEditing = false,
  isSaving,
  canSave,
  resetLabel = "Reset",
  saveLabel = "Save",
  onSave,
  onReset,
}: Props) => {
  if (!isDirty && !isEditing && !isSaving) return null;
  const saveDisabled = !isDirty || isSaving || !canSave;

  return (
    <View accessibilityLabel="Editor actions" className="flex-row gap-4 border-t border-neutral-100 bg-white p-4">
      <Pressable
        onPress={onReset}
        disabled={isSaving}
        className={cn(pill, "border border-neutral-200 active:border-red-500 active:bg-red-500", isSaving && "opacity-50")}
      >
        <ResetIcon className="size-5 stroke-neutral-800" />
        <Text className="text-sm font-semibold text-neutral-800">{resetLabel}</Text>
      </Pressable>
      <Pressable
        onPress={onSave}
        disabled={saveDisabled}
        accessibilityState={{ busy: isSaving, disabled: saveDisabled }}
        className={cn(pill, "bg-blue-500/80 active:bg-green-500", saveDisabled && "opacity-50")}
      >
        {isSaving ? <ActivityIndicator color="white" /> : <CheckIcon className="size-5 stroke-white" />}
        <Text className="text-sm font-semibold text-white">{saveLabel}</Text>
      </Pressable>
    </View>
  );
};
