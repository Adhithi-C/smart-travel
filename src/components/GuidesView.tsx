import { Info, Phone } from 'lucide-react';
import { LOCAL_GUIDES } from '../data/localGuides';
import { formatINR } from '../services/itineraryService';
import { EnquirySubmission } from '../types/travel';
import { BookingTarget } from './BookingModal';
import { EnquiryTarget } from './EnquiryModal';

interface GuidesViewProps {
  enquiries: EnquirySubmission[];
  onOpenEnquiry: (target: EnquiryTarget) => void;
  onOpenBooking: (target: BookingTarget) => void;
}

export function GuidesView({ enquiries, onOpenEnquiry, onOpenBooking }: GuidesViewProps) {
  const guideEnquiries = enquiries.filter((e) => e.type === 'guide');
  const guideCount = LOCAL_GUIDES.length;

  return (
    <section className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="border-b border-[#E4DDD1] pb-6">
        <p className="text-xs font-medium tracking-wider uppercase text-[#A84A28]">
          Explore Local Guides ·{' '}
          <span className="tabular-nums">
            {guideCount} {guideCount === 1 ? 'Guide' : 'Guides'} Available
          </span>
        </p>
        <h1 className="font-serif text-3xl sm:text-4xl text-[#1C1917] mt-1">
          Kozhikode Local Guides
        </h1>
        <p className="text-sm text-[#57534E] mt-2 max-w-2xl">
          Connect with local storytellers and hosts specializing in Kozhikode’s maritime history,
          culinary walks, wetland ecology, and artisan villages.
        </p>
      </div>

      {/* Explicit Enquiry-Only Notice */}
      <div className="bg-[#F3EEE5] border border-[#D6CEBE] rounded-lg p-4 flex items-start gap-3 text-xs sm:text-sm text-[#57534E]">
        <Info className="w-4 h-4 text-[#A84A28] shrink-0 mt-0.5" />
        <p>
          <strong className="text-[#1C1917]">Enquiry Only:</strong> Guide rates shown are indicative
          day estimates. Submitting an enquiry records your request and preferred dates for follow-up
          and does <strong className="text-[#1C1917]">not</strong> confirm a live booking or
          immediate availability.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {LOCAL_GUIDES.map((guide) => (
          <article
            key={guide.id}
            className="bg-[#FAF7F2] rounded-lg border border-[#E4DDD1] p-6 flex flex-col justify-between space-y-5"
          >
            <div className="space-y-4">
              <div className="flex items-start gap-4">
                <div className="w-14 h-14 rounded-md bg-[#143D2B] text-[#FAF7F2] font-serif text-xl flex items-center justify-center shrink-0">
                  {guide.initials}
                </div>
                <div className="space-y-1">
                  <p className="text-xs font-medium text-[#A84A28]">
                    Independent Guide · Enquiry Only
                  </p>
                  <h2 className="font-serif text-2xl text-[#1C1917]">{guide.name}</h2>
                  <p className="text-xs text-[#57534E]">
                    {guide.experienceYears} years guiding · {guide.neighborhoodFocus}
                  </p>
                </div>
              </div>

              <p className="text-sm text-[#57534E] leading-relaxed">{guide.bio}</p>

              <dl className="bg-[#F3EEE5]/70 rounded-md border border-[#E4DDD1] p-4 space-y-2 text-xs">
                <div className="flex justify-between gap-4">
                  <dt className="text-[#57534E]">Languages</dt>
                  <dd className="font-medium text-[#1C1917] text-right">
                    {guide.languages.join(' · ')}
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-[#57534E]">Specialties</dt>
                  <dd className="font-medium text-[#1C1917] text-right">
                    {guide.specialties.join(' · ')}
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-[#57534E]">Phone</dt>
                  <dd className="font-mono tabular-nums font-medium text-[#143D2B] text-right">
                    <a
                      href={`tel:${guide.phone.replace(/\s+/g, '')}`}
                      className="inline-flex items-center gap-1.5 hover:text-[#A84A28] transition-colors"
                    >
                      <Phone className="w-3.5 h-3.5 shrink-0" />
                      <span>{guide.phone}</span>
                    </a>
                  </dd>
                </div>
              </dl>
            </div>

            <div className="pt-4 border-t border-[#E4DDD1] flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-xs text-[#57534E]">Indicative Day Rate</p>
                <p className="font-mono text-base font-medium text-[#143D2B] tabular-nums">
                  {formatINR(guide.indicativeDayRateINR)} / day
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() =>
                    onOpenEnquiry({
                      type: 'guide',
                      id: guide.id,
                      name: guide.name,
                      subtitle: `${guide.neighborhoodFocus} · Availability confirmed on enquiry`,
                    })
                  }
                  className="px-4 py-2.5 text-sm font-medium rounded-md border border-[#143D2B] text-[#143D2B] hover:bg-[#143D2B] hover:text-[#FAF7F2] transition-colors cursor-pointer"
                >
                  Enquire
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onOpenBooking({
                      type: 'guide',
                      id: guide.id,
                      name: `${guide.name} (Local Guide)`,
                      subtitle: `${guide.neighborhoodFocus} · ${guide.phone}`,
                      unitPriceINR: guide.indicativeDayRateINR,
                      pricingUnit: 'per_day',
                      defaultDays: 1,
                    })
                  }
                  className="px-5 py-2.5 text-sm font-medium rounded-md bg-[#143D2B] text-[#FAF7F2] hover:bg-[#0F2F21] transition-colors cursor-pointer"
                >
                  Book Guide
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>

      {/* Saved Guide Enquiries */}
      {guideEnquiries.length > 0 && (
        <div className="pt-6 border-t border-[#E4DDD1] space-y-4">
          <h2 className="font-serif text-2xl text-[#1C1917]">Your Guide Enquiries</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {guideEnquiries.map((enq) => (
              <div
                key={enq.id}
                className="bg-[#F3EEE5]/60 rounded-md border border-[#E4DDD1] p-4 space-y-1.5 text-sm"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-medium text-[#1C1917]">Enquiry to {enq.targetName}</span>
                  <span className="font-mono text-xs text-[#A84A28] tabular-nums">
                    {enq.preferredDate}
                  </span>
                </div>
                <p className="text-xs text-[#57534E]">
                  {enq.travellerName} · {enq.email} · {enq.travellerCount}{' '}
                  {enq.travellerCount === 1 ? 'traveller' : 'travellers'}
                </p>
                {enq.notes && <p className="text-xs text-[#57534E] italic">“{enq.notes}”</p>}
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
