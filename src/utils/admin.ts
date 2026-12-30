export type AppointmentStatus = 'pending' | 'confirmed' | 'completed' | 'cancelled';
export type ReferralStatus = 'pending' | 'approved' | 'redeemed' | 'rejected';

export const AUTHORIZED_OWNER_EMAIL = 'vsksabari234@gmail.com';

export const DEFAULT_SLOTS = [
  '10:00 AM',
  '11:00 AM',
  '12:15 PM',
  '02:00 PM',
  '03:30 PM',
  '05:00 PM',
  '06:15 PM',
  '07:30 PM',
] as const;

export const BLUEPRINT_LIMITS = {
  appointment: {
    customerNameMin: 2,
    customerNameMax: 100,
    phonePattern: /^[+]?[0-9\s\-()]{7,24}$/,
    serviceIdPattern: /^[a-zA-Z0-9_\-]+$/,
    serviceTitleMax: 80,
    stylistNameMax: 80,
    datePattern: /^[0-9]{4}-[0-9]{2}-[0-9]{2}$/,
    preferredTimeMin: 4,
    preferredTimeMax: 16,
    notesMax: 500,
    adminNoteMax: 300,
  },
  referral: {
    codePattern: /^[A-Z0-9\-]{4,32}$/,
    nameMax: 100,
    adminNoteMax: 300,
    discountMin: 0,
    discountMax: 50,
  },
  settings: {
    statusMessageMax: 200,
    openHoursLabelMax: 80,
    defaultSlotsMax: 16,
  },
  slotOverride: {
    blockedSlotsMax: 16,
    extraSlotsMax: 8,
    noteMax: 160,
  },
} as const;

export interface AppointmentRecord {
  id: string;
  customerName: string;
  phoneNumber: string;
  serviceId: string;
  serviceTitle: string;
  stylistName: string;
  preferredDate: string;
  preferredTime: string;
  notes: string;
  status: AppointmentStatus;
  adminNote: string;
  createdAtMs: number;
  updatedAtMs: number;
}

export interface ReferralRecord {
  id: string;
  code: string;
  senderName: string;
  friendName: string;
  senderPhone: string;
  discountPercent: number;
  status: ReferralStatus;
  adminNote: string;
  createdAtMs: number;
  updatedAtMs: number;
}

export interface SalonSettingsRecord {
  isOpen: boolean;
  statusMessage: string;
  openHoursLabel: string;
  referralCampaignActive: boolean;
  defaultSlots: string[];
  updatedAtMs: number;
  updatedBy: string;
}

export interface SlotOverrideRecord {
  date: string;
  isClosedDate: boolean;
  blockedSlots: string[];
  extraSlots: string[];
  note: string;
  updatedAtMs: number;
  updatedBy: string;
}

export const DEFAULT_SALON_SETTINGS: SalonSettingsRecord = {
  isOpen: true,
  statusMessage: '',
  openHoursLabel: 'Mon – Sat: 10:00 AM – 8:30 PM · Sun: 10:30 AM – 7:00 PM',
  referralCampaignActive: false,
  defaultSlots: [...DEFAULT_SLOTS],
  updatedAtMs: 0,
  updatedBy: '',
};

export function isAdminRoute(pathname: string): boolean {
  const clean = pathname.trim().toLowerCase();
  return clean === '/admin' || clean.startsWith('/admin/');
}

export function normalizeSlotLabel(value: string): string {
  return value.trim().slice(0, 16);
}

export interface EffectiveSlotState {
  isClosed: boolean;
  reason: string;
  slots: { label: string; isBlocked: boolean }[];
}

