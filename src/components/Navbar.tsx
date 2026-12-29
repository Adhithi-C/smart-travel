import { ArrowLeft, Menu, X } from 'lucide-react';
import { useState } from 'react';
import { AppPage } from '../types/travel';

interface NavbarProps {
  currentPage: AppPage;
  onNavigate: (page: AppPage) => void;
  hasSavedItinerary: boolean;
  canGoBack: boolean;
  onBack: () => void;
  backLabel?: string;
}

const NAV_LINKS: Array<{ page: AppPage; label: string }> = [
  { page: 'home', label: 'Home' },
  { page: 'map', label: 'Map' },
  { page: 'packages', label: 'Packages' },
  { page: 'guides', label: 'Local Guides' },
  { page: 'bookings', label: 'Bookings' },
];

export function Navbar({
  currentPage,
  onNavigate,
  hasSavedItinerary,
  canGoBack,
  onBack,
  backLabel = 'Back',
}: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleSelect = (page: AppPage) => {
    onNavigate(page);
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-[#FAF7F2]/95 backdrop-blur-sm border-b border-[#E4DDD1]">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 h-[68px] md:h-20 flex items-center justify-between gap-4 sm:gap-8">
        {/* Zone 1: Minimal back icon + Official Smart Travel transparent logo */}
        <div className="h-full flex items-center shrink-0">
          {canGoBack && (
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onBack();
              }}
              aria-label={backLabel}
              title={backLabel}
              className="relative z-10 inline-flex items-center justify-center w-8 h-8 -ml-1 mr-1 rounded-full text-[#143D2B] hover:bg-[#EBE5DA] active:bg-[#E4DDD1] transition-colors shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#143D2B]"
            >
              <ArrowLeft className="w-[18px] h-[18px] stroke-[1.75]" />
            </button>
          )}
          <button
            type="button"
            onClick={() => handleSelect('home')}
            aria-label="Smart Travel — Home"
            className={`h-full inline-flex items-center shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#143D2B] ${
              canGoBack ? '-ml-1' : '-ml-3 sm:-ml-4'
            }`}
          >
            <img
              src="/assets/aistudio/smart_travel_logo_21a41bda.png"
              alt="Smart Travel"
              className="h-20 sm:h-[88px] md:h-24 w-auto max-w-none object-contain select-none"
            />
          </button>
        </div>

        {/* Zone 2: Clean single-line text navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#57534E]"
        >
          {NAV_LINKS.map((item) => {
            const isActive = currentPage === item.page;
            return (
              <button
                key={item.page}
                type="button"
                onClick={() => handleSelect(item.page)}
                className={`py-1.5 whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer border-b-2 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#143D2B] ${
                  isActive
                    ? 'text-[#143D2B] border-[#143D2B]'
                    : 'text-[#57534E] border-transparent hover:text-[#1C1917] hover:border-[#D6CEBE]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single primary header action */}
        <div className="hidden md:flex items-center shrink-0">
          <button
            type="button"
            onClick={() => handleSelect('itinerary')}
            className={`px-4 py-2 text-sm font-medium rounded-md whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#143D2B] ${
              currentPage === 'itinerary'
                ? 'bg-[#143D2B] text-[#FAF7F2]'
                : 'border border-[#143D2B] text-[#143D2B] hover:bg-[#143D2B] hover:text-[#FAF7F2]'
            }`}
          >
            {hasSavedItinerary ? 'My Itinerary' : 'Saved Itinerary'}
          </button>
        </div>

        {/* Mobile menu toggle */}
        <button
          type="button"
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          aria-expanded={mobileMenuOpen}
          aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-md text-[#143D2B] hover:bg-[#F3EEE5] transition-colors cursor-pointer"
        >
          {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile navigation drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-[#E4DDD1] bg-[#FAF7F2] px-4 py-4 space-y-1">
          {NAV_LINKS.map((item) => {
            const isActive = currentPage === item.page;
            return (
              <button
                key={item.page}
                type="button"
                onClick={() => handleSelect(item.page)}
                className={`w-full text-left px-3 py-3 text-base font-medium rounded-md transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-[#F3EEE5] text-[#143D2B]'
                    : 'text-[#57534E] hover:bg-[#F3EEE5] hover:text-[#1C1917]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
          <div className="pt-2 border-t border-[#E4DDD1]">
            <button
              type="button"
              onClick={() => handleSelect('itinerary')}
              className="w-full text-center px-4 py-3 text-sm font-medium rounded-md bg-[#143D2B] text-[#FAF7F2] cursor-pointer"
            >
              {hasSavedItinerary ? 'My Itinerary' : 'Saved Itinerary'}
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
