import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  Check,
  CheckCircle2,
  MapPin,
  Phone,
  ShieldCheck,
  UserCheck,
  X,
} from 'lucide-react';
import { FormEvent, useEffect, useState } from 'react';
import { LOCAL_GUIDES } from '../data/localGuides';
import { formatINR } from '../services/itineraryService';
import {
  BookingPaymentOption,
  BookingSubmission,
  BookingTargetType,
} from '../types/travel';
import { FeedbackContext } from './FeedbackLayer';

export interface BookingTarget {
  type: BookingTargetType;
  id: string;
  name: string;
  subtitle: string;
  unitPriceINR: number;
  pricingUnit: 'per_person' | 'per_day' | 'group_total';
  defaultDays: number;
  defaultTravellers?: number;
}

interface BookingModalProps {
  target: BookingTarget | null;
  onClose: () => void;
  onSubmitBooking: (booking: BookingSubmission) => boolean;
  onViewBookings: () => void;
  onOpenFeedback?: (context: FeedbackContext) => void;
}

interface StepErrors {
  startDate?: string;
  travellerCount?: string;
  travellerName?: string;
  email?: string;
  phone?: string;
  pickupLocation?: string;
  customPickup?: string;
  termsAccepted?: string;
}

const PICKUP_PRESETS = [
  'Kozhikode Railway Station (Main Gate)',
  'Mananchira Square / City Centre Hotel',
  'Kozhikode Beach Road Hotels',
  'Calicut International Airport (CCJ)',
  'SM Street / Palayam Junction',
  'Custom Pickup Address',
];

const ADDONS: Array<{
  id: string;
  label: string;
  description: string;
  priceINR: number;
  perPerson: boolean;
}> = [
  {
    id: 'ac-cab',
    label: 'Private AC Sedan Transfer',
    description: 'Dedicated local driver for the day circuit (up to 80 km)',
    priceINR: 1800,
    perPerson: false,
  },
  {
    id: 'malabar-lunch',
    label: 'Traditional Malabar Meal Reservation',
    description: 'Reserved lunch table with biryani or coastal fish curry meal',
    priceINR: 350,
    perPerson: true,
  },
  {
    id: 'heritage-pack',
    label: 'Kuttichira & Beypore Heritage Walk Map Pack',
    description: 'Printed Kozhikode heritage notes and walking route cards',
    priceINR: 150,
    perPerson: false,
  },
];

const PAYMENT_OPTIONS: Array<{
  value: BookingPaymentOption;
  hint: string;
}> = [
  {
    value: 'UPI on Confirmation',
    hint: 'Pay via GPay, PhonePe, or UPI link sent with your booking reference',
  },
  {
    value: 'Pay at Pickup / Venue',
    hint: 'Zero upfront payment — settle directly in cash or UPI at Kozhikode pickup',
  },
];

function generateReferenceCode(): string {
  const digits = Math.floor(100000 + Math.random() * 900000);
  return `ST-KZK-${digits}`;
}

