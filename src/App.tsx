import { useEffect, useState } from 'react';
import { BookingModal, BookingTarget } from './components/BookingModal';
import { BookingsView } from './components/BookingsView';
import { EnquiryModal, EnquiryTarget } from './components/EnquiryModal';
import { FeedbackContext, FeedbackLayer } from './components/FeedbackLayer';
import { Footer } from './components/Footer';
import { GuidesView } from './components/GuidesView';
import { HomeView } from './components/HomeView';
import { ItineraryView } from './components/ItineraryView';
import { MapView } from './components/MapView';
import { Navbar } from './components/Navbar';
import { PackagesView } from './components/PackagesView';
import { TripPlannerView } from './components/TripPlannerView';
import {
  assignSequentialTimeSlots,
  buildStructuredItinerary,
  getDestinationById,
} from './services/itineraryService';
import { storageService } from './services/storageService';
import {
  AppPage,
  BookingSubmission,
  EnquirySubmission,
  FeedbackSubmission,
  ItineraryPlan,
  TripPreferences,
} from './types/travel';

const PAGE_LABELS: Record<AppPage, string> = {
  home: 'Home',
  planner: 'Trip Planner',
  itinerary: 'Itinerary',
  map: 'Map',
  packages: 'Packages',
  guides: 'Local Guides',
  bookings: 'Bookings',
};

