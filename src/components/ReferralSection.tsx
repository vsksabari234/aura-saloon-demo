import { useState, useRef, useEffect } from 'react';
import { ArrowUpRight, Check, Copy, MessageCircle, X } from 'lucide-react';
import { GENERATED_IMAGES, SALON_CONFIG } from '../config/salon';
import {
  buildReferralInviteMessage,
  buildReferralShareUrl,
  generateDemoReferralCode,
} from '../utils/referral';
import {
  fetchSalonSettings,
  submitReferralRequest,
} from '../services/salonStore';

interface ReferralSectionProps {
  onEnquireOffer: () => void;
}

export function ReferralSection({ onEnquireOffer }: ReferralSectionProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const [senderName, setSenderName] = useState('');
  const [friendName, setFriendName] = useState('');
  const [copied, setCopied] = useState(false);
  const [campaignActive, setCampaignActive] = useState(false);
  const [referralSaved, setReferralSaved] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    void fetchSalonSettings().then((s) => setCampaignActive(s.referralCampaignActive));
  }, []);

  const demoCode = generateDemoReferralCode(senderName);
  const inviteMessage = buildReferralInviteMessage({
    brandName: SALON_CONFIG.fullBrandName,
    city: SALON_CONFIG.city,
    senderName,
    friendName,
    demoCode,
  });
  const shareUrl = buildReferralShareUrl(inviteMessage);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (modalOpen) {
      if (!dialog.open) {
        dialog.showModal();
      }
      document.body.style.overflow = 'hidden';
    } else {
      if (dialog.open) {
        dialog.close();
      }
      document.body.style.overflow = '';
    }

    return () => {
      document.body.style.overflow = '';
    };
  }, [modalOpen]);

  const handleCopyInvite = async () => {
    try {
      await navigator.clipboard.writeText(inviteMessage);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section
      id="referral"
      aria-labelledby="referral-heading"
      className="relative scroll-mt-20 overflow-hidden bg-[#070707] text-[#F2EDE4] border-y border-[#F2EDE4]/20"
    >
      {/* Cinematic salon photography background with measured contrast scrim */}
      <div className="absolute inset-0">
        <img
          src={GENERATED_IMAGES.colouring}
          alt="Moody editorial salon hair waves in espresso and champagne tones"
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover object-center grayscale-[18%] contrast-[1.08] brightness-[0.52]"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#070707]/90 via-[#070707]/68 to-[#070707]/84"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#070707] via-transparent to-[#070707]/72"
        />
      </div>

      <div className="relative z-10 mx-auto max-w-[1440px] px-6 py-24 md:py-36 lg:px-10">
        <div className="text-center">
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#B8924A]">
            Proposed Offer · Pending Approval
          </p>
          <h2
            id="referral-heading"
            className="mt-4 font-display text-[clamp(2.8rem,6.6vw,5.6rem)] font-bold uppercase leading-[0.9] tracking-[-0.02em] text-[#F2EDE4]"
          >
            Good Style Is Better Shared.
          </h2>
          <p className="mt-5 font-display text-xl sm:text-2xl font-medium uppercase tracking-[0.06em] text-[#E6DFD3]">
            Refer a Friend &amp; Get 10% Off.
          </p>
        </div>

        {/* Twin Minimal Promotional Cards */}
        <div className="mt-14 md:mt-20 grid grid-cols-1 gap-6 md:grid-cols-2 lg:gap-10">
          {/* Card 1: Obsidian / Brass */}
          <article className="group flex flex-col justify-between border border-[#B8924A]/50 bg-[#0B0B0B]/84 p-8 sm:p-10 md:p-12 backdrop-blur-sm transition-transform duration-300 ease-out hover:-translate-y-1">
            <div className="flex items-center justify-between gap-4">
              <h3 className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold uppercase leading-[1.04] tracking-[0.02em] text-[#F2EDE4]">
                You Get
                <br />
                10% Off
              </h3>
              <span className="shrink-0 font-display text-[clamp(3.8rem,7.2vw,6.2rem)] font-bold leading-none text-[#B8924A] tabular-nums transition-transform duration-300 group-hover:scale-105">
                10%
              </span>
            </div>

            <p className="mt-8 border-t border-[#F2EDE4]/15 pt-6 text-sm leading-relaxed text-[#CFC8BC]">
              On your next visit after your friend completes their first appointment.
            </p>
          </article>

          {/* Card 2: Bone Paper Contrast */}
          <article className="group flex flex-col justify-between border border-[#F2EDE4] bg-[#F2EDE4] p-8 sm:p-10 md:p-12 text-[#0F0F0F] transition-transform duration-300 ease-out hover:-translate-y-1">
            <div className="flex items-center justify-between gap-4">
              <h3 className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold uppercase leading-[1.04] tracking-[0.02em] text-[#0F0F0F]">
                Your Friend
                <br />
                Gets 10% Off
              </h3>
              <span className="shrink-0 font-display text-[clamp(3.8rem,7.2vw,6.2rem)] font-bold leading-none text-[#0F0F0F] tabular-nums transition-transform duration-300 group-hover:scale-105">
                10%
              </span>
            </div>

            <p className="mt-8 border-t border-[#0F0F0F]/15 pt-6 text-sm leading-relaxed text-[#3D3934]">
              On their first visit to Aura Salon once the campaign launches.
            </p>
          </article>
        </div>

        {/* Single Centered CTA & Minimal Campaign Status Note */}
        <div className="mt-14 md:mt-16 flex flex-col items-center gap-5 text-center">
          <button
            type="button"
            onClick={() => {
              setCopied(false);
              setModalOpen(true);
            }}
            className="inline-flex items-center justify-center gap-2.5 bg-[#F2EDE4] px-10 py-4 text-xs font-bold uppercase tracking-[0.16em] text-[#070707] transition-colors duration-150 hover:bg-[#B8924A] whitespace-nowrap cursor-pointer"
          >
            <span>Refer a Friend</span>
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </button>

          <p className="text-xs text-[#9E978B]">
            Proposed promotional campaign — not active until approved by Aura Salon.
          </p>
        </div>
      </div>

      {/* Interactive Native Dialog: Proposed Referral Pass Preview */}
      <dialog
        ref={dialogRef}
        aria-labelledby="referral-dialog-title"
        onCancel={() => setModalOpen(false)}
        onClick={(event) => {
          if (event.target === dialogRef.current) {
            setModalOpen(false);
          }
        }}
        className="m-auto w-[min(92vw,600px)] max-h-[90vh] overflow-y-auto border border-[#B8924A]/60 bg-[#0F0F0F] p-0 text-[#F2EDE4] backdrop:bg-[#070707]/85 backdrop:backdrop-blur-sm"
      >
        <div className="p-6 md:p-9">
          <div className="flex items-start justify-between gap-4 border-b border-[#F2EDE4]/15 pb-5">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#B8924A]">
                Proposed Offer Preview · Not Yet Active
              </p>
              <h3
                id="referral-dialog-title"
                className="mt-1 font-display text-3xl font-bold uppercase text-[#F2EDE4]"
              >
                Refer a Friend Pass
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              aria-label="Close referral pass preview"
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center border border-[#F2EDE4]/30 text-[#F2EDE4] transition-colors hover:bg-[#F2EDE4] hover:text-[#070707] cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label
                htmlFor="referral-sender"
                className="block text-[11px] font-bold uppercase tracking-[0.14em] text-[#CFC8BC]"
              >
                Your Name (Optional)
              </label>
              <input
                id="referral-sender"
                type="text"
                value={senderName}
                onChange={(event) => setSenderName(event.target.value)}
                placeholder="e.g. Karthik"
                className="mt-2 w-full border-b border-[#F2EDE4]/30 bg-transparent px-0 py-2.5 text-sm text-[#F2EDE4] placeholder:text-[#706A60] focus:border-[#B8924A] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="referral-friend"
                className="block text-[11px] font-bold uppercase tracking-[0.14em] text-[#CFC8BC]"
              >
                Friend’s Name (Optional)
              </label>
              <input
                id="referral-friend"
                type="text"
                value={friendName}
                onChange={(event) => setFriendName(event.target.value)}
                placeholder="e.g. Vikram"
                className="mt-2 w-full border-b border-[#F2EDE4]/30 bg-transparent px-0 py-2.5 text-sm text-[#F2EDE4] placeholder:text-[#706A60] focus:border-[#B8924A] focus:outline-none"
              />
            </div>
          </div>

          <div className="mt-6 border border-[#F2EDE4]/18 bg-[#070707] p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="uppercase tracking-[0.14em] text-[#9E978B]">
                Sample Reference Code
              </span>
              <span
                data-testid="referral-demo-code"
                className="font-display text-lg font-bold tracking-[0.1em] text-[#B8924A] tabular-nums"
              >
                {demoCode}
              </span>
            </div>
            <pre className="mt-4 whitespace-pre-wrap border-t border-[#F2EDE4]/12 pt-4 font-sans text-xs leading-relaxed text-[#E6DFD3]">
              {inviteMessage}
            </pre>
          </div>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <a
              href={shareUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex flex-1 items-center justify-center gap-2 bg-[#F2EDE4] px-6 py-3.5 text-xs font-bold uppercase tracking-[0.14em] text-[#070707] transition-colors hover:bg-[#B8924A]"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              <span>Share Preview via WhatsApp</span>
            </a>
            <button
              type="button"
              onClick={handleCopyInvite}
              className="inline-flex items-center justify-center gap-2 border border-[#F2EDE4]/30 px-6 py-3.5 text-xs font-bold uppercase tracking-[0.14em] text-[#F2EDE4] transition-colors hover:bg-[#F2EDE4] hover:text-[#070707] cursor-pointer"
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

          {campaignActive && (
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#F2EDE4]/12 pt-4">
              <p className="text-[11px] text-[#CFC8BC]">
                {referralSaved
                  ? 'Referral saved for review.'
                  : 'Register this referral for approval.'}
              </p>
              <button
                type="button"
                disabled={referralSaved || !senderName.trim() || !friendName.trim()}
                onClick={async () => {
                  try {
                    await submitReferralRequest({
                      code: demoCode,
                      senderName,
                      friendName,
                    });
                    setReferralSaved(true);
                  } catch {
                    setReferralSaved(false);
                  }
                }}
                className="border border-[#B8924A]/60 px-4 py-2 text-[10px] font-bold uppercase tracking-[0.14em] text-[#B8924A] transition-colors hover:bg-[#B8924A] hover:text-[#070707] disabled:opacity-40 cursor-pointer"
              >
                {referralSaved ? 'Registered' : 'Save Referral'}
              </button>
            </div>
          )}

          <p className="mt-4 text-[11px] leading-relaxed text-[#8E877C]">
            {campaignActive
              ? 'Submitted referrals are verified and approved by Aura Salon before redemption.'
              : 'This interactive referral card is for demonstration only. Discounts cannot be redeemed until Aura Salon officially activates the campaign.'}
          </p>
        </div>
      </dialog>
    </section>
  );
}
