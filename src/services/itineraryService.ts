import { KOZHIKODE_DESTINATIONS } from '../data/destinations';
import { KOZHIKODE_FOOD_DISCOVERIES } from '../data/foodDiscoveries';
import { KOZHIKODE_SHOPPING_VENUES } from '../data/shopping';
import {
  BudgetBreakdown,
  DayExpenseBreakdown,
  DayFoodPlanItem,
  Destination,
  FoodDiscovery,
  ItineraryDay,
  ItineraryPlan,
  ItineraryStop,
  KozhikodeZone,
  TimeSlot,
  TripPreferences,
} from '../types/travel';

const TIME_SLOTS_ORDER: TimeSlot[] = ['Morning', 'Midday', 'Afternoon', 'Evening'];

export type BudgetTier = 'economical' | 'standard' | 'comfort';

export function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Math.round(amount));
}

export function getDestinationById(id: string): Destination | undefined {
  return KOZHIKODE_DESTINATIONS.find((d) => d.id === id);
}

export function getFoodById(id: string): FoodDiscovery | undefined {
  return KOZHIKODE_FOOD_DISCOVERIES.find((f) => f.id === id);
}

export function getShoppingById(id: string) {
  return KOZHIKODE_SHOPPING_VENUES.find((s) => s.id === id);
}

export function determineBudgetTier(prefs: TripPreferences): BudgetTier {
  const days = Math.max(1, prefs.days);
  const travellers = Math.max(1, prefs.travellerCount);
  const perPersonPerDay = prefs.totalBudgetINR / (days * travellers);
  if (perPersonPerDay <= 1150) return 'economical';
  if (perPersonPerDay <= 2400) return 'standard';
  return 'comfort';
}

function getZoneSequenceForPreferences(
  prefs: TripPreferences,
  variantIndex: number
): KozhikodeZone[] {
  const hasNature = prefs.interests.includes('Nature') || prefs.interests.includes('Adventure');
  const hasBeaches = prefs.interests.includes('Beaches');
  const hasHeritageOrShopping =
    prefs.interests.includes('Culture') ||
    prefs.interests.includes('History') ||
    prefs.interests.includes('Shopping') ||
    prefs.interests.includes('Food') ||
    prefs.interests.includes('Local Experiences');

  let baseOrder: KozhikodeZone[];

  if (hasNature && !hasBeaches && !hasHeritageOrShopping) {
    baseOrder = [
      'Eastern Foothills',
      'Kakkayam & Peruvannamuzhi',
      'South Coast & Beypore',
      'North Coast & Payyoli',
      'City Core',
    ];
  } else if (hasNature && hasBeaches) {
    baseOrder = [
      'City Core',
      'Eastern Foothills',
      'North Coast & Payyoli',
      'Kakkayam & Peruvannamuzhi',
      'South Coast & Beypore',
    ];
  } else if (hasBeaches && !hasNature) {
    baseOrder = [
      'City Core',
      'South Coast & Beypore',
      'North Coast & Payyoli',
      'City Core',
      'North Coast & Payyoli',
    ];
  } else {
    baseOrder = [
      'City Core',
      'South Coast & Beypore',
      'North Coast & Payyoli',
      'Eastern Foothills',
      'Kakkayam & Peruvannamuzhi',
    ];
  }

  // Deterministic rotation for alternate curated routes when regenerating
  if (variantIndex % 3 === 1) {
    return [
      baseOrder[1] ?? 'South Coast & Beypore',
      baseOrder[0] ?? 'City Core',
      baseOrder[2] ?? 'North Coast & Payyoli',
      baseOrder[3] ?? 'Eastern Foothills',
      baseOrder[4] ?? 'Kakkayam & Peruvannamuzhi',
    ];
  }
  if (variantIndex % 3 === 2) {
    return [
      baseOrder[2] ?? 'North Coast & Payyoli',
      baseOrder[0] ?? 'City Core',
      baseOrder[3] ?? 'Eastern Foothills',
      baseOrder[1] ?? 'South Coast & Beypore',
      baseOrder[4] ?? 'Kakkayam & Peruvannamuzhi',
    ];
  }

  return baseOrder;
}

