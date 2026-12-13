export type CurrencyCode = 'USD' | 'GBP' | 'EUR' | 'PKR' | 'CAD' | 'AUD';

export interface CurrencyConfig {
  code: CurrencyCode;
  symbol: string;
  name: string;
  rateAgainstUSD: number;
}

export interface WebsiteListing {
  id: string;
  title: string;
  slug: string;
  category: string;
  shortDescription: string;
  fullDescription: string;
  priceUSD: number;
  pricePKR?: number;
  featured: boolean;
  published: boolean;
  thumbnail: string;
  screenshots: string[];
  liveDemoUrl: string;
  sourceCodeAvailable: boolean;
  sourceCodeUrl?: string;
  sourceCodeNotes?: string;
  sourceCodeFile?: string;
  customizationAvailable: boolean;
  techStack: string[];
  includedPages: string[];
  responsiveSpecs: string;
  whatYouReceive: string[];
  customizationServices: { title: string; priceUSD: number }[];
  demoType: 'ecommerce' | 'realestate' | 'fashion' | 'saas' | 'portfolio' | 'restaurant' | 'generic';
  createdAt: string;
  updatedAt: string;
}

export interface CustomInquiry {
  id: string;
  fullName: string;
  email: string;
  businessName: string;
  country: string;
  websiteType: string;
  requiredFeatures: string[];
  budgetRange: string;
  desiredCompletionDate: string;
  referenceUrl?: string;
  projectDescription: string;
  status: 'New' | 'In Review' | 'Quoted' | 'In Progress' | 'Completed' | 'Archived';
  adminNotes: string;
  customerUid?: string;
  createdAt: string;
}

export type OrderStatus = 'Pending' | 'In Progress' | 'Completed' | 'Cancelled';

export interface PurchaseOrder {
  orderNumber: string;
  websiteId: string;
  websiteTitle: string;
  amount: number;
  currency: string;
  customerName: string;
  customerEmail: string;
  customerPhone?: string;
  customerCountry: string;
  licenseType: string;
  preferredPaymentMethod: string;
  customizationAddons: string[];
  customerNotes?: string;
  orderStatus?: OrderStatus;
  paymentStatus: 'Pending Verification' | 'Verified & Paid' | 'Rejected';
  deliveryStatus: 'Preparing Package' | 'Delivered' | 'On Hold';
  deliveryPackageNotes?: string;
  downloadLink?: string;
  customerUid?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface CustomerProfile {
  uid: string;
  email: string;
  displayName: string;
  photoURL?: string;
  phone?: string;
  country?: string;
  createdAt: string;
  updatedAt: string;
}

export interface PublicSettings {
  businessEmail: string;
  whatsappNumber: string;
  whatsappEnabled: boolean;
  showStatistics: boolean;
  completedProjectsCount: number;
  socialLinks: {
    tiktok?: string;
    instagram?: string;
    facebook?: string;
    youtube?: string;
    github?: string;
    linkedin?: string;
    twitter?: string;
  };
}

export interface FAQItem {
  id: string;
  question: string;
  answer: string;
  category: string;
}

export type UserRole = 'owner' | 'member';

export interface TeamMember {
  id: string;
  email: string;
  name?: string;
  role: 'member';
  addedAt: string;
  addedBy: string;
}

export interface PublicTeamMember {
  id: string;
  name: string;
  role: string;
  workSummary?: string;
  imageUrl: string;
  order?: number;
  createdAt: string;
  updatedAt: string;
}

export interface NotificationSettings {
  notificationEmail: string;
  pushEnabled: boolean;
  emailAlertsEnabled: boolean;
  notifyOnOrders: boolean;
  notifyOnInquiries: boolean;
  notifyOnListings: boolean;
  updatedAt?: string;
}

export interface ActivityEvent {
  id: string;
  type: 'order' | 'inquiry' | 'listing' | 'faq' | 'category' | 'system';
  title: string;
  message: string;
  targetEmail: string;
  referenceId?: string;
  read: boolean;
  createdAt: string;
}

export interface PushSubscriptionRecord {
  id: string;
  email: string;
  endpoint: string;
  deviceLabel?: string;
  updatedAt: string;
}

export interface WebsiteNotificationItem {
  id: string;
  type: 'order' | 'inquiry' | 'listing' | 'account' | 'system';
  title: string;
  message: string;
  url?: string;
  targetView?: 'home' | 'marketplace' | 'orders' | 'admin';
  read: boolean;
  createdAt: string;
}

