import { Check, Info } from 'lucide-react';
import { useState } from 'react';
import { CURATED_TRAVEL_PACKAGES } from '../data/packages';
import { formatINR, getDestinationById } from '../services/itineraryService';
import { EnquirySubmission } from '../types/travel';
import { BookingTarget } from './BookingModal';
import { EditorialImage } from './EditorialImage';
import { EnquiryTarget } from './EnquiryModal';

interface PackagesViewProps {
  enquiries: EnquirySubmission[];
  onOpenEnquiry: (target: EnquiryTarget) => void;
  onOpenBooking: (target: BookingTarget) => void;
}

type PackageFilter = 'all' | 'multi-day' | 'single-day';

export function PackagesView({ enquiries, onOpenEnquiry, onOpenBooking }: PackagesViewProps) {
  const [filter, setFilter] = useState<PackageFilter>('all');

  const filteredPackages = CURATED_TRAVEL_PACKAGES.filter((pkg) => {
    if (filter === 'multi-day') return pkg.days > 1;
    if (filter === 'single-day') return pkg.days === 1;
    return true;
  });

  const packageEnquiries = enquiries.filter((e) => e.type === 'package');

  return (
    <section className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="border-b border-[#E4DDD1] pb-6 flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium tracking-wider uppercase text-[#A84A28]">
            Kozhikode Day Circuits · Indicative Estimates
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl text-[#1C1917] mt-1">
            Curated Travel Packages
          </h1>
        </div>

        <div className="inline-flex items-center gap-1 bg-[#F3EEE5] p-1 rounded-md border border-[#E4DDD1] self-start lg:self-auto">
          {(
            [
              { key: 'all', label: 'All Circuits' },
              { key: 'multi-day', label: 'Multi-Day' },
              { key: 'single-day', label: 'Single Day' },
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
      </div>

      {/* Pricing Transparency Note */}
      <div className="bg-[#F3EEE5] border border-[#D6CEBE] rounded-lg p-4 flex items-start gap-3 text-xs sm:text-sm text-[#57534E]">
        <Info className="w-4 h-4 text-[#A84A28] shrink-0 mt-0.5" />
        <p>
          <strong className="text-[#1C1917]">Pricing &amp; Enquiry Note:</strong> All listed
          packages exclude hotel accommodation and reflect indicative per-person circuit estimates
          (local transit, meals, and standard entries). Final operator tariffs and availability are
          confirmed upon enquiry.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {filteredPackages.map((pkg) => {
          const stopNames = pkg.destinationIds
            .map((id) => getDestinationById(id)?.name)
            .filter(Boolean);

          return (
            <article
              key={pkg.id}
              className="bg-[#FAF7F2] rounded-lg border border-[#E4DDD1] overflow-hidden flex flex-col justify-between"
            >
              <div>
                <div className="aspect-[16/9] bg-[#EBE5DA] overflow-hidden">
                  <EditorialImage
                    src={pkg.imageUrl}
                    alt={pkg.title}
                    title={pkg.title}
                    className="w-full h-full object-cover"
                  />
                </div>

                <div className="p-6 space-y-4">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#57534E]">
                    <span className="font-medium text-[#A84A28]">{pkg.durationLabel}</span>
                    <span aria-hidden="true">·</span>
                    <span>{pkg.groupSizeLabel}</span>
                  </div>

                  <div>
                    <h2 className="font-serif text-2xl text-[#1C1917]">{pkg.title}</h2>
                    <p className="text-xs text-[#143D2B] font-medium mt-1">
                      Focus: {pkg.focus} · Accommodation excluded
                    </p>
                  </div>

                  <p className="text-sm text-[#57534E] leading-relaxed">{pkg.summary}</p>

                  <div className="space-y-2 pt-1">
                    <p className="text-xs font-medium uppercase tracking-wider text-[#57534E]">
                      Circuit Highlights
                    </p>
                    <ul className="space-y-1.5 text-sm text-[#1C1917]">
                      {pkg.highlights.map((item) => (
                        <li key={item} className="flex items-start gap-2">
                          <Check className="w-4 h-4 text-[#143D2B] shrink-0 mt-0.5" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="pt-2 text-xs text-[#57534E]">
                    <span className="font-medium text-[#1C1917]">Key Stops: </span>
                    {stopNames.join(' · ')}
                  </div>
                </div>
              </div>

              <div className="px-6 py-4 bg-[#F3EEE5]/70 border-t border-[#E4DDD1] flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="text-xs text-[#57534E]">Indicative Estimate</p>
                  <p className="font-mono text-lg font-medium text-[#143D2B] tabular-nums">
                    {formatINR(pkg.indicativePricePerPersonINR)} / person
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() =>
                      onOpenEnquiry({
                        type: 'package',
                        id: pkg.id,
                        name: pkg.title,
                        subtitle: `${pkg.durationLabel} · Indicative ${formatINR(pkg.indicativePricePerPersonINR)}/person`,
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
                        type: 'package',
                        id: pkg.id,
                        name: pkg.title,
                        subtitle: `${pkg.durationLabel} · ${pkg.focus}`,
                        unitPriceINR: pkg.indicativePricePerPersonINR,
                        pricingUnit: 'per_person',
                        defaultDays: pkg.days,
                      })
                    }
                    className="px-5 py-2.5 text-sm font-medium rounded-md bg-[#143D2B] text-[#FAF7F2] hover:bg-[#0F2F21] transition-colors cursor-pointer"
                  >
                    Book Package
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {/* Saved Package Enquiries */}
      {packageEnquiries.length > 0 && (
        <div className="pt-6 border-t border-[#E4DDD1] space-y-4">
          <h2 className="font-serif text-2xl text-[#1C1917]">Your Package Enquiries</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {packageEnquiries.map((enq) => (
              <div
                key={enq.id}
                className="bg-[#F3EEE5]/60 rounded-md border border-[#E4DDD1] p-4 space-y-1.5 text-sm"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-medium text-[#1C1917]">{enq.targetName}</span>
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