export function computeEffectiveSlots(
  settings: Pick<SalonSettingsRecord, 'isOpen' | 'statusMessage' | 'defaultSlots'>,
  override?: SlotOverrideRecord | null
): EffectiveSlotState {
  const baseSlots =
    settings.defaultSlots.length > 0 ? settings.defaultSlots : [...DEFAULT_SLOTS];

  if (!settings.isOpen) {
    return {
      isClosed: true,
      reason: settings.statusMessage || 'The salon is currently closed for new appointments.',
      slots: baseSlots.map((label) => ({ label, isBlocked: true })),
    };
  }

  if (override?.isClosedDate) {
    return {
      isClosed: true,
      reason: override.note || 'Appointments are closed for the selected date.',
      slots: baseSlots.map((label) => ({ label, isBlocked: true })),
    };
  }

  const blockedSet = new Set(
    (override?.blockedSlots ?? []).map((s) => s.trim().toLowerCase())
  );
  const mergedLabels = [...baseSlots];
  for (const extra of override?.extraSlots ?? []) {
    const trimmed = extra.trim();
    if (trimmed && !mergedLabels.some((m) => m.toLowerCase() === trimmed.toLowerCase())) {
      mergedLabels.push(trimmed);
    }
  }

  return {
    isClosed: false,
    reason: override?.note || settings.statusMessage || '',
    slots: mergedLabels.map((label) => ({
      label,
      isBlocked: blockedSet.has(label.trim().toLowerCase()),
    })),
  };
}

export function sanitizeAppointmentInput(input: {
  customerName: string;
  phoneNumber: string;
  serviceId: string;
  serviceTitle: string;
  stylistName: string;
  preferredDate: string;
  preferredTime: string;
  notes: string;
}) {
  const customerName = input.customerName.trim().slice(0, BLUEPRINT_LIMITS.appointment.customerNameMax);
  const phoneNumber = input.phoneNumber.trim().slice(0, 24);
  const serviceId = input.serviceId.trim().slice(0, 64);
  const serviceTitle = input.serviceTitle.trim().slice(0, BLUEPRINT_LIMITS.appointment.serviceTitleMax);
  const stylistName = input.stylistName.trim().slice(0, BLUEPRINT_LIMITS.appointment.stylistNameMax);
  const preferredDate = input.preferredDate.trim();
  const preferredTime = input.preferredTime.trim().slice(0, BLUEPRINT_LIMITS.appointment.preferredTimeMax);
  const notes = input.notes.trim().slice(0, BLUEPRINT_LIMITS.appointment.notesMax);

  if (customerName.length < BLUEPRINT_LIMITS.appointment.customerNameMin) {
    throw new Error('Customer name is too short.');
  }
  if (!BLUEPRINT_LIMITS.appointment.phonePattern.test(phoneNumber)) {
    throw new Error('Phone number format is invalid.');
  }
  if (!BLUEPRINT_LIMITS.appointment.serviceIdPattern.test(serviceId)) {
    throw new Error('Invalid service identifier.');
  }
  if (!BLUEPRINT_LIMITS.appointment.datePattern.test(preferredDate)) {
    throw new Error('Invalid preferred date.');
  }
  if (preferredTime.length < BLUEPRINT_LIMITS.appointment.preferredTimeMin) {
    throw new Error('Preferred time is required.');
  }

  return {
    customerName,
    phoneNumber,
    serviceId,
    serviceTitle,
    stylistName,
    preferredDate,
    preferredTime,
    notes,
    status: 'pending' as AppointmentStatus,
    adminNote: '',
  };
}

export function sanitizeReferralInput(input: {
  code: string;
  senderName: string;
  friendName: string;
  senderPhone?: string;
  discountPercent?: number;
  status?: ReferralStatus;
  adminNote?: string;
}) {
  const code = input.code
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9\-]/g, '')
    .slice(0, 32);
  const senderName = input.senderName.trim().slice(0, BLUEPRINT_LIMITS.referral.nameMax);
  const friendName = input.friendName.trim().slice(0, BLUEPRINT_LIMITS.referral.nameMax);
  const senderPhone = (input.senderPhone ?? '').trim().slice(0, 24);
  const discountPercent = Math.min(
    BLUEPRINT_LIMITS.referral.discountMax,
    Math.max(BLUEPRINT_LIMITS.referral.discountMin, Number(input.discountPercent ?? 10))
  );
  const adminNote = (input.adminNote ?? '').trim().slice(0, BLUEPRINT_LIMITS.referral.adminNoteMax);

  if (!BLUEPRINT_LIMITS.referral.codePattern.test(code)) {
    throw new Error('Referral code must be 4–32 uppercase letters, numbers, or hyphens.');
  }
  if (!senderName) {
    throw new Error('Sender name is required.');
  }
  if (!friendName) {
    throw new Error('Friend name is required.');
  }
  if (senderPhone && !BLUEPRINT_LIMITS.appointment.phonePattern.test(senderPhone)) {
    throw new Error('Sender phone format is invalid.');
  }

  return {
    code,
    senderName,
    friendName,
    senderPhone,
    discountPercent: Number.isFinite(discountPercent) ? discountPercent : 10,
    status: (input.status ?? 'pending') as ReferralStatus,
    adminNote,
  };
}

