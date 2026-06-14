
export interface ProductImage {
  id: number;
  sourceLink: string;
  placement: string;
}

export interface TestimonialImage {
  id: number;
  sourceLink: string;
  caption: string;
}

export interface BackgroundImage {
  data: string;
  position: string;
  size: string;
  repeat: string;
}

export interface PricingCard {
  id: string;
  name: string;
  originalPrice: string;
  finalPrice: string;
  features: string[];
  buttonText: string;
  buttonUrl: string;
}

export interface BenefitItem {
  id: string;
  title: string;
  desc: string;
}

export interface TestimonialItem {
  id: string;
  name: string;
  image: string;
  text: string;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export interface FormData {
  framework: string;
  productType: string;
  objective: string;
  awareness: string;
  targetAngle: string;
  targetAngleCustom: string;
  productName: string;
  headline: string;
  subheadline: string;
  desc: string;
  priceNormal: string;
  pricePromo: string;
  ctaPreset: string;
  ctaText: string;
  metaPixelId: string;
  googleAnalyticsId: string;
  backgroundColor: 'Light' | 'Dark' | '';
  ctaUrl: string;
  ctaUrlWhatsappNumber?: string;
  ctaUrlWhatsappText?: string;
  ctaBgColor?: string;
  ctaTextColor?: string;
  heroMediaUrl: string;
  primaryColor: string;
  secondaryColor: string;
  
  logoUrl: string;
  fbPixelId: string;
  ttPixelId: string;
  themeName: string;
  designStyle: string;
  purpose: string;
  category: string;
  categoryCustom: string;
  productImageUrl?: string;
  posterImageUrl?: string;
  testimonialImageUrl?: string;
  frameworkMode?: string;
  
  // Highlight System
  highlightEnabled: boolean;
  highlightStyle: string;
  highlightColorTheme: string;
  highlightUsage: string;
  highlightDensity: string;
  highlightScope: string;
  
  // Animation System
  animationEnabled: boolean;
  animFade: boolean;
  animSlide: boolean;
  animStagger: boolean;
  animSpeed: string;
  animScale: boolean;
  animRotate: boolean;
  animEntrance: boolean;

  // Color Palette
  paletteEnabled: boolean;
  palettePrimary: string;
  paletteSecondary: string;
  paletteTertiary: string;
  paletteAccent: string;

  // Font Selection
  fontPrimary: string;
  fontSecondary: string;

  // Advanced Background System
  bgColorEnabled: boolean;
  bgPrimary: string;
  bgSecondary: string;
  bgTertiary: string;
  bgPrimaryRatio: number;
  bgSecondaryRatio: number;
  bgTertiaryRatio: number;

  // Repeatable sections
  pricings: PricingCard[];
  problems: BenefitItem[];
  benefits: BenefitItem[];
  bonuses: BenefitItem[];
  testimonials: TestimonialItem[];
  faqs: FaqItem[];
  testimonialsEnabled: boolean;
  faqsEnabled: boolean;
  pricingsEnabled: boolean;
  problemsEnabled: boolean;
  benefitsEnabled: boolean;
  bonusesEnabled: boolean;

  selectedBrains: string[];
  selectedTone: string;
  copywriterPersona?: string;

  productImages: ProductImage[];
  testimonialImages?: TestimonialImage[];
  backgroundImage?: BackgroundImage;

  // Custom Lead Form System
  leadFormEnabled?: boolean;
  leadFormTitle?: string;
  leadFormSubtitle?: string;
  leadFormButtonText?: string;
  leadFormSuccessMessage?: string;
  leadFormFields?: LeadFormField[];
  leadFormSubmitAction?: 'success_message' | 'whatsapp' | 'redirect';
  leadFormWhatsappNumber?: string;
  leadFormWhatsappTextPrefix?: string;
  leadFormRedirectUrl?: string;
}

export interface LeadFormField {
  id: string;
  label: string;
  placeholder: string;
  fieldKey: string;
  fieldType: 'text' | 'datetime' | 'email' | 'file' | 'number' | 'password' | 'url' | 'textarea' | 'select';
  options?: string[];
  showIn?: string[]; // e.g. ["profil", "registrasi", "network"]
  required: boolean;
}

export type TrustStatus = "neutral" | "success" | "warning" | "danger";

export interface TrustScoreResult {
  status: TrustStatus;
  message: string;
  detail: string;
  isSafe: boolean;
}

export interface ToastMessage {
  id: number;
  message: string;
  type: 'success' | 'error' | 'info' | 'warning';
}
