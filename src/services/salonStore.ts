import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  Timestamp,
} from 'firebase/firestore';
import {
  OperationType,
  db,
  handleFirestoreError,
} from '../lib/firebase';
import {
  AUTHORIZED_OWNER_EMAIL,
  DEFAULT_SALON_SETTINGS,
  sanitizeAppointmentInput,
  sanitizeReferralInput,
  sanitizeSettingsInput,
  sanitizeSlotOverrideInput,
  type AppointmentRecord,
  type AppointmentStatus,
  type ReferralRecord,
  type ReferralStatus,
  type SalonSettingsRecord,
  type SlotOverrideRecord,
} from '../utils/admin';

function toMillis(value: unknown): number {
  if (value instanceof Timestamp) {
    return value.toMillis();
  }
  return 0;
}

export async function checkIsAuthorizedAdmin(
  uid: string,
  email: string | null | undefined,
  emailVerified: boolean
): Promise<boolean> {
  if (!uid || !emailVerified) return false;
  if (email === AUTHORIZED_OWNER_EMAIL) return true;

  const path = `admins/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'admins', uid));
    return snap.exists();
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

// ---- Public / Non-PII operational reads ----
export async function fetchSalonSettings(): Promise<SalonSettingsRecord> {
  const path = 'settings/salon';
  try {
    const snap = await getDoc(doc(db, 'settings', 'salon'));
    if (!snap.exists()) {
      return DEFAULT_SALON_SETTINGS;
    }
    const data = snap.data();
    return {
      isOpen: Boolean(data.isOpen),
      statusMessage: String(data.statusMessage ?? ''),
      openHoursLabel: String(data.openHoursLabel ?? DEFAULT_SALON_SETTINGS.openHoursLabel),
      referralCampaignActive: Boolean(data.referralCampaignActive),
      defaultSlots: Array.isArray(data.defaultSlots)
        ? data.defaultSlots.map(String)
        : DEFAULT_SALON_SETTINGS.defaultSlots,
      updatedAtMs: toMillis(data.updatedAt),
      updatedBy: String(data.updatedBy ?? ''),
    };
  } catch {
    // Public fallback keeps booking UI graceful if offline or not yet configured
    return DEFAULT_SALON_SETTINGS;
  }
}

export async function fetchSlotOverride(date: string): Promise<SlotOverrideRecord | null> {
  if (!/^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(date)) return null;
  const path = `slotOverrides/${date}`;
  try {
    const snap = await getDoc(doc(db, 'slotOverrides', date));
    if (!snap.exists()) return null;
    const data = snap.data();
    return {
      date: String(data.date ?? date),
      isClosedDate: Boolean(data.isClosedDate),
      blockedSlots: Array.isArray(data.blockedSlots) ? data.blockedSlots.map(String) : [],
      extraSlots: Array.isArray(data.extraSlots) ? data.extraSlots.map(String) : [],
      note: String(data.note ?? ''),
      updatedAtMs: toMillis(data.updatedAt),
      updatedBy: String(data.updatedBy ?? ''),
    };
  } catch {
    return null;
  }
}

// ---- Public create actions (strictly constrained by Firestore rules) ----
export async function submitAppointmentEnquiry(input: {
  customerName: string;
  phoneNumber: string;
  serviceId: string;
  serviceTitle: string;
  stylistName: string;
  preferredDate: string;
  preferredTime: string;
  notes: string;
}): Promise<string> {
  const path = 'appointments';
  const payload = sanitizeAppointmentInput(input);
  try {
    const ref = await addDoc(collection(db, path), {
      ...payload,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return ref.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function submitReferralRequest(input: {
  code: string;
  senderName: string;
  friendName: string;
  senderPhone?: string;
}): Promise<string> {
  const path = 'referrals';
  const payload = sanitizeReferralInput({
    ...input,
    discountPercent: 10,
    status: 'pending',
    adminNote: '',
  });
  try {
    const ref = await addDoc(collection(db, path), {
      ...payload,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return ref.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

// ---- Admin-only real-time subscriptions & mutations ----
export function subscribeAppointments(
  onData: (items: AppointmentRecord[]) => void,
  onError: (err: Error) => void
): () => void {
  const path = 'appointments';
  const q = query(
    collection(db, path),
    orderBy('createdAt', 'desc'),
    limit(100)
  );
  return onSnapshot(
    q,
    (snapshot) => {
      const records: AppointmentRecord[] = snapshot.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          customerName: String(data.customerName ?? ''),
          phoneNumber: String(data.phoneNumber ?? ''),
          serviceId: String(data.serviceId ?? ''),
          serviceTitle: String(data.serviceTitle ?? ''),
          stylistName: String(data.stylistName ?? ''),
          preferredDate: String(data.preferredDate ?? ''),
          preferredTime: String(data.preferredTime ?? ''),
          notes: String(data.notes ?? ''),
          status: (data.status as AppointmentStatus) ?? 'pending',
          adminNote: String(data.adminNote ?? ''),
          createdAtMs: toMillis(data.createdAt),
          updatedAtMs: toMillis(data.updatedAt),
        };
      });
      onData(records);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    }
  );
}

export async function updateAppointment(
  id: string,
  patch: Partial<{
    status: AppointmentStatus;
    adminNote: string;
    stylistName: string;
    preferredTime: string;
  }>
): Promise<void> {
  const path = `appointments/${id}`;
  try {
    const clean: Record<string, unknown> = { updatedAt: serverTimestamp() };
    if (patch.status !== undefined) clean.status = patch.status;
    if (patch.adminNote !== undefined) clean.adminNote = patch.adminNote.trim().slice(0, 300);
    if (patch.stylistName !== undefined) clean.stylistName = patch.stylistName.trim().slice(0, 80);
    if (patch.preferredTime !== undefined) clean.preferredTime = patch.preferredTime.trim().slice(0, 16);
    await updateDoc(doc(db, 'appointments', id), clean);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteAppointment(id: string): Promise<void> {
  const path = `appointments/${id}`;
  try {
    await deleteDoc(doc(db, 'appointments', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export function subscribeReferrals(
  onData: (items: ReferralRecord[]) => void,
  onError: (err: Error) => void
): () => void {
  const path = 'referrals';
  const q = query(
    collection(db, path),
    orderBy('createdAt', 'desc'),
    limit(100)
  );
  return onSnapshot(
    q,
    (snapshot) => {
      const records: ReferralRecord[] = snapshot.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          code: String(data.code ?? ''),
          senderName: String(data.senderName ?? ''),
          friendName: String(data.friendName ?? ''),
          senderPhone: String(data.senderPhone ?? ''),
          discountPercent: Number(data.discountPercent ?? 10),
          status: (data.status as ReferralStatus) ?? 'pending',
          adminNote: String(data.adminNote ?? ''),
          createdAtMs: toMillis(data.createdAt),
          updatedAtMs: toMillis(data.updatedAt),
        };
      });
      onData(records);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    }
  );
}

export async function createAdminReferral(input: {
  code: string;
  senderName: string;
  friendName: string;
  senderPhone?: string;
  discountPercent?: number;
  status?: ReferralStatus;
  adminNote?: string;
}): Promise<string> {
  const path = 'referrals';
  const payload = sanitizeReferralInput(input);
  try {
    const ref = await addDoc(collection(db, path), {
      ...payload,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return ref.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateReferral(
  id: string,
  patch: Partial<{
    status: ReferralStatus;
    adminNote: string;
    discountPercent: number;
  }>
): Promise<void> {
  const path = `referrals/${id}`;
  try {
    const clean: Record<string, unknown> = { updatedAt: serverTimestamp() };
    if (patch.status !== undefined) clean.status = patch.status;
    if (patch.adminNote !== undefined) clean.adminNote = patch.adminNote.trim().slice(0, 300);
    if (patch.discountPercent !== undefined) {
      clean.discountPercent = Math.min(50, Math.max(0, Number(patch.discountPercent)));
    }
    await updateDoc(doc(db, 'referrals', id), clean);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteReferral(id: string): Promise<void> {
  const path = `referrals/${id}`;
  try {
    await deleteDoc(doc(db, 'referrals', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function saveSalonSettings(
  input: {
    isOpen: boolean;
    statusMessage: string;
    openHoursLabel: string;
    referralCampaignActive: boolean;
    defaultSlots: string[];
  },
  uid: string
): Promise<void> {
  const path = 'settings/salon';
  const clean = sanitizeSettingsInput(input);
  try {
    await setDoc(doc(db, 'settings', 'salon'), {
      ...clean,
      updatedAt: serverTimestamp(),
      updatedBy: uid,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function fetchAllSlotOverrides(): Promise<SlotOverrideRecord[]> {
  const path = 'slotOverrides';
  try {
    const q = query(collection(db, path), orderBy('date', 'asc'), limit(60));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        date: String(data.date ?? d.id),
        isClosedDate: Boolean(data.isClosedDate),
        blockedSlots: Array.isArray(data.blockedSlots) ? data.blockedSlots.map(String) : [],
        extraSlots: Array.isArray(data.extraSlots) ? data.extraSlots.map(String) : [],
        note: String(data.note ?? ''),
        updatedAtMs: toMillis(data.updatedAt),
        updatedBy: String(data.updatedBy ?? ''),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveSlotOverride(
  input: {
    date: string;
    isClosedDate: boolean;
    blockedSlots: string[];
    extraSlots: string[];
    note: string;
  },
  uid: string
): Promise<void> {
  const clean = sanitizeSlotOverrideInput(input);
  const path = `slotOverrides/${clean.date}`;
  try {
    await setDoc(doc(db, 'slotOverrides', clean.date), {
      ...clean,
      updatedAt: serverTimestamp(),
      updatedBy: uid,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteSlotOverride(date: string): Promise<void> {
  const path = `slotOverrides/${date}`;
  try {
    await deleteDoc(doc(db, 'slotOverrides', date));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
