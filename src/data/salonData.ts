import { GENERATED_IMAGES } from '../config/salon';
import type {
  ExpertProfile,
  GalleryCategory,
  GalleryWorkItem,
  SalonService,
  ServiceCategory,
} from '../types/salon';

export const SERVICE_CATEGORIES: ServiceCategory[] = [
  'All',
  'Hair',
  'Colour',
  'Skin & Spa',
  'Bridal',
  'Grooming',
];

export const GALLERY_CATEGORIES: GalleryCategory[] = [
  'All',
  'Hair',
  'Bridal',
  'Grooming',
  'Interiors',
];

export const SALON_SERVICES: SalonService[] = [
  {
    id: 'haircut-styling',
    index: '01',
    title: 'Haircut & Styling',
    category: 'Hair',
    shortDescription:
      'Architectural cuts tailored to proportion, texture, and natural movement.',
    fullDescription:
      'Every cut begins with a calm one-on-one consultation examining natural growth patterns, face proportion, and lifestyle. Precision scissor and dry-detailing techniques create silhouettes that grow out effortlessly in Kallakurichi’s climate.',
    demoPriceRange: '₹450 – ₹1,400',
    duration: '45 – 75 min',
    image: GENERATED_IMAGES.haircut,
    imageAlt: 'Master stylist performing a precision layered haircut with matte gold shears',
    ritualSteps: [
      'Proportion & texture consultation',
      'Botanical scalp cleanse with warm towel finish',
      'Precision scissor cut & internal texturising',
      'Editorial blowout or natural wave styling',
    ],
    pricingItems: [
      { label: 'Classic Cut & Blow-dry', demoPrice: '₹650' },
      { label: 'Signature Layered Transformation', demoPrice: '₹1,200' },
      { label: 'Event Blowout & Waves', demoPrice: '₹950' },
      { label: 'Precision Men’s Haircut', demoPrice: '₹450' },
    ],
  },
  {
    id: 'hair-colouring',
    index: '02',
    title: 'Hair Colouring',
    category: 'Colour',
    shortDescription:
      'Luminous balayage, grey blending, and custom espresso tones.',
    fullDescription:
      'Our colour craft favours dimensional depth and mirror-like health over harsh flat shades. Using low-ammonia formulations and bond-protecting infusions, each blend is calibrated to complement warm South Indian undertones.',
    demoPriceRange: '₹1,800 – ₹6,500',
    duration: '90 – 180 min',
    image: GENERATED_IMAGES.colouring,
    imageAlt: 'Rich multidimensional espresso and champagne caramel balayage waves',
    ritualSteps: [
      'Undertone analysis & shade formulation',
      'Bond-building protective preparation',
      'Hand-painted placement or seamless global application',
      'Gloss toning seal & luminous silk finish',
    ],
    pricingItems: [
      { label: 'Root Touch-Up (Ammonia-Free)', demoPrice: '₹1,800' },
      { label: 'Global Espresso / Chestnut Gloss', demoPrice: '₹3,200' },
      { label: 'Custom Balayage / Foilayage', demoPrice: '₹5,800' },
      { label: 'Face-Framing Dimension', demoPrice: '₹2,600' },
    ],
  },
  {
    id: 'hair-treatments',
    index: '03',
    title: 'Hair Treatments',
    category: 'Hair',
    shortDescription:
      'Keratin smoothing, scalp detox, and deep lipid-repair rituals.',
    fullDescription:
      'Designed to revive dry, humidity-stressed, or chemically treated strands. From gentle formaldehyde-free smoothing rituals to warm oil scalp therapies, every treatment restores elasticity, softness, and calm shine.',
    demoPriceRange: '₹1,500 – ₹7,500',
    duration: '60 – 150 min',
    artworkVariant: 'treatments',
    ritualSteps: [
      'Close-up scalp and strand porosity check',
      'Purifying mineral wash & warm mist infusion',
      'Targeted bond-repair or keratin masque therapy',
      'Tension-release head, neck & shoulder massage',
    ],
    pricingItems: [
      { label: 'Signature Nourishing Hair Spa', demoPrice: '₹1,500' },
      { label: 'Scalp Detox & Cool Mist Ritual', demoPrice: '₹2,200' },
      { label: 'Deep Bond-Repair Therapy', demoPrice: '₹3,400' },
      { label: 'Keratin / Botoplex Smoothing', demoPrice: '₹6,800' },
    ],
  },
  {
    id: 'skin-care',
    index: '04',
    title: 'Skin Care',
    category: 'Skin & Spa',
    shortDescription:
      'Botanical facials, de-tan care, and deep hydration rituals.',
    fullDescription:
      'Conducted in a quiet, softly lit suite, our skin protocols blend clinical-grade actives with unhurried lymphatic massage. Tailored specifically for sun exposure, bridal prep, and sensitive skin barriers.',
    demoPriceRange: '₹1,200 – ₹4,200',
    duration: '50 – 90 min',
    image: GENERATED_IMAGES.skincare,
    imageAlt: 'Amber glass apothecary serum bottles and warm rolled ivory towels on dark basalt stone',
    ritualSteps: [
      'Skin barrier sensitivity evaluation',
      'Gentle enzyme polish & warm ivory towel compress',
      'Custom serum infusion & sculpting facial massage',
      'Soothing mineral masque & UV shield finish',
    ],
    pricingItems: [
      { label: 'Radiance De-Tan Clean-Up', demoPrice: '₹1,200' },
      { label: 'Botanical Hydration Facial', demoPrice: '₹2,400' },
      { label: 'Sculpting Glow Treatment', demoPrice: '₹3,600' },
      { label: 'Pre-Event Express Luminosity', demoPrice: '₹1,800' },
    ],
  },
  {
    id: 'bridal-makeup',
    index: '05',
    title: 'Bridal Makeup',
    category: 'Bridal',
    shortDescription:
      'South Indian muhurtham artistry, reception styling, and silk draping.',
    fullDescription:
      'Refined, camera-ready bridal styling that honours Kanchipuram heritage while feeling weightless and unmistakably like you. Includes private trial guidance, hair flower detailing, and calm morning-of coordination.',
    demoPriceRange: '₹12,000 – ₹28,000',
    duration: '150 – 240 min',
    image: GENERATED_IMAGES.bridal,
    imageAlt: 'Poised South Indian bride in ivory and antique gold Kanchipuram silk saree with luminous makeup',
    ritualSteps: [
      'Private lookbook & saree colour consultation',
      'Long-wear luminous skin prep for warm weather',
      'HD or Airbrush base & refined eye artistry',
      'Hair sculpting, jasmine setting & silk saree draping',
    ],
    pricingItems: [
      { label: 'Engagement / Reception Look', demoPrice: '₹12,500' },
      { label: 'Classic HD Muhurtham Bridal', demoPrice: '₹18,000' },
      { label: 'Signature Airbrush Bridal Suite', demoPrice: '₹24,000' },
      { label: 'Bridesmaid & Family Draping', demoPrice: '₹4,500' },
    ],
  },
  {
    id: 'grooming',
    index: '06',
    title: 'Grooming',
    category: 'Grooming',
    shortDescription:
      'Tailored taper fades, beard sculpting, and groom packages.',
    fullDescription:
      'Inspired by the quiet discipline of heritage parlours, our men’s studio pairs sharp clipper work and blade precision with eucalyptus hot towels, botanical oils, and understated elegance.',
    demoPriceRange: '₹350 – ₹6,500',
    duration: '30 – 90 min',
    image: GENERATED_IMAGES.grooming,
    imageAlt: 'South Asian gentleman receiving a sharp beard trim and tailored taper fade in a dark barbershop',
    ritualSteps: [
      'Hairline & beard geometry mapping',
      'Tailored taper fade or classic scissor cut',
      'Eucalyptus steam & hot-towel straight-razor finish',
      'Cooling cedarwood balm & matte texture styling',
    ],
    pricingItems: [
      { label: 'Signature Cut & Finish', demoPrice: '₹450' },
      { label: 'Beard Sculpt & Hot Towel Ritual', demoPrice: '₹350' },
      { label: 'Executive Cut, Beard & Clean-Up', demoPrice: '₹1,650' },
      { label: 'Groom Wedding Prep Package', demoPrice: '₹5,500' },
    ],
  },
];

