import { useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  Calendar,
  Check,
  Clock,
  Copy,
  Gift,
  LayoutDashboard,
  Lock,
  LogOut,
  MessageCircle,
  Plus,
  Power,
  Search,
  ShieldAlert,
  Trash2,
  X,
} from 'lucide-react';
import { auth, googleProvider } from '../lib/firebase';
import {
  DEFAULT_SALON_SETTINGS,
  DEFAULT_SLOTS,
  buildCustomerWhatsAppLink,
  computeAdminKpis,
  filterAppointments,
  type AppointmentRecord,
  type AppointmentStatus,
  type ReferralRecord,
  type ReferralStatus,
  type SalonSettingsRecord,
  type SlotOverrideRecord,
} from '../utils/admin';
import {
  checkIsAuthorizedAdmin,
  createAdminReferral,
  deleteAppointment,
  deleteReferral,
  deleteSlotOverride,
  fetchAllSlotOverrides,
  fetchSalonSettings,
  saveSalonSettings,
  saveSlotOverride,
  subscribeAppointments,
  subscribeReferrals,
  updateAppointment,
  updateReferral,
} from '../services/salonStore';
import { AdminErrorBoundary } from '../components/AdminErrorBoundary';

type AdminTab = 'overview' | 'appointments' | 'referrals' | 'slots';

const APPOINTMENT_STATUS_BADGE: Record<AppointmentStatus, string> = {
  pending: 'border-[#B8924A]/60 text-[#B8924A]',
  confirmed: 'border-[#4EA87E]/60 text-[#6FCBA0]',
  completed: 'border-[#F2EDE4]/35 text-[#F2EDE4]',
  cancelled: 'border-[#C25454]/60 text-[#E07A7A]',
};

const REFERRAL_STATUS_BADGE: Record<ReferralStatus, string> = {
  pending: 'border-[#B8924A]/60 text-[#B8924A]',
  approved: 'border-[#4EA87E]/60 text-[#6FCBA0]',
  redeemed: 'border-[#F2EDE4]/35 text-[#F2EDE4]',
  rejected: 'border-[#C25454]/60 text-[#E07A7A]',
};

