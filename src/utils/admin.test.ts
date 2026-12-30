import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_SALON_SETTINGS,
  computeAdminKpis,
  computeEffectiveSlots,
  filterAppointments,
  isAdminRoute,
  sanitizeAppointmentInput,
  sanitizeReferralInput,
  sanitizeSettingsInput,
  sanitizeSlotOverrideInput,
  type AppointmentRecord,
  type ReferralRecord,
} from './admin.ts';

describe('admin route & authorization utilities', () => {
  it('matches only /admin and nested /admin/ paths', () => {
    assert.equal(isAdminRoute('/admin'), true);
    assert.equal(isAdminRoute('/admin/'), true);
    assert.equal(isAdminRoute('/admin/appointments'), true);
    assert.equal(isAdminRoute('/'), false);
    assert.equal(isAdminRoute('/administrator'), false);
    assert.equal(isAdminRoute('/services'), false);
  });

  it('computes effective slots honoring closed salon, closed dates, blocked and extra slots', () => {
    const openState = computeEffectiveSlots(DEFAULT_SALON_SETTINGS, {
      date: '2026-12-30',
      isClosedDate: false,
      blockedSlots: ['11:00 AM', '05:00 PM'],
      extraSlots: ['08:30 PM'],
      note: 'Holiday extended evening',
      updatedAtMs: 0,
      updatedBy: 'uid1',
    });
    assert.equal(openState.isClosed, false);
    assert.equal(openState.slots.find((s) => s.label === '11:00 AM')?.isBlocked, true);
    assert.equal(openState.slots.find((s) => s.label === '02:00 PM')?.isBlocked, false);
    assert.equal(openState.slots.some((s) => s.label === '08:30 PM'), true);

    const closedSalon = computeEffectiveSlots({
      ...DEFAULT_SALON_SETTINGS,
      isOpen: false,
      statusMessage: 'Closed for maintenance',
    });
    assert.equal(closedSalon.isClosed, true);
    assert.equal(closedSalon.reason, 'Closed for maintenance');

    const closedDate = computeEffectiveSlots(DEFAULT_SALON_SETTINGS, {
      date: '2026-12-31',
      isClosedDate: true,
      blockedSlots: [],
      extraSlots: [],
      note: 'Private bridal booking',
      updatedAtMs: 0,
      updatedBy: 'uid1',
    });
    assert.equal(closedDate.isClosed, true);
    assert.equal(closedDate.reason, 'Private bridal booking');
  });

  it('sanitizes and validates appointment payloads matching blueprint boundaries', () => {
    const valid = sanitizeAppointmentInput({
      customerName: '  Priya Natarajan  ',
      phoneNumber: '+91 98765 43210',
      serviceId: 'bridal-makeup',
      serviceTitle: 'Bridal Makeup',
      stylistName: 'Kavya Rajendran',
      preferredDate: '2026-12-30',
      preferredTime: '11:00 AM',
      notes: 'Silk saree trial',
    });
    assert.equal(valid.status, 'pending');
    assert.equal(valid.adminNote, '');
    assert.equal(valid.customerName, 'Priya Natarajan');

    assert.throws(() =>
      sanitizeAppointmentInput({
        customerName: 'A',
        phoneNumber: '+91 98765 43210',
        serviceId: 'haircut-styling',
        serviceTitle: 'Haircut',
        stylistName: 'Any',
        preferredDate: '2026-12-30',
        preferredTime: '10:00 AM',
        notes: '',
      })
    );
    assert.throws(() =>
      sanitizeAppointmentInput({
        customerName: 'Priya',
        phoneNumber: 'not-a-phone',
        serviceId: 'haircut-styling',
        serviceTitle: 'Haircut',
        stylistName: 'Any',
        preferredDate: '2026-12-30',
        preferredTime: '10:00 AM',
        notes: '',
      })
    );
  });

  it('sanitizes referral codes, clamps discount, and enforces bounds', () => {
    const clean = sanitizeReferralInput({
      code: 'aura-kar-10!',
      senderName: 'Karthik',
      friendName: 'Vikram',
      discountPercent: 95,
    });
    assert.equal(clean.code, 'AURA-KAR-10');
    assert.equal(clean.discountPercent, 50);

    assert.throws(() =>
      sanitizeReferralInput({ code: 'ab', senderName: 'A', friendName: 'B' })
    );
  });

  it('sanitizes settings and slot overrides deduplicating slots', () => {
    const settings = sanitizeSettingsInput({
      isOpen: true,
      statusMessage: 'Open today',
      openHoursLabel: '10 AM – 8:30 PM',
      referralCampaignActive: false,
      defaultSlots: ['10:00 AM', '10:00 AM', '  11:00 AM  '],
    });
    assert.deepEqual(settings.defaultSlots, ['10:00 AM', '11:00 AM']);

    const override = sanitizeSlotOverrideInput({
      date: '2026-12-30',
      isClosedDate: false,
      blockedSlots: ['11:00 AM', '11:00 AM'],
      extraSlots: ['09:00 PM'],
      note: 'Updated',
    });
    assert.deepEqual(override.blockedSlots, ['11:00 AM']);
    assert.throws(() =>
      sanitizeSlotOverrideInput({
        date: '30-12-2026',
        isClosedDate: false,
        blockedSlots: [],
        extraSlots: [],
        note: '',
      })
    );
  });

  it('filters appointments and computes KPIs accurately', () => {
    const appointments: AppointmentRecord[] = [
      {
        id: '1',
        customerName: 'Anitha',
        phoneNumber: '+91 98765 00001',
        serviceId: 'bridal-makeup',
        serviceTitle: 'Bridal Makeup',
        stylistName: 'Kavya Rajendran',
        preferredDate: '2026-12-30',
        preferredTime: '10:00 AM',
        notes: '',
        status: 'pending',
        adminNote: '',
        createdAtMs: 1,
        updatedAtMs: 1,
      },
      {
        id: '2',
        customerName: 'Aravind',
        phoneNumber: '+91 98765 00002',
        serviceId: 'grooming',
        serviceTitle: 'Grooming',
        stylistName: 'Arjun Dev',
        preferredDate: '2026-12-31',
        preferredTime: '05:00 PM',
        notes: '',
        status: 'confirmed',
        adminNote: '',
        createdAtMs: 2,
        updatedAtMs: 2,
      },
    ];
    const referrals: ReferralRecord[] = [
      {
        id: 'r1',
        code: 'AURA-10',
        senderName: 'Karthik',
        friendName: 'Vikram',
        senderPhone: '',
        discountPercent: 10,
        status: 'pending',
        adminNote: '',
        createdAtMs: 1,
        updatedAtMs: 1,
      },
    ];

    assert.equal(filterAppointments(appointments, 'pending', '').length, 1);
    assert.equal(filterAppointments(appointments, 'all', 'groom').length, 1);
    const kpis = computeAdminKpis(appointments, referrals, DEFAULT_SALON_SETTINGS);
    assert.equal(kpis.pendingAppointments, 1);
    assert.equal(kpis.confirmedAppointments, 1);
    assert.equal(kpis.pendingReferrals, 1);
    assert.equal(kpis.isOpen, true);
  });
});
