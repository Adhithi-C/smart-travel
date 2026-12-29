import { Calendar, CheckCircle2, MapPin, MessageSquarePlus, XCircle } from 'lucide-react';
import { useState } from 'react';
import { formatINR } from '../services/itineraryService';
import { AppPage, BookingSubmission } from '../types/travel';
import { FeedbackContext } from './FeedbackLayer';

interface BookingsViewProps {
  bookings: BookingSubmission[];
  onCancelBooking: (bookingId: string) => void;
  onNavigate: (page: AppPage) => void;
  onOpenFeedback: (context?: FeedbackContext) => void;
}

type BookingFilter = 'all' | 'Confirmed' | 'Cancelled';

export function BookingsView({
  bookings,
  onCancelBooking,
  onNavigate,
  onOpenFeedback,
}: BookingsViewProps) {
  const [filter, setFilter] = useState<BookingFilter>('all');
  const [confirmCancelId, setConfirmCancelId] = useState<string | null>(null);

  const visibleBookings = bookings.filter((b) =>
    filter === 'all' ? true : b.status === filter
  );
  const confirmedCount = bookings.filter((b) => b.status === 'Confirmed').length;

  return (
    <section className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="border-b border-[#E4DDD1] pb-6 flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium tracking-wider uppercase text-[#A84A28]">
            Reservations &amp; Trips ·{' '}
            <span className="tabular-nums">
              {confirmedCount} Confirmed {confirmedCount === 1 ? 'Booking' : 'Bookings'}
            </span>
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl text-[#1C1917] mt-1">
            Kozhikode Bookings
          </h1>
          <p className="text-sm text-[#57534E] mt-2 max-w-2xl">
            View your confirmed Kozhikode reservations, pickup details, and assigned local guides.
          </p>
        </div>

        {bookings.length > 0 && (
          <div className="inline-flex items-center gap-1 bg-[#F3EEE5] p-1 rounded-md border border-[#E4DDD1] self-start lg:self-auto">
            {(
              [
                { key: 'all', label: 'All' },
                { key: 'Confirmed', label: 'Confirmed' },
                { key: 'Cancelled', label: 'Cancelled' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setFilter(tab.key)}
                className={`px-3 py-1.5 text-xs font-medium rounded whitespace-nowrap transition-colors cursor-pointer ${
                  filter === tab.key
                    ? 'bg-[#143D2B] text-[#FAF7F2]'
                    : 'text-[#57534E] hover:text-[#1C1917]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {bookings.length === 0 ? (
        <div className="bg-[#FAF7F2] rounded-lg border border-[#E4DDD1] p-10 text-center space-y-5">
          <div className="space-y-2">
            <p className="font-serif text-2xl text-[#1C1917]">No bookings recorded yet</p>
            <p className="text-sm text-[#57534E] max-w-md mx-auto">
              Choose a curated package, connect with a local guide, or build a custom itinerary to
              complete your reservation.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('packages')}
              className="px-4 py-2.5 text-sm font-medium rounded-md bg-[#143D2B] text-[#FAF7F2] hover:bg-[#0F2F21] transition-colors cursor-pointer"
            >
              Browse Packages
            </button>
            <button
              type="button"
              onClick={() => onNavigate('guides')}
              className="px-4 py-2.5 text-sm font-medium rounded-md border border-[#143D2B] text-[#143D2B] hover:bg-[#143D2B] hover:text-[#FAF7F2] transition-colors cursor-pointer"
            >
              Browse Local Guides
            </button>
            <button
              type="button"
              onClick={() => onNavigate('planner')}
              className="px-4 py-2.5 text-sm font-medium rounded-md border border-[#D6CEBE] text-[#1C1917] hover:border-[#143D2B] transition-colors cursor-pointer"
            >
              Trip Planner
            </button>
          </div>
        </div>
      ) : visibleBookings.length === 0 ? (
        <div className="bg-[#FAF7F2] rounded-lg border border-[#E4DDD1] p-8 text-center text-sm text-[#57534E]">
          No {filter.toLowerCase()} bookings found.
        </div>
      ) : (
        <div className="space-y-4">
          {visibleBookings.map((booking) => {
            const isConfirmed = booking.status === 'Confirmed';
            return (
              <article
                key={booking.id}
                className="bg-[#FAF7F2] rounded-lg border border-[#E4DDD1] p-5 sm:p-6 space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 border-b border-[#E4DDD1] pb-4">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="font-mono font-semibold text-[#143D2B]">
                        {booking.referenceCode}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="text-[#A84A28] font-medium uppercase tracking-wider">
                        {booking.type === 'package'
                          ? 'Package'
                          : booking.type === 'guide'
                            ? 'Local Guide'
                            : 'Custom Itinerary'}
                      </span>
                    </div>
                    <h2 className="font-serif text-2xl text-[#1C1917]">{booking.targetName}</h2>
                    <p className="text-xs text-[#57534E]">{booking.subtitle}</p>
                  </div>

                  <div className="flex items-center gap-3 self-start">
                    <span
                      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded text-xs font-medium ${
                        isConfirmed
                          ? 'bg-[#143D2B]/10 text-[#143D2B]'
                          : 'bg-[#9A3412]/10 text-[#9A3412]'
                      }`}
                    >
                      {isConfirmed ? (
                        <CheckCircle2 className="w-3.5 h-3.5" />
                      ) : (
                        <XCircle className="w-3.5 h-3.5" />
                      )}
                      <span>{booking.status}</span>
                    </span>
                    <span className="font-mono text-lg font-medium text-[#143D2B] tabular-nums">
                      {formatINR(booking.totalAmountINR)}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
                  <div>
                    <p className="text-[#57534E] inline-flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-[#A84A28]" />
                      <span>Start Date &amp; Format</span>
                    </p>
                    <p className="font-medium text-[#1C1917] mt-0.5 font-mono tabular-nums">
                      {booking.startDate} · {booking.sessionTier}
                    </p>
                  </div>
                  <div>
                    <p className="text-[#57534E]">Travellers &amp; Contact</p>
                    <p className="font-medium text-[#1C1917] mt-0.5">
                      {booking.travellerName} ({booking.travellerCount}x)
                    </p>
                    <p className="text-[#57534E] font-mono mt-0.5">{booking.phone}</p>
                  </div>
                  <div>
                    <p className="text-[#57534E] inline-flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-[#A84A28]" />
                      <span>Pickup Location</span>
                    </p>
                    <p className="font-medium text-[#1C1917] mt-0.5">{booking.pickupLocation}</p>
                  </div>
                  <div>
                    <p className="text-[#57534E]">Payment Preference</p>
                    <p className="font-medium text-[#1C1917] mt-0.5">{booking.paymentMethod}</p>
                    {booking.selectedGuideName && (
                      <p className="text-[#143D2B] mt-0.5">
                        Guide: {booking.selectedGuideName} ({booking.selectedGuidePhone})
                      </p>
                    )}
                    {booking.selectedAddons.length > 0 && (
                      <p className="text-[#57534E] mt-0.5">
                        Add-ons: {booking.selectedAddons.join(', ')}
                      </p>
                    )}
                  </div>
                </div>

                {booking.specialRequests && (
                  <p className="text-xs text-[#57534E] italic">
                    Notes: “{booking.specialRequests}”
                  </p>
                )}

                {isConfirmed && (
                  <div className="pt-3 border-t border-[#E4DDD1] flex flex-wrap items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() =>
                        onOpenFeedback({
                          category: 'Booking Experience',
                          relatedBookingRef: booking.referenceCode,
                          relatedItemName: booking.targetName,
                        })
                      }
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium rounded border border-[#143D2B] text-[#143D2B] hover:bg-[#143D2B] hover:text-[#FAF7F2] transition-colors cursor-pointer"
                    >
                      <MessageSquarePlus className="w-3.5 h-3.5" />
                      <span>Leave Feedback</span>
                    </button>

                    {confirmCancelId === booking.id ? (
                      <div className="flex items-center gap-2 text-xs">
                        <span className="text-[#9A3412]">Cancel this booking?</span>
                        <button
                          type="button"
                          onClick={() => {
                            onCancelBooking(booking.id);
                            setConfirmCancelId(null);
                          }}
                          className="px-3 py-1.5 rounded bg-[#9A3412] text-[#FAF7F2] font-medium cursor-pointer"
                        >
                          Confirm Cancel
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmCancelId(null)}
                          className="px-3 py-1.5 rounded border border-[#D6CEBE] text-[#57534E] cursor-pointer"
                        >
                          Keep
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmCancelId(booking.id)}
                        className="px-3.5 py-1.5 text-xs font-medium rounded border border-[#D6CEBE] text-[#9A3412] hover:bg-[#9A3412]/10 transition-colors cursor-pointer"
                      >
                        Cancel Booking
                      </button>
                    )}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