export function sanitizeSettingsInput(input: {
  isOpen: boolean;
  statusMessage: string;
  openHoursLabel: string;
  referralCampaignActive: boolean;
  defaultSlots: string[];
}) {
  const cleanSlots = Array.from(
    new Set(
      input.defaultSlots
        .map((s) => normalizeSlotLabel(s))
        .filter((s) => s.length >= 1)
    )
  ).slice(0, BLUEPRINT_LIMITS.settings.defaultSlotsMax);

  return {
    isOpen: Boolean(input.isOpen),
    statusMessage: input.statusMessage.trim().slice(0, BLUEPRINT_LIMITS.settings.statusMessageMax),
    openHoursLabel: input.openHoursLabel.trim().slice(0, BLUEPRINT_LIMITS.settings.openHoursLabelMax),
    referralCampaignActive: Boolean(input.referralCampaignActive),
    defaultSlots: cleanSlots,
  };
}

export function sanitizeSlotOverrideInput(input: {
  date: string;
  isClosedDate: boolean;
  blockedSlots: string[];
  extraSlots: string[];
  note: string;
}) {
  const date = input.date.trim();
  if (!BLUEPRINT_LIMITS.appointment.datePattern.test(date)) {
    throw new Error('Invalid date format (expected YYYY-MM-DD).');
  }
  const blockedSlots = Array.from(
    new Set(input.blockedSlots.map((s) => normalizeSlotLabel(s)).filter(Boolean))
  ).slice(0, BLUEPRINT_LIMITS.slotOverride.blockedSlotsMax);
  const extraSlots = Array.from(
    new Set(input.extraSlots.map((s) => normalizeSlotLabel(s)).filter(Boolean))
  ).slice(0, BLUEPRINT_LIMITS.slotOverride.extraSlotsMax);

  return {
    date,
    isClosedDate: Boolean(input.isClosedDate),
    blockedSlots,
    extraSlots,
    note: input.note.trim().slice(0, BLUEPRINT_LIMITS.slotOverride.noteMax),
  };
}

export function filterAppointments(
  items: AppointmentRecord[],
  statusFilter: 'all' | AppointmentStatus,
  searchTerm: string
): AppointmentRecord[] {
  const query = searchTerm.trim().toLowerCase();
  return items.filter((item) => {
    if (statusFilter !== 'all' && item.status !== statusFilter) {
      return false;
    }
    if (!query) return true;
    return (
      item.customerName.toLowerCase().includes(query) ||
      item.phoneNumber.toLowerCase().includes(query) ||
      item.serviceTitle.toLowerCase().includes(query) ||
      item.preferredDate.includes(query) ||
      item.stylistName.toLowerCase().includes(query)
    );
  });
}

export function computeAdminKpis(
  appointments: AppointmentRecord[],
  referrals: ReferralRecord[],
  settings: SalonSettingsRecord
) {
  return {
    pendingAppointments: appointments.filter((a) => a.status === 'pending').length,
    confirmedAppointments: appointments.filter((a) => a.status === 'confirmed').length,
    completedAppointments: appointments.filter((a) => a.status === 'completed').length,
    pendingReferrals: referrals.filter((r) => r.status === 'pending').length,
    approvedReferrals: referrals.filter((r) => r.status === 'approved').length,
    isOpen: settings.isOpen,
  };
}

export function buildCustomerWhatsAppLink(item: Pick<
  AppointmentRecord,
  'phoneNumber' | 'customerName' | 'serviceTitle' | 'preferredDate' | 'preferredTime'
>): string {
  const digits = item.phoneNumber.replace(/[^0-9]/g, '');
  if (digits.length < 7) return '#';
  const target = digits.length === 10 ? `91${digits}` : digits;
  const message = `Hello ${item.customerName}, regarding your Aura Salon appointment for ${item.serviceTitle} on ${item.preferredDate} at ${item.preferredTime}.`;
  return `https://wa.me/${target}?text=${encodeURIComponent(message)}`;
}
