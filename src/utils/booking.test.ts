import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildWhatsAppEnquiryMessage,
  buildWhatsAppUrl,
  filterGalleryByCategory,
  filterServicesByCategory,
  getTodayIsoDate,
  isValidPhoneNumber,
  validateBookingForm,
} from './booking';
import type { GalleryWorkItem, SalonService } from '../types/salon';

test('isValidPhoneNumber validates Indian and international phone formats', () => {
  assert.equal(isValidPhoneNumber('9876543210'), true);
  assert.equal(isValidPhoneNumber('+91 98765 43210'), true);
  assert.equal(isValidPhoneNumber('919876543210'), true);
  assert.equal(isValidPhoneNumber('12345'), false);
  assert.equal(isValidPhoneNumber(''), false);
  assert.equal(isValidPhoneNumber('abcdefghij'), false);
});

test('validateBookingForm catches missing and past fields', () => {
  const fixedNow = new Date(2026, 11, 30);
  const emptyErrors = validateBookingForm(
    {
      customerName: '',
      phoneNumber: '',
      serviceId: '',
      stylistId: '',
      preferredDate: '',
      preferredTime: '',
      notes: '',
    },
    fixedNow
  );
  assert.ok(emptyErrors.customerName);
  assert.ok(emptyErrors.phoneNumber);
  assert.ok(emptyErrors.serviceId);
  assert.ok(emptyErrors.preferredDate);
  assert.ok(emptyErrors.preferredTime);

  const pastDateErrors = validateBookingForm(
    {
      customerName: 'Ananya K',
      phoneNumber: '9876543210',
      serviceId: 'bridal',
      stylistId: 'any',
      preferredDate: '2026-12-29',
      preferredTime: '11:00 AM',
      notes: '',
    },
    fixedNow
  );
  assert.equal(pastDateErrors.preferredDate, 'Please select today or a future date.');
  assert.equal(pastDateErrors.customerName, undefined);

  const validErrors = validateBookingForm(
    {
      customerName: 'Ananya K',
      phoneNumber: '+91 98765 43210',
      serviceId: 'bridal',
      stylistId: 'any',
      preferredDate: getTodayIsoDate(fixedNow),
      preferredTime: '02:00 PM',
      notes: 'Bridal consultation',
    },
    fixedNow
  );
  assert.deepEqual(validErrors, {});
});

test('buildWhatsAppUrl encodes configurable placeholder number and message', () => {
  const msg = buildWhatsAppEnquiryMessage({
    brandName: 'Aura Salon',
    city: 'Kallakurichi',
    customerName: 'Karthik M',
    phoneNumber: '9876543210',
    serviceTitle: 'Haircut & Styling',
    stylistName: 'Arjun Dev (Demo)',
    preferredDate: '2026-12-31',
    preferredTime: '05:00 PM',
    notes: 'Evening fade',
  });
  assert.match(msg, /Aura Salon \(Kallakurichi\)/);
  assert.match(msg, /Notes: Evening fade/);

  const url = buildWhatsAppUrl('+91 00000 00000', msg);
  assert.ok(url.startsWith('https://wa.me/910000000000?text='));
  assert.ok(url.includes(encodeURIComponent('Haircut & Styling')));
});

test('filterServicesByCategory and filterGalleryByCategory filter accurately', () => {
  const services: SalonService[] = [
    {
      id: 'cut',
      index: '01',
      title: 'Cut',
      category: 'Hair',
      shortDescription: 'Precision cut',
      fullDescription: 'Full cut',
      demoPriceRange: '₹500',
      duration: '45 min',
      ritualSteps: [],
      pricingItems: [],
    },
    {
      id: 'bridal',
      index: '02',
      title: 'Bridal',
      category: 'Bridal',
      shortDescription: 'Bridal makeup',
      fullDescription: 'Full bridal',
      demoPriceRange: '₹15,000',
      duration: '180 min',
      ritualSteps: [],
      pricingItems: [],
    },
  ];
  assert.equal(filterServicesByCategory(services, 'All').length, 2);
  assert.equal(filterServicesByCategory(services, 'Bridal').length, 1);
  assert.equal(filterServicesByCategory(services, 'Grooming').length, 0);

  const gallery: GalleryWorkItem[] = [
    {
      id: 'g1',
      title: 'Arch',
      category: 'Interiors',
      subtitle: 'Salon space',
      image: '/a.jpg',
      imageAlt: 'Arch',
      relatedServiceId: 'cut',
      aspectClass: 'aspect-[4/3]',
    },
    {
      id: 'g2',
      title: 'Bride',
      category: 'Bridal',
      subtitle: 'Look',
      image: '/b.jpg',
      imageAlt: 'Bride',
      relatedServiceId: 'bridal',
      aspectClass: 'aspect-[4/3]',
    },
  ];
  assert.equal(filterGalleryByCategory(gallery, 'All').length, 2);
  assert.equal(filterGalleryByCategory(gallery, 'Interiors')[0].id, 'g1');
});
