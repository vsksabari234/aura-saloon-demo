import { useEffect, useRef, useState } from 'react';
import {
  AdvancedMarker,
  APIProvider,
  InfoWindow,
  Map as GoogleMap,
  useMapsLibrary,
} from '@vis.gl/react-google-maps';
import { ExternalLink, Instagram, MapPin, MessageCircle } from 'lucide-react';
import { SALON_CONFIG } from '../config/salon';
import { buildWhatsAppUrl } from '../utils/booking';

interface ResolvedLocation {
  lat: number;
  lng: number;
  formattedAddress: string;
}

interface KallakurichiMapInnerProps {
  onQuotaExceeded: () => void;
}

function KallakurichiMapInner({ onQuotaExceeded }: KallakurichiMapInnerProps) {
  const placesLib = useMapsLibrary('places');
  const [location, setLocation] = useState<ResolvedLocation | null>(null);
  const [lookupState, setLookupState] = useState<'loading' | 'ready' | 'error'>('loading');
  const [infoOpen, setInfoOpen] = useState(true);
  const hasFetchedRef = useRef(false);
  const onQuotaRef = useRef(onQuotaExceeded);
  onQuotaRef.current = onQuotaExceeded;

  useEffect(() => {
    if (!placesLib || hasFetchedRef.current) return;
    hasFetchedRef.current = true;
    let cancelled = false;

    const resolveCity = async () => {
      try {
        const result = await placesLib.Place.searchByText({
          textQuery: 'Kallakurichi, Tamil Nadu, India',
          fields: ['location', 'formattedAddress', 'displayName'],
          maxResultCount: 1,
        });

        if (cancelled) return;
        const firstPlace = result.places?.[0];
        if (firstPlace?.location) {
          setLocation({
            lat: firstPlace.location.lat(),
            lng: firstPlace.location.lng(),
            formattedAddress: firstPlace.formattedAddress || 'Kallakurichi, Tamil Nadu, India',
          });
          setLookupState('ready');
        } else {
          setLookupState('error');
        }
      } catch (err) {
        if (cancelled) return;
        const msg = String(err);
        if (msg.includes('RESOURCE_EXHAUSTED') || msg.includes('OVER_QUERY_LIMIT') || msg.includes('429')) {
          onQuotaRef.current();
        }
        setLookupState('error');
      }
    };

    void resolveCity();
    return () => {
      cancelled = true;
    };
  }, [placesLib]);

  if (lookupState === 'error') {
    return (
      <div className="flex h-full min-h-[380px] flex-col items-center justify-center bg-[#111111] p-8 text-center">
        <MapPin className="h-7 w-7 text-[#B8924A]" aria-hidden="true" />
        <h3 className="mt-4 font-display text-3xl font-bold uppercase text-[#F2EDE4]">
          {SALON_CONFIG.city}, {SALON_CONFIG.region}
        </h3>
        <p className="mt-2 max-w-sm text-sm text-[#A8A298]">
          Interactive map preview is unavailable right now. Open Kallakurichi directly in Google
          Maps for directions.
        </p>
        <a
          href={SALON_CONFIG.googleMapsSearchUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-6 inline-flex items-center gap-2 bg-[#F2EDE4] px-6 py-3 text-xs font-bold uppercase tracking-[0.12em] text-[#070707] transition-colors hover:bg-[#B8924A]"
        >
          <span>Open in Google Maps</span>
          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
      </div>
    );
  }

  if (lookupState === 'loading' || !location) {
    return (
      <div className="flex h-full min-h-[380px] flex-col items-center justify-center bg-[#111111] p-8 text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#A8A298]">
          Locating Kallakurichi, Tamil Nadu...
        </p>
      </div>
    );
  }

  return (
    <GoogleMap
      defaultCenter={{ lat: location.lat, lng: location.lng }}
      defaultZoom={14}
      mapId="DEMO_MAP_ID"
      internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
      gestureHandling="cooperative"
      disableDefaultUI={false}
      style={{ width: '100%', height: '100%', minHeight: '380px' }}
    >
      <AdvancedMarker
        position={{ lat: location.lat, lng: location.lng }}
        onClick={() => setInfoOpen(true)}
        title="Aura Salon (Demo Location) — Kallakurichi"
      />
      {infoOpen && (
        <InfoWindow
          position={{ lat: location.lat, lng: location.lng }}
          onCloseClick={() => setInfoOpen(false)}
        >
          <div className="p-1 text-[#0F0F0F]">
            <p className="font-semibold text-sm">Aura Salon</p>
            <p className="text-xs text-[#4A4640] mt-0.5">{location.formattedAddress}</p>
          </div>
        </InfoWindow>
      )}
    </GoogleMap>
  );
}

interface LocationSectionProps {
  onQuotaExceeded: () => void;
}

export function LocationSection({ onQuotaExceeded }: LocationSectionProps) {
  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined;
  const whatsappQuickUrl = buildWhatsAppUrl(
    SALON_CONFIG.whatsappPlaceholderNumber,
    `Hello ${SALON_CONFIG.fullBrandName} (${SALON_CONFIG.city}), I would like to enquire about salon services and availability.`
  );

  return (
    <section
      id="location"
      aria-labelledby="location-heading"
      className="bg-[#070707] text-[#F2EDE4] py-24 md:py-36"
    >
      <div className="mx-auto max-w-[1440px] px-6 lg:px-10">
        <div className="flex flex-col justify-between gap-6 pb-14 lg:flex-row lg:items-end">
          <div>
            <h2
              id="location-heading"
              className="font-display text-[clamp(2.6rem,5.4vw,4.5rem)] font-bold uppercase leading-[0.94] tracking-[-0.015em] text-[#F2EDE4]"
            >
              Visit {SALON_CONFIG.city}
            </h2>
            <span aria-hidden="true" className="mt-5 block h-px w-16 bg-[#B8924A]" />
          </div>
          <a
            href={SALON_CONFIG.googleMapsSearchUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex w-fit items-center gap-2 border-b border-[#F2EDE4]/40 pb-1 text-xs font-bold uppercase tracking-[0.14em] text-[#F2EDE4] transition-colors hover:border-[#B8924A] hover:text-[#B8924A] whitespace-nowrap"
          >
            <span>Open in Google Maps</span>
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>

        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-7 overflow-hidden border border-[#F2EDE4]/20 bg-[#111111] h-[400px] lg:h-full lg:min-h-[500px]">
            {apiKey ? (
              <APIProvider apiKey={apiKey} language="en" region="IN">
                <KallakurichiMapInner onQuotaExceeded={onQuotaExceeded} />
              </APIProvider>
            ) : (
              <div className="flex h-full flex-col items-center justify-center p-8 text-center">
                <MapPin className="h-7 w-7 text-[#B8924A]" aria-hidden="true" />
                <h3 className="mt-4 font-display text-3xl font-bold uppercase text-[#F2EDE4]">
                  {SALON_CONFIG.city}, {SALON_CONFIG.region}
                </h3>
                <p className="mt-2 max-w-sm text-sm text-[#A8A298]">
                  Google Maps API key is not configured yet. View Kallakurichi directly on Google
                  Maps.
                </p>
                <a
                  href={SALON_CONFIG.googleMapsSearchUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-6 inline-flex items-center gap-2 bg-[#F2EDE4] px-6 py-3 text-xs font-bold uppercase tracking-[0.12em] text-[#070707] transition-colors hover:bg-[#B8924A]"
                >
                  <span>Open in Google Maps</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>
            )}
          </div>

          <div className="lg:col-span-5 flex flex-col justify-between border-t border-[#F2EDE4]/20 lg:border-t-0 lg:border-l lg:border-[#F2EDE4]/20 pt-10 lg:pt-0 lg:pl-12">
            <dl className="divide-y divide-[#F2EDE4]/15 text-sm">
              <div className="pb-7">
                <dt className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#B8924A]">
                  Address
                </dt>
                <dd className="mt-2.5 leading-relaxed text-[#E6DFD3]">
                  {SALON_CONFIG.addressPlaceholder}
                </dd>
              </div>
              <div className="py-7">
                <dt className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#B8924A]">
                  Contact
                </dt>
                <dd className="mt-2.5 text-[#F2EDE4] font-semibold tabular-nums">
                  {SALON_CONFIG.displayPhonePlaceholder}
                </dd>
                <dd className="mt-1 text-[#A8A298]">{SALON_CONFIG.displayEmailPlaceholder}</dd>
              </div>
              <div className="py-7">
                <dt className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#B8924A]">
                  Hours
                </dt>
                <dd className="mt-2.5 space-y-2">
                  {SALON_CONFIG.hoursPlaceholder.map((entry) => (
                    <div
                      key={entry.days}
                      className="flex items-baseline justify-between gap-4 text-[#E6DFD3]"
                    >
                      <span>{entry.days}</span>
                      <span className="tabular-nums font-medium">{entry.time}</span>
                    </div>
                  ))}
                </dd>
              </div>
            </dl>

            <div className="mt-10 flex flex-col gap-3">
              <a
                href={whatsappQuickUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2.5 bg-[#F2EDE4] px-6 py-4 text-xs font-bold uppercase tracking-[0.14em] text-[#070707] transition-colors hover:bg-[#B8924A]"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                <span>WhatsApp</span>
              </a>
              <a
                href={SALON_CONFIG.instagramUrlPlaceholder}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2.5 border border-[#F2EDE4]/30 px-6 py-4 text-xs font-bold uppercase tracking-[0.14em] text-[#F2EDE4] transition-colors hover:bg-[#F2EDE4] hover:text-[#070707]"
              >
                <Instagram className="h-4 w-4" aria-hidden="true" />
                <span>Instagram</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
