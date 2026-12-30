import { useState, useEffect, type FormEvent } from 'react';
import { Check, Copy, MessageCircle, Trash2 } from 'lucide-react';
import { SALON_CONFIG } from '../config/salon';
import { EXPERT_PROFILES, SALON_SERVICES } from '../data/salonData';
import type {
  BookingEnquiryRecord,
  BookingFormValues,
  ValidationErrors,
} from '../types/salon';
import {
  AVAILABLE_TIME_SLOTS,
  buildWhatsAppEnquiryMessage,
  buildWhatsAppUrl,
  formatReadableDate,
  getTodayIsoDate,
  validateBookingForm,
} from '../utils/booking';
import {
  DEFAULT_SALON_SETTINGS,
  computeEffectiveSlots,
  type SalonSettingsRecord,
  type SlotOverrideRecord,
} from '../utils/admin';
import {
  fetchSalonSettings,
  fetchSlotOverride,
  submitAppointmentEnquiry,
} from '../services/salonStore';

const STORAGE_KEY = 'aura_salon_demo_enquiries_v1';

interface BookingSectionProps {
  selectedServiceId: string;
  selectedStylistId: string;
  prefillNote: string;
  onPrefillConsumed: () => void;
}

function loadSavedEnquiries(): BookingEnquiryRecord[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.slice(0, 5) : [];
  } catch {
    return [];
  }
}