export function BookingModal({
  target,
  onClose,
  onSubmitBooking,
  onViewBookings,
  onOpenFeedback,
}: BookingModalProps) {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [startDate, setStartDate] = useState('');
  const [travellerCount, setTravellerCount] = useState('2');
  const [guideDuration, setGuideDuration] = useState<'half-day' | 'full-day' | '2-days' | '3-days'>(
    'full-day'
  );
  const [selectedAddonIds, setSelectedAddonIds] = useState<string[]>([]);
  const [travellerName, setTravellerName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [pickupPreset, setPickupPreset] = useState(PICKUP_PRESETS[0]);
  const [customPickup, setCustomPickup] = useState('');
  const [selectedGuideId, setSelectedGuideId] = useState('');
  const [showGuideCompare, setShowGuideCompare] = useState(false);
  const [specialRequests, setSpecialRequests] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<BookingPaymentOption>('UPI on Confirmation');
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [errors, setErrors] = useState<StepErrors>({});
  const [submitError, setSubmitError] = useState('');
  const [confirmedBooking, setConfirmedBooking] = useState<BookingSubmission | null>(null);

  const todayStr = new Date().toISOString().split('T')[0];

  useEffect(() => {
    if (!target) return;
    setStep(1);
    setStartDate('');
    setTravellerCount(String(target.defaultTravellers ?? 2));
    setGuideDuration('full-day');
    setSelectedAddonIds([]);
    setTravellerName('');
    setEmail('');
    setPhone('');
    setPickupPreset(PICKUP_PRESETS[0]);
    setCustomPickup('');
    setSelectedGuideId(target.type === 'guide' ? target.id : '');
    setShowGuideCompare(false);
    setSpecialRequests('');
    setPaymentMethod('UPI on Confirmation');
    setTermsAccepted(false);
    setErrors({});
    setSubmitError('');
    setConfirmedBooking(null);
  }, [target]);

  if (!target) return null;

  const numericTravellers = Math.max(1, Number(travellerCount) || 1);
  const selectedGuide = LOCAL_GUIDES.find((g) => g.id === selectedGuideId) ?? null;

  const effectiveTargetId =
    target.type === 'guide' && selectedGuide ? selectedGuide.id : target.id;
  const effectiveTargetName =
    target.type === 'guide' && selectedGuide
      ? `${selectedGuide.name} (Local Guide)`
      : target.name;
  const effectiveSubtitle =
    target.type === 'guide' && selectedGuide
      ? `${selectedGuide.neighborhoodFocus} · ${selectedGuide.phone}`
      : target.subtitle;
  const effectiveUnitPriceINR =
    target.type === 'guide' && selectedGuide
      ? selectedGuide.indicativeDayRateINR
      : target.unitPriceINR;

  const durationDays =
    target.type === 'guide'
      ? guideDuration === '2-days'
        ? 2
        : guideDuration === '3-days'
          ? 3
          : 1
      : target.defaultDays;

  const sessionTier =
    target.type === 'guide'
      ? guideDuration === 'half-day'
        ? 'Half Day (4h)'
        : guideDuration === 'full-day'
          ? 'Full Day (8h)'
          : guideDuration === '2-days'
            ? '2-Day Guided Trail'
            : '3-Day Guided Trail'
      : target.type === 'package'
        ? `${target.defaultDays}-${target.defaultDays === 1 ? 'Day' : 'Days'} Curated Circuit`
        : `${target.defaultDays}-Day Custom Itinerary`;

  const baseAmountINR = (() => {
    if (target.pricingUnit === 'per_person') {
      return effectiveUnitPriceINR * numericTravellers;
    }
    if (target.pricingUnit === 'per_day') {
      if (guideDuration === 'half-day') {
        return Math.round(effectiveUnitPriceINR * 0.6);
      }
      return effectiveUnitPriceINR * durationDays;
    }
    return effectiveUnitPriceINR;
  })();

  const guideAmountINR =
    target.type !== 'guide' && selectedGuide
      ? selectedGuide.indicativeDayRateINR * durationDays
      : 0;

  const selectedAddonsList = ADDONS.filter((a) => selectedAddonIds.includes(a.id));
  const addonsAmountINR = selectedAddonsList.reduce(
    (sum, addon) => sum + (addon.perPerson ? addon.priceINR * numericTravellers : addon.priceINR),
    0
  );
  const totalAmountINR = baseAmountINR + guideAmountINR + addonsAmountINR;

  const resolvedPickup =
    pickupPreset === 'Custom Pickup Address' ? customPickup.trim() : pickupPreset;

  const toggleAddon = (id: string) => {
    setSelectedAddonIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const validateStep = (targetStep: 1 | 2 | 3): boolean => {
    const nextErrors: StepErrors = {};

    if (targetStep === 1) {
      if (!startDate) {
        nextErrors.startDate = 'Please select your preferred start date.';
      } else if (startDate < todayStr) {
        nextErrors.startDate = 'Start date cannot be in the past.';
      }
      const count = Number(travellerCount);
      if (!Number.isInteger(count) || count < 1 || count > 20) {
        nextErrors.travellerCount = 'Party size must be between 1 and 20 travellers.';
      }
    }

    if (targetStep === 2) {
      if (travellerName.trim().length < 2) {
        nextErrors.travellerName = 'Please enter your full name (at least 2 characters).';
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
        nextErrors.email = 'Please enter a valid email address for your booking confirmation.';
      }
      const digitsOnly = phone.trim().replace(/\D/g, '');
      if (digitsOnly.length < 10 || digitsOnly.length > 13) {
        nextErrors.phone = 'Please enter a valid 10-to-13 digit contact phone number.';
      }
      if (pickupPreset === 'Custom Pickup Address' && customPickup.trim().length < 5) {
        nextErrors.customPickup = 'Please specify your Kozhikode pickup landmark or hotel address.';
      }
    }

    if (targetStep === 3) {
      if (!termsAccepted) {
        nextErrors.termsAccepted = 'Please confirm your schedule and contact details to continue.';
      }
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleNextStep = () => {
    if (step === 1 && validateStep(1)) setStep(2);
    else if (step === 2 && validateStep(2)) setStep(3);
  };

  const handleConfirm = (e: FormEvent) => {
    e.preventDefault();
    setSubmitError('');
    if (!validateStep(1) || !validateStep(2) || !validateStep(3)) return;

    const record: BookingSubmission = {
      id: `bk-${Date.now()}`,
      referenceCode: generateReferenceCode(),
      type: target.type,
      targetId: effectiveTargetId,
      targetName: effectiveTargetName,
      subtitle: effectiveSubtitle,
      startDate,
      durationDays,
      sessionTier,
      travellerCount: numericTravellers,
      travellerName: travellerName.trim(),
      email: email.trim(),
      phone: phone.trim(),
      pickupLocation: resolvedPickup,
      specialRequests: specialRequests.trim(),
      selectedAddons: selectedAddonsList.map((a) => a.label),
      selectedGuideId: selectedGuide?.id,
      selectedGuideName: selectedGuide?.name,
      selectedGuidePhone: selectedGuide?.phone,
      guideAmountINR: guideAmountINR > 0 ? guideAmountINR : undefined,
      baseAmountINR,
      addonsAmountINR,
      totalAmountINR,
      paymentMethod,
      status: 'Confirmed',
      createdAt: new Date().toISOString(),
    };

    try {
      const saved = onSubmitBooking(record);
      if (saved) {
        setConfirmedBooking(record);
      } else {
        setSubmitError(
          'Unable to save your booking right now. Please check browser storage permissions and try again.'
        );
      }
    } catch {
      setSubmitError('An unexpected error occurred while confirming your booking.');
    }
  };

  const typeLabel =
    target.type === 'package'
      ? 'Package Booking'
      : target.type === 'guide'
        ? 'Local Guide Booking'
        : 'Custom Itinerary Booking';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1C1917]/55 p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="booking-modal-title"
    >
      <div className="relative w-full max-w-2xl rounded-lg bg-[#FAF7F2] border border-[#E4DDD1] shadow-xl p-6 sm:p-8 my-auto">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close booking dialog"
          className="absolute top-4 right-4 w-10 h-10 inline-flex items-center justify-center rounded-md text-[#57534E] hover:bg-[#F3EEE5] hover:text-[#1C1917] transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {confirmedBooking ? (
          <div className="space-y-6 py-2">
            <div className="flex items-start gap-3 pr-8">
              <CheckCircle2 className="w-7 h-7 text-[#143D2B] shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="text-xs font-medium tracking-wider uppercase text-[#143D2B]">
                  Reservation Confirmed
                </p>
                <h3 id="booking-modal-title" className="text-2xl sm:text-3xl font-serif text-[#1C1917]">
                  {confirmedBooking.targetName}
                </h3>
                <p className="text-xs text-[#57534E]">
                  Reference:{' '}
                  <span className="font-mono font-semibold text-[#143D2B]">
                    {confirmedBooking.referenceCode}
                  </span>
                </p>
              </div>
            </div>

            <dl className="bg-[#F3EEE5] rounded-md border border-[#E4DDD1] p-5 space-y-2.5 text-sm">
              <div className="flex justify-between gap-4">
                <dt className="text-[#57534E]">Start Date &amp; Format</dt>
                <dd className="font-mono tabular-nums text-[#1C1917] text-right">
                  {confirmedBooking.startDate} · {confirmedBooking.sessionTier}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-[#57534E]">Travellers</dt>
                <dd className="font-medium text-[#1C1917] text-right">
                  {confirmedBooking.travellerName} ({confirmedBooking.travellerCount}{' '}
                  {confirmedBooking.travellerCount === 1 ? 'person' : 'people'})
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-[#57534E]">Contact</dt>
                <dd className="font-mono text-xs text-[#1C1917] text-right">
                  {confirmedBooking.phone} · {confirmedBooking.email}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-[#57534E]">Pickup Location</dt>
                <dd className="text-[#1C1917] text-right">{confirmedBooking.pickupLocation}</dd>
              </div>
              {confirmedBooking.selectedGuideName && (
                <div className="flex justify-between gap-4">
                  <dt className="text-[#57534E]">Local Guide</dt>
                  <dd className="text-[#1C1917] text-right">
                    {confirmedBooking.selectedGuideName} ({confirmedBooking.selectedGuidePhone})
                  </dd>
                </div>
              )}
              {confirmedBooking.selectedAddons.length > 0 && (
                <div className="flex justify-between gap-4">
                  <dt className="text-[#57534E]">Included Add-ons</dt>
                  <dd className="text-[#1C1917] text-right max-w-xs">
                    {confirmedBooking.selectedAddons.join(', ')}
                  </dd>
                </div>
              )}
              <div className="flex justify-between gap-4">
                <dt className="text-[#57534E]">Payment Preference</dt>
                <dd className="text-[#1C1917] text-right">{confirmedBooking.paymentMethod}</dd>
              </div>
              <div className="pt-3 border-t border-[#E4DDD1] flex justify-between gap-4 font-medium">
                <dt className="text-[#1C1917]">Total Estimated Booking</dt>
                <dd className="font-mono text-base text-[#143D2B] tabular-nums">
                  {formatINR(confirmedBooking.totalAmountINR)}
                </dd>
              </div>
            </dl>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onViewBookings();
                  }}
                  className="px-4 py-2.5 text-sm font-medium rounded-md border border-[#143D2B] text-[#143D2B] hover:bg-[#143D2B] hover:text-[#FAF7F2] transition-colors cursor-pointer"
                >
                  View My Bookings
                </button>
                {onOpenFeedback && (
                  <button
                    type="button"
                    onClick={() => {
                      const ref = confirmedBooking.referenceCode;
                      const item = confirmedBooking.targetName;
                      onClose();
                      onOpenFeedback({
                        category: 'Booking Experience',
                        relatedBookingRef: ref,
                        relatedItemName: item,
                      });
                    }}
                    className="px-4 py-2.5 text-sm font-medium rounded-md border border-[#D6CEBE] text-[#57534E] hover:border-[#143D2B] hover:text-[#143D2B] transition-colors cursor-pointer"
                  >
                    Leave Feedback
                  </button>
                )}
              </div>
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2.5 text-sm font-medium rounded-md bg-[#143D2B] text-[#FAF7F2] hover:bg-[#0F2F21] transition-colors cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleConfirm} noValidate className="space-y-6">
            <div className="pr-8 space-y-1">
              <p className="text-xs font-medium tracking-wider uppercase text-[#A84A28]">
                {typeLabel}
              </p>
              <h3 id="booking-modal-title" className="text-2xl font-serif text-[#1C1917]">
                {effectiveTargetName}
              </h3>
              <p className="text-xs sm:text-sm text-[#57534E]">{effectiveSubtitle}</p>
            </div>

            {/* 3-step booking progress */}
            <div className="grid grid-cols-3 gap-2">
              {[
                { num: 1 as const, label: '01. Schedule' },
                { num: 2 as const, label: '02. Traveller & Pickup' },
                { num: 3 as const, label: '03. Review & Confirm' },
              ].map((item) => (
                <div
                  key={item.num}
                  className={`px-3 py-2 rounded-md border text-xs font-medium text-center transition-colors ${
                    step === item.num
                      ? 'bg-[#143D2B] text-[#FAF7F2] border-[#143D2B]'
                      : step > item.num
                        ? 'bg-[#F3EEE5] text-[#143D2B] border-[#C7BDA9]'
                        : 'bg-[#FAF7F2] text-[#57534E] border-[#E4DDD1]'
                  }`}
                >
                  {item.label}
                </div>
              ))}
            </div>

            {step === 1 && (
              <div className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="book-date"
                      className="block text-sm font-medium text-[#1C1917] mb-1"
                    >
                      Start Date
                    </label>
                    <div className="relative">
                      <input
                        id="book-date"
                        type="date"
                        min={todayStr}
                        value={startDate}
                        onChange={(e) => {
                          setStartDate(e.target.value);
                          setErrors((prev) => ({ ...prev, startDate: undefined }));
                        }}
                        className="w-full px-3.5 py-2.5 text-sm rounded-md bg-white border border-[#D6CEBE] text-[#1C1917] focus:outline-none focus:border-[#143D2B]"
                      />
                    </div>
                    {errors.startDate && (
                      <p className="mt-1 text-xs text-[#9A3412]">{errors.startDate}</p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="book-count"
                      className="block text-sm font-medium text-[#1C1917] mb-1"
                    >
                      Number of Travellers
                    </label>
                    <input
                      id="book-count"
                      type="number"
                      min={1}
                      max={20}
                      value={travellerCount}
                      onChange={(e) => {
                        setTravellerCount(e.target.value);
                        setErrors((prev) => ({ ...prev, travellerCount: undefined }));
                      }}
                      className="w-full px-3.5 py-2.5 text-sm font-mono tabular-nums rounded-md bg-white border border-[#D6CEBE] text-[#1C1917] focus:outline-none focus:border-[#143D2B]"
                    />
                    {errors.travellerCount && (
                      <p className="mt-1 text-xs text-[#9A3412]">{errors.travellerCount}</p>
                    )}
                  </div>
                </div>

                {target.type === 'guide' && (
                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-[#1C1917]">
                      Guide Session Duration
                    </label>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {(
                        [
                          { id: 'half-day', label: 'Half Day (4h)', price: Math.round(target.unitPriceINR * 0.6) },
                          { id: 'full-day', label: 'Full Day (8h)', price: target.unitPriceINR },
                          { id: '2-days', label: '2 Days', price: target.unitPriceINR * 2 },
                          { id: '3-days', label: '3 Days', price: target.unitPriceINR * 3 },
                        ] as const
                      ).map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setGuideDuration(opt.id)}
                          className={`p-2.5 rounded-md border text-left transition-colors cursor-pointer ${
                            guideDuration === opt.id
                              ? 'bg-[#143D2B] text-[#FAF7F2] border-[#143D2B]'
                              : 'bg-white text-[#1C1917] border-[#D6CEBE] hover:border-[#143D2B]'
                          }`}
                        >
                          <div className="text-xs font-medium">{opt.label}</div>
                          <div
                            className={`font-mono text-[11px] mt-0.5 ${
                              guideDuration === opt.id ? 'text-[#FAF7F2]/85' : 'text-[#57534E]'
                            }`}
                          >
                            {formatINR(opt.price)}
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div className="space-y-2.5">
                  <p className="text-sm font-medium text-[#1C1917]">Optional Add-ons</p>
                  <div className="space-y-2">
                    {ADDONS.map((addon) => {
                      const checked = selectedAddonIds.includes(addon.id);
                      const addonCost = addon.perPerson
                        ? addon.priceINR * numericTravellers
                        : addon.priceINR;
                      return (
                        <label
                          key={addon.id}
                          className={`flex items-start justify-between gap-3 p-3 rounded-md border cursor-pointer transition-colors ${
                            checked
                              ? 'bg-[#F3EEE5] border-[#143D2B]'
                              : 'bg-white border-[#E4DDD1] hover:border-[#C7BDA9]'
                          }`}
                        >
                          <div className="flex items-start gap-2.5">
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => toggleAddon(addon.id)}
                              className="mt-1 rounded border-[#D6CEBE] accent-[#143D2B]"
                            />
                            <div>
                              <p className="text-sm font-medium text-[#1C1917]">{addon.label}</p>
                              <p className="text-xs text-[#57534E]">{addon.description}</p>
                            </div>
                          </div>
                          <span className="font-mono text-xs font-medium text-[#143D2B] tabular-nums shrink-0">
                            +{formatINR(addonCost)}
                          </span>
                        </label>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-4">
                <div>
                  <label htmlFor="book-name" className="block text-sm font-medium text-[#1C1917] mb-1">
                    Lead Traveller Full Name
                  </label>
                  <input
                    id="book-name"
                    type="text"
                    value={travellerName}
                    onChange={(e) => {
                      setTravellerName(e.target.value);
                      setErrors((prev) => ({ ...prev, travellerName: undefined }));
                    }}
                    placeholder="e.g., Arjun Menon"
                    className="w-full px-3.5 py-2.5 text-sm rounded-md bg-white border border-[#D6CEBE] text-[#1C1917] focus:outline-none focus:border-[#143D2B]"
                  />
                  {errors.travellerName && (
                    <p className="mt-1 text-xs text-[#9A3412]">{errors.travellerName}</p>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="book-email"
                      className="block text-sm font-medium text-[#1C1917] mb-1"
                    >
                      Email Address
                    </label>
                    <input
                      id="book-email"
                      type="email"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        setErrors((prev) => ({ ...prev, email: undefined }));
                      }}
                      placeholder="name@example.com"
                      className="w-full px-3.5 py-2.5 text-sm rounded-md bg-white border border-[#D6CEBE] text-[#1C1917] focus:outline-none focus:border-[#143D2B]"
                    />
                    {errors.email && <p className="mt-1 text-xs text-[#9A3412]">{errors.email}</p>}
                  </div>

                  <div>
                    <label
                      htmlFor="book-phone"
                      className="block text-sm font-medium text-[#1C1917] mb-1"
                    >
                      Mobile Number
                    </label>
                    <input
                      id="book-phone"
                      type="tel"
                      value={phone}
                      onChange={(e) => {
                        setPhone(e.target.value);
                        setErrors((prev) => ({ ...prev, phone: undefined }));
                      }}
                      placeholder="e.g., +91 98470 12345"
                      className="w-full px-3.5 py-2.5 text-sm rounded-md bg-white border border-[#D6CEBE] text-[#1C1917] focus:outline-none focus:border-[#143D2B]"
                    />
                    {errors.phone && <p className="mt-1 text-xs text-[#9A3412]">{errors.phone}</p>}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="book-pickup"
                    className="block text-sm font-medium text-[#1C1917] mb-1"
                  >
                    Kozhikode Pickup Point
                  </label>
                  <select
                    id="book-pickup"
                    value={pickupPreset}
                    onChange={(e) => {
                      setPickupPreset(e.target.value);
                      setErrors((prev) => ({ ...prev, customPickup: undefined }));
                    }}
                    className="w-full px-3.5 py-2.5 text-sm rounded-md bg-white border border-[#D6CEBE] text-[#1C1917] focus:outline-none focus:border-[#143D2B]"
                  >
                    {PICKUP_PRESETS.map((preset) => (
                      <option key={preset} value={preset}>
                        {preset}
                      </option>
                    ))}
                  </select>
                </div>

                {pickupPreset === 'Custom Pickup Address' && (
                  <div>
                    <label
                      htmlFor="book-custom-pickup"
                      className="block text-sm font-medium text-[#1C1917] mb-1"
                    >
                      Custom Pickup Hotel or Address
                    </label>
                    <input
                      id="book-custom-pickup"
                      type="text"
                      value={customPickup}
                      onChange={(e) => {
                        setCustomPickup(e.target.value);
                        setErrors((prev) => ({ ...prev, customPickup: undefined }));
                      }}
                      placeholder="Hotel name, street, or landmark in Kozhikode"
                      className="w-full px-3.5 py-2.5 text-sm rounded-md bg-white border border-[#D6CEBE] text-[#1C1917] focus:outline-none focus:border-[#143D2B]"
                    />
                    {errors.customPickup && (
                      <p className="mt-1 text-xs text-[#9A3412]">{errors.customPickup}</p>
                    )}
                  </div>
                )}

                {/* Available Local Guides Dropdown & Easy Comparison */}
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <label
                      htmlFor="book-guide"
                      className="block text-sm font-medium text-[#1C1917]"
                    >
                      {target.type === 'guide'
                        ? 'Select or Compare Local Guide'
                        : 'Add an Available Local Guide (Optional)'}
                    </label>
                    <button
                      type="button"
                      onClick={() => setShowGuideCompare((prev) => !prev)}
                      className="text-xs font-medium text-[#143D2B] hover:text-[#A84A28] underline cursor-pointer"
                    >
                      {showGuideCompare ? 'Hide comparison' : 'Compare all guides'}
                    </button>
                  </div>

                  <select
                    id="book-guide"
                    value={selectedGuideId}
                    onChange={(e) => setSelectedGuideId(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm rounded-md bg-white border border-[#D6CEBE] text-[#1C1917] focus:outline-none focus:border-[#143D2B]"
                  >
                    {target.type !== 'guide' && (
                      <option value="">No local guide selected (Self-guided)</option>
                    )}
                    {LOCAL_GUIDES.map((guide) => (
                      <option key={guide.id} value={guide.id}>
                        {guide.name} — {formatINR(guide.indicativeDayRateINR)}/day ·{' '}
                        {guide.experienceYears}y exp · {guide.languages.join('/')} (
                        {guide.specialties[0]})
                      </option>
                    ))}
                  </select>

                  {selectedGuide && !showGuideCompare && (
                    <div className="bg-[#F3EEE5]/80 rounded-md border border-[#E4DDD1] p-3 text-xs space-y-1">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-medium text-[#1C1917] inline-flex items-center gap-1.5">
                          <UserCheck className="w-3.5 h-3.5 text-[#143D2B]" />
                          <span>
                            {selectedGuide.name} ({selectedGuide.experienceYears} yrs exp)
                          </span>
                        </span>
                        <span className="font-mono font-medium text-[#143D2B] tabular-nums">
                          {formatINR(selectedGuide.indicativeDayRateINR)}/day
                          {target.type !== 'guide' &&
                            ` · +${formatINR(guideAmountINR)} for ${durationDays} ${
                              durationDays === 1 ? 'day' : 'days'
                            }`}
                        </span>
                      </div>
                      <p className="text-[#57534E]">
                        <strong className="text-[#1C1917]">Specialties:</strong>{' '}
                        {selectedGuide.specialties.join(' · ')}
                      </p>
                      <div className="flex flex-wrap items-center justify-between gap-2 text-[#57534E]">
                        <span>
                          <strong className="text-[#1C1917]">Languages:</strong>{' '}
                          {selectedGuide.languages.join(', ')} ·{' '}
                          {selectedGuide.neighborhoodFocus}
                        </span>
                        <span className="inline-flex items-center gap-1 font-mono text-[#143D2B]">
                          <Phone className="w-3 h-3" />
                          <span>{selectedGuide.phone}</span>
                        </span>
                      </div>
                    </div>
                  )}

                  {showGuideCompare && (
                    <div className="bg-[#F3EEE5]/70 rounded-md border border-[#D6CEBE] p-3 space-y-2.5 max-h-60 overflow-y-auto">
                      <p className="text-[11px] font-medium uppercase tracking-wider text-[#A84A28]">
                        Compare Available Kozhikode Guides ({LOCAL_GUIDES.length})
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {LOCAL_GUIDES.map((guide) => {
                          const isSelected = selectedGuideId === guide.id;
                          return (
                            <div
                              key={guide.id}
                              className={`rounded-md border p-3 text-xs space-y-1.5 transition-colors ${
                                isSelected
                                  ? 'bg-[#FAF7F2] border-[#143D2B]'
                                  : 'bg-white border-[#E4DDD1]'
                              }`}
                            >
                              <div className="flex items-start justify-between gap-2">
                                <div>
                                  <p className="font-serif text-sm font-medium text-[#1C1917]">
                                    {guide.name}
                                  </p>
                                  <p className="text-[11px] text-[#57534E]">
                                    {guide.experienceYears} yrs · {guide.languages.join(', ')}
                                  </p>
                                </div>
                                <span className="font-mono text-xs font-medium text-[#143D2B] tabular-nums shrink-0">
                                  {formatINR(guide.indicativeDayRateINR)}/d
                                </span>
                              </div>
                              <p className="text-[11px] text-[#57534E]">
                                {guide.specialties.join(' · ')}
                              </p>
                              <p className="text-[11px] text-[#57534E]">
                                Focus: {guide.neighborhoodFocus}
                              </p>
                              <div className="pt-1 flex items-center justify-between gap-2 border-t border-[#E4DDD1]">
                                <span className="font-mono text-[11px] text-[#57534E]">
                                  {guide.phone}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setSelectedGuideId(guide.id);
                                    setShowGuideCompare(false);
                                  }}
                                  className={`px-2.5 py-1 rounded text-[11px] font-medium cursor-pointer ${
                                    isSelected
                                      ? 'bg-[#143D2B] text-[#FAF7F2]'
                                      : 'border border-[#143D2B] text-[#143D2B] hover:bg-[#143D2B] hover:text-[#FAF7F2]'
                                  }`}
                                >
                                  {isSelected ? 'Selected' : 'Select'}
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="book-notes"
                    className="block text-sm font-medium text-[#1C1917] mb-1"
                  >
                    Special Requests or Dietary Notes (Optional)
                  </label>
                  <textarea
                    id="book-notes"
                    rows={2}
                    value={specialRequests}
                    onChange={(e) => setSpecialRequests(e.target.value)}
                    placeholder="Vegetarian meals, senior citizen pacing, preferred pickup time..."
                    className="w-full px-3.5 py-2.5 text-sm rounded-md bg-white border border-[#D6CEBE] text-[#1C1917] focus:outline-none focus:border-[#143D2B]"
                  />
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="space-y-5">
                <dl className="bg-[#F3EEE5]/80 rounded-md border border-[#E4DDD1] p-4 space-y-2 text-xs sm:text-sm">
                  <div className="flex justify-between gap-4">
                    <dt className="text-[#57534E] inline-flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-[#A84A28]" />
                      <span>Schedule</span>
                    </dt>
                    <dd className="font-mono text-[#1C1917] text-right">
                      {startDate} · {sessionTier}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-[#57534E] inline-flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-[#A84A28]" />
                      <span>Pickup</span>
                    </dt>
                    <dd className="text-[#1C1917] text-right">{resolvedPickup}</dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-[#57534E]">Traveller Party</dt>
                    <dd className="text-[#1C1917] text-right">
                      {travellerName} · {numericTravellers}{' '}
                      {numericTravellers === 1 ? 'person' : 'people'}
                    </dd>
                  </div>
                  {selectedGuide && (
                    <div className="flex justify-between gap-4">
                      <dt className="text-[#57534E]">Local Guide</dt>
                      <dd className="text-[#1C1917] text-right">
                        {selectedGuide.name} ({selectedGuide.phone})
                      </dd>
                    </div>
                  )}
                  <div className="pt-2 border-t border-[#E4DDD1] flex justify-between gap-4">
                    <dt className="text-[#57534E]">Base Estimate ({sessionTier})</dt>
                    <dd className="font-mono tabular-nums text-[#1C1917]">
                      {formatINR(baseAmountINR)}
                    </dd>
                  </div>
                  {guideAmountINR > 0 && selectedGuide && (
                    <div className="flex justify-between gap-4">
                      <dt className="text-[#57534E]">
                        Guide Fee ({selectedGuide.name} · {durationDays}{' '}
                        {durationDays === 1 ? 'day' : 'days'})
                      </dt>
                      <dd className="font-mono tabular-nums text-[#1C1917]">
                        {formatINR(guideAmountINR)}
                      </dd>
                    </div>
                  )}
                  {addonsAmountINR > 0 && (
                    <div className="flex justify-between gap-4">
                      <dt className="text-[#57534E]">
                        Add-ons ({selectedAddonsList.map((a) => a.label).join(', ')})
                      </dt>
                      <dd className="font-mono tabular-nums text-[#1C1917]">
                        {formatINR(addonsAmountINR)}
                      </dd>
                    </div>
                  )}
                  <div className="pt-2 border-t border-[#E4DDD1] flex justify-between gap-4 font-medium">
                    <dt className="text-[#1C1917]">Total Booking Estimate</dt>
                    <dd className="font-mono text-base text-[#143D2B] tabular-nums">
                      {formatINR(totalAmountINR)}
                    </dd>
                  </div>
                </dl>

                <div className="space-y-2">
                  <p className="text-sm font-medium text-[#1C1917]">Payment &amp; Reservation Mode</p>
                  <div className="space-y-2">
                    {PAYMENT_OPTIONS.map((opt) => (
                      <label
                        key={opt.value}
                        className={`flex items-start gap-2.5 p-3 rounded-md border cursor-pointer transition-colors ${
                          paymentMethod === opt.value
                            ? 'bg-[#F3EEE5] border-[#143D2B]'
                            : 'bg-white border-[#E4DDD1] hover:border-[#C7BDA9]'
                        }`}
                      >
                        <input
                          type="radio"
                          name="paymentMethod"
                          checked={paymentMethod === opt.value}
                          onChange={() => setPaymentMethod(opt.value)}
                          className="mt-1 accent-[#143D2B]"
                        />
                        <div>
                          <div className="text-sm font-medium text-[#1C1917]">{opt.value}</div>
                          <div className="text-xs text-[#57534E]">{opt.hint}</div>
                        </div>
                      </label>
                    ))}
                  </div>
                </div>

                <label className="flex items-start gap-2.5 text-xs text-[#57534E] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={termsAccepted}
                    onChange={(e) => {
                      setTermsAccepted(e.target.checked);
                      setErrors((prev) => ({ ...prev, termsAccepted: undefined }));
                    }}
                    className="mt-0.5 rounded border-[#D6CEBE] accent-[#143D2B]"
                  />
                  <span>
                    I confirm these travel dates, pickup details, and indicative INR booking summary
                    (accommodation excluded).
                  </span>
                </label>
                {errors.termsAccepted && (
                  <p className="text-xs text-[#9A3412]">{errors.termsAccepted}</p>
                )}

                {submitError && (
                  <div
                    role="alert"
                    className="rounded-md border border-[#A84A28]/40 bg-[#A84A28]/10 px-3.5 py-2.5 text-xs text-[#9A3412]"
                  >
                    {submitError}
                  </div>
                )}
              </div>
            )}

            {/* Price Preview & Navigation */}
            <div className="pt-4 border-t border-[#E4DDD1] flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-[11px] uppercase tracking-wider text-[#57534E]">
                  Estimated Total
                </p>
                <p className="font-mono text-lg font-medium text-[#143D2B] tabular-nums">
                  {formatINR(totalAmountINR)}
                </p>
              </div>

              <div className="flex items-center gap-2.5">
                {step === 1 ? (
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-4 py-2.5 text-sm font-medium rounded-md text-[#57534E] hover:bg-[#F3EEE5] transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setStep((prev) => (prev === 3 ? 2 : 1))}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium rounded-md border border-[#D6CEBE] bg-white text-[#1C1917] hover:border-[#143D2B] transition-colors cursor-pointer"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    <span>Back</span>
                  </button>
                )}

                {step < 3 ? (
                  <button
                    type="button"
                    onClick={handleNextStep}
                    className="inline-flex items-center gap-1.5 px-5 py-2.5 text-sm font-medium rounded-md bg-[#143D2B] text-[#FAF7F2] hover:bg-[#0F2F21] transition-colors cursor-pointer"
                  >
                    <span>Continue</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                ) : (
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 px-5 py-2.5 text-sm font-medium rounded-md bg-[#143D2B] text-[#FAF7F2] hover:bg-[#0F2F21] transition-colors cursor-pointer"
                  >
                    <ShieldCheck className="w-4 h-4" />
                    <span>Confirm Booking</span>
                  </button>
                )}
              </div>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