export default function App() {
  const [currentPage, setCurrentPage] = useState<AppPage>('home');
  const [pageHistory, setPageHistory] = useState<AppPage[]>([]);
  const [plannerStep, setPlannerStep] = useState<1 | 2 | 3 | 4>(1);
  const [preferences, setPreferences] = useState<TripPreferences>(() =>
    storageService.getPreferences()
  );
  const [itinerary, setItinerary] = useState<ItineraryPlan | null>(() =>
    storageService.getItinerary()
  );
  const [enquiries, setEnquiries] = useState<EnquirySubmission[]>(() =>
    storageService.getEnquiries()
  );
  const [bookings, setBookings] = useState<BookingSubmission[]>(() =>
    storageService.getBookings()
  );
  const [feedbacks, setFeedbacks] = useState<FeedbackSubmission[]>(() =>
    storageService.getFeedback()
  );
  const [focusedMapTarget, setFocusedMapTarget] = useState<string | null>(null);
  const [enquiryTarget, setEnquiryTarget] = useState<EnquiryTarget | null>(null);
  const [bookingTarget, setBookingTarget] = useState<BookingTarget | null>(null);
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const [feedbackContext, setFeedbackContext] = useState<FeedbackContext | null>(null);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [currentPage]);

  const navigateTo = (page: AppPage) => {
    if (page === currentPage) return;
    if (page === 'home') {
      setPageHistory([]);
    } else {
      setPageHistory((prev) =>
        prev[prev.length - 1] === currentPage ? prev : [...prev, currentPage]
      );
    }
    if (page === 'planner') {
      setPlannerStep(1);
    }
    setCurrentPage(page);
  };

  const canGoBack = currentPage !== 'home' || pageHistory.length > 0;
  const previousPage: AppPage = pageHistory[pageHistory.length - 1] ?? 'home';
  const backLabel =
    currentPage === 'planner' && plannerStep > 1
      ? `Back to Step ${plannerStep - 1}`
      : `Back to ${PAGE_LABELS[previousPage]}`;

  const handleGoBack = () => {
    if (currentPage === 'planner' && plannerStep > 1) {
      setPlannerStep((prev) => (prev > 1 ? ((prev - 1) as 1 | 2 | 3 | 4) : 1));
      return;
    }
    if (pageHistory.length === 0) {
      setCurrentPage('home');
      return;
    }
    const targetPage = pageHistory[pageHistory.length - 1];
    setPageHistory((prev) => prev.slice(0, -1));
    setCurrentPage(targetPage);
  };

  const handleCompletePlanner = (nextPrefs: TripPreferences) => {
    setPreferences(nextPrefs);
    storageService.savePreferences(nextPrefs);
    const builtPlan = buildStructuredItinerary(nextPrefs, 0);
    setItinerary(builtPlan);
    storageService.saveItinerary(builtPlan);
    navigateTo('itinerary');
  };

  const handleUpdateItinerary = (nextPlan: ItineraryPlan) => {
    setItinerary(nextPlan);
    setPreferences(nextPlan.preferences);
    storageService.savePreferences(nextPlan.preferences);
    storageService.saveItinerary(nextPlan);
  };

  const handleRegenerateItinerary = () => {
    const activePrefs = itinerary?.preferences ?? preferences;
    const nextVariant = ((itinerary?.variantIndex ?? 0) + 1) % 3;
    const rebuilt = buildStructuredItinerary(activePrefs, nextVariant);
    setItinerary(rebuilt);
    storageService.saveItinerary(rebuilt);
  };

  const handleFocusDestinationOnMap = (destinationId: string) => {
    setFocusedMapTarget(destinationId);
    navigateTo('map');
  };

  const handleFocusCoordinatesOnMap = (targetId: string) => {
    setFocusedMapTarget(targetId);
    navigateTo('map');
  };

  const handleAddDestinationToDayOne = (destinationId: string) => {
    const dest = getDestinationById(destinationId);
    if (!dest) return;

    const basePlan = itinerary ?? buildStructuredItinerary(preferences, 0);
    const firstDay = basePlan.days[0];
    if (!firstDay) return;

    const alreadyOnDayOne = firstDay.stops.some((s) => s.destinationId === destinationId);
    if (alreadyOnDayOne) {
      if (!itinerary) {
        setItinerary(basePlan);
        storageService.saveItinerary(basePlan);
      }
      return;
    }

    const updatedDays = basePlan.days.map((day, idx) => {
      if (idx !== 0) return day;
      const nextStops = assignSequentialTimeSlots([
        ...day.stops,
        {
          instanceId: `day-1-map-${dest.id}-${Date.now()}`,
          destinationId: dest.id,
          timeSlot: dest.bestTimeOfDay,
          durationHours: dest.visitDurationHours,
          includeOptionalActivity: false,
        },
      ]);
      return { ...day, stops: nextStops };
    });

    const nextPlan: ItineraryPlan = {
      ...basePlan,
      updatedAt: new Date().toISOString(),
      days: updatedDays,
    };

    setItinerary(nextPlan);
    storageService.saveItinerary(nextPlan);
  };

  const handleSubmitEnquiry = (record: EnquirySubmission): boolean => {
    const result = storageService.addEnquiry(record);
    if (result.success) {
      setEnquiries(result.enquiries);
      return true;
    }
    return false;
  };

  const handleSubmitBooking = (record: BookingSubmission): boolean => {
    const result = storageService.addBooking(record);
    if (result.success) {
      setBookings(result.bookings);
      return true;
    }
    return false;
  };

  const handleCancelBooking = (bookingId: string) => {
    const result = storageService.cancelBooking(bookingId);
    if (result.success) {
      setBookings(result.bookings);
    }
  };

  const handleOpenFeedback = (context?: FeedbackContext) => {
    setFeedbackContext(context ?? null);
    setFeedbackOpen(true);
  };

  const handleSubmitFeedback = (record: FeedbackSubmission): boolean => {
    const result = storageService.addFeedback(record);
    if (result.success) {
      setFeedbacks(result.feedbacks);
      return true;
    }
    return false;
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF7F2] text-[#1C1917]">
      <Navbar
        currentPage={currentPage}
        onNavigate={navigateTo}
        hasSavedItinerary={Boolean(itinerary)}
        canGoBack={canGoBack}
        onBack={handleGoBack}
        backLabel={backLabel}
      />

      <main className="flex-1">
        {currentPage === 'home' && (
          <HomeView
            onStartPlanner={() => navigateTo('planner')}
            onNavigate={navigateTo}
            onFocusDestinationOnMap={handleFocusDestinationOnMap}
            onFocusCoordinatesOnMap={handleFocusCoordinatesOnMap}
            onOpenEnquiry={setEnquiryTarget}
            onOpenBooking={setBookingTarget}
          />
        )}

        {currentPage === 'planner' && (
          <TripPlannerView
            initialPreferences={preferences}
            onCompletePlanner={handleCompletePlanner}
            onCancel={handleGoBack}
            step={plannerStep}
            onStepChange={setPlannerStep}
          />
        )}

        {currentPage === 'itinerary' && (
          <ItineraryView
            itinerary={itinerary}
            onUpdateItinerary={handleUpdateItinerary}
            onRegenerateItinerary={handleRegenerateItinerary}
            onEditPreferences={() => navigateTo('planner')}
            onOpenPlanner={() => navigateTo('planner')}
            onViewMap={() => navigateTo('map')}
            onOpenBooking={setBookingTarget}
          />
        )}

        {currentPage === 'map' && (
          <MapView
            focusedTargetId={focusedMapTarget}
            itinerary={itinerary}
            onAddDestinationToDayOne={handleAddDestinationToDayOne}
            onNavigateToItinerary={() => navigateTo('itinerary')}
          />
        )}

        {currentPage === 'packages' && (
          <PackagesView
            enquiries={enquiries}
            onOpenEnquiry={setEnquiryTarget}
            onOpenBooking={setBookingTarget}
          />
        )}

        {currentPage === 'guides' && (
          <GuidesView
            enquiries={enquiries}
            onOpenEnquiry={setEnquiryTarget}
            onOpenBooking={setBookingTarget}
          />
        )}

        {currentPage === 'bookings' && (
          <BookingsView
            bookings={bookings}
            onCancelBooking={handleCancelBooking}
            onNavigate={navigateTo}
            onOpenFeedback={handleOpenFeedback}
          />
        )}
      </main>

      <Footer onNavigate={navigateTo} onOpenFeedback={() => handleOpenFeedback()} />

      <EnquiryModal
        target={enquiryTarget}
        onClose={() => setEnquiryTarget(null)}
        onSubmitEnquiry={handleSubmitEnquiry}
      />

      <BookingModal
        target={bookingTarget}
        onClose={() => setBookingTarget(null)}
        onSubmitBooking={handleSubmitBooking}
        onViewBookings={() => navigateTo('bookings')}
        onOpenFeedback={handleOpenFeedback}
      />

      <FeedbackLayer
        isOpen={feedbackOpen}
        context={feedbackContext}
        feedbacks={feedbacks}
        onOpen={handleOpenFeedback}
        onClose={() => setFeedbackOpen(false)}
        onSubmitFeedback={handleSubmitFeedback}
      />
    </div>
  );
}