export const GALLERY_WORKS: GalleryWorkItem[] = [
  {
    id: 'work-sanctuary',
    title: 'The Arched Styling Hall',
    category: 'Interiors',
    subtitle: 'Matte plaster, brushed brass arches, and warm evening acoustics',
    image: GENERATED_IMAGES.hero,
    imageAlt: 'Aura Salon interior featuring matte black walls and tall arched champagne gold mirrors',
    relatedServiceId: 'haircut-styling',
    aspectClass: 'aspect-[16/10]',
    spanClass: 'md:col-span-2',
  },
  {
    id: 'work-muhurtham',
    title: 'Ivory & Antique Gold Muhurtham',
    category: 'Bridal',
    subtitle: 'Luminous skin finish, fresh jasmine braid & temple jewellery framing',
    image: GENERATED_IMAGES.bridal,
    imageAlt: 'South Indian bridal makeup look with Kanchipuram ivory gold saree and jasmine hair styling',
    imagePosition: 'object-top',
    relatedServiceId: 'bridal-makeup',
    aspectClass: 'aspect-[4/3]',
  },
  {
    id: 'work-balayage',
    title: 'Espresso Champagne Dimension',
    category: 'Hair',
    subtitle: 'Hand-painted low-ammonia ribboning for high-gloss movement',
    image: GENERATED_IMAGES.colouring,
    imageAlt: 'Glossy espresso brown and champagne caramel balayage hair waves',
    relatedServiceId: 'hair-colouring',
    aspectClass: 'aspect-[4/3]',
  },
  {
    id: 'work-groom',
    title: 'Tailored Taper & Sculpted Beard',
    category: 'Grooming',
    subtitle: 'Clean hairline geometry paired with a warm-towel botanical finish',
    image: GENERATED_IMAGES.grooming,
    imageAlt: 'Close-up editorial men’s grooming with crisp fade and sculpted beard trim',
    imagePosition: 'object-top',
    relatedServiceId: 'grooming',
    aspectClass: 'aspect-[4/3]',
  },
  {
    id: 'work-cut',
    title: 'Dry-Detailed Layered Silhouette',
    category: 'Hair',
    subtitle: 'Precision matte-gold shear shaping for effortless natural fall',
    image: GENERATED_IMAGES.haircut,
    imageAlt: 'Master hairstylist detailing dark layered waves with matte gold shears',
    imagePosition: 'object-top',
    relatedServiceId: 'haircut-styling',
    aspectClass: 'aspect-[4/3]',
  },
  {
    id: 'work-ritual',
    title: 'Apothecary Skin & Scalp Suite',
    category: 'Interiors',
    subtitle: 'Warm ivory linens, honed basalt, and quiet botanical formulations',
    image: GENERATED_IMAGES.skincare,
    imageAlt: 'Minimalist salon skincare bottles and rolled ivory towels on dark stone',
    relatedServiceId: 'skin-care',
    aspectClass: 'aspect-[4/3]',
  },
];

