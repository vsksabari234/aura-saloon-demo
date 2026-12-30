import type {
  BookingFormValues,
  GalleryCategory,
  GalleryWorkItem,
  SalonService,
  ServiceCategory,
  ValidationErrors,
} from '../types/salon';

export const AVAILABLE_TIME_SLOTS = [
  '10:00 AM',
  '11:00 AM',
  '12:15 PM',
  '02:00 PM',
  '03:30 PM',
  '05:00 PM',
  '06:15 PM',
  '07:30 PM',
] as const;

export function getTodayIsoDate(referenceDate: Date = new Date()): string {
  const year = referenceDate.getFullYear();
  const month = String(referenceDate.getMonth() + 1).padStart(2, '0');
  const day = String(referenceDate.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function normalizePhoneDigits(raw: string): string {
  return raw.replace(/\D/g, '');
}

export function isValidPhoneNumber(raw: string): boolean {
  const digits = normalizePhoneDigits(raw);
  if (digits.length === 10) {
    return /^[6-9]/.test(digits);
  }
  if (digits.length === 12 && digits.startsWith('91')) {
    return /^[6-9]/.test(digits.slice(2));
  }
  return digits.length >= 10 && digits.length <= 15;
}

export function validateBookingForm(
  values: BookingFormValues,
  referenceDate: Date = new Date()
): ValidationErrors {
  const errors: ValidationErrors = {};

  if (!values.customerName.trim() || values.customerName.trim().length < 2) {
    errors.customerName = 'Please enter your full name (at least 2 characters).';
  }

  if (!values.phoneNumber.trim()) {
    errors.phoneNumber = 'Please provide a phone or WhatsApp number.';
  } else if (!isValidPhoneNumber(values.phoneNumber)) {
    errors.phoneNumber = 'Enter a valid 10-digit Indian mobile number or international number.';
  }

  if (!values.serviceId.trim()) {
    errors.serviceId = 'Please select a service.';
  }

  if (!values.preferredDate.trim()) {
    errors.preferredDate = 'Please choose a preferred date.';
  } else {
    const today = getTodayIsoDate(referenceDate);
    if (values.preferredDate < today) {
      errors.preferredDate = 'Please select today or a future date.';
    }
  }

  if (!values.preferredTime.trim()) {
    errors.preferredTime = 'Please pick a preferred time slot.';
  }

  return errors;
}

export function buildWhatsAppEnquiryMessage(params: {
  brandName: string;
  city: string;
  customerName: string;
  phoneNumber: string;
  serviceTitle: string;
  stylistName: string;
  preferredDate: string;
  preferredTime: string;
  notes?: string;
}): string {
  const lines = [
    `Hello ${params.brandName} (${params.city}),`,
    `I would like to request an appointment enquiry (Demo Booking):`,
    ``,
    `Name: ${params.customerName.trim()}`,
    `Phone: ${params.phoneNumber.trim()}`,
    `Service: ${params.serviceTitle}`,
    `Preferred Stylist: ${params.stylistName || 'First Available Expert'}`,
    `Date: ${params.preferredDate}`,
    `Time: ${params.preferredTime}`,
  ];

  if (params.notes && params.notes.trim().length > 0) {
    lines.push(`Notes: ${params.notes.trim()}`);
  }

  lines.push(``);
  lines.push(`Please confirm availability. Thank you.`);
  return lines.join('\n');
}

export function buildWhatsAppUrl(phoneNumber: string, message: string): string {
  const digits = normalizePhoneDigits(phoneNumber);
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export function filterServicesByCategory(
  services: SalonService[],
  category: ServiceCategory
): SalonService[] {
  if (category === 'All') {
    return services;
  }
  return services.filter((service) => service.category === category);
}

export function filterGalleryByCategory(
  items: GalleryWorkItem[],
  category: GalleryCategory
): GalleryWorkItem[] {
  if (category === 'All') {
    return items;
  }
  return items.filter((item) => item.category === category);
}

export function formatReadableDate(isoDate: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) {
    return isoDate;
  }
  const [year, month, day] = isoDate.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  return date.toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}
