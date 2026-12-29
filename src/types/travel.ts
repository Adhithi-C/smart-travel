export type AppPage = 'home' | 'planner' | 'itinerary' | 'map' | 'packages' | 'guides' | 'bookings';

export type TravellerType = 'Solo' | 'Couple' | 'Family' | 'Friends';

export type InterestCategory =
  | 'Food'
  | 'Culture'
  | 'Beaches'
  | 'Nature'
  | 'History'
  | 'Adventure'
  | 'Shopping'
  | 'Local Experiences';

export type TimeSlot = 'Morning' | 'Midday' | 'Afternoon' | 'Evening';

export type PricingClassification =
  | 'Free entry'
  | 'Paid entry'
  | 'Activity-based charges'
  | 'Charges requiring confirmation';

export type KozhikodeZone =
  | 'City Core'
  | 'South Coast & Beypore'
  | 'North Coast & Payyoli'
  | 'Eastern Foothills'
  | 'Kakkayam & Peruvannamuzhi';

export interface Destination {
  id: string;
  name: string;
  area: string;
  zone: KozhikodeZone;
  category: 'Beaches & Coast' | 'Nature & Hills' | 'Heritage & Museums' | 'Shopping & Bazaars';
  interests: InterestCategory[];
  summary: string;
  editorialDescription: string;
  visitDurationHours: number;
  pricingType: PricingClassification;
  verifiedEntryFeeINR: number | null;
  entryFeeLabel: string;
  optionalActivityLabel?: string;
  optionalActivityCostINR?: number;
  openingHours: string;
  bestTimeOfDay: TimeSlot;
  coordinates: [number, number];
  imageUrl: string;
  imagePositionClass?: string;
  isLesserKnown: boolean;
  sourceRef: string;
  accessibilityNote?: string;
}

export type FoodPriceTier = 'budget' | 'regular' | 'premium' | 'snack';

export interface FoodDiscovery {
  id: string;
  name: string;
  category:
    | 'Local Eatery & Chayakkada'
    | 'Traditional Mess'
    | 'Heritage & Casual Dining'
    | 'Café & Contemporary'
    | 'Cool Bar & Street Drinks';
  priceTier: FoodPriceTier;
  neighborhood: string;
  zone: KozhikodeZone;
  specialities: string[];
  description: string;
  indicativePriceRangeINR: string;
  indicativeMealCostINR: number;
  openingHours: string;
  hoursVerified: boolean;
  mealTimes: Array<'Breakfast' | 'Lunch' | 'Evening Snack' | 'Dinner'>;
  coordinates: [number, number];
  imageUrl: string;
}

export interface ShoppingVenue {
  id: string;
  name: string;
  type: 'Shopping Mall' | 'Heritage Bazaar';
  location: string;
  zone: KozhikodeZone;
  operationalStatus: string;
  openingHours: string;
  facilities: string[];
  summary: string;
  coordinates: [number, number];
  imageUrl: string;
  sourceRef: string;
}

export interface TravelPackage {
  id: string;
  title: string;
  durationLabel: string;
  days: number;
  focus: string;
  summary: string;
  highlights: string[];
  indicativePricePerPersonINR: number;
  groupSizeLabel: string;
  destinationIds: string[];
  imageUrl: string;
}

export interface LocalGuide {
  id: string;
  name: string;
  initials: string;
  phone: string;
  languages: string[];
  specialties: string[];
  experienceYears: number;
  neighborhoodFocus: string;
  bio: string;
  indicativeDayRateINR: number;
}

export interface TripPreferences {
  days: number;
  travellerType: TravellerType;
  travellerCount: number;
  interests: InterestCategory[];
  totalBudgetINR: number;
}

export interface ItineraryStop {
  instanceId: string;
  destinationId: string;
  timeSlot: TimeSlot;
  durationHours: number;
  includeOptionalActivity: boolean;
  note?: string;
}

export interface DayFoodPlanItem {
  mealTime: 'Breakfast' | 'Lunch' | 'Evening Snack' | 'Dinner';
  foodId: string;
  estimatedCostPerPersonINR: number;
}

export interface DayExpenseBreakdown {
  dayNumber: number;
  foodINR: number;
  transportINR: number;
  entryAndActivitiesINR: number;
  miscellaneousINR: number;
  dayTotalINR: number;
  transportModeNote: string;
}

export interface ItineraryDay {
  dayNumber: number;
  theme: string;
  primaryZone: KozhikodeZone;
  stops: ItineraryStop[];
  foodPlan: DayFoodPlanItem[];
  scheduleSummary: string;
}

export interface ItineraryPlan {
  id: string;
  createdAt: string;
  updatedAt: string;
  variantIndex: number;
  budgetModeLabel: string;
  preferences: TripPreferences;
  days: ItineraryDay[];
}

export interface BudgetBreakdown {
  foodAndBeveragesINR: number;
  localTransportINR: number;
  entryFeesAndActivitiesINR: number;
  miscellaneousINR: number;
  estimatedTotalGroupINR: number;
  estimatedPerPersonINR: number;
  targetBudgetINR: number;
  varianceINR: number;
  isWithinBudget: boolean;
  dailyExpenses: DayExpenseBreakdown[];
  budgetGuidanceNote?: string;
  minimumPracticalBudgetINR: number;
}

export interface EnquirySubmission {
  id: string;
  type: 'package' | 'guide';
  targetId: string;
  targetName: string;
  travellerName: string;
  email: string;
  phone: string;
  preferredDate: string;
  travellerCount: number;
  notes: string;
  submittedAt: string;
}

export type BookingTargetType = 'package' | 'guide' | 'itinerary';

export type BookingStatus = 'Confirmed' | 'Cancelled';

export type BookingPaymentOption =
  | 'UPI on Confirmation'
  | 'Pay at Pickup / Venue';

export interface BookingSubmission {
  id: string;
  referenceCode: string;
  type: BookingTargetType;
  targetId: string;
  targetName: string;
  subtitle: string;
  startDate: string;
  durationDays: number;
  sessionTier: string;
  travellerCount: number;
  travellerName: string;
  email: string;
  phone: string;
  pickupLocation: string;
  specialRequests: string;
  selectedAddons: string[];
  selectedGuideId?: string;
  selectedGuideName?: string;
  selectedGuidePhone?: string;
  guideAmountINR?: number;
  baseAmountINR: number;
  addonsAmountINR: number;
  totalAmountINR: number;
  paymentMethod: BookingPaymentOption;
  status: BookingStatus;
  createdAt: string;
}

export type FeedbackCategory =
  | 'Booking Experience'
  | 'Curated Packages'
  | 'Local Guides'
  | 'Trip Planner & Budget'
  | 'Interactive Map & Food Guide'
  | 'General App Feedback';

export interface FeedbackSubmission {
  id: string;
  category: FeedbackCategory;
  rating: 1 | 2 | 3 | 4 | 5;
  highlights: string[];
  comment: string;
  travellerName: string;
  relatedBookingRef?: string;
  relatedItemName?: string;
  submittedAt: string;
}
