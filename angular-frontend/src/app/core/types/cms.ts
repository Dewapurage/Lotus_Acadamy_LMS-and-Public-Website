export type ContentBlockType = 
  | 'hero'
  | 'promo_marquee'
  | 'stats'
  | 'language_cards'
  | 'heritage_chairman'
  | 'faculty'
  | 'cefr_diagnostic'
  | 'admission_reservation'
  | 'partners_accreditations'
  | 'testimonials'
  | 'custom_html';

export interface PageBlock {
  id: string;
  type: ContentBlockType;
  title: string;
  subtitle?: string;
  isVisible: boolean;
  order: number;
  data: Record<string, any>;
}

export interface SiteSettings {
  academyName: string;
  tagline: string;
  establishedYear: number;
  campusAddress: string;
  phone: string;
  email: string;
  whatsapp: string;
  facebookUrl: string;
  tiktokUrl?: string;
  youtubeUrl?: string;
  bursarAccountBoc: string;
  bursarAccountCombank: string;
  admissionFee: number;
  maintenanceMode: boolean;
  heroSlides?: HeroSlide[];
}

export interface HeroSlide {
  id: string;
  badge: string;
  title: string;
  subtitle: string;
  imageUrl: string;
  isVisible?: boolean;
  order?: number;
}

export interface GalleryItem {
  id: string;
  title: string;
  category: string;
  imageUrl: string;
  photos?: string[];
  description: string;
  date: string;
  isVisible?: boolean;
}

export interface AuditLogItem {
  id: string;
  userId: string;
  userName: string;
  role: string;
  action: string;
  entity: string;
  entityId: string;
  details: string;
  timestamp: string;
}
