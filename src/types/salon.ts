export type ServiceCategory =
  | 'All'
  | 'Hair'
  | 'Colour'
  | 'Skin & Spa'
  | 'Bridal'
  | 'Grooming';

export interface SalonService {
  id: string;
  index: string;
  title: string;
  category: Exclude<ServiceCategory, 'All'>;
  shortDescription: string;
  fullDescription: string;
  demoPriceRange: string;
  duration: string;
  image?: string;
  imageAlt?: string;
  artworkVariant?: 'treatments';
  ritualSteps: string[];
  pricingItems: { label: string; demoPrice: string }[];
}

export type GalleryCategory = 'All' | 'Hair' | 'Bridal' | 'Grooming' | 'Interiors';

export interface GalleryWorkItem {
  id: string;
  title: string;
  category: Exclude<GalleryCategory, 'All'>;
  subtitle: string;
  image: string;
  imageAlt: string;
  imagePosition?: string;
  relatedServiceId: string;
  aspectClass: string;
  spanClass?: string;
}

export interface ExpertProfile {
  id: string;
  name: string;
  initials: string;
  role: string;
  speciality: string;
  experience: string;
  bio: string;
  relatedServiceId: string;
}

export interface BookingFormValues {
  customerName: string;
  phoneNumber: string;
  serviceId: string;
  stylistId: string;
  preferredDate: string;
  preferredTime: string;
  notes: string;
}

export interface BookingEnquiryRecord {
  id: string;
  customerName: string;
  phoneNumber: string;
  serviceId: string;
  serviceTitle: string;
  stylistName: string;
  preferredDate: string;
  preferredTime: string;
  notes: string;
  whatsappUrl: string;
  whatsappMessage: string;
  createdAt: string;
}

export interface ValidationErrors {
  customerName?: string;
  phoneNumber?: string;
  serviceId?: string;
  preferredDate?: string;
  preferredTime?: string;
}
