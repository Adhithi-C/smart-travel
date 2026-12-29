import { ArrowLeft, ArrowRight, Check } from 'lucide-react';
import { FormEvent, useState } from 'react';
import { formatINR } from '../services/itineraryService';
import { InterestCategory, TravellerType, TripPreferences } from '../types/travel';

interface TripPlannerViewProps {
  initialPreferences: TripPreferences;
  onCompletePlanner: (preferences: TripPreferences) => void;
  onCancel: () => void;
  step: 1 | 2 | 3 | 4;
  onStepChange: (step: 1 | 2 | 3 | 4) => void;
}

const TRAVELLER_TYPES: Array<{ value: TravellerType; label: string; hint: string }> = [
  { value: 'Solo', label: 'Solo', hint: '1 independent traveller' },
  { value: 'Couple', label: 'Couple', hint: '2 travellers, balanced pace' },
  { value: 'Family', label: 'Family', hint: 'Multi-age comfort & spacing' },
  { value: 'Friends', label: 'Friends', hint: 'Group experiences & food trails' },
];

const ALL_INTERESTS: InterestCategory[] = [
  'Food',
  'Culture',
  'Beaches',
  'Nature',
  'History',
  'Adventure',
  'Shopping',
  'Local Experiences',
];

const BUDGET_PRESETS = [3000, 5000, 10000, 20000];