function getZoneTheme(zone: KozhikodeZone, dayNumber: number): string {
  switch (zone) {
    case 'City Core':
      return dayNumber === 1
        ? 'Civic Core, Heritage Lanes & Sunset Waterfront'
        : 'Old Kozhikode Museums, Bazaars & Coastal Walk';
    case 'South Coast & Beypore':
      return 'Beypore Uru Craftsmanship & Kadalundi Estuary';
    case 'North Coast & Payyoli':
      return 'Northern Shores, Craft Village & Coastal Heritage';
    case 'Eastern Foothills':
      return 'Western Ghats Cascades & Misty Hill Viewpoints';
    case 'Kakkayam & Peruvannamuzhi':
      return 'Kakkayam Sanctuary, Dams & Forest Streams';
  }
}

function scoreDestination(
  dest: Destination,
  prefs: TripPreferences,
  tier: BudgetTier,
  variantIndex: number
): number {
  let score = 0;

  // Interest alignment
  for (const interest of prefs.interests) {
    if (dest.interests.includes(interest)) {
      score += 4;
    }
  }

  // Group-type contextual affinity
  if (
    prefs.travellerType === 'Family' &&
    (dest.id === 'regional-science-centre' ||
      dest.id === 'malabar-botanical-garden' ||
      dest.id === 'peruvannamuzhi-dam' ||
      dest.id === 'sargaalaya-crafts-village')
  ) {
    score += 3;
  }

  if (
    prefs.interests.includes('Food') &&
    (dest.id === 'sm-street' ||
      dest.id === 'kozhikode-beach' ||
      dest.id === 'mishkal-mosque' ||
      dest.id === 'beypore-beach')
  ) {
    score += 2;
  }

  // Budget discipline: strictly favor free or low-fee sights on economical budgets
  const fee = dest.verifiedEntryFeeINR ?? 40;
  if (tier === 'economical') {
    if (fee === 0) score += 5;
    else if (fee <= 50) score += 1;
    else score -= 4;
    if (dest.pricingType === 'Activity-based charges' && (dest.optionalActivityCostINR ?? 0) > 300) {
      score -= 3;
    }
  } else if (tier === 'comfort') {
    if (dest.pricingType === 'Paid entry' || dest.pricingType === 'Activity-based charges') {
      score += 2;
    }
  }

  // Deliberately mix popular and lesser-known places across variants
  if (variantIndex % 2 === 1 && dest.isLesserKnown) {
    score += 3;
  } else if (variantIndex % 2 === 0 && !dest.isLesserKnown) {
    score += 1.5;
  } else if (dest.isLesserKnown) {
    score += 1;
  }

  return score;
}

function scoreFoodCandidate(
  food: FoodDiscovery,
  zone: KozhikodeZone,
  tier: BudgetTier,
  mealTime: 'Breakfast' | 'Lunch' | 'Evening Snack' | 'Dinner',
  variantIndex: number
): number {
  let score = 0;

  // Geographically convenient to the day's destinations
  if (food.zone === zone) {
    score += 5;
  } else if (food.zone === 'City Core') {
    // Central Kozhikode sits along transit hubs for outer day trips
    score += 2;
  }

  // Budget alignment
  if (tier === 'economical') {
    if (food.priceTier === 'budget' || food.priceTier === 'snack') score += 4;
    else if (food.priceTier === 'regular') score += 1;
    else score -= 4;
  } else if (tier === 'standard') {
    if (food.priceTier === 'regular' || food.priceTier === 'snack') score += 3;
    else if (food.priceTier === 'budget') score += 2;
  } else {
    if (food.priceTier === 'premium' || food.priceTier === 'regular') score += 3;
    else if (food.priceTier === 'snack') score += 2;
  }

  // Encourage authentic meal-category variety across the day
  if (mealTime === 'Breakfast' && food.category === 'Local Eatery & Chayakkada') score += 3;
  if (mealTime === 'Lunch' && (food.category === 'Traditional Mess' || food.category === 'Heritage & Casual Dining')) score += 3;
  if (mealTime === 'Evening Snack' && food.category === 'Cool Bar & Street Drinks') score += 3;
  if (mealTime === 'Dinner' && (food.category === 'Heritage & Casual Dining' || food.category === 'Café & Contemporary')) score += 3;

  // Prefer specialized spots (fewer mealTimes) first so versatile spots stay available for later days
  score += Math.max(0, 4 - food.mealTimes.length);

  // Deterministic tie-breaker rotation across regeneration variants
  const hash = (food.id.charCodeAt(0) + variantIndex * 7) % 3;
  score += hash * 0.25;

  return score;
}