function getTodayDateString(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function AdminPortalInner() {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [checkingRole, setCheckingRole] = useState(false);
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [authError, setAuthError] = useState('');

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [appointments, setAppointments] = useState<AppointmentRecord[]>([]);
  const [referrals, setReferrals] = useState<ReferralRecord[]>([]);
  const [settings, setSettings] = useState<SalonSettingsRecord>(DEFAULT_SALON_SETTINGS);
  const [overrides, setOverrides] = useState<SlotOverrideRecord[]>([]);
  const [toast, setToast] = useState<string>('');
  const [dataError, setDataError] = useState<string>('');

  // Appointment filters
  const [apptFilter, setApptFilter] = useState<'all' | AppointmentStatus>('all');
  const [apptSearch, setApptSearch] = useState('');
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const [noteDraft, setNoteDraft] = useState('');

  // Referral filters & creation
  const [refFilter, setRefFilter] = useState<'all' | ReferralStatus>('all');
  const [showNewReferral, setShowNewReferral] = useState(false);
  const [newRefCode, setNewRefCode] = useState('');
  const [newRefSender, setNewRefSender] = useState('');
  const [newRefFriend, setNewRefFriend] = useState('');
  const [newRefPhone, setNewRefPhone] = useState('');
  const [newRefDiscount, setNewRefDiscount] = useState('10');
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  // Settings draft
  const [settingsDraft, setSettingsDraft] = useState<SalonSettingsRecord>(DEFAULT_SALON_SETTINGS);
  const [newSlotInput, setNewSlotInput] = useState('');
  const [savingSettings, setSavingSettings] = useState(false);

  // Date override editor
  const [overrideDate, setOverrideDate] = useState<string>(getTodayDateString());
  const [overrideClosed, setOverrideClosed] = useState(false);
  const [overrideBlocked, setOverrideBlocked] = useState<string[]>([]);
  const [overrideExtra, setOverrideExtra] = useState<string[]>([]);
  const [overrideNote, setOverrideNote] = useState('');
  const [newExtraSlot, setNewExtraSlot] = useState('');
  const [savingOverride, setSavingOverride] = useState(false);

  const showToast = (message: string) => {
    setToast(message);
    window.setTimeout(() => {
      setToast((prev) => (prev === message ? '' : prev));
    }, 3000);
  };

  // Mark page non-indexable while on /admin
  useEffect(() => {
    const prevTitle = document.title;
    document.title = 'AURA — Private Management';
    let robotsMeta = document.querySelector('meta[name="robots"]');
    const createdMeta = !robotsMeta;
    const prevContent = robotsMeta?.getAttribute('content') ?? '';
    if (!robotsMeta) {
      robotsMeta = document.createElement('meta');
      robotsMeta.setAttribute('name', 'robots');
      document.head.appendChild(robotsMeta);
    }
    robotsMeta.setAttribute('content', 'noindex, nofollow');

    return () => {
      document.title = prevTitle;
      if (createdMeta && robotsMeta?.parentNode) {
        robotsMeta.parentNode.removeChild(robotsMeta);
      } else if (robotsMeta) {
        robotsMeta.setAttribute('content', prevContent);
      }
    };
  }, []);

  // Firebase Auth listener
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      setAuthError('');
      setDataError('');

      if (!currentUser) {
        setIsAuthorized(false);
        setCheckingRole(false);
        setAuthReady(true);
        return;
      }

      setCheckingRole(true);
      try {
        const allowed = await checkIsAuthorizedAdmin(
          currentUser.uid,
          currentUser.email,
          currentUser.emailVerified
        );
        setIsAuthorized(allowed);
      } catch {
        setIsAuthorized(false);
      } finally {
        setCheckingRole(false);
        setAuthReady(true);
      }
    });
    return unsub;
  }, []);

  // Load real-time admin data ONLY after auth & authorization succeed
  useEffect(() => {
    if (!authReady || !isAuthorized || !user) return;

    const unsubAppts = subscribeAppointments(
      (items) => setAppointments(items),
      () => setDataError('Unable to load appointments. Verify your administrator permissions.')
    );
    const unsubRefs = subscribeReferrals(
      (items) => setReferrals(items),
      () => setDataError('Unable to load referrals. Verify your administrator permissions.')
    );

    void fetchSalonSettings().then((loaded) => {
      setSettings(loaded);
      setSettingsDraft(loaded);
    });
    void fetchAllSlotOverrides()
      .then((list) => setOverrides(list))
      .catch(() => setDataError('Unable to load date slot overrides.'));

    return () => {
      unsubAppts();
      unsubRefs();
    };
  }, [authReady, isAuthorized, user]);

  // Sync override editor when selected date or override list changes
  useEffect(() => {
    const existing = overrides.find((o) => o.date === overrideDate);
    if (existing) {
      setOverrideClosed(existing.isClosedDate);
      setOverrideBlocked(existing.blockedSlots);
      setOverrideExtra(existing.extraSlots);
      setOverrideNote(existing.note);
    } else {
      setOverrideClosed(false);
      setOverrideBlocked([]);
      setOverrideExtra([]);
      setOverrideNote('');
    }
  }, [overrideDate, overrides]);

  const handleSignIn = async () => {
    setAuthError('');
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      const code = (error as { code?: string })?.code ?? '';
      if (code === 'auth/popup-closed-by-user') {
        return;
      }
      setAuthError('Sign-in could not be completed. Allow popups and try again.');
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
    setAppointments([]);
    setReferrals([]);
    setOverrides([]);
    setIsAuthorized(false);
  };

  const handleQuickToggleOpen = async () => {
    if (!user) return;
    const nextOpen = !settings.isOpen;
    try {
      const next = { ...settings, isOpen: nextOpen };
      await saveSalonSettings(next, user.uid);
      setSettings(next);
      setSettingsDraft(next);
      showToast(nextOpen ? 'Salon marked Open.' : 'Salon marked Closed.');
    } catch {
      setDataError('Failed to update salon open/close status.');
    }
  };

  const handleAppointmentStatus = async (id: string, status: AppointmentStatus) => {
    try {
      await updateAppointment(id, { status });
      showToast(`Appointment marked ${status}.`);
    } catch {
      setDataError('Failed to update appointment status.');
    }
  };

  const handleSaveAppointmentNote = async (id: string) => {
    try {
      await updateAppointment(id, { adminNote: noteDraft });
      setEditingNoteId(null);
      setNoteDraft('');
      showToast('Admin note saved.');
    } catch {
      setDataError('Failed to save admin note.');
    }
  };

  const handleDeleteAppointment = async (id: string) => {
    try {
      await deleteAppointment(id);
      showToast('Appointment deleted.');
    } catch {
      setDataError('Failed to delete appointment.');
    }
  };

  const handleCreateReferral = async (event: FormEvent) => {
    event.preventDefault();
    try {
      await createAdminReferral({
        code: newRefCode,
        senderName: newRefSender,
        friendName: newRefFriend,
        senderPhone: newRefPhone,
        discountPercent: Number(newRefDiscount) || 10,
        status: 'pending',
      });
      setNewRefCode('');
      setNewRefSender('');
      setNewRefFriend('');
      setNewRefPhone('');
      setNewRefDiscount('10');
      setShowNewReferral(false);
      showToast('Referral record created.');
    } catch (error) {
      setDataError(error instanceof Error ? error.message : 'Unable to create referral.');
    }
  };

  const handleReferralStatus = async (id: string, status: ReferralStatus) => {
    try {
      await updateReferral(id, { status });
      showToast(`Referral marked ${status}.`);
    } catch {
      setDataError('Failed to update referral status.');
    }
  };

  const handleDeleteReferral = async (id: string) => {
    try {
      await deleteReferral(id);
      showToast('Referral removed.');
    } catch {
      setDataError('Failed to remove referral.');
    }
  };

  const handleToggleReferralCampaign = async () => {
    if (!user) return;
    const nextActive = !settings.referralCampaignActive;
    try {
      const next = { ...settings, referralCampaignActive: nextActive };
      await saveSalonSettings(next, user.uid);
      setSettings(next);
      setSettingsDraft(next);
      showToast(nextActive ? 'Referral campaign activated.' : 'Referral campaign paused.');
    } catch {
      setDataError('Failed to toggle referral campaign.');
    }
  };

  const handleSaveSettings = async (event: FormEvent) => {
    event.preventDefault();
    if (!user) return;
    setSavingSettings(true);
    try {
      await saveSalonSettings(settingsDraft, user.uid);
      setSettings(settingsDraft);
      showToast('Salon status and default slots saved.');
    } catch {
      setDataError('Failed to save salon settings.');
    } finally {
      setSavingSettings(false);
    }
  };

  const handleSaveOverride = async () => {
    if (!user) return;
    setSavingOverride(true);
    try {
      await saveSlotOverride(
        {
          date: overrideDate,
          isClosedDate: overrideClosed,
          blockedSlots: overrideBlocked,
          extraSlots: overrideExtra,
          note: overrideNote,
        },
        user.uid
      );
      const updated = await fetchAllSlotOverrides();
      setOverrides(updated);
      showToast(`Slot override saved for ${overrideDate}.`);
    } catch (error) {
      setDataError(error instanceof Error ? error.message : 'Failed to save override.');
    } finally {
      setSavingOverride(false);
    }
  };

  const handleDeleteOverride = async (date: string) => {
    try {
      await deleteSlotOverride(date);
      setOverrides((prev) => prev.filter((o) => o.date !== date));
      showToast(`Override removed for ${date}.`);
    } catch {
      setDataError('Failed to delete override.');
    }
  };

  const kpis = useMemo(
    () => computeAdminKpis(appointments, referrals, settings),
    [appointments, referrals, settings]
  );

  const visibleAppointments = useMemo(
    () => filterAppointments(appointments, apptFilter, apptSearch),
    [appointments, apptFilter, apptSearch]
  );

  const visibleReferrals = useMemo(
    () =>
      referrals.filter((r) => refFilter === 'all' || r.status === refFilter),
    [referrals, refFilter]
  );

  // Loading gate
  if (!authReady || checkingRole) {
    return (
      <div className="min-h-screen bg-[#070707] text-[#F2EDE4] flex items-center justify-center px-6">
        <div className="text-center">
          <p className="font-display text-3xl font-bold tracking-[0.14em] uppercase">AURA</p>
          <p className="mt-3 text-xs uppercase tracking-[0.2em] text-[#9E978B]">
            Verifying access...
          </p>
        </div>
      </div>
    );
  }

  // State 1: Unauthenticated Sign-In Screen
  if (!user) {
    return (
      <div className="min-h-screen bg-[#070707] text-[#F2EDE4] flex items-center justify-center px-6">
        <div className="w-full max-w-md border border-[#F2EDE4]/20 bg-[#0D0D0D] p-8 sm:p-10 text-center">
          <span className="inline-flex h-11 w-11 items-center justify-center border border-[#B8924A]/60 text-[#B8924A]">
            <Lock className="h-5 w-5" aria-hidden="true" />
          </span>

          <p className="mt-6 text-[11px] font-bold uppercase tracking-[0.22em] text-[#B8924A]">
            Private Management
          </p>
          <h1 className="mt-2 font-display text-4xl font-bold uppercase tracking-[0.06em] text-[#F2EDE4]">
            AURA
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-[#A8A195]">
            Restricted portal for authorized Aura Salon administrators.
          </p>

          <button
            type="button"
            onClick={handleSignIn}
            className="mt-8 inline-flex w-full items-center justify-center gap-3 bg-[#F2EDE4] px-6 py-4 text-xs font-bold uppercase tracking-[0.14em] text-[#070707] transition-colors hover:bg-[#B8924A] cursor-pointer"
          >
            <span>Sign in with Google</span>
          </button>

          {authError && (
            <p role="alert" className="mt-4 text-xs font-medium text-[#E07A7A]">
              {authError}
            </p>
          )}
        </div>
      </div>
    );
  }

  // State 2: Signed In, Unauthorized
  if (!isAuthorized) {
    return (
      <div className="min-h-screen bg-[#070707] text-[#F2EDE4] flex items-center justify-center px-6">
        <div className="w-full max-w-md border border-[#C25454]/45 bg-[#0D0D0D] p-8 sm:p-10 text-center">
          <span className="inline-flex h-11 w-11 items-center justify-center border border-[#C25454]/60 text-[#E07A7A]">
            <ShieldAlert className="h-5 w-5" aria-hidden="true" />
          </span>
          <h1 className="mt-5 font-display text-3xl font-bold uppercase">
            Access Denied
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-[#CFC8BC]">
            The account <span className="text-[#F2EDE4] font-semibold">{user.email}</span> is not authorized to manage Aura Salon.
          </p>
          <button
            type="button"
            onClick={handleSignOut}
            className="mt-7 inline-flex items-center justify-center gap-2 border border-[#F2EDE4]/30 px-6 py-3 text-xs font-bold uppercase tracking-[0.14em] text-[#F2EDE4] transition-colors hover:bg-[#F2EDE4] hover:text-[#070707] cursor-pointer"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>
    );
  }

  // State 3: Authorized Private Admin Dashboard
  return (
    <div className="min-h-screen bg-[#070707] text-[#F2EDE4]">
      {/* Top Bar */}
      <header className="sticky top-0 z-40 border-b border-[#F2EDE4]/15 bg-[#070707]/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-4 px-5 py-4 lg:px-8">
          <div className="flex items-center gap-3">
            <span className="font-display text-2xl font-bold tracking-[0.1em] uppercase text-[#F2EDE4]">
              AURA
            </span>
            <span className="h-4 w-px bg-[#F2EDE4]/25" aria-hidden="true" />
            <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#B8924A]">
              Admin
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-3 sm:gap-5">
            <button
              type="button"
              onClick={handleQuickToggleOpen}
              className={`inline-flex items-center gap-2 border px-3.5 py-2 text-[11px] font-bold uppercase tracking-[0.14em] transition-colors cursor-pointer ${
                settings.isOpen
                  ? 'border-[#4EA87E]/60 text-[#6FCBA0] hover:bg-[#4EA87E]/10'
                  : 'border-[#C25454]/60 text-[#E07A7A] hover:bg-[#C25454]/10'
              }`}
            >
              <Power className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Salon {settings.isOpen ? 'Open' : 'Closed'}</span>
            </button>

            <span className="hidden md:inline text-xs text-[#9E978B]">
              {user.email}
            </span>

            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex items-center gap-1.5 border border-[#F2EDE4]/25 px-3.5 py-2 text-[11px] font-bold uppercase tracking-[0.12em] text-[#F2EDE4] transition-colors hover:bg-[#F2EDE4] hover:text-[#070707] cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <nav
          aria-label="Admin sections"
          className="mx-auto flex max-w-[1440px] overflow-x-auto border-t border-[#F2EDE4]/10 px-5 lg:px-8"
        >
          {(
            [
              { id: 'overview', label: 'Overview', icon: LayoutDashboard },
              { id: 'appointments', label: 'Appointments', icon: Calendar },
              { id: 'referrals', label: 'Referrals', icon: Gift },
              { id: 'slots', label: 'Slots & Status', icon: Clock },
            ] as const
          ).map(({ id, label, icon: Icon }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setActiveTab(id)}
                className={`inline-flex items-center gap-2 border-b-2 px-5 py-3.5 text-xs font-bold uppercase tracking-[0.14em] whitespace-nowrap transition-colors cursor-pointer ${
                  active
                    ? 'border-[#B8924A] text-[#F2EDE4]'
                    : 'border-transparent text-[#8E877C] hover:text-[#F2EDE4]'
                }`}
              >
                <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{label}</span>
              </button>
            );
          })}
        </nav>
      </header>

      <main className="mx-auto max-w-[1440px] px-5 py-8 lg:px-8 lg:py-10">
        {dataError && (
          <div
            role="alert"
            className="mb-6 flex items-center justify-between gap-4 border border-[#C25454]/50 bg-[#241111] px-4 py-3 text-xs text-[#F2C6C6]"
          >
            <span>{dataError}</span>
            <button
              type="button"
              onClick={() => setDataError('')}
              aria-label="Dismiss error"
              className="text-[#F2C6C6] hover:text-white cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {toast && (
          <div
            role="status"
            aria-live="polite"
            className="fixed bottom-6 right-6 z-50 border border-[#B8924A]/70 bg-[#111111] px-5 py-3 text-xs font-semibold text-[#F2EDE4] shadow-2xl"
          >
            {toast}
          </div>
        )}

        {/* TAB 1: OVERVIEW */}
        {activeTab === 'overview' && (
          <div className="space-y-10">
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
              <div className="border border-[#F2EDE4]/18 bg-[#0D0D0D] p-6">
                <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#9E978B]">
                  Pending Appointments
                </p>
                <p className="mt-3 font-display text-4xl font-bold text-[#B8924A] tabular-nums">
                  {kpis.pendingAppointments}
                </p>
              </div>
              <div className="border border-[#F2EDE4]/18 bg-[#0D0D0D] p-6">
                <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#9E978B]">
                  Confirmed
                </p>
                <p className="mt-3 font-display text-4xl font-bold text-[#F2EDE4] tabular-nums">
                  {kpis.confirmedAppointments}
                </p>
              </div>
              <div className="border border-[#F2EDE4]/18 bg-[#0D0D0D] p-6">
                <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#9E978B]">
                  Pending Referrals
                </p>
                <p className="mt-3 font-display text-4xl font-bold text-[#F2EDE4] tabular-nums">
                  {kpis.pendingReferrals}
                </p>
              </div>
              <div className="border border-[#F2EDE4]/18 bg-[#0D0D0D] p-6">
                <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#9E978B]">
                  Salon Status
                </p>
                <p
                  className={`mt-3 font-display text-4xl font-bold uppercase ${
                    kpis.isOpen ? 'text-[#6FCBA0]' : 'text-[#E07A7A]'
                  }`}
                >
                  {kpis.isOpen ? 'Open' : 'Closed'}
                </p>
              </div>
            </div>

            <section>
              <div className="flex items-center justify-between gap-4 border-b border-[#F2EDE4]/15 pb-4">
                <h2 className="font-display text-2xl font-bold uppercase">
                  Recent Requests
                </h2>
                <button
                  type="button"
                  onClick={() => setActiveTab('appointments')}
                  className="text-xs font-bold uppercase tracking-[0.14em] text-[#B8924A] hover:underline cursor-pointer"
                >
                  View All
                </button>
              </div>

              {appointments.length === 0 ? (
                <p className="py-12 text-center text-sm text-[#8E877C]">
                  No appointment requests yet.
                </p>
              ) : (
                <div className="divide-y divide-[#F2EDE4]/12">
                  {appointments.slice(0, 5).map((item) => (
                    <div
                      key={item.id}
                      className="flex flex-col gap-3 py-5 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div>
                        <p className="font-semibold text-[#F2EDE4]">
                          {item.customerName}{' '}
                          <span className="ml-2 text-xs font-normal text-[#9E978B]">
                            {item.serviceTitle}
                          </span>
                        </p>
                        <p className="mt-1 text-xs text-[#9E978B] tabular-nums">
                          {item.preferredDate} · {item.preferredTime} · {item.phoneNumber}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span
                          className={`border px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.14em] ${
                            APPOINTMENT_STATUS_BADGE[item.status]
                          }`}
                        >
                          {item.status}
                        </span>
                        {item.status === 'pending' && (
                          <button
                            type="button"
                            onClick={() => handleAppointmentStatus(item.id, 'confirmed')}
                            className="bg-[#F2EDE4] px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.12em] text-[#070707] hover:bg-[#B8924A] cursor-pointer"
                          >
                            Confirm
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        )}

        {/* TAB 2: APPOINTMENTS */}
        {activeTab === 'appointments' && (
          <div className="space-y-6">
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div className="flex flex-wrap gap-2">
                {(['all', 'pending', 'confirmed', 'completed', 'cancelled'] as const).map(
                  (status) => (
                    <button
                      key={status}
                      type="button"
                      onClick={() => setApptFilter(status)}
                      className={`border px-3.5 py-2 text-[11px] font-bold uppercase tracking-[0.12em] cursor-pointer transition-colors ${
                        apptFilter === status
                          ? 'border-[#F2EDE4] bg-[#F2EDE4] text-[#070707]'
                          : 'border-[#F2EDE4]/20 text-[#CFC8BC] hover:border-[#F2EDE4]/50'
                      }`}
                    >
                      {status}
                    </button>
                  )
                )}
              </div>

              <div className="relative w-full md:w-72">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8E877C]"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={apptSearch}
                  onChange={(e) => setApptSearch(e.target.value)}
                  placeholder="Search name, phone, service..."
                  className="w-full border border-[#F2EDE4]/20 bg-[#0D0D0D] py-2.5 pl-9 pr-3 text-xs text-[#F2EDE4] placeholder:text-[#706A60] focus:border-[#B8924A] focus:outline-none"
                />
              </div>
            </div>

            {visibleAppointments.length === 0 ? (
              <div className="border border-[#F2EDE4]/15 py-14 text-center text-sm text-[#8E877C]">
                No matching appointments found.
              </div>
            ) : (
              <div className="space-y-4">
                {visibleAppointments.map((item) => (
                  <article
                    key={item.id}
                    className="border border-[#F2EDE4]/18 bg-[#0D0D0D] p-5 sm:p-6"
                  >
                    <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                      <div className="space-y-1.5">
                        <div className="flex flex-wrap items-center gap-3">
                          <h3 className="font-display text-2xl font-bold uppercase text-[#F2EDE4]">
                            {item.customerName}
                          </h3>
                          <span
                            className={`border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.14em] ${
                              APPOINTMENT_STATUS_BADGE[item.status]
                            }`}
                          >
                            {item.status}
                          </span>
                        </div>
                        <p className="text-xs text-[#CFC8BC]">
                          {item.serviceTitle} · {item.stylistName}
                        </p>
                        <p className="text-xs text-[#9E978B] tabular-nums">
                          {item.preferredDate} at {item.preferredTime} · {item.phoneNumber}
                        </p>
                        {item.notes && (
                          <p className="pt-1 text-xs text-[#CFC8BC]">
                            Customer note: {item.notes}
                          </p>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        {(['pending', 'confirmed', 'completed', 'cancelled'] as const).map(
                          (nextStatus) =>
                            item.status !== nextStatus && (
                              <button
                                key={nextStatus}
                                type="button"
                                onClick={() =>
                                  handleAppointmentStatus(item.id, nextStatus)
                                }
                                className="border border-[#F2EDE4]/25 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.12em] text-[#F2EDE4] hover:border-[#B8924A] hover:text-[#B8924A] cursor-pointer"
                              >
                                {nextStatus}
                              </button>
                            )
                        )}
                        <a
                          href={buildCustomerWhatsAppLink(item)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 bg-[#F2EDE4] px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.12em] text-[#070707] hover:bg-[#B8924A]"
                        >
                          <MessageCircle className="h-3 w-3" aria-hidden="true" />
                          <span>WhatsApp</span>
                        </a>
                        <button
                          type="button"
                          onClick={() => handleDeleteAppointment(item.id)}
                          aria-label={`Delete appointment for ${item.customerName}`}
                          className="border border-[#C25454]/40 p-1.5 text-[#E07A7A] hover:bg-[#C25454]/15 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </div>

                    {/* Inline internal admin note */}
                    <div className="mt-4 border-t border-[#F2EDE4]/10 pt-3">
                      {editingNoteId === item.id ? (
                        <div className="flex flex-col gap-2 sm:flex-row">
                          <input
                            type="text"
                            maxLength={300}
                            value={noteDraft}
                            onChange={(e) => setNoteDraft(e.target.value)}
                            placeholder="Internal note..."
                            className="flex-1 border border-[#F2EDE4]/25 bg-[#070707] px-3 py-2 text-xs text-[#F2EDE4] focus:border-[#B8924A] focus:outline-none"
                          />
                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={() => handleSaveAppointmentNote(item.id)}
                              className="bg-[#F2EDE4] px-4 py-2 text-[10px] font-bold uppercase tracking-[0.12em] text-[#070707] cursor-pointer"
                            >
                              Save
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditingNoteId(null)}
                              className="border border-[#F2EDE4]/25 px-4 py-2 text-[10px] font-bold uppercase tracking-[0.12em] text-[#CFC8BC] cursor-pointer"
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="flex items-center justify-between gap-3 text-xs text-[#9E978B]">
                          <span>
                            {item.adminNote ? `Admin note: ${item.adminNote}` : 'No internal note.'}
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              setEditingNoteId(item.id);
                              setNoteDraft(item.adminNote);
                            }}
                            className="font-semibold text-[#B8924A] hover:underline cursor-pointer"
                          >
                            {item.adminNote ? 'Edit Note' : 'Add Note'}
                          </button>
                        </div>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 3: REFERRALS */}
        {activeTab === 'referrals' && (
          <div className="space-y-6">
            <div className="flex flex-col gap-4 border border-[#F2EDE4]/18 bg-[#0D0D0D] p-6 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#B8924A]">
                  Public Referral Campaign
                </p>
                <p className="mt-1 text-sm text-[#CFC8BC]">
                  {settings.referralCampaignActive
                    ? 'Active — customers can submit referral requests from the website.'
                    : 'Proposed / Inactive — referral card displays as pending approval.'}
                </p>
              </div>
              <button
                type="button"
                onClick={handleToggleReferralCampaign}
                className={`border px-5 py-2.5 text-xs font-bold uppercase tracking-[0.14em] whitespace-nowrap cursor-pointer transition-colors ${
                  settings.referralCampaignActive
                    ? 'border-[#4EA87E]/60 text-[#6FCBA0] hover:bg-[#4EA87E]/10'
                    : 'border-[#F2EDE4]/30 text-[#F2EDE4] hover:border-[#B8924A] hover:text-[#B8924A]'
                }`}
              >
                {settings.referralCampaignActive ? 'Pause Campaign' : 'Activate Campaign'}
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap gap-2">
                {(['all', 'pending', 'approved', 'redeemed', 'rejected'] as const).map(
                  (status) => (
                    <button
                      key={status}
                      type="button"
                      onClick={() => setRefFilter(status)}
                      className={`border px-3.5 py-2 text-[11px] font-bold uppercase tracking-[0.12em] cursor-pointer ${
                        refFilter === status
                          ? 'border-[#F2EDE4] bg-[#F2EDE4] text-[#070707]'
                          : 'border-[#F2EDE4]/20 text-[#CFC8BC] hover:border-[#F2EDE4]/50'
                      }`}
                    >
                      {status}
                    </button>
                  )
                )}
              </div>

              <button
                type="button"
                onClick={() => setShowNewReferral((v) => !v)}
                className="inline-flex items-center gap-2 bg-[#F2EDE4] px-5 py-2.5 text-xs font-bold uppercase tracking-[0.14em] text-[#070707] hover:bg-[#B8924A] cursor-pointer"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>Add Referral</span>
              </button>
            </div>

            {showNewReferral && (
              <form
                onSubmit={handleCreateReferral}
                className="grid grid-cols-1 gap-4 border border-[#B8924A]/40 bg-[#0D0D0D] p-6 sm:grid-cols-2 lg:grid-cols-5"
              >
                <input
                  required
                  value={newRefCode}
                  onChange={(e) => setNewRefCode(e.target.value)}
                  placeholder="Code (e.g. AURA-KAR10)"
                  className="border-b border-[#F2EDE4]/30 bg-transparent py-2 text-xs text-[#F2EDE4] uppercase focus:border-[#B8924A] focus:outline-none"
                />
                <input
                  required
                  value={newRefSender}
                  onChange={(e) => setNewRefSender(e.target.value)}
                  placeholder="Referrer Name"
                  className="border-b border-[#F2EDE4]/30 bg-transparent py-2 text-xs text-[#F2EDE4] focus:border-[#B8924A] focus:outline-none"
                />
                <input
                  required
                  value={newRefFriend}
                  onChange={(e) => setNewRefFriend(e.target.value)}
                  placeholder="Friend Name"
                  className="border-b border-[#F2EDE4]/30 bg-transparent py-2 text-xs text-[#F2EDE4] focus:border-[#B8924A] focus:outline-none"
                />
                <input
                  value={newRefPhone}
                  onChange={(e) => setNewRefPhone(e.target.value)}
                  placeholder="Phone (Optional)"
                  className="border-b border-[#F2EDE4]/30 bg-transparent py-2 text-xs text-[#F2EDE4] focus:border-[#B8924A] focus:outline-none"
                />
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    min={0}
                    max={50}
                    value={newRefDiscount}
                    onChange={(e) => setNewRefDiscount(e.target.value)}
                    aria-label="Discount percent"
                    className="w-16 border-b border-[#F2EDE4]/30 bg-transparent py-2 text-xs text-[#F2EDE4] tabular-nums focus:border-[#B8924A] focus:outline-none"
                  />
                  <span className="text-xs text-[#9E978B]">%</span>
                  <button
                    type="submit"
                    className="ml-auto bg-[#B8924A] px-4 py-2 text-[10px] font-bold uppercase tracking-[0.12em] text-[#070707] cursor-pointer"
                  >
                    Save
                  </button>
                </div>
              </form>
            )}

            {visibleReferrals.length === 0 ? (
              <div className="border border-[#F2EDE4]/15 py-14 text-center text-sm text-[#8E877C]">
                No referrals recorded yet.
              </div>
            ) : (
              <div className="divide-y divide-[#F2EDE4]/15 border border-[#F2EDE4]/18 bg-[#0D0D0D]">
                {visibleReferrals.map((ref) => (
                  <div
                    key={ref.id}
                    className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-3">
                        <span className="font-display text-xl font-bold tracking-[0.06em] text-[#B8924A] tabular-nums">
                          {ref.code}
                        </span>
                        <button
                          type="button"
                          onClick={async () => {
                            await navigator.clipboard.writeText(ref.code);
                            setCopiedCode(ref.id);
                            window.setTimeout(() => setCopiedCode(null), 1800);
                          }}
                          aria-label={`Copy ${ref.code}`}
                          className="text-[#9E978B] hover:text-[#F2EDE4] cursor-pointer"
                        >
                          {copiedCode === ref.id ? (
                            <Check className="h-3.5 w-3.5" />
                          ) : (
                            <Copy className="h-3.5 w-3.5" />
                          )}
                        </button>
                        <span
                          className={`border px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.14em] ${
                            REFERRAL_STATUS_BADGE[ref.status]
                          }`}
                        >
                          {ref.status}
                        </span>
                        <span className="text-xs font-semibold text-[#F2EDE4] tabular-nums">
                          {ref.discountPercent}% off
                        </span>
                      </div>
                      <p className="mt-1.5 text-xs text-[#CFC8BC]">
                        {ref.senderName} → {ref.friendName}
                        {ref.senderPhone ? ` · ${ref.senderPhone}` : ''}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {(['approved', 'redeemed', 'rejected'] as const).map(
                        (nextStatus) =>
                          ref.status !== nextStatus && (
                            <button
                              key={nextStatus}
                              type="button"
                              onClick={() => handleReferralStatus(ref.id, nextStatus)}
                              className="border border-[#F2EDE4]/25 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.12em] text-[#F2EDE4] hover:border-[#B8924A] hover:text-[#B8924A] cursor-pointer"
                            >
                              {nextStatus}
                            </button>
                          )
                      )}
                      <button
                        type="button"
                        onClick={() => handleDeleteReferral(ref.id)}
                        aria-label={`Delete referral ${ref.code}`}
                        className="border border-[#C25454]/40 p-1.5 text-[#E07A7A] hover:bg-[#C25454]/15 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 4: SLOTS & STATUS */}
        {activeTab === 'slots' && (
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
            {/* Master Salon Status & Default Slots */}
            <form
              onSubmit={handleSaveSettings}
              className="space-y-6 border border-[#F2EDE4]/18 bg-[#0D0D0D] p-6 sm:p-8"
            >
              <h2 className="font-display text-2xl font-bold uppercase">
                Salon Status &amp; Hours
              </h2>

              <div className="flex items-center justify-between border border-[#F2EDE4]/15 p-4">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#F2EDE4]">
                    Accepting Appointments
                  </p>
                  <p className="mt-1 text-xs text-[#9E978B]">
                    When closed, the public booking form pauses new submissions.
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={settingsDraft.isOpen}
                  onClick={() =>
                    setSettingsDraft((prev) => ({ ...prev, isOpen: !prev.isOpen }))
                  }
                  className={`border px-4 py-2 text-[11px] font-bold uppercase tracking-[0.14em] cursor-pointer ${
                    settingsDraft.isOpen
                      ? 'border-[#4EA87E] bg-[#4EA87E]/15 text-[#6FCBA0]'
                      : 'border-[#C25454] bg-[#C25454]/15 text-[#E07A7A]'
                  }`}
                >
                  {settingsDraft.isOpen ? 'Open' : 'Closed'}
                </button>
              </div>

              <div>
                <label
                  htmlFor="status-message"
                  className="block text-[11px] font-bold uppercase tracking-[0.14em] text-[#CFC8BC]"
                >
                  Public Status Notice
                </label>
                <input
                  id="status-message"
                  type="text"
                  maxLength={200}
                  value={settingsDraft.statusMessage}
                  onChange={(e) =>
                    setSettingsDraft((prev) => ({
                      ...prev,
                      statusMessage: e.target.value,
                    }))
                  }
                  placeholder="e.g. Closed today for private bridal event."
                  className="mt-2 w-full border-b border-[#F2EDE4]/30 bg-transparent py-2 text-sm text-[#F2EDE4] placeholder:text-[#706A60] focus:border-[#B8924A] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="open-hours-label"
                  className="block text-[11px] font-bold uppercase tracking-[0.14em] text-[#CFC8BC]"
                >
                  Displayed Hours Label
                </label>
                <input
                  id="open-hours-label"
                  type="text"
                  maxLength={80}
                  value={settingsDraft.openHoursLabel}
                  onChange={(e) =>
                    setSettingsDraft((prev) => ({
                      ...prev,
                      openHoursLabel: e.target.value,
                    }))
                  }
                  className="mt-2 w-full border-b border-[#F2EDE4]/30 bg-transparent py-2 text-sm text-[#F2EDE4] focus:border-[#B8924A] focus:outline-none"
                />
              </div>

              <div>
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#CFC8BC]">
                    Default Daily Slots ({settingsDraft.defaultSlots.length}/16)
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setSettingsDraft((prev) => ({
                        ...prev,
                        defaultSlots: [...DEFAULT_SLOTS],
                      }))
                    }
                    className="text-[11px] font-semibold text-[#B8924A] hover:underline cursor-pointer"
                  >
                    Reset Defaults
                  </button>
                </div>

                <div className="mt-3 flex flex-wrap gap-2">
                  {settingsDraft.defaultSlots.map((slot) => (
                    <span
                      key={slot}
                      className="inline-flex items-center gap-2 border border-[#F2EDE4]/25 px-3 py-1.5 text-xs tabular-nums"
                    >
                      <span>{slot}</span>
                      <button
                        type="button"
                        aria-label={`Remove slot ${slot}`}
                        onClick={() =>
                          setSettingsDraft((prev) => ({
                            ...prev,
                            defaultSlots: prev.defaultSlots.filter((s) => s !== slot),
                          }))
                        }
                        className="text-[#9E978B] hover:text-[#E07A7A] cursor-pointer"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </span>
                  ))}
                </div>

                <div className="mt-3 flex gap-2">
                  <input
                    type="text"
                    maxLength={16}
                    value={newSlotInput}
                    onChange={(e) => setNewSlotInput(e.target.value)}
                    placeholder="e.g. 08:30 PM"
                    className="flex-1 border-b border-[#F2EDE4]/30 bg-transparent py-2 text-xs text-[#F2EDE4] placeholder:text-[#706A60] focus:border-[#B8924A] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const trimmed = newSlotInput.trim();
                      if (!trimmed || settingsDraft.defaultSlots.length >= 16) return;
                      if (!settingsDraft.defaultSlots.includes(trimmed)) {
                        setSettingsDraft((prev) => ({
                          ...prev,
                          defaultSlots: [...prev.defaultSlots, trimmed],
                        }));
                      }
                      setNewSlotInput('');
                    }}
                    className="border border-[#F2EDE4]/30 px-4 py-2 text-[11px] font-bold uppercase tracking-[0.12em] text-[#F2EDE4] hover:border-[#B8924A] cursor-pointer"
                  >
                    Add
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={savingSettings}
                className="w-full bg-[#F2EDE4] py-3.5 text-xs font-bold uppercase tracking-[0.14em] text-[#070707] transition-colors hover:bg-[#B8924A] disabled:opacity-50 cursor-pointer"
              >
                {savingSettings ? 'Saving...' : 'Save Salon Settings'}
              </button>
            </form>

            {/* Date-Specific Slot Overrides */}
            <div className="space-y-6 border border-[#F2EDE4]/18 bg-[#0D0D0D] p-6 sm:p-8">
              <h2 className="font-display text-2xl font-bold uppercase">
                Date Availability Override
              </h2>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="override-date"
                    className="block text-[11px] font-bold uppercase tracking-[0.14em] text-[#CFC8BC]"
                  >
                    Select Date
                  </label>
                  <input
                    id="override-date"
                    type="date"
                    value={overrideDate}
                    onChange={(e) => setOverrideDate(e.target.value)}
                    className="mt-2 w-full border-b border-[#F2EDE4]/30 bg-transparent py-2 text-sm text-[#F2EDE4] tabular-nums focus:border-[#B8924A] focus:outline-none"
                  />
                </div>
                <div className="flex items-end">
                  <button
                    type="button"
                    onClick={() => setOverrideClosed((c) => !c)}
                    className={`w-full border py-2.5 text-[11px] font-bold uppercase tracking-[0.14em] cursor-pointer ${
                      overrideClosed
                        ? 'border-[#C25454] bg-[#C25454]/15 text-[#E07A7A]'
                        : 'border-[#F2EDE4]/25 text-[#F2EDE4]'
                    }`}
                  >
                    {overrideClosed ? 'Date Marked Closed' : 'Mark Whole Day Closed'}
                  </button>
                </div>
              </div>

              {!overrideClosed && (
                <>
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#CFC8BC]">
                      Click Slots to Block / Unblock
                    </p>
                    <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
                      {settingsDraft.defaultSlots.map((slot) => {
                        const blocked = overrideBlocked.includes(slot);
                        return (
                          <button
                            key={slot}
                            type="button"
                            onClick={() =>
                              setOverrideBlocked((prev) =>
                                blocked
                                  ? prev.filter((s) => s !== slot)
                                  : [...prev, slot]
                              )
                            }
                            className={`border py-2 text-xs font-semibold tabular-nums cursor-pointer transition-colors ${
                              blocked
                                ? 'border-[#C25454]/60 bg-[#C25454]/12 text-[#E07A7A] line-through'
                                : 'border-[#F2EDE4]/25 text-[#F2EDE4] hover:border-[#B8924A]'
                            }`}
                          >
                            {slot}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#CFC8BC]">
                      Extra Slots for This Date
                    </p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {overrideExtra.map((slot) => (
                        <span
                          key={slot}
                          className="inline-flex items-center gap-2 border border-[#B8924A]/60 px-3 py-1 text-xs text-[#B8924A] tabular-nums"
                        >
                          <span>{slot}</span>
                          <button
                            type="button"
                            onClick={() =>
                              setOverrideExtra((prev) => prev.filter((s) => s !== slot))
                            }
                            className="cursor-pointer"
                          >
                            <X className="h-3 w-3" />
                          </button>
                        </span>
                      ))}
                    </div>
                    <div className="mt-2 flex gap-2">
                      <input
                        type="text"
                        maxLength={16}
                        value={newExtraSlot}
                        onChange={(e) => setNewExtraSlot(e.target.value)}
                        placeholder="e.g. 09:00 AM"
                        className="flex-1 border-b border-[#F2EDE4]/30 bg-transparent py-2 text-xs text-[#F2EDE4] focus:border-[#B8924A] focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const t = newExtraSlot.trim();
                          if (!t || overrideExtra.length >= 8) return;
                          if (!overrideExtra.includes(t)) {
                            setOverrideExtra((prev) => [...prev, t]);
                          }
                          setNewExtraSlot('');
                        }}
                        className="border border-[#F2EDE4]/30 px-4 py-2 text-[11px] font-bold uppercase tracking-[0.12em] text-[#F2EDE4] cursor-pointer"
                      >
                        Add
                      </button>
                    </div>
                  </div>
                </>
              )}

              <div>
                <label
                  htmlFor="override-note"
                  className="block text-[11px] font-bold uppercase tracking-[0.14em] text-[#CFC8BC]"
                >
                  Date Note (Optional)
                </label>
                <input
                  id="override-note"
                  type="text"
                  maxLength={160}
                  value={overrideNote}
                  onChange={(e) => setOverrideNote(e.target.value)}
                  placeholder="e.g. Bridal booking morning only"
                  className="mt-2 w-full border-b border-[#F2EDE4]/30 bg-transparent py-2 text-sm text-[#F2EDE4] focus:border-[#B8924A] focus:outline-none"
                />
              </div>

              <button
                type="button"
                disabled={savingOverride}
                onClick={handleSaveOverride}
                className="w-full bg-[#B8924A] py-3.5 text-xs font-bold uppercase tracking-[0.14em] text-[#070707] hover:bg-[#F2EDE4] disabled:opacity-50 cursor-pointer"
              >
                {savingOverride ? 'Saving Override...' : `Save Override for ${overrideDate}`}
              </button>

              {overrides.length > 0 && (
                <div className="border-t border-[#F2EDE4]/15 pt-5">
                  <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#9E978B]">
                    Active Date Overrides ({overrides.length})
                  </p>
                  <ul className="mt-3 divide-y divide-[#F2EDE4]/10 text-xs">
                    {overrides.map((ov) => (
                      <li
                        key={ov.date}
                        className="flex items-center justify-between gap-3 py-2.5"
                      >
                        <button
                          type="button"
                          onClick={() => setOverrideDate(ov.date)}
                          className="text-left hover:text-[#B8924A] cursor-pointer"
                        >
                          <span className="font-bold tabular-nums">{ov.date}</span>{' '}
                          <span className="text-[#9E978B]">
                            {ov.isClosedDate
                              ? 'Closed'
                              : `${ov.blockedSlots.length} blocked · ${ov.extraSlots.length} extra`}
                          </span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteOverride(ov.date)}
                          aria-label={`Delete override for ${ov.date}`}
                          className="text-[#E07A7A] hover:underline cursor-pointer"
                        >
                          Remove
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default function AdminPortal() {
  return (
    <AdminErrorBoundary>
      <AdminPortalInner />
    </AdminErrorBoundary>
  );
}