export function BookingSection({
  selectedServiceId,
  selectedStylistId,
  prefillNote,
  onPrefillConsumed,
}: BookingSectionProps) {
  const todayIso = getTodayIsoDate();

  const [values, setValues] = useState<BookingFormValues>({
    customerName: '',
    phoneNumber: '',
    serviceId: selectedServiceId || SALON_SERVICES[0].id,
    stylistId: selectedStylistId || 'any',
    preferredDate: todayIso,
    preferredTime: '',
    notes: '',
  });
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [latestEnquiry, setLatestEnquiry] = useState<BookingEnquiryRecord | null>(null);
  const [savedEnquiries, setSavedEnquiries] = useState<BookingEnquiryRecord[]>(() =>
    loadSavedEnquiries()
  );
  const [copied, setCopied] = useState(false);
  const [salonSettings, setSalonSettings] = useState<SalonSettingsRecord>(DEFAULT_SALON_SETTINGS);
  const [dateOverride, setDateOverride] = useState<SlotOverrideRecord | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const effectiveAvailability = computeEffectiveSlots(salonSettings, dateOverride);
  const slotOptions =
    effectiveAvailability.slots.length > 0
      ? effectiveAvailability.slots
      : AVAILABLE_TIME_SLOTS.map((label) => ({ label, isBlocked: false }));

  useEffect(() => {
    void fetchSalonSettings().then((loaded) => setSalonSettings(loaded));
  }, []);

  useEffect(() => {
    let active = true;
    void fetchSlotOverride(values.preferredDate).then((ov) => {
      if (active) setDateOverride(ov);
    });
    return () => {
      active = false;
    };
  }, [values.preferredDate]);

  useEffect(() => {
    if (selectedServiceId) {
      setValues((prev) => ({ ...prev, serviceId: selectedServiceId }));
    }
  }, [selectedServiceId]);

  useEffect(() => {
    if (selectedStylistId) {
      setValues((prev) => ({ ...prev, stylistId: selectedStylistId }));
    }
  }, [selectedStylistId]);

  useEffect(() => {
    if (prefillNote) {
      setValues((prev) => ({ ...prev, notes: prefillNote }));
      onPrefillConsumed();
    }
  }, [prefillNote, onPrefillConsumed]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(savedEnquiries));
    } catch {
      // Ignore storage quota errors
    }
  }, [savedEnquiries]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (effectiveAvailability.isClosed) {
      return;
    }
    const validation = validateBookingForm(values);
    setErrors(validation);
    if (Object.keys(validation).length > 0) {
      return;
    }

    const matchedService =
      SALON_SERVICES.find((service) => service.id === values.serviceId) ?? SALON_SERVICES[0];
    const matchedStylist = EXPERT_PROFILES.find((exp) => exp.id === values.stylistId);
    const stylistName = matchedStylist
      ? matchedStylist.name
      : 'First Available Expert';

    const whatsappMessage = buildWhatsAppEnquiryMessage({
      brandName: SALON_CONFIG.fullBrandName,
      city: SALON_CONFIG.city,
      customerName: values.customerName,
      phoneNumber: values.phoneNumber,
      serviceTitle: matchedService.title,
      stylistName,
      preferredDate: formatReadableDate(values.preferredDate),
      preferredTime: values.preferredTime,
      notes: values.notes,
    });

    const whatsappUrl = buildWhatsAppUrl(
      SALON_CONFIG.whatsappPlaceholderNumber,
      whatsappMessage
    );

    setSubmitting(true);
    let firestoreId = `enq-${Date.now()}`;
    try {
      firestoreId = await submitAppointmentEnquiry({
        customerName: values.customerName,
        phoneNumber: values.phoneNumber,
        serviceId: matchedService.id,
        serviceTitle: matchedService.title,
        stylistName,
        preferredDate: values.preferredDate,
        preferredTime: values.preferredTime,
        notes: values.notes,
      });
    } catch {
      // Keep local enquiry slip usable even if network drops temporarily
    } finally {
      setSubmitting(false);
    }

    const record: BookingEnquiryRecord = {
      id: firestoreId,
      customerName: values.customerName.trim(),
      phoneNumber: values.phoneNumber.trim(),
      serviceId: matchedService.id,
      serviceTitle: matchedService.title,
      stylistName,
      preferredDate: values.preferredDate,
      preferredTime: values.preferredTime,
      notes: values.notes.trim(),
      whatsappMessage,
      whatsappUrl,
      createdAt: new Date().toLocaleTimeString('en-IN', {
        hour: '2-digit',
        minute: '2-digit',
      }),
    };

    setLatestEnquiry(record);
    setSavedEnquiries((prev) => [record, ...prev].slice(0, 5));
    setCopied(false);
    setValues((prev) => ({
      ...prev,
      customerName: '',
      phoneNumber: '',
      preferredTime: '',
      notes: '',
    }));
  };

  const handleCopyMessage = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section
      id="book"
      aria-labelledby="booking-heading"
      className="bg-[#F2EDE4] text-[#0F0F0F] py-24 md:py-36"
    >
      <div className="mx-auto max-w-[1440px] px-6 lg:px-10">
        <div className="text-center">
          <h2
            id="booking-heading"
            className="font-display text-[clamp(2.6rem,5.4vw,4.5rem)] font-bold uppercase leading-[0.94] tracking-[-0.015em] text-[#0F0F0F]"
          >
            Book an Appointment
          </h2>
          <span aria-hidden="true" className="mx-auto mt-5 block h-px w-16 bg-[#B8924A]" />
        </div>

        <div className="mx-auto mt-14 md:mt-16 max-w-3xl">
          <div>
            <form
              onSubmit={handleSubmit}
              noValidate
              className="border border-[#0F0F0F]/25 bg-[#F2EDE4] p-7 sm:p-10 md:p-12"
            >
              <div className="grid grid-cols-1 gap-x-8 gap-y-8 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="booking-name"
                    className="block text-[11px] font-bold uppercase tracking-[0.14em] text-[#0F0F0F]"
                  >
                    Customer Name *
                  </label>
                  <input
                    id="booking-name"
                    type="text"
                    autoComplete="name"
                    value={values.customerName}
                    onChange={(event) => {
                      setValues((prev) => ({ ...prev, customerName: event.target.value }));
                      if (errors.customerName) {
                        setErrors((prev) => ({ ...prev, customerName: undefined }));
                      }
                    }}
                    placeholder="Priya Natarajan"
                    className="mt-2 w-full border-b-2 border-[#0F0F0F]/30 bg-transparent px-0 py-2.5 text-sm font-medium text-[#0F0F0F] placeholder:text-[#7A746A] focus:border-[#0F0F0F] focus:outline-none"
                  />
                  {errors.customerName && (
                    <p role="alert" className="mt-1.5 text-xs font-semibold text-[#9B2C2C]">
                      {errors.customerName}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="booking-phone"
                    className="block text-[11px] font-bold uppercase tracking-[0.14em] text-[#0F0F0F]"
                  >
                    Phone / WhatsApp *
                  </label>
                  <input
                    id="booking-phone"
                    type="tel"
                    autoComplete="tel"
                    value={values.phoneNumber}
                    onChange={(event) => {
                      setValues((prev) => ({ ...prev, phoneNumber: event.target.value }));
                      if (errors.phoneNumber) {
                        setErrors((prev) => ({ ...prev, phoneNumber: undefined }));
                      }
                    }}
                    placeholder="+91 98765 43210"
                    className="mt-2 w-full border-b-2 border-[#0F0F0F]/30 bg-transparent px-0 py-2.5 text-sm font-medium text-[#0F0F0F] placeholder:text-[#7A746A] tabular-nums focus:border-[#0F0F0F] focus:outline-none"
                  />
                  {errors.phoneNumber && (
                    <p role="alert" className="mt-1.5 text-xs font-semibold text-[#9B2C2C]">
                      {errors.phoneNumber}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="booking-service"
                    className="block text-[11px] font-bold uppercase tracking-[0.14em] text-[#0F0F0F]"
                  >
                    Select Service *
                  </label>
                  <select
                    id="booking-service"
                    value={values.serviceId}
                    onChange={(event) =>
                      setValues((prev) => ({ ...prev, serviceId: event.target.value }))
                    }
                    className="mt-2 w-full border-b-2 border-[#0F0F0F]/30 bg-[#F2EDE4] px-0 py-2.5 text-sm font-medium text-[#0F0F0F] focus:border-[#0F0F0F] focus:outline-none"
                  >
                    {SALON_SERVICES.map((service) => (
                      <option key={service.id} value={service.id}>
                        {service.title} ({service.demoPriceRange})
                      </option>
                    ))}
                  </select>
                  {errors.serviceId && (
                    <p role="alert" className="mt-1.5 text-xs font-semibold text-[#9B2C2C]">
                      {errors.serviceId}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="booking-stylist"
                    className="block text-[11px] font-bold uppercase tracking-[0.14em] text-[#0F0F0F]"
                  >
                    Preferred Stylist
                  </label>
                  <select
                    id="booking-stylist"
                    value={values.stylistId}
                    onChange={(event) =>
                      setValues((prev) => ({ ...prev, stylistId: event.target.value }))
                    }
                    className="mt-2 w-full border-b-2 border-[#0F0F0F]/30 bg-[#F2EDE4] px-0 py-2.5 text-sm font-medium text-[#0F0F0F] focus:border-[#0F0F0F] focus:outline-none"
                  >
                    <option value="any">First Available Expert</option>
                    {EXPERT_PROFILES.map((expert) => (
                      <option key={expert.id} value={expert.id}>
                        {expert.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label
                    htmlFor="booking-date"
                    className="block text-[11px] font-bold uppercase tracking-[0.14em] text-[#0F0F0F]"
                  >
                    Preferred Date *
                  </label>
                  <input
                    id="booking-date"
                    type="date"
                    min={todayIso}
                    value={values.preferredDate}
                    onChange={(event) => {
                      setValues((prev) => ({ ...prev, preferredDate: event.target.value }));
                      if (errors.preferredDate) {
                        setErrors((prev) => ({ ...prev, preferredDate: undefined }));
                      }
                    }}
                    className="mt-2 w-full border-b-2 border-[#0F0F0F]/30 bg-transparent px-0 py-2.5 text-sm font-medium text-[#0F0F0F] tabular-nums focus:border-[#0F0F0F] focus:outline-none"
                  />
                  {errors.preferredDate && (
                    <p role="alert" className="mt-1.5 text-xs font-semibold text-[#9B2C2C]">
                      {errors.preferredDate}
                    </p>
                  )}
                </div>

                <div className="sm:col-span-2">
                  <span className="block text-[11px] font-bold uppercase tracking-[0.14em] text-[#0F0F0F]">
                    Preferred Time *
                  </span>
                  <div
                    role="group"
                    aria-label="Preferred time slots"
                    className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4"
                  >
                    {slotOptions.map(({ label: slot, isBlocked }) => {
                      const active = values.preferredTime === slot && !isBlocked;
                      return (
                        <button
                          key={slot}
                          type="button"
                          disabled={isBlocked}
                          aria-pressed={active}
                          onClick={() => {
                            if (isBlocked) return;
                            setValues((prev) => ({ ...prev, preferredTime: slot }));
                            if (errors.preferredTime) {
                              setErrors((prev) => ({ ...prev, preferredTime: undefined }));
                            }
                          }}
                          className={`min-h-[44px] border px-3 py-2 text-xs font-bold tabular-nums transition-colors ${
                            isBlocked
                              ? 'border-[#0F0F0F]/15 text-[#7A746A]/60 line-through cursor-not-allowed'
                              : active
                                ? 'border-[#0F0F0F] bg-[#0F0F0F] text-[#F2EDE4] cursor-pointer'
                                : 'border-[#0F0F0F]/25 bg-transparent text-[#0F0F0F] hover:border-[#0F0F0F] cursor-pointer'
                          }`}
                        >
                          {slot}
                        </button>
                      );
                    })}
                  </div>
                  {errors.preferredTime && (
                    <p role="alert" className="mt-1.5 text-xs font-semibold text-[#9B2C2C]">
                      {errors.preferredTime}
                    </p>
                  )}
                </div>

                <div className="sm:col-span-2">
                  <label
                    htmlFor="booking-notes"
                    className="block text-[11px] font-bold uppercase tracking-[0.14em] text-[#0F0F0F]"
                  >
                    Notes (Optional)
                  </label>
                  <textarea
                    id="booking-notes"
                    rows={2}
                    value={values.notes}
                    onChange={(event) =>
                      setValues((prev) => ({ ...prev, notes: event.target.value }))
                    }
                    placeholder="Event date, hair length, reference look..."
                    className="mt-2 w-full resize-none border-b-2 border-[#0F0F0F]/30 bg-transparent px-0 py-2 text-sm text-[#0F0F0F] placeholder:text-[#7A746A] focus:border-[#0F0F0F] focus:outline-none"
                  />
                </div>
              </div>

              {effectiveAvailability.isClosed && (
                <p
                  role="status"
                  className="mt-6 border border-[#9B2C2C]/35 bg-[#9B2C2C]/5 px-4 py-3 text-xs font-medium text-[#7A2020]"
                >
                  {effectiveAvailability.reason}
                </p>
              )}

              <div className="mt-10 flex justify-end border-t border-[#0F0F0F]/15 pt-7">
                <button
                  type="submit"
                  disabled={effectiveAvailability.isClosed || submitting}
                  className="inline-flex w-full sm:w-auto items-center justify-center bg-[#0F0F0F] px-10 py-4 text-xs font-bold uppercase tracking-[0.14em] text-[#F2EDE4] transition-colors hover:bg-[#B8924A] hover:text-[#070707] disabled:opacity-45 disabled:cursor-not-allowed whitespace-nowrap cursor-pointer"
                >
                  {submitting
                    ? 'Submitting...'
                    : effectiveAvailability.isClosed
                      ? 'Bookings Paused'
                      : 'Prepare Enquiry'}
                </button>
              </div>
            </form>

            {latestEnquiry && (
              <div
                role="status"
                aria-live="polite"
                className="mt-6 bg-[#070707] text-[#F2EDE4] p-6 md:p-8"
              >
                <div className="flex items-start gap-3">
                  <span className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center bg-[#B8924A] text-[#070707]">
                    <Check className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <h3 className="font-display text-2xl font-bold uppercase text-[#F2EDE4]">
                      Ready for {latestEnquiry.customerName}
                    </h3>
                    <p className="mt-1 text-sm text-[#CFC8BC]">
                      {latestEnquiry.serviceTitle} ·{' '}
                      {formatReadableDate(latestEnquiry.preferredDate)} at{' '}
                      {latestEnquiry.preferredTime}
                    </p>
                    <pre className="mt-4 whitespace-pre-wrap border border-[#F2EDE4]/18 bg-[#111111] p-4 font-sans text-xs leading-relaxed text-[#E6DFD3]">
                      {latestEnquiry.whatsappMessage}
                    </pre>
                    <div className="mt-5 flex flex-wrap gap-3">
                      <a
                        href={latestEnquiry.whatsappUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 bg-[#F2EDE4] px-6 py-3 text-xs font-bold uppercase tracking-[0.12em] text-[#070707] transition-colors hover:bg-[#B8924A]"
                      >
                        <MessageCircle className="h-4 w-4" aria-hidden="true" />
                        <span>Send via WhatsApp</span>
                      </a>
                      <button
                        type="button"
                        onClick={() => handleCopyMessage(latestEnquiry.whatsappMessage)}
                        className="inline-flex items-center gap-2 border border-[#F2EDE4]/35 px-5 py-3 text-xs font-bold uppercase tracking-[0.12em] text-[#F2EDE4] transition-colors hover:bg-[#F2EDE4] hover:text-[#070707] cursor-pointer"
                      >
                        {copied ? (
                          <>
                            <Check className="h-4 w-4" aria-hidden="true" />
                            <span>Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-4 w-4" aria-hidden="true" />
                            <span>Copy Message</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {savedEnquiries.length > 0 && (
            <div className="mt-12 border-t border-[#0F0F0F]/20 pt-8">
              <div className="flex items-center justify-between gap-4">
                <h3 className="text-xs font-bold uppercase tracking-[0.14em] text-[#0F0F0F]">
                  Saved Enquiries ({savedEnquiries.length})
                </h3>
                <button
                  type="button"
                  onClick={() => {
                    setSavedEnquiries([]);
                    setLatestEnquiry(null);
                  }}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#4A4640] hover:text-[#0F0F0F] cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Clear</span>
                </button>
              </div>
              <ul className="mt-4 divide-y divide-[#0F0F0F]/15">
                {savedEnquiries.map((item) => (
                  <li key={item.id} className="py-3.5 text-xs">
                    <div className="flex items-baseline justify-between gap-3">
                      <span className="font-bold text-[#0F0F0F]">{item.serviceTitle}</span>
                      <span className="text-[#4A4640] tabular-nums">{item.preferredTime}</span>
                    </div>
                    <div className="mt-1 flex items-center justify-between gap-3 text-[#4A4640]">
                      <span>{item.customerName} · {formatReadableDate(item.preferredDate)}</span>
                      <a
                        href={item.whatsappUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-bold text-[#0F0F0F] underline"
                      >
                        WhatsApp
                      </a>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
