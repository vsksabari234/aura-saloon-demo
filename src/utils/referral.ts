export function buildReferralInviteMessage(params: {
  brandName: string;
  city: string;
  senderName?: string;
  friendName?: string;
  demoCode: string;
}): string {
  const greeting = params.friendName?.trim()
    ? `Hi ${params.friendName.trim()},`
    : 'Hi,';
  const fromLine = params.senderName?.trim()
    ? `${params.senderName.trim()} invited you to preview ${params.brandName} (${params.city}).`
    : `You are invited to preview ${params.brandName} (${params.city}).`;

  return [
    greeting,
    fromLine,
    '',
    `Proposed Referral Offer Preview: Refer a Friend & Get 10% Off (You get 10% off, your friend gets 10% off).`,
    `Reference Code (Demo Only): ${params.demoCode}`,
    '',
    `Note: This is a proposed promotional campaign preview and is not an officially active offer until approved by ${params.brandName}.`,
  ].join('\n');
}

export function buildReferralShareUrl(message: string): string {
  return `https://wa.me/?text=${encodeURIComponent(message)}`;
}

export function generateDemoReferralCode(senderName: string): string {
  const cleaned = senderName
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
    .slice(0, 5);
  return cleaned ? `AURA-${cleaned}-10DEMO` : 'AURA-REF10-DEMO';
}
