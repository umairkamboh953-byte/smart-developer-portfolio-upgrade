import { WebsiteListing, PublicSettings, FAQItem, PublicTeamMember } from '../types';
import { safeFetchJson } from './api';
import { firestoreService } from './firestoreService';
import { auth } from '../firebase';
import {
  STORAGE_KEYS,
  INITIAL_PUBLIC_SETTINGS,
  INITIAL_LISTINGS,
  INITIAL_FAQS,
  INITIAL_CATEGORIES,
  INITIAL_PUBLIC_TEAM,
} from './initialData';

export {
  INITIAL_PUBLIC_SETTINGS,
  INITIAL_LISTINGS,
  INITIAL_FAQS,
  INITIAL_CATEGORIES,
  INITIAL_PUBLIC_TEAM,
};

// Helper to broadcast changes between tabs/components
export function notifyDataChanged() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('smart_developer_data_changed'));
  }
}

// Client Storage Service with Cloud Firestore sync + API & local cache fallback
export const storageService = {
  // Load public listings (Cloud Firestore first so all devices stay in sync)
  async getListings(): Promise<WebsiteListing[]> {
    try {
      const cloudListings = await firestoreService.getPublishedListings();
      if (cloudListings && cloudListings.length > 0) {
        localStorage.setItem(STORAGE_KEYS.LISTINGS, JSON.stringify(cloudListings));
        return cloudListings;
      }
    } catch (err) {
      console.warn('Firestore getListings fallback:', err);
    }

    // 2. Try Express API if available
    const res = await safeFetchJson<{ success: boolean; listings: WebsiteListing[] }>('/api/listings');
    if (res.ok && res.data?.listings && Array.isArray(res.data.listings) && res.data.listings.length > 0) {
      localStorage.setItem(STORAGE_KEYS.LISTINGS, JSON.stringify(res.data.listings));
      return res.data.listings;
    }

    // 3. Fall back to cached local storage
    const cached = localStorage.getItem(STORAGE_KEYS.LISTINGS);
    if (cached) {
      try {
        const parsed = JSON.parse(cached);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      } catch {
        // invalid cache
      }
    }

    // 4. Fall back to initial listings
    localStorage.setItem(STORAGE_KEYS.LISTINGS, JSON.stringify(INITIAL_LISTINGS));
    return INITIAL_LISTINGS;
  },

  // Load public settings (Cloud Firestore first)
  async getSettings(): Promise<PublicSettings> {
    try {
      const cloudSettings = await firestoreService.getPublicSettings();
      if (cloudSettings) {
        const merged = { ...INITIAL_PUBLIC_SETTINGS, ...cloudSettings };
        localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(merged));
        return merged;
      }
    } catch (err) {
      console.warn('Firestore getSettings fallback:', err);
    }

    const res = await safeFetchJson<{ success: boolean; settings: PublicSettings }>('/api/settings');
    if (res.ok && res.data?.settings) {
      const merged = { ...INITIAL_PUBLIC_SETTINGS, ...res.data.settings };
      localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(merged));
      return merged;
    }

    const cached = localStorage.getItem(STORAGE_KEYS.SETTINGS);
    if (cached) {
      try {
        const parsed = JSON.parse(cached);
        if (parsed && typeof parsed === 'object') {
          return { ...INITIAL_PUBLIC_SETTINGS, ...parsed };
        }
      } catch {
        // ignore
      }
    }

    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(INITIAL_PUBLIC_SETTINGS));
    return INITIAL_PUBLIC_SETTINGS;
  },

  // Load FAQs (Cloud Firestore first)
  async getFaqs(): Promise<FAQItem[]> {
    try {
      const cloudFaqs = await firestoreService.getFaqs();
      if (cloudFaqs && cloudFaqs.length > 0) {
        localStorage.setItem(STORAGE_KEYS.FAQS, JSON.stringify(cloudFaqs));
        return cloudFaqs;
      }
    } catch (err) {
      console.warn('Firestore getFaqs fallback:', err);
    }

    const res = await safeFetchJson<{ success: boolean; faqs: FAQItem[] }>('/api/faqs');
    if (res.ok && res.data?.faqs && Array.isArray(res.data.faqs) && res.data.faqs.length > 0) {
      localStorage.setItem(STORAGE_KEYS.FAQS, JSON.stringify(res.data.faqs));
      return res.data.faqs;
    }

    const cached = localStorage.getItem(STORAGE_KEYS.FAQS);
    if (cached) {
      try {
        const parsed = JSON.parse(cached);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      } catch {
        // ignore
      }
    }

    localStorage.setItem(STORAGE_KEYS.FAQS, JSON.stringify(INITIAL_FAQS));
    return INITIAL_FAQS;
  },

  // Load Categories (Cloud Firestore first)
  async getCategories(): Promise<string[]> {
    try {
      const cloudCats = await firestoreService.getCategories();
      if (cloudCats && cloudCats.length > 0) {
        localStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(cloudCats));
        return cloudCats;
      }
    } catch (err) {
      console.warn('Firestore getCategories fallback:', err);
    }

    const res = await safeFetchJson<{ success: boolean; categories: string[] }>('/api/categories');
    if (res.ok && res.data?.categories && Array.isArray(res.data.categories) && res.data.categories.length > 0) {
      localStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(res.data.categories));
      return res.data.categories;
    }

    const cached = localStorage.getItem(STORAGE_KEYS.CATEGORIES);
    if (cached) {
      try {
        const parsed = JSON.parse(cached);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      } catch {
        // ignore
      }
    }

    localStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(INITIAL_CATEGORIES));
    return INITIAL_CATEGORIES;
  },

  // Load Public Team Showcase (Cloud Firestore first)
  async getPublicTeam(): Promise<PublicTeamMember[]> {
    try {
      const cloudTeam = await firestoreService.getPublicTeam();
      if (cloudTeam && cloudTeam.length > 0) {
        localStorage.setItem(STORAGE_KEYS.PUBLIC_TEAM, JSON.stringify(cloudTeam));
        return cloudTeam;
      }
    } catch (err) {
      console.warn('Firestore getPublicTeam fallback:', err);
    }

    const cached = localStorage.getItem(STORAGE_KEYS.PUBLIC_TEAM);
    if (cached) {
      try {
        const parsed = JSON.parse(cached);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      } catch {
        // ignore
      }
    }

    localStorage.setItem(STORAGE_KEYS.PUBLIC_TEAM, JSON.stringify(INITIAL_PUBLIC_TEAM));
    return INITIAL_PUBLIC_TEAM;
  },

  // Save or Update Listing (Cloud Firestore primary + optional API sync + local cache)
  async saveListing(listing: Partial<WebsiteListing>, token?: string): Promise<WebsiteListing> {
    let savedListing: WebsiteListing | null = null;

    if (auth.currentUser) {
      savedListing = await firestoreService.saveListing(listing);
    }

    if (token) {
      const res = await safeFetchJson<{ success: boolean; listing: WebsiteListing; error?: string }>('/api/admin/listings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(savedListing || listing)
      });
      if (!savedListing && res.ok && res.data?.listing) {
        savedListing = res.data.listing;
      } else if (!savedListing && res.isJson && res.status >= 400 && res.status !== 404) {
        const err = res.data?.error || res.error || 'Server rejected listing save';
        throw new Error(err);
      }
    }

    if (!savedListing) {
      throw new Error('Please sign in with your authorized Google account to save listings to the cloud database.');
    }

    const currentListings = await this.getListings().catch(() => INITIAL_LISTINGS);
    const idx = currentListings.findIndex((l) => l.id === savedListing!.id);
    const updatedListings = idx !== -1
      ? currentListings.map((l, i) => (i === idx ? savedListing! : l))
      : [savedListing, ...currentListings];

    localStorage.setItem(STORAGE_KEYS.LISTINGS, JSON.stringify(updatedListings));
    notifyDataChanged();
    return savedListing;
  },

  // Delete Listing (Cloud Firestore primary + optional API sync)
  async deleteListing(id: string, token?: string): Promise<boolean> {
    if (auth.currentUser) {
      await firestoreService.deleteListing(id);
    }

    if (token) {
      await safeFetchJson(`/api/admin/listings/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      }).catch(() => {});
    }

    const cached = localStorage.getItem(STORAGE_KEYS.LISTINGS);
    if (cached) {
      try {
        const parsed = JSON.parse(cached) as WebsiteListing[];
        const filtered = parsed.filter((l) => l.id !== id);
        localStorage.setItem(STORAGE_KEYS.LISTINGS, JSON.stringify(filtered));
      } catch {
        // ignore
      }
    }
    notifyDataChanged();
    return true;
  }
};
