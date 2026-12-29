import { CheckCircle2, MessageSquarePlus, Star, X } from 'lucide-react';
import { FormEvent, useEffect, useState } from 'react';
import { FeedbackCategory, FeedbackSubmission } from '../types/travel';

export interface FeedbackContext {
  category?: FeedbackCategory;
  relatedBookingRef?: string;
  relatedItemName?: string;
}

interface FeedbackLayerProps {
  isOpen: boolean;
  context: FeedbackContext | null;
  feedbacks: FeedbackSubmission[];
  onOpen: (context?: FeedbackContext) => void;
  onClose: () => void;
  onSubmitFeedback: (feedback: FeedbackSubmission) => boolean;
}

const FEEDBACK_CATEGORIES: FeedbackCategory[] = [
  'Booking Experience',
  'Curated Packages',
  'Local Guides',
  'Trip Planner & Budget',
  'Interactive Map & Food Guide',
  'General App Feedback',
];

const HIGHLIGHT_OPTIONS = [
  'Smooth Booking Flow',
  'Easy Guide Comparison',
  'Helpful Local Details',
  'Accurate INR Estimates',
  'Clear Map & Food Picks',
];

const RATING_LABELS: Record<1 | 2 | 3 | 4 | 5, string> = {
  1: 'Needs Work',
  2: 'Fair',
  3: 'Good',
  4: 'Very Good',
  5: 'Excellent',
};