export const EXPERT_PROFILES: ExpertProfile[] = [
  {
    id: 'exp-ananya',
    name: 'Ananya Sundaram',
    initials: 'AS',
    role: 'Creative Director',
    speciality: 'Precision Cutting & Editorial Colour',
    experience: '11 years experience',
    bio: 'Tailored dry cutting and dimensional espresso-to-champagne colour.',
    relatedServiceId: 'haircut-styling',
  },
  {
    id: 'exp-kavya',
    name: 'Kavya Rajendran',
    initials: 'KR',
    role: 'Lead Bridal Artist',
    speciality: 'Muhurtham Artistry & Silk Draping',
    experience: '9 years experience',
    bio: 'Luminous, long-wear South Indian bridal artistry for daylight and ceremonies.',
    relatedServiceId: 'bridal-makeup',
  },
  {
    id: 'exp-arjun',
    name: 'Arjun Dev',
    initials: 'AD',
    role: 'Master Barber',
    speciality: 'Tailored Fades & Beard Architecture',
    experience: '8 years experience',
    bio: 'Modern precision grooming, hot-towel rituals, and groom styling.',
    relatedServiceId: 'grooming',
  },
  {
    id: 'exp-meera',
    name: 'Meera Krishnan',
    initials: 'MK',
    role: 'Skin & Scalp Specialist',
    speciality: 'Scalp Therapy & Botanical Facials',
    experience: '7 years experience',
    bio: 'Restorative scalp care and barrier-safe botanical skin rituals.',
    relatedServiceId: 'skin-care',
  },
];
