import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  CalendarCheck,
  CheckCircle2,
  MapPin,
  Plus,
  RefreshCw,
  SlidersHorizontal,
  Trash2,
} from 'lucide-react';
import { useState } from 'react';
import { KOZHIKODE_DESTINATIONS } from '../data/destinations';
import {
  assignSequentialTimeSlots,
  calculateBudgetBreakdown,
  formatINR,
  getDestinationById,
  getFoodById,
} from '../services/itineraryService';
import { ItineraryPlan, ItineraryStop } from '../types/travel';
import { BookingTarget } from './BookingModal';
import { EditorialImage } from './EditorialImage';

interface ItineraryViewProps {
  itinerary: ItineraryPlan | null;
  onUpdateItinerary: (nextPlan: ItineraryPlan) => void;
  onRegenerateItinerary: () => void;
  onEditPreferences: () => void;
  onOpenPlanner: () => void;
  onViewMap: () => void;
  onOpenBooking: (target: BookingTarget) => void;
}

export function ItineraryView({
  itinerary,
  onUpdateItinerary,
  onRegenerateItinerary,
  onEditPreferences,
  onOpenPlanner,
  onViewMap,
  onOpenBooking,
}: ItineraryViewProps) {
  const [addingToDay, setAddingToDay] = useState<number | null>(null);
  const [statusNotice, setStatusNotice] = useState<string>('');

  if (!itinerary) {
    return (
      <section className="max-w-[900px] mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center space-y-5">
        <p className="text-xs font-medium tracking-wider uppercase text-[#A84A28]">
          Itinerary Planner
        </p>
        <h1 className="font-serif text-3xl sm:text-4xl text-[#1C1917]">
          No Kozhikode itinerary saved yet
        </h1>
        <p className="text-sm text-[#57534E] max-w-lg mx-auto leading-relaxed">
          Complete the trip planner to build a day-wise Kozhikode schedule with local food spots,
          realistic transport notes, and an itemised INR budget.
        </p>
        <div className="pt-2">
          <button
            type="button"
            onClick={onOpenPlanner}
            className="px-6 py-3 text-sm font-medium rounded-md bg-[#143D2B] text-[#FAF7F2] hover:bg-[#0F2F21] transition-colors cursor-pointer"
          >
            Start Trip Planner
          </button>
        </div>
      </section>
    );
  }

  const budget = calculateBudgetBreakdown(itinerary);
  const { preferences } = itinerary;

  const commitDaysUpdate = (nextDays: ItineraryPlan['days'], message: string) => {
    onUpdateItinerary({
      ...itinerary,
      updatedAt: new Date().toISOString(),
      days: nextDays,
    });
    setStatusNotice(message);
  };

  const handleMoveStop = (dayNumber: number, stopIndex: number, direction: -1 | 1) => {
    const nextDays = itinerary.days.map((day) => {
      if (day.dayNumber !== dayNumber) return day;
      const targetIndex = stopIndex + direction;
      if (targetIndex < 0 || targetIndex >= day.stops.length) return day;
      const reordered = [...day.stops];
      const [moved] = reordered.splice(stopIndex, 1);
      reordered.splice(targetIndex, 0, moved);
      return { ...day, stops: assignSequentialTimeSlots(reordered) };
    });
    commitDaysUpdate(nextDays, `Rearranged schedule on Day ${dayNumber}.`);
  };

  const handleRemoveStop = (dayNumber: number, instanceId: string, name: string) => {
    const nextDays = itinerary.days.map((day) => {
      if (day.dayNumber !== dayNumber) return day;
      const filtered = day.stops.filter((s) => s.instanceId !== instanceId);
      return { ...day, stops: assignSequentialTimeSlots(filtered) };
    });
    commitDaysUpdate(nextDays, `Removed ${name} from Day ${dayNumber} and recalculated expenses.`);
  };

  const handleToggleOptionalActivity = (dayNumber: number, instanceId: string) => {
    const nextDays = itinerary.days.map((day) => {
      if (day.dayNumber !== dayNumber) return day;
      return {
        ...day,
        stops: day.stops.map((s) =>
          s.instanceId === instanceId
            ? { ...s, includeOptionalActivity: !s.includeOptionalActivity }
            : s
        ),
      };
    });
    commitDaysUpdate(nextDays, `Updated optional activity selection on Day ${dayNumber}.`);
  };

  const handleAddStop = (dayNumber: number, destinationId: string) => {
    const dest = getDestinationById(destinationId);
    if (!dest) return;

    const nextDays = itinerary.days.map((day) => {
      if (day.dayNumber !== dayNumber) return day;
      const newStop: ItineraryStop = {
        instanceId: `day-${dayNumber}-added-${dest.id}-${Date.now()}`,
        destinationId: dest.id,
        timeSlot: dest.bestTimeOfDay,
        durationHours: dest.visitDurationHours,
        includeOptionalActivity: false,
      };
      return {
        ...day,
        stops: assignSequentialTimeSlots([...day.stops, newStop]),
      };
    });

    setAddingToDay(null);
    commitDaysUpdate(nextDays, `Added ${dest.name} to Day ${dayNumber} and recalculated expenses.`);
  };

  const handleMoveStopToDay = (fromDay: number, toDay: number, instanceId: string) => {
    if (fromDay === toDay) return;
    let movedStop: ItineraryStop | null = null;

    const removedDays = itinerary.days.map((day) => {
      if (day.dayNumber !== fromDay) return day;
      const found = day.stops.find((s) => s.instanceId === instanceId) || null;
      movedStop = found;
      return {
        ...day,
        stops: assignSequentialTimeSlots(day.stops.filter((s) => s.instanceId !== instanceId)),
      };
    });

    if (!movedStop) return;

    const finalDays = removedDays.map((day) => {
      if (day.dayNumber !== toDay || !movedStop) return day;
      return {
        ...day,
        stops: assignSequentialTimeSlots([...day.stops, movedStop]),
      };
    });

    commitDaysUpdate(finalDays, `Moved destination from Day ${fromDay} to Day ${toDay}.`);
  };

  const handleRegenerateClick = () => {
    onRegenerateItinerary();
    setAddingToDay(null);
    setStatusNotice('Generated an updated Kozhikode route matching your interests and budget.');
  };

  return (
    <section className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header & Controls */}
      <div className="border-b border-[#E4DDD1] pb-6 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="space-y-2">
          <p className="text-xs font-medium tracking-wider uppercase text-[#A84A28]">
            {itinerary.budgetModeLabel}
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl text-[#1C1917]">
            Your {preferences.days}-Day Kozhikode Itinerary
          </h1>
          <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm text-[#57534E]">
            <span>{preferences.travellerType}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">
              {preferences.travellerCount}{' '}
              {preferences.travellerCount === 1 ? 'traveller' : 'travellers'}
            </span>
            <span aria-hidden="true">·</span>
            <span>{preferences.interests.join(', ')}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">
              Limit {formatINR(preferences.totalBudgetINR)}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onEditPreferences}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs sm:text-sm font-medium rounded-md border border-[#D6CEBE] bg-[#FAF7F2] text-[#1C1917] hover:border-[#143D2B] transition-colors whitespace-nowrap cursor-pointer"
          >
            <SlidersHorizontal className="w-4 h-4" />
            <span>Edit Preferences</span>
          </button>

          <button
            type="button"
            onClick={handleRegenerateClick}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs sm:text-sm font-medium rounded-md border border-[#143D2B] text-[#143D2B] hover:bg-[#143D2B] hover:text-[#FAF7F2] transition-colors whitespace-nowrap cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Regenerate Route</span>
          </button>

          <button
            type="button"
            onClick={onViewMap}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs sm:text-sm font-medium rounded-md bg-[#143D2B] text-[#FAF7F2] hover:bg-[#0F2F21] transition-colors whitespace-nowrap cursor-pointer"
          >
            <MapPin className="w-4 h-4" />
            <span>View on Map</span>
          </button>
        </div>
      </div>

      {statusNotice && (
        <div
          role="status"
          className="rounded-md border border-[#143D2B]/25 bg-[#F3EEE5] px-4 py-2.5 text-xs sm:text-sm text-[#143D2B] flex items-center justify-between gap-4"
        >
          <span>{statusNotice}</span>
          <button
            type="button"
            onClick={() => setStatusNotice('')}
            className="text-xs underline text-[#57534E] hover:text-[#1C1917] cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Main 2-column Layout: Day-wise Schedule + Budget Sidebar */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Day-wise Itinerary */}
        <div className="lg:col-span-8 space-y-10">
          {itinerary.days.map((day) => {
            const existingIdsOnDay = new Set(day.stops.map((s) => s.destinationId));
            const availableToAdd = KOZHIKODE_DESTINATIONS.filter(
              (d) => !existingIdsOnDay.has(d.id)
            );
            const dayExpense = budget.dailyExpenses.find(
              (e) => e.dayNumber === day.dayNumber
            );

            return (
              <div
                key={day.dayNumber}
                className="bg-[#F3EEE5]/55 rounded-lg border border-[#E4DDD1] p-5 sm:p-6 space-y-6"
              >
                {/* Day Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#E4DDD1] pb-4">
                  <div>
                    <p className="font-mono text-xs font-medium text-[#A84A28] uppercase tracking-wider">
                      Day 0{day.dayNumber} · {day.primaryZone}
                    </p>
                    <h2 className="font-serif text-2xl text-[#1C1917] mt-0.5">{day.theme}</h2>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setAddingToDay(addingToDay === day.dayNumber ? null : day.dayNumber)
                    }
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-md border border-[#143D2B] text-[#143D2B] hover:bg-[#143D2B] hover:text-[#FAF7F2] transition-colors self-start sm:self-auto whitespace-nowrap cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Destination</span>
                  </button>
                </div>

                {/* Daily Schedule Overview */}
                <p className="text-sm text-[#57534E] leading-relaxed">{day.scheduleSummary}</p>

                {/* Inline Add Destination Picker */}
                {addingToDay === day.dayNumber && (
                  <div className="bg-[#FAF7F2] rounded-md border border-[#D6CEBE] p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-medium text-[#1C1917]">
                        Add a Kozhikode destination to Day {day.dayNumber}
                      </h3>
                      <button
                        type="button"
                        onClick={() => setAddingToDay(null)}
                        className="text-xs text-[#57534E] hover:text-[#1C1917] cursor-pointer"
                      >
                        Close
                      </button>
                    </div>
                    {availableToAdd.length === 0 ? (
                      <p className="text-xs text-[#57534E]">
                        All listed destinations are already in Day {day.dayNumber}.
                      </p>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-72 overflow-y-auto pr-1">
                        {availableToAdd.map((dest) => (
                          <button
                            key={dest.id}
                            type="button"
                            onClick={() => handleAddStop(day.dayNumber, dest.id)}
                            className="text-left p-3 rounded-md border border-[#E4DDD1] hover:border-[#143D2B] bg-white transition-colors flex items-center justify-between gap-2 cursor-pointer"
                          >
                            <div className="min-w-0">
                              <p className="text-sm font-medium text-[#1C1917] truncate">
                                {dest.name}
                              </p>
                              <p className="text-xs text-[#57534E]">
                                {dest.zone} ·{' '}
                                {dest.verifiedEntryFeeINR === 0
                                  ? 'Free entry'
                                  : dest.verifiedEntryFeeINR !== null
                                    ? formatINR(dest.verifiedEntryFeeINR)
                                    : 'Fee confirm locally'}
                              </p>
                            </div>
                            <Plus className="w-4 h-4 text-[#143D2B] shrink-0" />
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* Stops List */}
                {day.stops.length === 0 ? (
                  <div className="bg-[#FAF7F2] rounded-md border border-[#E4DDD1] p-6 text-center text-sm text-[#57534E]">
                    No destinations scheduled on Day {day.dayNumber}. Use “Add Destination” above to
                    insert a Kozhikode stop.
                  </div>
                ) : (
                  <div className="space-y-4">
                    {day.stops.map((stop, idx) => {
                      const dest = getDestinationById(stop.destinationId);
                      if (!dest) return null;

                      const entryPerPerson =
                        dest.verifiedEntryFeeINR !== null
                          ? dest.verifiedEntryFeeINR
                          : dest.pricingType === 'Charges requiring confirmation'
                            ? 20
                            : 0;
                      const activityPerPerson =
                        stop.includeOptionalActivity && dest.optionalActivityCostINR
                          ? dest.optionalActivityCostINR
                          : 0;
                      const groupCost =
                        (entryPerPerson + activityPerPerson) * preferences.travellerCount;

                      return (
                        <article
                          key={stop.instanceId}
                          className="bg-[#FAF7F2] rounded-md border border-[#E4DDD1] p-4 sm:p-5 flex flex-col sm:flex-row gap-4"
                        >
                          <div className="w-full sm:w-32 h-32 sm:h-28 rounded-md overflow-hidden bg-[#EBE5DA] shrink-0">
                            <EditorialImage
                              src={dest.imageUrl}
                              alt={dest.name}
                              title={dest.name}
                              className={`w-full h-full object-cover ${dest.imagePositionClass ?? 'object-center'}`}
                            />
                          </div>

                          <div className="flex-1 min-w-0 space-y-2">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div className="text-xs text-[#57534E] flex flex-wrap items-center gap-2">
                                <span className="font-medium text-[#A84A28]">{stop.timeSlot}</span>
                                <span aria-hidden="true">·</span>
                                <span>{dest.area}</span>
                                <span aria-hidden="true">·</span>
                                <span className="font-mono tabular-nums">
                                  {stop.durationHours}h
                                </span>
                              </div>
                              <div className="font-mono text-xs font-medium text-[#143D2B] tabular-nums">
                                {groupCost === 0
                                  ? 'Free entry'
                                  : `Est. ${formatINR(groupCost)} (${preferences.travellerCount}x)`}
                              </div>
                            </div>

                            <h3 className="font-serif text-xl text-[#1C1917]">{dest.name}</h3>
                            <p className="text-sm text-[#57534E] leading-relaxed">
                              {dest.summary}
                            </p>

                            <p className="text-xs text-[#57534E]">
                              Hours: {dest.openingHours} · {dest.entryFeeLabel}
                            </p>

                            {dest.optionalActivityLabel && dest.optionalActivityCostINR && (
                              <label className="inline-flex items-center gap-2 text-xs text-[#143D2B] pt-1 cursor-pointer">
                                <input
                                  type="checkbox"
                                  checked={stop.includeOptionalActivity}
                                  onChange={() =>
                                    handleToggleOptionalActivity(day.dayNumber, stop.instanceId)
                                  }
                                  className="rounded border-[#D6CEBE] accent-[#143D2B]"
                                />
                                <span>
                                  Include optional: {dest.optionalActivityLabel} (~
                                  {formatINR(dest.optionalActivityCostINR)}/person)
                                </span>
                              </label>
                            )}

                            {/* Stop Rearrange / Move / Remove Controls */}
                            <div className="pt-2 flex flex-wrap items-center gap-2 border-t border-[#E4DDD1]/70">
                              <button
                                type="button"
                                disabled={idx === 0}
                                onClick={() => handleMoveStop(day.dayNumber, idx, -1)}
                                aria-label={`Move ${dest.name} earlier`}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded border border-[#D6CEBE] bg-white text-[#1C1917] hover:border-[#143D2B] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                              >
                                <ArrowUp className="w-3.5 h-3.5" />
                                <span>Earlier</span>
                              </button>

                              <button
                                type="button"
                                disabled={idx === day.stops.length - 1}
                                onClick={() => handleMoveStop(day.dayNumber, idx, 1)}
                                aria-label={`Move ${dest.name} later`}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded border border-[#D6CEBE] bg-white text-[#1C1917] hover:border-[#143D2B] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                              >
                                <ArrowDown className="w-3.5 h-3.5" />
                                <span>Later</span>
                              </button>

                              {itinerary.days.length > 1 && (
                                <label className="inline-flex items-center gap-1.5 text-xs text-[#57534E] ml-auto">
                                  <span>Day:</span>
                                  <select
                                    value={day.dayNumber}
                                    onChange={(e) =>
                                      handleMoveStopToDay(
                                        day.dayNumber,
                                        Number(e.target.value),
                                        stop.instanceId
                                      )
                                    }
                                    aria-label={`Move ${dest.name} to another day`}
                                    className="px-2 py-1 text-xs rounded border border-[#D6CEBE] bg-white text-[#1C1917] cursor-pointer"
                                  >
                                    {itinerary.days.map((d) => (
                                      <option key={d.dayNumber} value={d.dayNumber}>
                                        Day {d.dayNumber}
                                      </option>
                                    ))}
                                  </select>
                                </label>
                              )}

                              <button
                                type="button"
                                onClick={() =>
                                  handleRemoveStop(day.dayNumber, stop.instanceId, dest.name)
                                }
                                className={`inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded border border-[#D6CEBE] text-[#9A3412] hover:bg-[#9A3412]/10 transition-colors cursor-pointer ${
                                  itinerary.days.length <= 1 ? 'ml-auto' : ''
                                }`}
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                                <span>Remove</span>
                              </button>
                            </div>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                )}

                {/* Daily Food Plan */}
                <div className="pt-3 border-t border-[#E4DDD1] space-y-3">
                  <h3 className="text-xs font-medium tracking-wider uppercase text-[#143D2B]">
                    Day {day.dayNumber} Malabar Dining &amp; Refreshment Guide
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {day.foodPlan.map((meal) => {
                      const place = getFoodById(meal.foodId);
                      if (!place) return null;
                      return (
                        <div
                          key={`${day.dayNumber}-${meal.mealTime}-${place.id}`}
                          className="bg-[#FAF7F2] rounded-md border border-[#E4DDD1] p-3.5 space-y-1"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <p className="text-[11px] font-medium text-[#A84A28]">
                                {meal.mealTime}
                              </p>
                              <p className="font-serif text-base text-[#1C1917]">{place.name}</p>
                            </div>
                            <span className="font-mono text-xs text-[#143D2B] tabular-nums shrink-0">
                              ~{formatINR(meal.estimatedCostPerPersonINR)}/person
                            </span>
                          </div>
                          <p className="text-xs text-[#57534E]">
                            {place.neighborhood} · {place.specialities.slice(0, 2).join(', ')}
                          </p>
                          <p className="text-[11px] text-[#57534E]">{place.openingHours}</p>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Itemised Day Expense Row */}
                {dayExpense && (
                  <div className="pt-3 border-t border-[#E4DDD1] bg-[#FAF7F2] rounded-md border p-4 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-medium uppercase tracking-wider text-[#143D2B]">
                        Day {day.dayNumber} Itemised Expenses ({preferences.travellerCount}x)
                      </span>
                      <span className="font-mono text-sm font-medium text-[#143D2B] tabular-nums">
                        Day Total: {formatINR(dayExpense.dayTotalINR)}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs pt-1">
                      <div>
                        <p className="text-[#57534E]">Food &amp; Drinks</p>
                        <p className="font-mono text-[#1C1917] tabular-nums">
                          {formatINR(dayExpense.foodINR)}
                        </p>
                      </div>
                      <div>
                        <p className="text-[#57534E]">Local Transport</p>
                        <p className="font-mono text-[#1C1917] tabular-nums">
                          {formatINR(dayExpense.transportINR)}
                        </p>
                      </div>
                      <div>
                        <p className="text-[#57534E]">Entry &amp; Activities</p>
                        <p className="font-mono text-[#1C1917] tabular-nums">
                          {formatINR(dayExpense.entryAndActivitiesINR)}
                        </p>
                      </div>
                      <div>
                        <p className="text-[#57534E]">Miscellaneous</p>
                        <p className="font-mono text-[#1C1917] tabular-nums">
                          {formatINR(dayExpense.miscellaneousINR)}
                        </p>
                      </div>
                    </div>
                    <p className="text-[11px] text-[#57534E]">
                      Transport mode: {dayExpense.transportModeNote}
                    </p>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Right: Live Budget Breakdown Sidebar */}
        <aside className="lg:col-span-4 lg:sticky lg:top-24 space-y-5">
          <div className="bg-[#FAF7F2] rounded-lg border border-[#E4DDD1] p-6 space-y-5">
            <div className="border-b border-[#E4DDD1] pb-4">
              <p className="text-xs font-medium tracking-wider uppercase text-[#A84A28]">
                Indicative Expense Summary
              </p>
              <h2 className="font-serif text-2xl text-[#1C1917] mt-1">Category Breakdown</h2>
              <p className="text-xs text-[#57534E] mt-1">
                Excludes accommodation and optional personal shopping. Recalculates automatically on
                every itinerary edit.
              </p>
            </div>

            <dl className="space-y-3 text-sm">
              <div className="flex justify-between gap-4">
                <dt className="text-[#57534E]">1. Food &amp; Beverages</dt>
                <dd className="font-mono tabular-nums text-[#1C1917]">
                  {formatINR(budget.foodAndBeveragesINR)}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-[#57534E]">2. Local Transportation</dt>
                <dd className="font-mono tabular-nums text-[#1C1917]">
                  {formatINR(budget.localTransportINR)}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-[#57534E]">3. Entry Fees &amp; Activities</dt>
                <dd className="font-mono tabular-nums text-[#1C1917]">
                  {formatINR(budget.entryFeesAndActivitiesINR)}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-[#57534E]">4. Miscellaneous Expenses</dt>
                <dd className="font-mono tabular-nums text-[#1C1917]">
                  {formatINR(budget.miscellaneousINR)}
                </dd>
              </div>

              <div className="pt-3 border-t border-[#E4DDD1] flex justify-between gap-4 font-medium">
                <dt className="text-[#1C1917]">Estimated Total Group Cost</dt>
                <dd className="font-mono text-base tabular-nums text-[#143D2B]">
                  {formatINR(budget.estimatedTotalGroupINR)}
                </dd>
              </div>

              <div className="flex justify-between gap-4 text-xs">
                <dt className="text-[#57534E]">Estimated Per-Person Cost</dt>
                <dd className="font-mono tabular-nums text-[#1C1917]">
                  {formatINR(budget.estimatedPerPersonINR)} / person
                </dd>
              </div>

              <div className="flex justify-between gap-4 text-xs">
                <dt className="text-[#57534E]">Your Group Budget Limit</dt>
                <dd className="font-mono tabular-nums text-[#57534E]">
                  {formatINR(budget.targetBudgetINR)}
                </dd>
              </div>
            </dl>

            {/* Accessible budget status callout */}
            <div
              className={`rounded-md border p-3.5 text-xs flex items-start gap-2.5 ${
                budget.isWithinBudget
                  ? 'border-[#143D2B]/30 bg-[#143D2B]/5 text-[#143D2B]'
                  : 'border-[#A84A28]/40 bg-[#A84A28]/10 text-[#9A3412]'
              }`}
            >
              {budget.isWithinBudget ? (
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              ) : (
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              )}
              <div className="space-y-1">
                <p className="font-medium">
                  {budget.isWithinBudget
                    ? `Within budget by ${formatINR(budget.varianceINR)}`
                    : `Exceeds budget limit by ${formatINR(Math.abs(budget.varianceINR))}`}
                </p>
                <p className="opacity-95 leading-relaxed">
                  {budget.isWithinBudget
                    ? 'Route uses free/low-fee sights, local dining, and zone-grouped transit to stay inside your limit.'
                    : budget.budgetGuidanceNote}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() =>
                onOpenBooking({
                  type: 'itinerary',
                  id: itinerary.id,
                  name: `${preferences.days}-Day Custom Kozhikode Itinerary`,
                  subtitle: `${preferences.travellerType} · ${preferences.interests.join(', ')}`,
                  unitPriceINR: budget.estimatedTotalGroupINR,
                  pricingUnit: 'group_total',
                  defaultDays: preferences.days,
                  defaultTravellers: preferences.travellerCount,
                })
              }
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 text-sm font-medium rounded-md bg-[#143D2B] text-[#FAF7F2] hover:bg-[#0F2F21] transition-colors cursor-pointer"
            >
              <CalendarCheck className="w-4 h-4" />
              <span>Book This Itinerary</span>
            </button>
          </div>
        </aside>
      </div>
    </section>
  );
}
