import { AppPage } from '../types/travel';

interface FooterProps {
  onNavigate: (page: AppPage) => void;
  onOpenFeedback: () => void;
}

export function Footer({ onNavigate, onOpenFeedback }: FooterProps) {
  return (
    <footer className="border-t border-[#E4DDD1] bg-[#F3EEE5]/70 mt-auto">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-1.5 max-w-md">
          <p className="font-serif text-lg font-semibold text-[#143D2B]">SMART TRAVEL</p>
          <p className="text-xs text-[#57534E] leading-relaxed">
            Kozhikode, Kerala · Travel Companion &amp; Trip Planner. 
          </p>
        </div>

        <nav
          aria-label="Footer navigation"
          className="flex flex-wrap items-center gap-6 text-xs font-medium text-[#57534E]"
        >
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="hover:text-[#143D2B] transition-colors cursor-pointer"
          >
            Home
          </button>
          <button
            type="button"
            onClick={() => onNavigate('itinerary')}
            className="hover:text-[#143D2B] transition-colors cursor-pointer"
          >
            Itinerary
          </button>
          <button
            type="button"
            onClick={() => onNavigate('map')}
            className="hover:text-[#143D2B] transition-colors cursor-pointer"
          >
            Map
          </button>
          <button
            type="button"
            onClick={() => onNavigate('packages')}
            className="hover:text-[#143D2B] transition-colors cursor-pointer"
          >
            Packages
          </button>
          <button
            type="button"
            onClick={() => onNavigate('guides')}
            className="hover:text-[#143D2B] transition-colors cursor-pointer"
          >
            Local Guides
          </button>
          <button
            type="button"
            onClick={() => onNavigate('bookings')}
            className="hover:text-[#143D2B] transition-colors cursor-pointer"
          >
            Bookings
          </button>
          <button
            type="button"
            onClick={onOpenFeedback}
            className="hover:text-[#143D2B] transition-colors cursor-pointer"
          >
            Feedback
          </button>
        </nav>
      </div>
    </footer>
  );
}
