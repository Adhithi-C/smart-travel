import { ArrowRight, ExternalLink, MapPin, Phone, X } from 'lucide-react';
import { useState } from 'react';
import { KOZHIKODE_DESTINATIONS } from '../data/destinations';
import { KOZHIKODE_FOOD_DISCOVERIES } from '../data/foodDiscoveries';
import { LOCAL_GUIDES } from '../data/localGuides';
import { CURATED_TRAVEL_PACKAGES } from '../data/packages';
import { KOZHIKODE_SHOPPING_VENUES } from '../data/shopping';
import { formatINR } from '../services/itineraryService';
import { AppPage, Destination, FoodDiscovery } from '../types/travel';
import { BookingTarget } from './BookingModal';
import { EditorialImage } from './EditorialImage';
import { EnquiryTarget } from './EnquiryModal';

interface HomeViewProps {
  onStartPlanner: () => void;
  onNavigate: (page: AppPage) => void;
  onFocusDestinationOnMap: (destinationId: string) => void;
  onFocusCoordinatesOnMap: (targetId: string) => void;
  onOpenEnquiry: (target: EnquiryTarget) => void;
  onOpenBooking: (target: BookingTarget) => void;
}

type DestTab =
  | 'Featured'
  | 'Beaches & Coast'
  | 'Nature & Hills'
  | 'Heritage & Museums'
  | 'Shopping & Bazaars';

type FoodTab =
  | 'All'
  | 'Heritage & Casual Dining'
  | 'Local Eatery & Chayakkada'
  | 'Traditional Mess'
  | 'Cool Bar & Street Drinks'
  | 'Café & Contemporary';

const FEATURED_DEST_IDS = [
  'kozhikode-beach',
  'kappad-beach',
  'beypore-beach',
  'thusharagiri-waterfalls',
  'kakkayam-dam',
  'sargaalaya-crafts-village',
  'kolavipalam-beach',
  'mananchira-square',
  'regional-science-centre',
];

