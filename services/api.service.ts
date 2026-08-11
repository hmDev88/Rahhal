// ============================================================
// RAHHAL | رحّال — Backend REST API Service
// ============================================================

import { Platform } from 'react-native';
import type { Stop, Itinerary } from '../types';

// Default to env or LAN IP (192.168.100.100) for physical Expo Go devices, with local fallback
const getBaseUrl = (): string => {
  if (process.env.EXPO_PUBLIC_API_URL) {
    return process.env.EXPO_PUBLIC_API_URL;
  }
  return 'http://192.168.100.100:4000/api/v1';
};

export const API_BASE_URL = getBaseUrl();

export interface ApiItineraryResponse {
  success: boolean;
  data: {
    id: string;
    title: string;
    totalStops: number;
    stops: Array<{
      id: string;
      orderIndex: number;
      title: string;
      description?: string;
      location: string;
      timing: string;
      duration?: number;
    }>;
  };
  message?: string;
}

export interface ApiPlanningStepConfigResponse {
  success: boolean;
  data: {
    step: number;
    totalSteps: number;
    theme: {
      backgroundColor: string;
      textureOpacity: number;
      footerBackgroundColor: string;
    };
  };
  message?: string;
}

const DEFAULT_UNSPLASH_IMAGES = [
  'https://images.unsplash.com/photo-1586724237569-f3d0c1dee8c6?q=80&w=800&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1547471080-7cc2caa01a7e?q=80&w=800&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?q=80&w=800&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1509316975850-ff9c5deb0cd9?q=80&w=800&auto=format&fit=crop',
];

/**
 * Normalise timing strings from backend to English AM/PM format
 * required by Zustand's parseClockMinutes (matches /\d{1,2}:\d{2}\s*(AM|PM)/i).
 * Handles:
 *   Arabic  : "07:00 ص"  → "07:00 AM"  |  "01:15 م" → "01:15 PM"
 *   24-hour : "13:30"    → "01:30 PM"
 *   Already English: "07:00 AM" → unchanged
 */
function normaliseTimingToEnglish(timing: string): string {
  if (!timing) return '08:00 AM';

  // Already English AM/PM
  if (/\d{1,2}:\d{2}\s*(AM|PM)/i.test(timing)) return timing;

  // Arabic ص (Sabah = Morning = AM) / م (Masa = Evening = PM)
  const arabicMatch = timing.match(/(\d{1,2}):(\d{2})\s*([صم])/);
  if (arabicMatch) {
    const hh = arabicMatch[1].padStart(2, '0');
    const mm = arabicMatch[2];
    const period = arabicMatch[3] === 'ص' ? 'AM' : 'PM';
    return `${hh}:${mm} ${period}`;
  }

  // 24-hour clock (HH:MM)
  const h24Match = timing.match(/(\d{1,2}):(\d{2})/);
  if (h24Match) {
    const hour = parseInt(h24Match[1], 10);
    const mm   = h24Match[2];
    const period = hour >= 12 ? 'PM' : 'AM';
    const hour12 = hour % 12 || 12;
    return `${String(hour12).padStart(2, '0')}:${mm} ${period}`;
  }

  return '08:00 AM'; // safe fallback
}

/**
 * Maps Backend API response to Frontend Itinerary object
 */
export function mapBackendResponseToItinerary(res: ApiItineraryResponse): Itinerary {
  const { id, title, stops } = res.data;

  const mappedStops: Stop[] = stops.map((s, index) => ({
    id: s.id,
    name: {
      ar: s.title,
      en: s.title,
    },
    category: {
      ar: 'محطة مسار',
      en: 'Itinerary Stop',
    },
    description: {
      ar: s.description || s.title,
      en: s.description || s.title,
    },
    arrivalTime: normaliseTimingToEnglish(s.timing || `${7 + Math.floor(index * 1.5)}:00 AM`),
    duration: {
      ar: `${s.duration || 60} دقيقة`,
      en: `${s.duration || 60} mins`,
    },
    travelToNext: {
      ar: '15 دقيقة تنقل',
      en: '15 min travel',
    },
    cost: {
      ar: 'مجاني',
      en: 'Free',
    },
    image: DEFAULT_UNSPLASH_IMAGES[index % DEFAULT_UNSPLASH_IMAGES.length],
    reason: {
      ar: 'محطة ممتازة تتوافق مع تفضيلات الرحلة المختارة',
      en: 'Great stop aligned with your itinerary preferences',
    },
    address: {
      ar: s.location,
      en: s.location,
    },
    isFree: true,
    isVerified: true,
  }));

  return {
    id,
    city: { ar: 'العلا', en: 'AlUla' },
    region: { ar: 'المدينة المنورة', en: 'Al Madinah' },
    goal: 'culture',
    totalDuration: {
      ar: `${stops.length * 1.5} ساعات`,
      en: `${stops.length * 1.5} hours`,
    },
    totalCost: { ar: 'مجاني', en: 'Free' },
    stops: mappedStops,
    generatedAt: new Date().toISOString(),
  };
}

/**
 * Fetch full uncapped itinerary by trip ID
 */
export async function fetchItineraryFromBackend(tripId: string = 'al-ula-exploration-1'): Promise<Itinerary> {
  const response = await fetch(`${API_BASE_URL}/itineraries/${tripId}`);
  if (!response.ok) {
    throw new Error(`API error: ${response.status} ${response.statusText}`);
  }
  const json: ApiItineraryResponse = await response.json();
  if (!json.success) {
    throw new Error(json.message || 'Failed to fetch itinerary from server');
  }
  return mapBackendResponseToItinerary(json);
}

/**
 * Fetch 7-step planning theme configuration
 */
export async function fetchPlanningStepConfigFromBackend(step: number): Promise<ApiPlanningStepConfigResponse['data']> {
  const response = await fetch(`${API_BASE_URL}/planning/config/step/${step}`);
  if (!response.ok) {
    throw new Error(`API error: ${response.status} ${response.statusText}`);
  }
  const json: ApiPlanningStepConfigResponse = await response.json();
  if (!json.success) {
    throw new Error(json.message || 'Failed to fetch planning config from server');
  }
  return json.data;
}

export interface ApiAlternativeStopResponse {
  success: boolean;
  data?: {
    originalStop: {
      id: string;
      orderIndex: number;
      title: string;
      description: string;
      location: string;
      timing: string;
      duration: number;
    };
    reason: string;
    alternativeStop: {
      id: string;
      title: string;
      description: string;
      location: string;
      timing: string;
      duration: number;
      purpose: string[];
    };
    samePurpose: boolean;
    additionalMinutes: number;
    scheduleImpact: 'minimal' | 'moderate' | 'high';
    message: string;
  };
  message?: string;
}

/**
 * Fetch Smart Alternative Stop from Backend API
 */
export async function fetchAlternativeStopFromBackend(
  itineraryId: string = 'al-ula-exploration-1',
  stopId: string,
  reason: string = 'traffic',
  purpose: string[] = ['coffee', 'view', 'quiet'],
  maxAdditionalMinutes: number = 15
): Promise<ApiAlternativeStopResponse['data']> {
  const response = await fetch(`${API_BASE_URL}/itineraries/${itineraryId}/alternative-stop`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      stopId,
      reason,
      purpose,
      currentTime: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      maxAdditionalMinutes,
    }),
  });

  if (!response.ok) {
    throw new Error(`API error: ${response.status} ${response.statusText}`);
  }

  const json: ApiAlternativeStopResponse = await response.json();
  if (!json.success || !json.data) {
    throw new Error(json.message || 'No alternative stop found');
  }

  return json.data;
}