export function TripPlannerView({
  initialPreferences,
  onCompletePlanner,
  onCancel,
  step,
  onStepChange: setStep,
}: TripPlannerViewProps) {
  const [days, setDays] = useState<number>(initialPreferences.days);
  const [travellerType, setTravellerType] = useState<TravellerType>(
    initialPreferences.travellerType
  );
  const [travellerCount, setTravellerCount] = useState<number>(
    initialPreferences.travellerCount
  );
  const [interests, setInterests] = useState<InterestCategory[]>(initialPreferences.interests);
  const [totalBudgetInput, setTotalBudgetInput] = useState<string>(
    String(initialPreferences.totalBudgetINR)
  );
  const [stepError, setStepError] = useState<string>('');

  const handleTravellerTypeChange = (nextType: TravellerType) => {
    setTravellerType(nextType);
    if (nextType === 'Solo') {
      setTravellerCount(1);
    } else if (nextType === 'Couple') {
      setTravellerCount(2);
    } else if (travellerCount < 2) {
      setTravellerCount(3);
    }
    setStepError('');
  };

  const toggleInterest = (interest: InterestCategory) => {
    setStepError('');
    setInterests((prev) =>
      prev.includes(interest) ? prev.filter((item) => item !== interest) : [...prev, interest]
    );
  };

  const validateStep = (targetStep: 1 | 2 | 3): boolean => {
    if (targetStep === 1) {
      if (!Number.isInteger(days) || days < 1 || days > 5) {
        setStepError('Please choose between 1 and 5 days for your Kozhikode itinerary.');
        return false;
      }
      if (!Number.isInteger(travellerCount) || travellerCount < 1 || travellerCount > 20) {
        setStepError('Number of travellers must be between 1 and 20.');
        return false;
      }
      if (travellerType === 'Solo' && travellerCount !== 1) {
        setStepError('Solo trips require exactly 1 traveller.');
        return false;
      }
    }

    if (targetStep === 2) {
      if (interests.length === 0) {
        setStepError('Select at least one interest so we can tailor your Kozhikode route.');
        return false;
      }
    }

    if (targetStep === 3) {
      const parsed = Number(totalBudgetInput);
      if (Number.isNaN(parsed) || parsed < 500 || parsed > 500000) {
        setStepError('Enter a total trip budget between ₹500 and ₹5,00,000.');
        return false;
      }
    }

    setStepError('');
    return true;
  };

  const handleNext = () => {
    if (step === 1 && validateStep(1)) setStep(2);
    else if (step === 2 && validateStep(2)) setStep(3);
    else if (step === 3 && validateStep(3)) setStep(4);
  };

  const handleBack = () => {
    setStepError('');
    if (step === 2) setStep(1);
    else if (step === 3) setStep(2);
    else if (step === 4) setStep(3);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!validateStep(1) || !validateStep(2) || !validateStep(3)) return;

    onCompletePlanner({
      days,
      travellerType,
      travellerCount,
      interests,
      totalBudgetINR: Math.round(Number(totalBudgetInput)),
    });
  };

  const stepLabels = [
    '01. Duration & Group',
    '02. Interests',
    '03. Total Budget',
    '04. Review Plan',
  ];

  return (
    <section className="max-w-[920px] mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-8">
      <div className="space-y-2 border-b border-[#E4DDD1] pb-6">
        <p className="text-xs font-medium tracking-wider uppercase text-[#A84A28]">
          Kozhikode Trip Planner
        </p>
        <h1 className="font-serif text-3xl sm:text-4xl text-[#1C1917]">
          Configure your Kozhikode itinerary
        </h1>
        <p className="text-sm text-[#57534E] max-w-2xl">
          Choose your duration, group size, interests, and total spending limit in INR. Smart
          Travel builds a day-wise route covering food, local transit, entry fees, and daily
          incidentals.
        </p>
      </div>

      {/* Step progress bar */}
      <nav aria-label="Planner steps" className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {stepLabels.map((label, index) => {
          const stepNumber = (index + 1) as 1 | 2 | 3 | 4;
          const isCurrent = step === stepNumber;
          const isCompleted = step > stepNumber;
          return (
            <div
              key={label}
              className={`px-3 py-2.5 rounded-md border text-xs font-medium transition-colors ${
                isCurrent
                  ? 'bg-[#143D2B] text-[#FAF7F2] border-[#143D2B]'
                  : isCompleted
                    ? 'bg-[#F3EEE5] text-[#143D2B] border-[#C7BDA9]'
                    : 'bg-[#FAF7F2] text-[#57534E] border-[#E4DDD1]'
              }`}
            >
              {label}
            </div>
          );
        })}
      </nav>

      <form
        onSubmit={handleSubmit}
        noValidate
        className="bg-[#F3EEE5]/60 rounded-lg border border-[#E4DDD1] p-6 sm:p-8 space-y-8"
      >
        {step === 1 && (
          <div className="space-y-7">
            <div className="space-y-3">
              <label className="block text-sm font-medium text-[#1C1917]">
                Number of Days in Kozhikode (1–5 days)
              </label>
              <div className="flex flex-wrap items-center gap-2.5">
                {[1, 2, 3, 4, 5].map((num) => (
                  <button
                    key={num}
                    type="button"
                    onClick={() => {
                      setDays(num);
                      setStepError('');
                    }}
                    className={`min-w-[64px] px-4 py-2.5 text-sm font-mono tabular-nums rounded-md border transition-colors cursor-pointer ${
                      days === num
                        ? 'bg-[#143D2B] text-[#FAF7F2] border-[#143D2B]'
                        : 'bg-[#FAF7F2] text-[#1C1917] border-[#D6CEBE] hover:border-[#143D2B]'
                    }`}
                  >
                    {num} {num === 1 ? 'Day' : 'Days'}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-3">
              <label className="block text-sm font-medium text-[#1C1917]">Traveller Type</label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {TRAVELLER_TYPES.map((item) => {
                  const selected = travellerType === item.value;
                  return (
                    <button
                      key={item.value}
                      type="button"
                      onClick={() => handleTravellerTypeChange(item.value)}
                      className={`text-left p-4 rounded-md border transition-colors cursor-pointer ${
                        selected
                          ? 'bg-[#143D2B] text-[#FAF7F2] border-[#143D2B]'
                          : 'bg-[#FAF7F2] text-[#1C1917] border-[#D6CEBE] hover:border-[#143D2B]'
                      }`}
                    >
                      <div className="font-medium text-sm">{item.label}</div>
                      <div
                        className={`text-xs mt-1 ${selected ? 'text-[#FAF7F2]/80' : 'text-[#57534E]'}`}
                      >
                        {item.hint}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2 max-w-xs">
              <label
                htmlFor="planner-traveller-count"
                className="block text-sm font-medium text-[#1C1917]"
              >
                Number of Travellers
              </label>
              <input
                id="planner-traveller-count"
                type="number"
                min={1}
                max={20}
                disabled={travellerType === 'Solo'}
                value={travellerCount}
                onChange={(e) => {
                  setTravellerCount(Math.max(1, Number(e.target.value) || 1));
                  setStepError('');
                }}
                className="w-full px-3.5 py-2.5 text-sm font-mono tabular-nums rounded-md bg-white border border-[#D6CEBE] text-[#1C1917] disabled:bg-[#EBE5DA] disabled:text-[#57534E] focus:outline-none focus:border-[#143D2B]"
              />
              {travellerType === 'Solo' && (
                <p className="text-xs text-[#57534E]">Solo mode sets traveller count to 1.</p>
              )}
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <div>
              <h2 className="font-serif text-2xl text-[#1C1917]">Select your travel interests</h2>
              <p className="text-sm text-[#57534E] mt-1">
                Choose one or more themes to shape your Kozhikode route and dining picks.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-2">
              {ALL_INTERESTS.map((interest) => {
                const selected = interests.includes(interest);
                return (
                  <button
                    key={interest}
                    type="button"
                    onClick={() => toggleInterest(interest)}
                    aria-pressed={selected}
                    className={`flex items-center justify-between px-4 py-3.5 rounded-md border text-sm font-medium transition-colors cursor-pointer ${
                      selected
                        ? 'bg-[#143D2B] text-[#FAF7F2] border-[#143D2B]'
                        : 'bg-[#FAF7F2] text-[#1C1917] border-[#D6CEBE] hover:border-[#143D2B]'
                    }`}
                  >
                    <span>{interest}</span>
                    {selected && <Check className="w-4 h-4 shrink-0" />}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-6">
            <div className="space-y-3">
              <label htmlFor="planner-budget" className="block text-sm font-medium text-[#1C1917]">
                Total Group Spending Limit (INR)
              </label>
              <div className="flex flex-wrap gap-2">
                {BUDGET_PRESETS.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => {
                      setTotalBudgetInput(String(preset));
                      setStepError('');
                    }}
                    className={`px-3.5 py-2 text-xs font-mono tabular-nums rounded-md border transition-colors cursor-pointer ${
                      Number(totalBudgetInput) === preset
                        ? 'bg-[#143D2B] text-[#FAF7F2] border-[#143D2B]'
                        : 'bg-[#FAF7F2] text-[#1C1917] border-[#D6CEBE] hover:border-[#143D2B]'
                    }`}
                  >
                    {formatINR(preset)}
                  </button>
                ))}
              </div>
              <div className="max-w-xs pt-1">
                <input
                  id="planner-budget"
                  type="number"
                  min={500}
                  max={500000}
                  step={250}
                  value={totalBudgetInput}
                  onChange={(e) => {
                    setTotalBudgetInput(e.target.value);
                    setStepError('');
                  }}
                  className="w-full px-3.5 py-2.5 text-sm font-mono tabular-nums rounded-md bg-white border border-[#D6CEBE] text-[#1C1917] focus:outline-none focus:border-[#143D2B]"
                />
              </div>
              <p className="text-xs text-[#57534E] leading-relaxed max-w-xl">
                This spending limit covers food and beverages, local transportation, entry fees and
                activities, and minor daily incidentals for all {travellerCount}{' '}
                {travellerCount === 1 ? 'traveller' : 'travellers'} across {days}{' '}
                {days === 1 ? 'day' : 'days'}. Accommodation is excluded.
              </p>
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-6">
            <div>
              <h2 className="font-serif text-2xl text-[#1C1917]">Review your trip parameters</h2>
              <p className="text-sm text-[#57534E] mt-1">
                Confirm your selections below to generate your personalised Kozhikode itinerary.
              </p>
            </div>

            <dl className="bg-[#FAF7F2] rounded-md border border-[#E4DDD1] divide-y divide-[#E4DDD1] text-sm">
              <div className="px-4 py-3.5 flex justify-between gap-4">
                <dt className="text-[#57534E]">Trip Length</dt>
                <dd className="font-mono font-medium text-[#1C1917] tabular-nums">
                  {days} {days === 1 ? 'Day' : 'Days'}
                </dd>
              </div>
              <div className="px-4 py-3.5 flex justify-between gap-4">
                <dt className="text-[#57534E]">Traveller Group</dt>
                <dd className="font-medium text-[#1C1917]">
                  {travellerType} ·{' '}
                  <span className="font-mono tabular-nums">
                    {travellerCount} {travellerCount === 1 ? 'person' : 'people'}
                  </span>
                </dd>
              </div>
              <div className="px-4 py-3.5 flex justify-between gap-4">
                <dt className="text-[#57534E]">Selected Interests</dt>
                <dd className="font-medium text-[#1C1917] text-right">{interests.join(' · ')}</dd>
              </div>
              <div className="px-4 py-3.5 flex justify-between gap-4">
                <dt className="text-[#57534E]">Total Group Spending Limit</dt>
                <dd className="font-mono font-medium text-[#143D2B] tabular-nums">
                  {formatINR(Number(totalBudgetInput))}
                </dd>
              </div>
              <div className="px-4 py-3.5 flex justify-between gap-4">
                <dt className="text-[#57534E]">Budget Scope</dt>
                <dd className="text-[#1C1917] text-right">
                  Food, local transport, entry &amp; activities, miscellaneous (no stay)
                </dd>
              </div>
            </dl>
          </div>
        )}

        {stepError && (
          <div
            role="alert"
            className="rounded-md border border-[#A84A28]/40 bg-[#A84A28]/10 px-4 py-3 text-sm text-[#9A3412]"
          >
            {stepError}
          </div>
        )}

        {/* Navigation actions */}
        <div className="pt-4 border-t border-[#E4DDD1] flex flex-wrap items-center justify-between gap-3">
          <div>
            {step === 1 ? (
              <button
                type="button"
                onClick={onCancel}
                className="px-4 py-2.5 text-sm font-medium rounded-md text-[#57534E] hover:bg-[#EBE5DA] transition-colors cursor-pointer"
              >
                Back to Home
              </button>
            ) : (
              <button
                type="button"
                onClick={handleBack}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-md border border-[#D6CEBE] bg-[#FAF7F2] text-[#1C1917] hover:border-[#143D2B] transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Previous</span>
              </button>
            )}
          </div>

          <div>
            {step < 4 ? (
              <button
                type="button"
                onClick={handleNext}
                className="inline-flex items-center gap-2 px-6 py-2.5 text-sm font-medium rounded-md bg-[#143D2B] text-[#FAF7F2] hover:bg-[#0F2F21] transition-colors cursor-pointer"
              >
                <span>Continue</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="submit"
                className="inline-flex items-center gap-2 px-6 py-2.5 text-sm font-medium rounded-md bg-[#143D2B] text-[#FAF7F2] hover:bg-[#0F2F21] transition-colors cursor-pointer"
              >
                <span>Generate Itinerary</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </form>
    </section>
  );
}
