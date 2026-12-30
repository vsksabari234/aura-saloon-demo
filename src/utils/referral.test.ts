import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildReferralInviteMessage,
  buildReferralShareUrl,
  generateDemoReferralCode,
} from './referral';

test('generateDemoReferralCode builds deterministic demo referral code', () => {
  assert.equal(generateDemoReferralCode(''), 'AURA-REF10-DEMO');
  assert.equal(generateDemoReferralCode('Ananya K.'), 'AURA-ANANY-10DEMO');
  assert.equal(generateDemoReferralCode('  raj '), 'AURA-RAJ-10DEMO');
});

test('buildReferralInviteMessage includes disclaimer and names when provided', () => {
  const msg = buildReferralInviteMessage({
    brandName: 'Aura Salon',
    city: 'Kallakurichi',
    senderName: 'Karthik',
    friendName: 'Vikram',
    demoCode: 'AURA-KARTH-10DEMO',
  });
  assert.match(msg, /Hi Vikram,/);
  assert.match(msg, /Karthik invited you/);
  assert.match(msg, /10% off/i);
  assert.match(msg, /not an officially active offer until approved/i);

  const shareUrl = buildReferralShareUrl(msg);
  assert.ok(shareUrl.startsWith('https://wa.me/?text='));
});
