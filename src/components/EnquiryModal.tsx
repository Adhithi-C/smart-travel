import { CheckCircle2, X } from 'lucide-react';
import { FormEvent, useEffect, useState } from 'react';
import { EnquirySubmission } from '../types/travel';

export interface EnquiryTarget {
  type: 'package' | 'guide';
  id: string;
  name: string;
  subtitle: string;
}

interface EnquiryModalProps {
  target: EnquiryTarget | null;
  onClose: () => void;
  onSubmitEnquiry: (enquiry: EnquirySubmission) => boolean;
}

interface FormErrors {
  travellerName?: string;
  email?: string;
  phone?: string;
  preferredDate?: string;
  travellerCount?: string;
}

export function EnquiryModal({ target, onClose, onSubmitEnquiry }: EnquiryModalProps) {
  const [travellerName, setTravellerName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [preferredDate, setPreferredDate] = useState('');
  const [travellerCount, setTravellerCount] = useState('2');
  const [notes, setNotes] = useState('');
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitError, setSubmitError] = useState<string>('');
  const [submittedRecord, setSubmittedRecord] = useState<EnquirySubmission | null>(null);

  useEffect(() => {
    setTravellerName('');
    setEmail('');
    setPhone('');
    setPreferredDate('');
    setTravellerCount('2');
    setNotes('');
    setErrors({});
    setSubmitError('');
    setSubmittedRecord(null);
  }, [target]);

  if (!target) return null;

  const validate = (): boolean => {
    const nextErrors: FormErrors = {};
    if (travellerName.trim().length < 2) {
      nextErrors.travellerName = 'Please enter your full name (at least 2 characters).';
    }
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(email.trim())) {
      nextErrors.email = 'Please enter a valid email address.';
    }
    const trimmedPhone = phone.trim();
    if (trimmedPhone.length > 0) {
      const digitsOnly = trimmedPhone.replace(/\D/g, '');
      if (digitsOnly.length < 10 || digitsOnly.length > 13) {
        nextErrors.phone = 'If provided, enter a valid 10-to-13 digit phone number.';
      }
    }
    if (!preferredDate) {
      nextErrors.preferredDate = 'Please select a preferred travel date.';
    } else {
      const today = new Date().toISOString().split('T')[0];
      if (preferredDate < today) {
        nextErrors.preferredDate = 'Preferred date cannot be in the past.';
      }
    }
    const count = Number(travellerCount);
    if (!Number.isInteger(count) || count < 1 || count > 20) {
      nextErrors.travellerCount = 'Enter between 1 and 20 travellers.';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setSubmitError('');
    if (!validate()) return;

    const record: EnquirySubmission = {
      id: `enq-${Date.now()}`,
      type: target.type,
      targetId: target.id,
      targetName: target.name,
      travellerName: travellerName.trim(),
      email: email.trim(),
      phone: phone.trim(),
      preferredDate,
      travellerCount: Number(travellerCount),
      notes: notes.trim(),
      submittedAt: new Date().toISOString(),
    };

    try {
      const saved = onSubmitEnquiry(record);
      if (saved) {
        setSubmittedRecord(record);
      } else {
        setSubmitError(
          'Unable to save your enquiry right now. Please check browser storage permissions and try again.'
        );
      }
    } catch {
      setSubmitError('An unexpected error occurred while submitting your enquiry. Please try again.');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1C1917]/55 p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="enquiry-modal-title"
    >
      <div className="relative w-full max-w-lg rounded-lg bg-[#FAF7F2] border border-[#E4DDD1] shadow-xl p-6 sm:p-8 my-auto">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close enquiry modal"
          className="absolute top-4 right-4 w-10 h-10 inline-flex items-center justify-center rounded-md text-[#57534E] hover:bg-[#F3EEE5] hover:text-[#1C1917] transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {submittedRecord ? (
          <div className="space-y-5 py-2">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="w-6 h-6 text-[#143D2B] shrink-0 mt-0.5" />
              <div>
                <h3 id="enquiry-modal-title" className="text-2xl font-serif text-[#1C1917]">
                  Enquiry Submitted Successfully
                </h3>
              </div>
            </div>

            <p className="text-sm text-[#57534E] leading-relaxed">
              Your enquiry has been recorded. We will get back to you soon.
            </p>

            <dl className="bg-[#F3EEE5] rounded-md border border-[#E4DDD1] p-4 space-y-2 text-sm">
              <div className="flex justify-between gap-4">
                <dt className="text-[#57534E]">Enquiry For</dt>
                <dd className="font-medium text-[#1C1917] text-right">
                  {submittedRecord.targetName}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-[#57534E]">Traveller</dt>
                <dd className="font-medium text-[#1C1917]">{submittedRecord.travellerName}</dd>
              </div>
              {submittedRecord.phone && (
                <div className="flex justify-between gap-4">
                  <dt className="text-[#57534E]">Phone</dt>
                  <dd className="font-mono tabular-nums text-[#1C1917]">{submittedRecord.phone}</dd>
                </div>
              )}
              <div className="flex justify-between gap-4">
                <dt className="text-[#57534E]">Preferred Date</dt>
                <dd className="font-mono tabular-nums text-[#1C1917]">
                  {submittedRecord.preferredDate}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-[#57534E]">Party Size</dt>
                <dd className="font-mono tabular-nums text-[#1C1917]">
                  {submittedRecord.travellerCount}{' '}
                  {submittedRecord.travellerCount === 1 ? 'person' : 'people'}
                </dd>
              </div>
            </dl>

            <div className="pt-2 flex justify-end">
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
          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <div className="pr-8">
              <p className="text-xs font-medium text-[#A84A28]">
                {target.type === 'package' ? 'Package Enquiry' : 'Local Guide Enquiry'}
              </p>
              <h3 id="enquiry-modal-title" className="text-2xl font-serif text-[#1C1917] mt-1">
                {target.name}
              </h3>
              <p className="text-sm text-[#57534E] mt-1">{target.subtitle}</p>
            </div>

            <div className="bg-[#F3EEE5] border border-[#E4DDD1] rounded-md px-3.5 py-2.5 text-xs text-[#57534E]">
              Submitting an enquiry logs your request for follow-up and does not represent a
              confirmed reservation or operator availability.
            </div>

            <div>
              <label htmlFor="enq-name" className="block text-sm font-medium text-[#1C1917] mb-1">
                Full Name
              </label>
              <input
                id="enq-name"
                type="text"
                value={travellerName}
                onChange={(e) => setTravellerName(e.target.value)}
                placeholder="e.g., Ananya Nair"
                className="w-full px-3.5 py-2.5 text-sm rounded-md bg-white border border-[#D6CEBE] text-[#1C1917] focus:outline-none focus:border-[#143D2B]"
              />
              {errors.travellerName && (
                <p className="mt-1 text-xs text-[#9A3412]">{errors.travellerName}</p>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="enq-email" className="block text-sm font-medium text-[#1C1917] mb-1">
                  Email Address
                </label>
                <input
                  id="enq-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full px-3.5 py-2.5 text-sm rounded-md bg-white border border-[#D6CEBE] text-[#1C1917] focus:outline-none focus:border-[#143D2B]"
                />
                {errors.email && <p className="mt-1 text-xs text-[#9A3412]">{errors.email}</p>}
              </div>

              <div>
                <label htmlFor="enq-phone" className="block text-sm font-medium text-[#1C1917] mb-1">
                  Phone Number (Optional)
                </label>
                <input
                  id="enq-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="Optional · e.g., 9847012345"
                  className="w-full px-3.5 py-2.5 text-sm rounded-md bg-white border border-[#D6CEBE] text-[#1C1917] focus:outline-none focus:border-[#143D2B]"
                />
                {errors.phone && <p className="mt-1 text-xs text-[#9A3412]">{errors.phone}</p>}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="enq-date" className="block text-sm font-medium text-[#1C1917] mb-1">
                  Preferred Date
                </label>
                <input
                  id="enq-date"
                  type="date"
                  value={preferredDate}
                  onChange={(e) => setPreferredDate(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm rounded-md bg-white border border-[#D6CEBE] text-[#1C1917] focus:outline-none focus:border-[#143D2B]"
                />
                {errors.preferredDate && (
                  <p className="mt-1 text-xs text-[#9A3412]">{errors.preferredDate}</p>
                )}
              </div>

              <div>
                <label htmlFor="enq-count" className="block text-sm font-medium text-[#1C1917] mb-1">
                  Number of Travellers
                </label>
                <input
                  id="enq-count"
                  type="number"
                  min={1}
                  max={20}
                  value={travellerCount}
                  onChange={(e) => setTravellerCount(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm rounded-md bg-white border border-[#D6CEBE] text-[#1C1917] tabular-nums focus:outline-none focus:border-[#143D2B]"
                />
                {errors.travellerCount && (
                  <p className="mt-1 text-xs text-[#9A3412]">{errors.travellerCount}</p>
                )}
              </div>
            </div>

            <div>
              <label htmlFor="enq-notes" className="block text-sm font-medium text-[#1C1917] mb-1">
                Interests or Questions (Optional)
              </label>
              <textarea
                id="enq-notes"
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Share preferred pace, dietary notes, or Kozhikode stops of interest..."
                className="w-full px-3.5 py-2.5 text-sm rounded-md bg-white border border-[#D6CEBE] text-[#1C1917] focus:outline-none focus:border-[#143D2B]"
              />
            </div>

            {submitError && (
              <div
                role="alert"
                className="rounded-md border border-[#A84A28]/40 bg-[#A84A28]/10 px-3.5 py-2.5 text-xs text-[#9A3412]"
              >
                {submitError}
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
                Submit Enquiry
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
