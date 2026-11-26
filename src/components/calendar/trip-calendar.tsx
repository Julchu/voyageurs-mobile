import { useState } from "react";
import { ScrollView, Text, View } from "react-native";
import { useShallow } from "zustand/react/shallow";
import { sectionLabel } from "@/components/ui/button-styles";
import { EditorFooter } from "@/components/ui/editor-footer";
import { useTripDraft } from "@/hooks/use-trip-draft";
import { useTripStore } from "@/providers/trip-store-provider";
import type { TimeSlot } from "@/types/trip-api";
import type { TripStopDraft } from "@/types/trip-draft";
import type { SlotTime } from "./calendar-time";
import { NoDatesState, OutsideDatesNotice } from "./calendar-notices";
import { CalendarStopList } from "./calendar-stop-list";
import { DayAgenda } from "./day-agenda";
import { OpenHoursEditor } from "./open-hours-editor";
import { SlotFields } from "./slot-fields";
import { TripDateRange } from "./trip-date-range";
import { useSlotSchedule } from "./use-slot-schedule";

/** The stop being scheduled, or the stop whose open hours are being edited. */
type Focus = { stopId: string; mode: "slot" | "hours" };

export const TripCalendar = () => {
  const clientId = useTripStore(({ currentTrip }) => currentTrip.clientId);
  return <CalendarEditor key={clientId} />;
};

/** Schedules the same trip draft the drawer edits. Time slots also set the stop order. */
const CalendarEditor = () => {
  const { trip, isDirty, isSaving, canSave, save, reset } = useTripDraft();
  const schedule = useSlotSchedule(trip, isSaving);
  const { addStop, setTripDates, removeTimeSlot, toggleReserved } = useTripStore(
    useShallow(({ addStop, setTripDates, removeTimeSlot, toggleReserved }) => ({
      addStop,
      setTripDates,
      removeTimeSlot,
      toggleReserved,
    })),
  );
  const [focus, setFocus] = useState<Focus | null>(null);
  const { dates } = schedule;
  const focusedStop = focus ? schedule.stopsById.get(focus.stopId) : undefined;
  const editingStop = focus?.mode === "hours" ? focusedStop : undefined;
  const selectedStop = focus?.mode === "slot" ? focusedStop : undefined;
  const selectedId = selectedStop ? focus?.stopId : undefined;
  const selectedSlot = selectedId ? schedule.slotsByStop.get(selectedId) : undefined;

  const select = (id: string) => setFocus({ stopId: id, mode: "slot" });
  const place = (id: string, time: SlotTime) => {
    const placed = schedule.place(id, time);
    if (placed) select(id);
    return placed;
  };
  const unschedule = (slot: TimeSlot) => {
    removeTimeSlot(slot.id);
    if (slot.stopId === selectedId) setFocus(null);
  };
  // A duplicate is just another stop at the same place.
  const duplicate = (stop: TripStopDraft) => {
    const id = addStop(stop);
    if (id) select(id);
  };

  return (
    <View accessibilityLabel="Trip calendar" className="flex-1 bg-white">
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerClassName="gap-4 p-4">
        {editingStop ? (
          <OpenHoursEditor stop={editingStop} disabled={isSaving} onBack={() => setFocus(null)} />
        ) : (
          <>
            <TripDateRange
              startDate={schedule.startDate}
              endDate={schedule.endDate}
              disabled={isSaving}
              onChange={setTripDates}
            />
            <View className="flex-row items-baseline justify-between">
              <Text className={sectionLabel}>Trip order</Text>
              <Text className="text-xs text-neutral-400">Tap a stop to schedule it</Text>
            </View>
            <CalendarStopList
              schedule={schedule}
              selectedId={selectedId}
              disabled={isSaving}
              onSelect={select}
              onEditHours={(id) => setFocus({ stopId: id, mode: "hours" })}
              onDuplicate={duplicate}
            />
            {selectedId && selectedStop && dates.length ? (
              <SlotFields
                key={JSON.stringify([selectedId, dates[0], dates.at(-1)])}
                stopName={selectedStop.name}
                slot={selectedSlot}
                dates={dates}
                disabled={isSaving}
                fits={(time) => !!schedule.fit(selectedId, time)}
                onPlace={(time) => place(selectedId, time)}
                onReserve={() => selectedSlot && toggleReserved(selectedSlot.id)}
                onRemove={unschedule}
                onClose={() => setFocus(null)}
              />
            ) : null}
            {dates.length ? (
              <DayAgenda schedule={schedule} selectedId={selectedId} disabled={isSaving} onSelect={select} />
            ) : (
              <NoDatesState />
            )}
            {schedule.outsideDates.length > 0 ? (
              <OutsideDatesNotice
                slots={schedule.outsideDates}
                nameOf={schedule.nameOf}
                disabled={isSaving}
                onRemove={unschedule}
              />
            ) : null}
          </>
        )}
      </ScrollView>
      <EditorFooter
        isDirty={isDirty}
        isEditing={focus !== null}
        isSaving={isSaving}
        canSave={canSave && !schedule.hasErrors}
        saveLabel={editingStop ? "Save hours" : "Save schedule"}
        onSave={() => void save()}
        onReset={() => {
          reset();
          setFocus(null);
        }}
      />
    </View>
  );
};
