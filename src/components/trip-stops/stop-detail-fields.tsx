import { cn } from "cn";
import { Pressable, Text, TextInput, View } from "react-native";
import { sectionLabel } from "@/components/ui/button-styles";
import { LinkIcon } from "@/components/ui/icons/planner-icons";
import type { StopDetails } from "@/types/trip-api";
import { reservationLabel, reservationTone } from "./styles";

const textInputs = {
  category: { placeholder: "Restaurant, sight…", maxLength: 255 },
  type: { placeholder: "French, waterfall…", maxLength: 255 },
  details: { placeholder: "Dinner only, known for ramen…", maxLength: 10000, multiline: true },
  notes: { placeholder: "Tips, things to avoid…", maxLength: 10000, multiline: true },
  url: { placeholder: "Add link", maxLength: 2048, keyboardType: "url", autoCapitalize: "none" },
} as const;

// The web's phone styles for a stop input: a filled rounded box.
const stopInput =
  "min-h-12 w-full rounded-2xl border border-neutral-200 bg-neutral-50 px-3 py-2 text-base font-medium text-neutral-900 focus:border-blue-400 focus:bg-white";

type Reservation = keyof typeof reservationLabel;
const RESERVATIONS = Object.keys(reservationLabel) as Reservation[];

type Props = {
  field: keyof StopDetails;
  label: string;
  details: StopDetails;
  disabled: boolean;
  onChange: (patch: Partial<StopDetails>) => void;
};

/** One editable place detail. Reservations are a segmented control, as the web's TODO asks for on phones. */
export const StopDetailField = ({ field, label, details, disabled, onChange }: Props) => {
  const renderControl = () => {
    if (field === "reservations") {
      const value: Reservation = details.reservations ?? "";
      return (
        <View accessibilityRole="radiogroup" className="flex-row gap-2">
          {RESERVATIONS.map((option) => (
            <Pressable
              key={option}
              accessibilityRole="radio"
              accessibilityState={{ checked: option === value, disabled }}
              disabled={disabled}
              onPress={() => onChange({ reservations: option === "" ? null : option })}
              className={cn(
                "min-h-10 flex-1 items-center justify-center rounded-full",
                option === value ? reservationTone[option] : "border border-neutral-200",
                disabled && "opacity-50",
              )}
            >
              <Text className={cn("text-sm font-semibold", option === value ? reservationTone[option] : "text-neutral-500", "bg-transparent")}>
                {reservationLabel[option]}
              </Text>
            </Pressable>
          ))}
        </View>
      );
    }

    if (field === "price")
      return (
        <>
          <TextInput
            editable={!disabled}
            keyboardType="decimal-pad"
            value={details.price === null ? "" : String(details.price)}
            placeholder="—"
            onChangeText={(value) => onChange({ price: value === "" || Number.isNaN(Number(value)) ? null : Number(value) })}
            className={cn(stopInput, disabled && "opacity-50")}
          />
          <Text className="mt-1 px-3 text-xs text-neutral-400">Per visit / night</Text>
        </>
      );

    if (field === "url")
      return (
        <View className="justify-center">
          <TextInput
            editable={!disabled}
            {...textInputs.url}
            value={details.url}
            onChangeText={(url) => onChange({ url })}
            className={cn(stopInput, "pl-9", details.url && "text-blue-600", disabled && "opacity-50")}
          />
          <LinkIcon className={cn("absolute left-3 size-4", details.url ? "stroke-blue-500" : "stroke-neutral-400")} />
        </View>
      );

    return (
      <TextInput
        editable={!disabled}
        {...textInputs[field]}
        value={details[field]}
        onChangeText={(value) => onChange({ [field]: value })}
        className={cn(stopInput, disabled && "opacity-50")}
      />
    );
  };

  return (
    <View>
      <Text className={cn(sectionLabel, "mb-2")}>{label}</Text>
      {renderControl()}
    </View>
  );
};