function selectFoodPlanForDay(
  zone: KozhikodeZone,
  tier: BudgetTier,
  variantIndex: number,
  usedFoodIds: Set<string>
): DayFoodPlanItem[] {
  const meals: Array<'Breakfast' | 'Lunch' | 'Evening Snack' | 'Dinner'> = [
    'Breakfast',
    'Lunch',
    'Evening Snack',
    'Dinner',
  ];

  const planItems: DayFoodPlanItem[] = [];

  for (const mealTime of meals) {
    // 1. Unused food spots matching mealTime AND strict budget tier
    let candidates = KOZHIKODE_FOOD_DISCOVERIES.filter((food) => {
      if (usedFoodIds.has(food.id)) return false;
      if (!food.mealTimes.includes(mealTime)) return false;
      if (tier === 'economical') {
        return food.priceTier === 'budget' || food.priceTier === 'snack';
      }
      if (tier === 'standard') {
        return food.priceTier !== 'premium';
      }
      return true;
    });

    // 2. If strict tier pool is exhausted, fall back to any remaining unused spot for this mealTime
    if (candidates.length === 0) {
      candidates = KOZHIKODE_FOOD_DISCOVERIES.filter(
        (food) =>
          !usedFoodIds.has(food.id) &&
          food.mealTimes.includes(mealTime) &&
          (tier !== 'economical' || food.priceTier !== 'premium')
      );
    }

    // 3. If no unused verified food spots remain for this mealTime, show fewer recommendations rather than repeating
    if (candidates.length === 0) {
      continue;
    }

    candidates.sort(
      (a, b) =>
        scoreFoodCandidate(b, zone, tier, mealTime, variantIndex) -
        scoreFoodCandidate(a, zone, tier, mealTime, variantIndex)
    );

    const picked = candidates[0];
    usedFoodIds.add(picked.id);

    const costPerPerson =
      tier === 'economical'
        ? Math.min(picked.indicativeMealCostINR, mealTime === 'Evening Snack' ? 65 : 140)
        : picked.indicativeMealCostINR;

    planItems.push({
      mealTime,
      foodId: picked.id,
      estimatedCostPerPersonINR: costPerPerson,
    });
  }

  return planItems;
}

function getZoneScheduleSummary(zone: KozhikodeZone, tier: BudgetTier): string {
  const transitNote =
    tier === 'economical'
      ? 'Prioritises walking between adjacent sights alongside local city or KSRTC buses.'
      : tier === 'standard'
        ? 'Combines local buses and shared auto-rickshaws for direct point-to-point hops.'
        : 'Uses private auto or hired local vehicle transfers between dispersed stops.';

  switch (zone) {
    case 'City Core':
      return `Compact central Kozhikode loop pairing morning heritage grounds, midday galleries, and evening waterfront or bazaar walks. ${transitNote}`;
    case 'South Coast & Beypore':
      return `Focused southern estuary route from morning mangrove shores at Kadalundi to Beypore’s afternoon boatyards and breakwater. ${transitNote}`;
    case 'North Coast & Payyoli':
      return `Single coastal corridor north along NH 66 combining calm beaches, craft studio visits, and afternoon lighthouse hours (3–6 PM). ${transitNote}`;
    case 'Eastern Foothills':
      return `Early-morning departure to the Western Ghats foothills for waterfalls and valley viewpoints while daytime trails remain cool. ${transitNote}`;
    case 'Kakkayam & Peruvannamuzhi':
      return `Grouped Koorachundu–Kakkayam hill circuit keeping reservoir and stream stops aligned with daytime forest gate hours. ${transitNote}`;
  }
}