export function HomeView({
  onStartPlanner,
  onNavigate,
  onFocusDestinationOnMap,
  onFocusCoordinatesOnMap,
  onOpenEnquiry,
  onOpenBooking,
}: HomeViewProps) {
  const [destTab, setDestTab] = useState<DestTab>('Featured');
  const [foodTab, setFoodTab] = useState<FoodTab>('All');
  const [showAllFood, setShowAllFood] = useState(false);
  const [selectedDestination, setSelectedDestination] = useState<Destination | null>(null);
  const [selectedFood, setSelectedFood] = useState<FoodDiscovery | null>(null);

  const visibleDestinations =
    destTab === 'Featured'
      ? KOZHIKODE_DESTINATIONS.filter((d) => FEATURED_DEST_IDS.includes(d.id))
      : KOZHIKODE_DESTINATIONS.filter((d) => d.category === destTab);

  const filteredFood =
    foodTab === 'All'
      ? KOZHIKODE_FOOD_DISCOVERIES
      : KOZHIKODE_FOOD_DISCOVERIES.filter((f) => f.category === foodTab);

  const displayedFood = showAllFood ? filteredFood : filteredFood.slice(0, 9);
  const featuredPackages = CURATED_TRAVEL_PACKAGES.slice(0, 2);
  const featuredGuides = LOCAL_GUIDES.slice(0, 2);

  return (
    <div className="space-y-20 pb-20">
      {/* Hero Section */}
      <section>
        <div className="relative w-full bg-[url('/assets/aistudio/beach_hero_8f682dcb.jpg')] bg-cover bg-no-repeat bg-[position:55%_55%] lg:bg-[position:50%_55%] border-b border-[#E4DDD1]">
          {/* Subtle warm cream overlay so existing ink typography and forest green CTA remain clearly readable */}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-[#FAF7F2]/70 via-[#FAF7F2]/80 to-[#FAF7F2]/60 lg:from-[#FAF7F2]/70 lg:via-[#FAF7F2]/90 lg:via-55% lg:to-transparent"
          />

          <div className="relative z-10 max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-12 lg:pt-14 lg:pb-16">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
              <div className="lg:col-span-6 flex flex-col justify-between py-2">
                <div className="space-y-6">
                  <p className="text-xs font-medium tracking-wider uppercase text-[#A84A28]">
                    Travel Companion · Kozhikode, Kerala 
                  </p>

                  <h1
                    className="font-serif text-[#1C1917] font-medium tracking-tight leading-[1.08]"
                    style={{ fontSize: 'clamp(2.25rem, 4vw, 3.5rem)', textWrap: 'balance' }}
                  >
                    Thoughtful journeys, made just for you.
                  </h1>

                  <p className="text-base sm:text-lg text-[#57534E] leading-relaxed max-w-xl">
                    Discover new destinations, uncover local experiences and explore places worth remembering. 
                    Smart Travel brings personalised itineraries and 
                    curated experiences together, shaped around your interests, travel style and budget.
                  </p>

                  {/* Single prominent Plan My Trip button on the Home Page */}
                  <div className="pt-2">
                    <button
                      type="button"
                      onClick={onStartPlanner}
                      className="inline-flex items-center gap-3 px-7 py-4 text-base font-medium rounded-md bg-[#143D2B] text-[#FAF7F2] hover:bg-[#0F2F21] transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#143D2B]"
                    >
                      <span>Plan My Trip</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>

              <div className="hidden lg:block lg:col-span-6 min-h-[440px]" aria-hidden="true" />
            </div>
          </div>
        </div>

        {/* 4-column editorial strip anchored below Hero */}
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 mt-10">
          <div className="grid grid-cols-2 lg:grid-cols-4 border-y border-[#E4DDD1] divide-y sm:divide-y-0 sm:divide-x divide-[#E4DDD1]">
          <div className="py-5 pr-4">
            <p className="font-mono text-2xl font-medium text-[#143D2B] tabular-nums">
              {KOZHIKODE_DESTINATIONS.length}
            </p>
            <p className="text-xs text-[#57534E] mt-1">Kozhikode Destinations</p>
          </div>
          <div className="py-5 px-4">
            <p className="font-mono text-2xl font-medium text-[#143D2B] tabular-nums">
              {KOZHIKODE_FOOD_DISCOVERIES.length}
            </p>
            <p className="text-xs text-[#57534E] mt-1">Local Eateries &amp; Cafés</p>
          </div>
          <div className="py-5 px-4">
            <p className="font-mono text-2xl font-medium text-[#143D2B] tabular-nums">
              {KOZHIKODE_SHOPPING_VENUES.length}
            </p>
            <p className="text-xs text-[#57534E] mt-1">Malls &amp; Heritage Bazaars</p>
          </div>
          <div className="py-5 pl-4">
            <p className="font-mono text-2xl font-medium text-[#143D2B] tabular-nums">OSM</p>
            <p className="text-xs text-[#57534E] mt-1">Interactive District Map</p>
          </div>
          </div>
        </div>
      </section>

      {/* 01. Kozhikode Destinations */}
      <section className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-[#E4DDD1] pb-5">
          <div>
            <p className="text-xs font-medium tracking-wider uppercase text-[#A84A28]">
              01 · Kozhikode Destinations
            </p>
            <h2 className="text-3xl font-serif text-[#1C1917] mt-1.5">
              Beaches, hills, waterfalls, and heritage quarters
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('map')}
            className="text-sm font-medium text-[#143D2B] hover:text-[#A84A28] inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>Open Interactive Map</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        {/* Category Filter Bar */}
        <div className="flex flex-wrap items-center gap-1.5 bg-[#F3EEE5] p-1.5 rounded-md border border-[#E4DDD1] w-fit">
          {(
            [
              'Featured',
              'Beaches & Coast',
              'Nature & Hills',
              'Heritage & Museums',
              'Shopping & Bazaars',
            ] as const
          ).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setDestTab(tab)}
              className={`px-3.5 py-1.5 text-xs font-medium rounded whitespace-nowrap transition-colors cursor-pointer ${
                destTab === tab
                  ? 'bg-[#143D2B] text-[#FAF7F2]'
                  : 'text-[#57534E] hover:text-[#1C1917]'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {visibleDestinations.map((dest) => (
            <article
              key={dest.id}
              className="group bg-[#F3EEE5]/65 rounded-lg border border-[#E4DDD1] overflow-hidden flex flex-col justify-between transition-colors duration-150 hover:border-[#C7BDA9]"
            >
              <div>
                <div className="aspect-[4/3] overflow-hidden bg-[#EBE5DA]">
                  <EditorialImage
                    src={dest.imageUrl}
                    alt={dest.name}
                    title={dest.name}
                    className={`w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02] ${dest.imagePositionClass ?? 'object-center'}`}
                  />
                </div>
                <div className="p-5 space-y-2.5">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#57534E]">
                    <span>{dest.category}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">{dest.visitDurationHours}h</span>
                    <span aria-hidden="true">·</span>
                    <span>
                      {dest.verifiedEntryFeeINR === 0
                        ? 'Free entry'
                        : dest.verifiedEntryFeeINR !== null
                          ? `Entry ${formatINR(dest.verifiedEntryFeeINR)}`
                          : 'Fee: Confirm locally'}
                    </span>
                  </div>
                  <h3 className="font-serif text-xl text-[#1C1917] leading-snug">{dest.name}</h3>
                  <p className="text-xs text-[#A84A28]">{dest.area}</p>
                  <p className="text-sm text-[#57534E] leading-relaxed">{dest.summary}</p>
                </div>
              </div>

              <div className="px-5 pb-5 pt-3 border-t border-[#E4DDD1]/80 flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => setSelectedDestination(dest)}
                  className="text-sm font-medium text-[#143D2B] hover:text-[#A84A28] transition-colors cursor-pointer"
                >
                  Details &amp; Hours
                </button>
                <button
                  type="button"
                  onClick={() => onFocusDestinationOnMap(dest.id)}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#57534E] hover:text-[#143D2B] transition-colors cursor-pointer"
                >
                  <MapPin className="w-3.5 h-3.5" />
                  <span>Locate on Map</span>
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* 02. Local Food & Café Discovery */}
      <section className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="border-b border-[#E4DDD1] pb-5 space-y-2">
          <p className="text-xs font-medium tracking-wider uppercase text-[#A84A28]">
            02 · Local Food &amp; Café Discovery
          </p>
          <h2 className="text-3xl font-serif text-[#1C1917]">
            Malabar kitchens, chayakkadas, cool bars, and cafés
          </h2>
          <p className="text-sm text-[#57534E] max-w-2xl">
            From heritage biryani houses and homestyle messes to coastal milk sarbath counters and
            avil milk shops. Price ranges are indicative per-person meal estimates.
          </p>
        </div>

        {/* Food Category Tabs */}
        <div className="flex flex-wrap items-center gap-1.5 bg-[#F3EEE5] p-1.5 rounded-md border border-[#E4DDD1] w-fit">
          {(
            [
              'All',
              'Heritage & Casual Dining',
              'Local Eatery & Chayakkada',
              'Traditional Mess',
              'Cool Bar & Street Drinks',
              'Café & Contemporary',
            ] as const
          ).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => {
                setFoodTab(tab);
                setShowAllFood(false);
              }}
              className={`px-3 py-1.5 text-xs font-medium rounded whitespace-nowrap transition-colors cursor-pointer ${
                foodTab === tab
                  ? 'bg-[#143D2B] text-[#FAF7F2]'
                  : 'text-[#57534E] hover:text-[#1C1917]'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        <div className="space-y-6">
          {/* Wide end-to-end biryani & culinary banner */}
          <div className="space-y-4">
            <div className="w-full h-[240px] sm:h-[320px] lg:h-[380px] rounded-lg overflow-hidden border border-[#E4DDD1] bg-[#EBE5DA]">
              <EditorialImage
                src={KOZHIKODE_FOOD_DISCOVERIES[0].imageUrl}
                alt="Kozhikode Malabar dum biryani, spiced Sulaimani tea, and Kozhikodan halwa"
                title="Malabar Culinary Traditions"
                className="w-full h-full object-cover object-center"
              />
            </div>
            <div className="bg-[#F3EEE5]/80 border border-[#E4DDD1] rounded-md px-5 py-4 space-y-1.5 text-xs text-[#57534E]">
              <p className="font-medium text-[#1C1917]">Signature Malabar Tastes</p>
              <p className="leading-relaxed">
                Look for morning appam, puttu &amp; kaipathiri; afternoon Malabar biryani &amp;
                fish curry meals; evening kallummakkaya, unnakkaya, Sulaimani tea, chilled milk
                sarbath, and avil milk.
              </p>
            </div>
          </div>

          {/* Restaurants & eateries listed full-width below */}
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {displayedFood.map((place) => (
                <article
                  key={place.id}
                  className="bg-[#F3EEE5]/65 rounded-lg border border-[#E4DDD1] p-5 flex flex-col justify-between space-y-4"
                >
                  <div className="space-y-2.5">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#57534E]">
                      <span className="text-[#A84A28] font-medium">{place.category}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono text-[#143D2B] tabular-nums">
                        {place.indicativePriceRangeINR}
                      </span>
                    </div>
                    <h3 className="font-serif text-xl text-[#1C1917]">{place.name}</h3>
                    <p className="text-xs text-[#57534E]">{place.neighborhood}</p>
                    <p className="text-sm text-[#57534E] leading-relaxed">{place.description}</p>
                    <ul className="space-y-1 text-xs text-[#1C1917] pt-1">
                      {place.specialities.slice(0, 3).map((item) => (
                        <li key={item}>· {item}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="pt-3 border-t border-[#E4DDD1] flex items-center justify-between gap-2 text-xs">
                    <span className="text-[#57534E]">{place.openingHours}</span>
                    <div className="flex items-center gap-3 shrink-0">
                      <button
                        type="button"
                        onClick={() => setSelectedFood(place)}
                        className="font-medium text-[#143D2B] hover:text-[#A84A28] cursor-pointer"
                      >
                        Details
                      </button>
                      <button
                        type="button"
                        onClick={() => onFocusCoordinatesOnMap(`food:${place.id}`)}
                        className="inline-flex items-center gap-1 font-medium text-[#143D2B] hover:text-[#A84A28] cursor-pointer"
                      >
                        <MapPin className="w-3.5 h-3.5" />
                        <span>Map</span>
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>

            {filteredFood.length > 9 && (
              <button
                type="button"
                onClick={() => setShowAllFood((prev) => !prev)}
                className="px-4 py-2 text-xs font-medium rounded-md border border-[#143D2B] text-[#143D2B] hover:bg-[#143D2B] hover:text-[#FAF7F2] transition-colors cursor-pointer"
              >
                {showAllFood
                  ? 'Show Fewer Listings'
                  : `Show All ${filteredFood.length} Verified Food Listings`}
              </button>
            )}
          </div>
        </div>
      </section>

      {/* 03. Shopping & Modern Retail */}
      <section className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="border-b border-[#E4DDD1] pb-5">
          <p className="text-xs font-medium tracking-wider uppercase text-[#A84A28]">
            03 · Shopping Destinations
          </p>
          <h2 className="text-3xl font-serif text-[#1C1917] mt-1.5">
            Operational shopping malls and heritage market lanes
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {KOZHIKODE_SHOPPING_VENUES.map((venue) => (
            <article
              key={venue.id}
              className="bg-[#F3EEE5]/65 rounded-lg border border-[#E4DDD1] p-5 flex flex-col justify-between space-y-4"
            >
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center gap-2 text-xs text-[#57534E]">
                  <span className="text-[#A84A28] font-medium">{venue.type}</span>
                  <span aria-hidden="true">·</span>
                  <span>{venue.operationalStatus}</span>
                </div>
                <h3 className="font-serif text-xl text-[#1C1917]">{venue.name}</h3>
                <p className="text-xs text-[#57534E]">{venue.location}</p>
                <p className="text-sm text-[#57534E] leading-relaxed">{venue.summary}</p>
                <ul className="space-y-1 text-xs text-[#1C1917] pt-1">
                  {venue.facilities.slice(0, 3).map((fac) => (
                    <li key={fac}>· {fac}</li>
                  ))}
                </ul>
              </div>

              <div className="pt-3 border-t border-[#E4DDD1] flex items-center justify-between gap-2 text-xs">
                <span className="text-[#57534E]">{venue.openingHours}</span>
                <button
                  type="button"
                  onClick={() => onFocusCoordinatesOnMap(`shop:${venue.id}`)}
                  className="inline-flex items-center gap-1 font-medium text-[#143D2B] hover:text-[#A84A28] shrink-0 cursor-pointer"
                >
                  <MapPin className="w-3.5 h-3.5" />
                  <span>Map</span>
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* 04. Featured Travel Packages */}
      <section className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#E4DDD1] pb-5">
          <div>
            <p className="text-xs font-medium tracking-wider uppercase text-[#A84A28]">
              04 · Curated Travel Packages
            </p>
            <h2 className="text-3xl font-serif text-[#1C1917] mt-1.5">
              Ready-made Kozhikode day circuits
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('packages')}
            className="text-sm font-medium text-[#143D2B] hover:text-[#A84A28] inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>View All Packages</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {featuredPackages.map((pkg) => (
            <div
              key={pkg.id}
              className="bg-[#F3EEE5]/70 rounded-lg border border-[#E4DDD1] p-6 flex flex-col justify-between space-y-5"
            >
              <div className="space-y-3">
                <div className="flex flex-wrap items-center gap-2 text-xs text-[#57534E]">
                  <span className="font-medium text-[#A84A28]">{pkg.durationLabel}</span>
                  <span aria-hidden="true">·</span>
                  <span>{pkg.focus}</span>
                  <span aria-hidden="true">·</span>
                  <span>{pkg.groupSizeLabel}</span>
                </div>
                <h3 className="font-serif text-2xl text-[#1C1917]">{pkg.title}</h3>
                <p className="text-sm text-[#57534E] leading-relaxed">{pkg.summary}</p>
              </div>

              <div className="pt-4 border-t border-[#E4DDD1] flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="text-xs text-[#57534E]">Indicative Circuit Estimate</p>
                  <p className="font-mono text-base font-medium text-[#143D2B] tabular-nums">
                    {formatINR(pkg.indicativePricePerPersonINR)} / person
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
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
                    className="px-3.5 py-2 text-sm font-medium rounded-md border border-[#143D2B] text-[#143D2B] hover:bg-[#143D2B] hover:text-[#FAF7F2] transition-colors cursor-pointer"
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
                    className="px-4 py-2 text-sm font-medium rounded-md bg-[#143D2B] text-[#FAF7F2] hover:bg-[#0F2F21] transition-colors cursor-pointer"
                  >
                    Book Package
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 05. Local Guides */}
      <section className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#E4DDD1] pb-5">
          <div>
            <p className="text-xs font-medium tracking-wider uppercase text-[#A84A28]">
              05 · Local Guides &amp; Storytellers
            </p>
            <h2 className="text-3xl font-serif text-[#1C1917] mt-1.5">
              Connect with knowledgeable Kozhikode hosts
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('guides')}
            className="text-sm font-medium text-[#143D2B] hover:text-[#A84A28] inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>View All Local Guides</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {featuredGuides.map((guide) => (
            <div
              key={guide.id}
              className="bg-[#FAF7F2] rounded-lg border border-[#E4DDD1] p-6 flex flex-col justify-between space-y-4"
            >
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-md bg-[#143D2B] text-[#FAF7F2] font-serif text-lg flex items-center justify-center shrink-0">
                  {guide.initials}
                </div>
                <div className="space-y-1">
                  <div className="text-xs text-[#A84A28] font-medium">
                    Independent Guide · Enquiry Only
                  </div>
                  <h3 className="font-serif text-xl text-[#1C1917]">{guide.name}</h3>
                  <p className="text-xs text-[#57534E]">
                    {guide.neighborhoodFocus} · {guide.languages.join(', ')}
                  </p>
                </div>
              </div>

              <p className="text-sm text-[#57534E] leading-relaxed">{guide.bio}</p>

              <div className="text-xs text-[#143D2B]">
                <a
                  href={`tel:${guide.phone.replace(/\s+/g, '')}`}
                  className="inline-flex items-center gap-1.5 font-mono tabular-nums font-medium hover:text-[#A84A28] transition-colors"
                >
                  <Phone className="w-3.5 h-3.5 shrink-0" />
                  <span>{guide.phone}</span>
                </a>
              </div>

              <div className="pt-4 border-t border-[#E4DDD1] flex items-center justify-between gap-4">
                <span className="font-mono text-xs text-[#57534E] tabular-nums">
                  Indicative {formatINR(guide.indicativeDayRateINR)} / day
                </span>
                <div className="flex flex-wrap items-center gap-2">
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
                    className="px-3.5 py-2 text-sm font-medium rounded-md border border-[#143D2B] text-[#143D2B] hover:bg-[#143D2B] hover:text-[#FAF7F2] transition-colors cursor-pointer"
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
                    className="px-4 py-2 text-sm font-medium rounded-md bg-[#143D2B] text-[#FAF7F2] hover:bg-[#0F2F21] transition-colors cursor-pointer"
                  >
                    Book Guide
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Destination Detail Modal */}
      {selectedDestination && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1C1917]/55 p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-labelledby="dest-modal-title"
        >
          <div className="relative w-full max-w-xl rounded-lg bg-[#FAF7F2] border border-[#E4DDD1] overflow-hidden shadow-xl my-auto">
            <button
              type="button"
              onClick={() => setSelectedDestination(null)}
              aria-label="Close destination details"
              className="absolute top-3 right-3 z-10 w-10 h-10 inline-flex items-center justify-center rounded-md bg-[#FAF7F2]/90 text-[#1C1917] hover:bg-[#FAF7F2] cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="aspect-[16/9] bg-[#EBE5DA]">
              <EditorialImage
                src={selectedDestination.imageUrl}
                alt={selectedDestination.name}
                title={selectedDestination.name}
                className={`w-full h-full object-cover ${selectedDestination.imagePositionClass ?? 'object-center'}`}
              />
            </div>

            <div className="p-6 space-y-4">
              <div className="text-xs text-[#57534E] flex flex-wrap items-center gap-2">
                <span className="text-[#A84A28] font-medium">{selectedDestination.category}</span>
                <span aria-hidden="true">·</span>
                <span>{selectedDestination.area}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">
                  {selectedDestination.visitDurationHours}h visit
                </span>
              </div>

              <h3 id="dest-modal-title" className="font-serif text-2xl text-[#1C1917]">
                {selectedDestination.name}
              </h3>

              <p className="text-sm text-[#57534E] leading-relaxed">
                {selectedDestination.editorialDescription}
              </p>

              <dl className="bg-[#F3EEE5] rounded-md border border-[#E4DDD1] p-4 space-y-2.5 text-xs">
                <div className="flex justify-between gap-4">
                  <dt className="text-[#57534E]">Entry Classification</dt>
                  <dd className="font-medium text-[#143D2B] text-right">
                    {selectedDestination.pricingType}
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-[#57534E]">Entry Fee Details</dt>
                  <dd className="font-medium text-[#1C1917] text-right max-w-xs">
                    {selectedDestination.entryFeeLabel}
                  </dd>
                </div>
                {selectedDestination.optionalActivityLabel && (
                  <div className="flex justify-between gap-4">
                    <dt className="text-[#57534E]">Optional Activity</dt>
                    <dd className="text-[#1C1917] text-right max-w-xs">
                      {selectedDestination.optionalActivityLabel} (Est.{' '}
                      {formatINR(selectedDestination.optionalActivityCostINR ?? 0)})
                    </dd>
                  </div>
                )}
                <div className="flex justify-between gap-4">
                  <dt className="text-[#57534E]">Visiting Hours</dt>
                  <dd className="text-[#1C1917] text-right max-w-xs">
                    {selectedDestination.openingHours}
                  </dd>
                </div>
                <div className="flex justify-between gap-4 pt-2 border-t border-[#E4DDD1]">
                  <dt className="text-[#57534E]">Reference Source</dt>
                  <dd className="text-[#57534E] text-right">{selectedDestination.sourceRef}</dd>
                </div>
              </dl>

              <div className="flex items-center justify-end gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    const id = selectedDestination.id;
                    setSelectedDestination(null);
                    onFocusDestinationOnMap(id);
                  }}
                  className="px-4 py-2.5 text-sm font-medium rounded-md bg-[#143D2B] text-[#FAF7F2] hover:bg-[#0F2F21] transition-colors inline-flex items-center gap-2 cursor-pointer"
                >
                  <MapPin className="w-4 h-4" />
                  <span>Locate on Map</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Food Discovery Detail Modal */}
      {selectedFood && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1C1917]/55 p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-labelledby="food-modal-title"
        >
          <div className="relative w-full max-w-lg rounded-lg bg-[#FAF7F2] border border-[#E4DDD1] overflow-hidden shadow-xl my-auto">
            <button
              type="button"
              onClick={() => setSelectedFood(null)}
              aria-label="Close food listing details"
              className="absolute top-3 right-3 z-10 w-10 h-10 inline-flex items-center justify-center rounded-md bg-[#FAF7F2]/90 text-[#1C1917] hover:bg-[#FAF7F2] cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="p-6 space-y-4">
              <p className="text-xs font-medium text-[#A84A28]">{selectedFood.category}</p>
              <h3 id="food-modal-title" className="font-serif text-2xl text-[#1C1917]">
                {selectedFood.name}
              </h3>
              <p className="text-sm text-[#57534E] leading-relaxed">{selectedFood.description}</p>

              <dl className="bg-[#F3EEE5] rounded-md border border-[#E4DDD1] p-4 space-y-2.5 text-xs">
                <div className="flex justify-between gap-4">
                  <dt className="text-[#57534E]">Location</dt>
                  <dd className="font-medium text-[#1C1917] text-right">
                    {selectedFood.neighborhood}
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-[#57534E]">Specialities</dt>
                  <dd className="text-[#1C1917] text-right max-w-xs">
                    {selectedFood.specialities.join(', ')}
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-[#57534E]">Indicative Spend</dt>
                  <dd className="font-mono font-medium text-[#143D2B] tabular-nums text-right">
                    {selectedFood.indicativePriceRangeINR}
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-[#57534E]">Opening Hours</dt>
                  <dd className="text-[#1C1917] text-right max-w-xs">
                    {selectedFood.openingHours}
                  </dd>
                </div>
              </dl>

              <div className="flex items-center justify-between gap-3 pt-1">
                <a
                  href={`https://www.openstreetmap.org/?mlat=${selectedFood.coordinates[0]}&mlon=${selectedFood.coordinates[1]}#map=16/${selectedFood.coordinates[0]}/${selectedFood.coordinates[1]}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#57534E] hover:text-[#143D2B]"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>OpenStreetMap Link</span>
                </a>
                <button
                  type="button"
                  onClick={() => {
                    const id = selectedFood.id;
                    setSelectedFood(null);
                    onFocusCoordinatesOnMap(`food:${id}`);
                  }}
                  className="px-4 py-2.5 text-sm font-medium rounded-md bg-[#143D2B] text-[#FAF7F2] hover:bg-[#0F2F21] transition-colors inline-flex items-center gap-2 cursor-pointer"
                >
                  <MapPin className="w-4 h-4" />
                  <span>Show on Smart Travel Map</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
