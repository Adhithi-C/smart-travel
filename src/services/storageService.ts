import {
  BookingSubmission,
  EnquirySubmission,
  FeedbackSubmission,
  ItineraryPlan,
  TripPreferences,
} from '../types/travel';

const KEYS = {
  PREFERENCES: 'smart_travel_kozhikode_preferences_v2',
  ITINERARY: 'smart_travel_kozhikode_itinerary_v2',
  ENQUIRIES: 'smart_travel_kozhikode_enquiries_v2',
  BOOKINGS: 'smart_travel_kozhikode_bookings_v2',
  FEEDBACK: 'smart_travel_kozhikode_feedback_v2',
} as const;

export const DEFAULT_TRIP_PREFERENCES: TripPreferences = {
  days: 3,
  travellerType: 'Couple',
  travellerCount: 2,
  interests: ['Food', 'Culture', 'Beaches'],
  totalBudgetINR: 5000,
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeStorage<T>(key: string, value: T): boolean {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export const storageService = {
  getPreferences(): TripPreferences {
    const saved = readStorage<Partial<TripPreferences>>(KEYS.PREFERENCES, DEFAULT_TRIP_PREFERENCES);
    return {
      days: typeof saved.days === 'number' ? saved.days : DEFAULT_TRIP_PREFERENCES.days,
      travellerType: saved.travellerType ?? DEFAULT_TRIP_PREFERENCES.travellerType,
      travellerCount:
        typeof saved.travellerCount === 'number'
          ? saved.travellerCount
          : DEFAULT_TRIP_PREFERENCES.travellerCount,
      interests:
        Array.isArray(saved.interests) && saved.interests.length > 0
          ? saved.interests
          : DEFAULT_TRIP_PREFERENCES.interests,
      totalBudgetINR:
        typeof saved.totalBudgetINR === 'number'
          ? saved.totalBudgetINR
          : DEFAULT_TRIP_PREFERENCES.totalBudgetINR,
    };
  },

  savePreferences(preferences: TripPreferences): void {
    writeStorage(KEYS.PREFERENCES, preferences);
  },

  getItinerary(): ItineraryPlan | null {
    const saved = readStorage<ItineraryPlan | null>(KEYS.ITINERARY, null);
    if (!saved || !Array.isArray(saved.days)) return null;
    // Ensure older cached structures without primaryZone or foodPlan do not crash
    const valid = saved.days.every(
      (d) =>
        typeof d.dayNumber === 'number' &&
        Array.isArray(d.stops) &&
        Array.isArray(d.foodPlan)
    );
    return valid ? saved : null;
  },

  saveItinerary(plan: ItineraryPlan): void {
    writeStorage(KEYS.ITINERARY, plan);
  },

  clearItinerary(): void {
    try {
      window.localStorage.removeItem(KEYS.ITINERARY);
    } catch {
      // Ignore
    }
  },

  getEnquiries(): EnquirySubmission[] {
    return readStorage<EnquirySubmission[]>(KEYS.ENQUIRIES, []);
  },

  addEnquiry(enquiry: EnquirySubmission): {
    success: boolean;
    enquiries: EnquirySubmission[];
  } {
    const existing = readStorage<EnquirySubmission[]>(KEYS.ENQUIRIES, []);
    const updated = [enquiry, ...existing];
    const success = writeStorage(KEYS.ENQUIRIES, updated);
    return { success, enquiries: success ? updated : existing };
  },

  getBookings(): BookingSubmission[] {
    return readStorage<BookingSubmission[]>(KEYS.BOOKINGS, []);
  },

  addBooking(booking: BookingSubmission): {
    success: boolean;
    bookings: BookingSubmission[];
  } {
    const existing = readStorage<BookingSubmission[]>(KEYS.BOOKINGS, []);
    const updated = [booking, ...existing];
    const success = writeStorage(KEYS.BOOKINGS, updated);
    return { success, bookings: success ? updated : existing };
  },

  cancelBooking(bookingId: string): {
    success: boolean;
    bookings: BookingSubmission[];
  } {
    const existing = readStorage<BookingSubmission[]>(KEYS.BOOKINGS, []);
    const updated = existing.map((item) =>
      item.id === bookingId ? { ...item, status: 'Cancelled' as const } : item
    );
    const success = writeStorage(KEYS.BOOKINGS, updated);
    return { success, bookings: success ? updated : existing };
  },

  getFeedback(): FeedbackSubmission[] {
    return readStorage<FeedbackSubmission[]>(KEYS.FEEDBACK, []);
  },

  addFeedback(feedback: FeedbackSubmission): {
    success: boolean;
    feedbacks: FeedbackSubmission[];
  } {
    const existing = readStorage<FeedbackSubmission[]>(KEYS.FEEDBACK, []);
    const updated = [feedback, ...existing];
    const success = writeStorage(KEYS.FEEDBACK, updated);
    return { success, feedbacks: success ? updated : existing };
  },
};
