export const SALON_CONFIG = {
  brandName: 'AURA',
  fullBrandName: 'Aura Salon',
  city: 'Kallakurichi',
  region: 'Tamil Nadu, India',
  /**
   * Configurable WhatsApp placeholder number (country code + digits, no '+' or spaces).
   * Replace with the verified salon WhatsApp number before production launch.
   */
  whatsappPlaceholderNumber: '910000000000',
  displayPhonePlaceholder: '+91 00000 00000',
  displayEmailPlaceholder: 'concierge@aurasalon-demo.example',
  addressPlaceholder: 'Central Road Area, Kallakurichi, Tamil Nadu 606202',
  hoursPlaceholder: [
    { days: 'Monday – Saturday', time: '10:00 AM – 8:30 PM' },
    { days: 'Sunday', time: '10:30 AM – 7:00 PM' },
  ],
  instagramHandlePlaceholder: '@aurasalon.demo',
  instagramUrlPlaceholder: 'https://instagram.com/',
  googleMapsSearchUrl:
    'https://www.google.com/maps/search/?api=1&query=Kallakurichi%2C+Tamil+Nadu%2C+India',
  isDemoContent: true,
} as const;

export const GENERATED_IMAGES = {
  hero: '/src/assets/images/hero_aura_salon_1798606082061.jpg',
  haircut: '/src/assets/images/service_haircut_styling_1798606082081.jpg',
  colouring: '/src/assets/images/service_hair_colouring_1798606082275.jpg',
  bridal: '/src/assets/images/service_bridal_makeup_1798606083599.jpg',
  grooming: '/src/assets/images/service_grooming_1798606084589.jpg',
  skincare: '/src/assets/images/service_skincare_spa_1798606083538.jpg',
} as const;