export function FeedbackLayer({
  isOpen,
  context,
  feedbacks,
  onOpen,
  onClose,
  onSubmitFeedback,
}: FeedbackLayerProps) {
  const [activeTab, setActiveTab] = useState<'write' | 'history'>('write');
  const [category, setCategory] = useState<FeedbackCategory>('General App Feedback');
  const [rating, setRating] = useState<1 | 2 | 3 | 4 | 5>(5);
  const [hoverRating, setHoverRating] = useState<number>(0);
  const [highlights, setHighlights] = useState<string[]>([]);
  const [comment, setComment] = useState('');
  const [travellerName, setTravellerName] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [submittedRecord, setSubmittedRecord] = useState<FeedbackSubmission | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setActiveTab('write');
    setCategory(context?.category ?? 'General App Feedback');
    setRating(5);
    setHoverRating(0);
    setHighlights([]);
    setComment('');
    setTravellerName('');
    setErrorMsg('');
    setSubmittedRecord(null);
  }, [isOpen, context]);

  const toggleHighlight = (tag: string) => {
    setHighlights((prev) =>
      prev.includes(tag) ? prev.filter((item) => item !== tag) : [...prev, tag]
    );
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (comment.trim().length < 5) {
      setErrorMsg('Please share a brief note (at least 5 characters) before submitting.');
      return;
    }

    const record: FeedbackSubmission = {
      id: `fb-${Date.now()}`,
      category,
      rating,
      highlights,
      comment: comment.trim(),
      travellerName: travellerName.trim() || 'Kozhikode Traveller',
      relatedBookingRef: context?.relatedBookingRef,
      relatedItemName: context?.relatedItemName,
      submittedAt: new Date().toISOString(),
    };

    try {
      const saved = onSubmitFeedback(record);
      if (saved) {
        setSubmittedRecord(record);
      } else {
        setErrorMsg('Unable to save feedback right now. Please check browser storage permissions.');
      }
    } catch {
      setErrorMsg('An unexpected error occurred while saving your feedback.');
    }
  };

  const activeStarValue = hoverRating || rating;

  return (
    <>
      {/* Persistent floating Feedback trigger */}
      {!isOpen && (
        <button
          type="button"
          onClick={() => onOpen()}
          aria-label="Open traveller feedback layer"
          className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#143D2B] text-[#FAF7F2] border border-[#143D2B] shadow-lg hover:bg-[#0F2F21] transition-colors cursor-pointer"
        >
          <MessageSquarePlus className="w-4 h-4" />
          <span className="text-sm font-medium">Feedback</span>
        </button>
      )}

      {/* Feedback Overlay Layer */}
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-end bg-[#1C1917]/50 backdrop-blur-[1px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="feedback-layer-title"
        >
          <div className="relative w-full max-w-md h-full bg-[#FAF7F2] border-l border-[#E4DDD1] shadow-2xl flex flex-col overflow-hidden">
            {/* Layer Header */}
            <div className="bg-[#F3EEE5] border-b border-[#E4DDD1] px-6 py-5 flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-medium tracking-wider uppercase text-[#A84A28]">
                  Smart Travel · Feedback Layer
                </p>
                <h2 id="feedback-layer-title" className="font-serif text-2xl text-[#1C1917] mt-0.5">
                  Share Your Experience
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close feedback layer"
                className="w-9 h-9 inline-flex items-center justify-center rounded-md text-[#57534E] hover:bg-[#EBE5DA] hover:text-[#1C1917] transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Layer Tabs */}
            <div className="px-6 py-3 bg-[#FAF7F2] border-b border-[#E4DDD1] flex items-center gap-2">
              <button
                type="button"
                onClick={() => setActiveTab('write')}
                className={`px-3 py-1.5 text-xs font-medium rounded transition-colors cursor-pointer ${
                  activeTab === 'write'
                    ? 'bg-[#143D2B] text-[#FAF7F2]'
                    : 'text-[#57534E] hover:bg-[#F3EEE5]'
                }`}
              >
                Leave Feedback
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('history')}
                className={`px-3 py-1.5 text-xs font-medium rounded transition-colors cursor-pointer ${
                  activeTab === 'history'
                    ? 'bg-[#143D2B] text-[#FAF7F2]'
                    : 'text-[#57534E] hover:bg-[#F3EEE5]'
                }`}
              >
                Submitted ({feedbacks.length})
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 overflow-y-auto p-6">
              {activeTab === 'history' ? (
                <div className="space-y-4">
                  {feedbacks.length === 0 ? (
                    <div className="bg-[#F3EEE5]/70 rounded-lg border border-[#E4DDD1] p-6 text-center space-y-2">
                      <p className="font-serif text-lg text-[#1C1917]">No feedback submitted yet</p>
                      <p className="text-xs text-[#57534E]">
                        Share your thoughts on Kozhikode bookings, guides, or itinerary tools.
                      </p>
                    </div>
                  ) : (
                    feedbacks.map((item) => (
                      <article
                        key={item.id}
                        className="bg-[#F3EEE5]/60 rounded-lg border border-[#E4DDD1] p-4 space-y-2.5 text-xs"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-medium text-[#A84A28]">{item.category}</span>
                          <div className="flex items-center gap-0.5 text-[#143D2B]">
                            {[1, 2, 3, 4, 5].map((star) => (
                              <Star
                                key={star}
                                className={`w-3.5 h-3.5 ${
                                  star <= item.rating
                                    ? 'fill-[#143D2B] text-[#143D2B]'
                                    : 'text-[#D6CEBE]'
                                }`}
                              />
                            ))}
                          </div>
                        </div>

                        {item.relatedItemName && (
                          <p className="font-mono text-[11px] text-[#143D2B]">
                            {item.relatedBookingRef ? `${item.relatedBookingRef} · ` : ''}
                            {item.relatedItemName}
                          </p>
                        )}

                        <p className="text-sm text-[#1C1917] leading-relaxed">{item.comment}</p>

                        {item.highlights.length > 0 && (
                          <p className="text-[11px] text-[#57534E]">
                            Highlights: {item.highlights.join(' · ')}
                          </p>
                        )}

                        <div className="pt-2 border-t border-[#E4DDD1] flex items-center justify-between text-[11px] text-[#57534E]">
                          <span>{item.travellerName}</span>
                          <span className="font-mono">
                            {new Date(item.submittedAt).toLocaleDateString()}
                          </span>
                        </div>
                      </article>
                    ))
                  )}
                </div>
              ) : submittedRecord ? (
                <div className="space-y-5 py-2">
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="w-6 h-6 text-[#143D2B] shrink-0 mt-0.5" />
                    <div>
                      <h3 className="font-serif text-2xl text-[#1C1917]">
                        Thank You for Your Feedback
                      </h3>
                      <p className="text-xs text-[#57534E] mt-1">
                        Your rating and notes have been saved for Smart Travel — Kozhikode.
                      </p>
                    </div>
                  </div>

                  <dl className="bg-[#F3EEE5] rounded-md border border-[#E4DDD1] p-4 space-y-2 text-xs">
                    <div className="flex justify-between gap-4">
                      <dt className="text-[#57534E]">Area</dt>
                      <dd className="font-medium text-[#1C1917]">{submittedRecord.category}</dd>
                    </div>
                    <div className="flex justify-between gap-4">
                      <dt className="text-[#57534E]">Rating</dt>
                      <dd className="font-medium text-[#143D2B]">
                        {submittedRecord.rating}/5 · {RATING_LABELS[submittedRecord.rating]}
                      </dd>
                    </div>
                    {submittedRecord.relatedBookingRef && (
                      <div className="flex justify-between gap-4">
                        <dt className="text-[#57534E]">Booking Ref</dt>
                        <dd className="font-mono text-[#1C1917]">
                          {submittedRecord.relatedBookingRef}
                        </dd>
                      </div>
                    )}
                  </dl>

                  <div className="flex items-center justify-between gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => setActiveTab('history')}
                      className="px-4 py-2 text-xs font-medium rounded-md border border-[#143D2B] text-[#143D2B] hover:bg-[#143D2B] hover:text-[#FAF7F2] transition-colors cursor-pointer"
                    >
                      View Submitted ({feedbacks.length})
                    </button>
                    <button
                      type="button"
                      onClick={onClose}
                      className="px-5 py-2 text-xs font-medium rounded-md bg-[#143D2B] text-[#FAF7F2] hover:bg-[#0F2F21] transition-colors cursor-pointer"
                    >
                      Done
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-5">
                  {context?.relatedItemName && (
                    <div className="bg-[#F3EEE5] border border-[#D6CEBE] rounded-md px-3.5 py-2.5 text-xs">
                      <p className="text-[#A84A28] font-medium">Linked Booking</p>
                      <p className="text-[#1C1917] font-medium mt-0.5">{context.relatedItemName}</p>
                      {context.relatedBookingRef && (
                        <p className="font-mono text-[11px] text-[#57534E]">
                          Ref: {context.relatedBookingRef}
                        </p>
                      )}
                    </div>
                  )}

                  <div>
                    <label
                      htmlFor="fb-category"
                      className="block text-sm font-medium text-[#1C1917] mb-1.5"
                    >
                      What are you sharing feedback on?
                    </label>
                    <select
                      id="fb-category"
                      value={category}
                      onChange={(e) => setCategory(e.target.value as FeedbackCategory)}
                      className="w-full px-3.5 py-2.5 text-sm rounded-md bg-white border border-[#D6CEBE] text-[#1C1917] focus:outline-none focus:border-[#143D2B]"
                    >
                      {FEEDBACK_CATEGORIES.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-[#1C1917]">Overall Rating</span>
                      <span className="text-xs font-medium text-[#143D2B]">
                        {RATING_LABELS[rating]} ({rating}/5)
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      {([1, 2, 3, 4, 5] as const).map((value) => (
                        <button
                          key={value}
                          type="button"
                          onClick={() => setRating(value)}
                          onMouseEnter={() => setHoverRating(value)}
                          onMouseLeave={() => setHoverRating(0)}
                          aria-label={`Rate ${value} out of 5 stars`}
                          className="p-1.5 rounded hover:bg-[#F3EEE5] transition-colors cursor-pointer"
                        >
                          <Star
                            className={`w-6 h-6 transition-colors ${
                              value <= activeStarValue
                                ? 'fill-[#143D2B] text-[#143D2B]'
                                : 'text-[#D6CEBE]'
                            }`}
                          />
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <span className="block text-sm font-medium text-[#1C1917]">
                      What stood out? (Optional)
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {HIGHLIGHT_OPTIONS.map((tag) => {
                        const selected = highlights.includes(tag);
                        return (
                          <button
                            key={tag}
                            type="button"
                            onClick={() => toggleHighlight(tag)}
                            aria-pressed={selected}
                            className={`px-3 py-1.5 text-xs font-medium rounded border transition-colors cursor-pointer ${
                              selected
                                ? 'bg-[#143D2B] text-[#FAF7F2] border-[#143D2B]'
                                : 'bg-white text-[#57534E] border-[#D6CEBE] hover:border-[#143D2B]'
                            }`}
                          >
                            {tag}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="fb-comment"
                      className="block text-sm font-medium text-[#1C1917] mb-1.5"
                    >
                      Your Feedback
                    </label>
                    <textarea
                      id="fb-comment"
                      rows={4}
                      value={comment}
                      onChange={(e) => {
                        setComment(e.target.value);
                        if (errorMsg) setErrorMsg('');
                      }}
                      placeholder="Tell us what worked well or what we can improve in Kozhikode trip planning, guide selection, or bookings..."
                      className="w-full px-3.5 py-2.5 text-sm rounded-md bg-white border border-[#D6CEBE] text-[#1C1917] focus:outline-none focus:border-[#143D2B]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="fb-name"
                      className="block text-sm font-medium text-[#1C1917] mb-1.5"
                    >
                      Your Name (Optional)
                    </label>
                    <input
                      id="fb-name"
                      type="text"
                      value={travellerName}
                      onChange={(e) => setTravellerName(e.target.value)}
                      placeholder="e.g., Adhithi"
                      className="w-full px-3.5 py-2.5 text-sm rounded-md bg-white border border-[#D6CEBE] text-[#1C1917] focus:outline-none focus:border-[#143D2B]"
                    />
                  </div>

                  {errorMsg && (
                    <div
                      role="alert"
                      className="rounded-md border border-[#A84A28]/40 bg-[#A84A28]/10 px-3.5 py-2.5 text-xs text-[#9A3412]"
                    >
                      {errorMsg}
                    </div>
                  )}

                  <div className="pt-2 flex items-center justify-end gap-3">
                    <button
                      type="button"
                      onClick={onClose}
                      className="px-4 py-2.5 text-sm font-medium rounded-md text-[#57534E] hover:bg-[#F3EEE5] transition-colors cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-5 py-2.5 text-sm font-medium rounded-md bg-[#143D2B] text-[#FAF7F2] hover:bg-[#0F2F21] transition-colors cursor-pointer"
                    >
                      Submit Feedback
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