export function buildStructuredItinerary(
  preferences: TripPreferences,
  variantIndex = 0
): ItineraryPlan {
  const clampedDays = Math.min(5, Math.max(1, Math.round(preferences.days)));
  const tier = determineBudgetTier(preferences);
  const zoneSequence = getZoneSequenceForPreferences(preferences, variantIndex);
  const usedDestIds = new Set<string>();
  const usedFoodIds = new Set<string>();
  const days: ItineraryDay[] = [];

  for (let i = 0; i < clampedDays; i++) {
    const primaryZone = zoneSequence[i % zoneSequence.length];

    // Prefer destinations inside the day's geographic zone to keep transport realistic
    const zoneMatches = KOZHIKODE_DESTINATIONS.filter(
      (d) => d.zone === primaryZone && !usedDestIds.has(d.id)
    ).sort(
      (a, b) =>
        scoreDestination(b, preferences, tier, variantIndex) -
        scoreDestination(a, preferences, tier, variantIndex)
    );

    const fallbackPool = KOZHIKODE_DESTINATIONS.filter((d) => !usedDestIds.has(d.id)).sort(
      (a, b) =>
        scoreDestination(b, preferences, tier, variantIndex) -
        scoreDestination(a, preferences, tier, variantIndex)
    );

    const combined = [...zoneMatches];
    for (const item of fallbackPool) {
      if (combined.length >= 4) break;
      if (!combined.some((c) => c.id === item.id)) {
        combined.push(item);
      }
    }

    // Realistic travel schedule: fewer stops on outer hill/dam zones, 3-4 on compact city core
    const maxStops =
      primaryZone === 'Eastern Foothills' || primaryZone === 'Kakkayam & Peruvannamuzhi'
        ? 2
        : primaryZone === 'City Core'
          ? 4
          : 3;

    const chosen = combined.slice(0, maxStops);
    chosen.forEach((d) => usedDestIds.add(d.id));

    // Order stops chronologically by bestTimeOfDay (respecting opening windows like Thikkodi Lighthouse 3-6 PM)
    const chronological = [...chosen].sort(
      (a, b) =>
        TIME_SLOTS_ORDER.indexOf(a.bestTimeOfDay) - TIME_SLOTS_ORDER.indexOf(b.bestTimeOfDay)
    );

    const stops: ItineraryStop[] = chronological.map((dest, idx) => ({
      instanceId: `day-${i + 1}-v${variantIndex}-${idx + 1}-${dest.id}`,
      destinationId: dest.id,
      timeSlot: dest.bestTimeOfDay,
      durationHours: dest.visitDurationHours,
      includeOptionalActivity:
        tier === 'comfort' && Boolean(dest.optionalActivityCostINR) && dest.optionalActivityCostINR! <= 300,
    }));

    const foodPlan = selectFoodPlanForDay(primaryZone, tier, variantIndex, usedFoodIds);

    days.push({
      dayNumber: i + 1,
      theme: getZoneTheme(primaryZone, i + 1),
      primaryZone,
      stops,
      foodPlan,
      scheduleSummary: getZoneScheduleSummary(primaryZone, tier),
    });
  }

  const budgetModeLabel =
    tier === 'economical'
      ? 'Economical Local Plan (Free/Low-Fee Sights & Public Transit)'
      : tier === 'standard'
        ? 'Balanced Kozhikode Plan'
        : 'Comfort Kozhikode Plan';

  const now = new Date().toISOString();
  return {
    id: `koz-plan-${Date.now()}`,
    createdAt: now,
    updatedAt: now,
    variantIndex,
    budgetModeLabel,
    preferences: { ...preferences, days: clampedDays },
    days,
  };
}

export function assignSequentialTimeSlots(stops: ItineraryStop[]): ItineraryStop[] {
  return stops.map((stop, idx) => ({
    ...stop,
    timeSlot: TIME_SLOTS_ORDER[Math.min(idx, TIME_SLOTS_ORDER.length - 1)],
  }));
}

function estimateDayTransport(
  day: ItineraryDay,
  travellers: number,
  tier: BudgetTier
): { transportINR: number; modeNote: string } {
  const stopCount = day.stops.length;
  if (stopCount === 0) {
    return { transportINR: 0, modeNote: 'No stops scheduled' };
  }

  const zonesVisited = new Set<KozhikodeZone>();
  day.stops.forEach((s) => {
    const dest = getDestinationById(s.destinationId);
    if (dest) zonesVisited.add(dest.zone);
  });

  const hasOutstation =
    zonesVisited.has('Eastern Foothills') || zonesVisited.has('Kakkayam & Peruvannamuzhi');
  const hasNorthCoast = zonesVisited.has('North Coast & Payyoli');
  const hasSouthCoast = zonesVisited.has('South Coast & Beypore');
  const multiZonePenalty = Math.max(0, zonesVisited.size - 1);

  if (tier === 'economical') {
    // Public KSRTC/city buses + shared autos + walking in City Core
    const perPersonFare = hasOutstation
      ? 190
      : hasNorthCoast
        ? 135
        : hasSouthCoast
          ? 95
          : 70;
    const hopCost = Math.max(0, stopCount - 1) * 15;
    const total = (perPersonFare + hopCost + multiZonePenalty * 60) * travellers;
    return {
      transportINR: total,
      modeNote: hasOutstation
        ? 'KSRTC bus & shared local jeep/auto'
        : zonesVisited.has('City Core') && zonesVisited.size === 1
          ? 'Walking & city bus / shared auto'
          : 'City / KSRTC bus & short auto hops',
    };
  }

  if (tier === 'standard') {
    const vehicles = Math.ceil(travellers / 3);
    const baseZoneCost = hasOutstation
      ? 950
      : hasNorthCoast
        ? 620
        : hasSouthCoast
          ? 380
          : 240;
    const stopHop = stopCount * 75;
    const total = (baseZoneCost + stopHop + multiZonePenalty * 250) * vehicles;
    return {
      transportINR: total,
      modeNote: hasOutstation
        ? 'Bus + local auto / shared cab segments'
        : 'Auto-rickshaws & local bus transfers',
    };
  }

  // Comfort tier: private cab / auto day hire
  const vehicles = Math.ceil(travellers / 4);
  const baseCabCost = hasOutstation
    ? 2200
    : hasNorthCoast
      ? 1500
      : hasSouthCoast
        ? 950
        : 650;
  const total = (baseCabCost + multiZonePenalty * 450) * vehicles;
  return {
    transportINR: total,
    modeNote: 'Private cab / dedicated auto transfers',
  };
}

export function calculateBudgetBreakdown(plan: ItineraryPlan): BudgetBreakdown {
  const { preferences } = plan;
  const travellers = Math.max(1, preferences.travellerCount);
  const tier = determineBudgetTier(preferences);

  let foodAndBeveragesINR = 0;
  let localTransportINR = 0;
  let entryFeesAndActivitiesINR = 0;
  let miscellaneousINR = 0;

  const dailyExpenses: DayExpenseBreakdown[] = [];

  for (const day of plan.days) {
    // 1. Entry fees & optional activities
    let dayEntry = 0;
    for (const stop of day.stops) {
      const dest = getDestinationById(stop.destinationId);
      if (!dest) continue;
      // Only add verified/expected entry fee; if requires confirmation, include modest ₹20 placeholder only for non-free places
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
      dayEntry += (entryPerPerson + activityPerPerson) * travellers;
    }

    // 2. Food & beverages (per person per meal)
    const dayFoodPerPerson = day.foodPlan.reduce(
      (sum, item) => sum + item.estimatedCostPerPersonINR,
      0
    );
    const dayFood = dayFoodPerPerson * travellers;

    // 3. Local transportation
    const { transportINR: dayTransport, modeNote } = estimateDayTransport(
      day,
      travellers,
      tier
    );

    // 4. Miscellaneous (drinking water, small local incidentals — shopping excluded/optional)
    const miscPerPerson = tier === 'economical' ? 40 : tier === 'standard' ? 65 : 100;
    const dayMisc = miscPerPerson * travellers;

    const dayTotalINR = dayFood + dayTransport + dayEntry + dayMisc;

    foodAndBeveragesINR += dayFood;
    localTransportINR += dayTransport;
    entryFeesAndActivitiesINR += dayEntry;
    miscellaneousINR += dayMisc;

    dailyExpenses.push({
      dayNumber: day.dayNumber,
      foodINR: dayFood,
      transportINR: dayTransport,
      entryAndActivitiesINR: dayEntry,
      miscellaneousINR: dayMisc,
      dayTotalINR,
      transportModeNote: modeNote,
    });
  }

  const estimatedTotalGroupINR =
    foodAndBeveragesINR +
    localTransportINR +
    entryFeesAndActivitiesINR +
    miscellaneousINR;

  const estimatedPerPersonINR = Math.round(estimatedTotalGroupINR / travellers);
  const varianceINR = preferences.totalBudgetINR - estimatedTotalGroupINR;
  const isWithinBudget = varianceINR >= 0;

  // Minimum practical budget floor (economical meals + public bus/walk + water)
  const minimumPracticalPerPersonPerDay = 460;
  const minimumPracticalBudgetINR =
    minimumPracticalPerPersonPerDay * travellers * Math.max(1, plan.days.length);

  let budgetGuidanceNote: string | undefined;
  if (!isWithinBudget) {
    if (preferences.totalBudgetINR < minimumPracticalBudgetINR) {
      const affordableDays = Math.max(
        1,
        Math.floor(preferences.totalBudgetINR / (minimumPracticalPerPersonPerDay * travellers))
      );
      budgetGuidanceNote = `A budget of ${formatINR(preferences.totalBudgetINR)} for ${travellers} ${
        travellers === 1 ? 'traveller' : 'travellers'
      } over ${plan.days.length} ${
        plan.days.length === 1 ? 'day' : 'days'
      } falls below minimum local food and public transit costs (~${formatINR(
        minimumPracticalBudgetINR
      )}). Practical alternative: shorten to ${affordableDays} ${
        affordableDays === 1 ? 'day' : 'days'
      } or raise the budget to at least ${formatINR(estimatedTotalGroupINR)}.`;
    } else {
      budgetGuidanceNote = `Current selections exceed your ${formatINR(
        preferences.totalBudgetINR
      )} limit by ${formatINR(
        Math.abs(varianceINR)
      )}. Remove optional paid activities, swap outstation hill legs for City Core free attractions, or switch to public transit.`;
    }
  }

  return {
    foodAndBeveragesINR,
    localTransportINR,
    entryFeesAndActivitiesINR,
    miscellaneousINR,
    estimatedTotalGroupINR,
    estimatedPerPersonINR,
    targetBudgetINR: preferences.totalBudgetINR,
    varianceINR,
    isWithinBudget,
    dailyExpenses,
    budgetGuidanceNote,
    minimumPracticalBudgetINR,
  };
}
