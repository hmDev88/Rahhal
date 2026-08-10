// ============================================================
// RAHHAL | رحّال — Bilingual Mock Data
// ============================================================

import type {
  Stop, Itinerary, FeaturedCity,
  SmartBellEvent, AdaptEvent, TravelPace, UserPreferences,
} from '../types';

// ---- Stops ----

export const STOPS_DIRIYAH: Stop[] = [
  {
    id: 'diriyah-1',
    name:     { ar: 'حي الطريف التاريخي', en: 'At-Turaif Historical District' },
    category: { ar: 'تراث وثقافة', en: 'Heritage & Culture' },
    description: {
      ar: 'أول موقع سعودي مدرج على قائمة التراث العالمي لليونسكو. مهد الدولة السعودية الأولى وموطن آل سعود.',
      en: 'Saudi Arabia\'s first UNESCO World Heritage Site — the birthplace of the first Saudi state and home of Al Saud dynasty.'
    },
    arrivalTime:  '04:00 PM',
    duration:     { ar: '١.٥ ساعة', en: '1.5 hrs' },
    travelToNext: { ar: '١٠ دقائق سيرًا', en: '10 min walk' },
    cost:         { ar: '٥٠ ر.س', en: 'SAR 50' },
    image: 'https://images.unsplash.com/photo-1586724237569-f3d0c1dee8c6?auto=format&fit=crop&q=80&w=800',
    reason: {
      ar: 'يتوافق مع هدفك في الثقافة والتراث — وهو أهم موقع تاريخي في الرياض',
      en: 'Perfectly matches your Culture & Heritage goal — the most significant historical site in Riyadh'
    },
    openHours: { ar: '٩ص–١٠م', en: '9 AM–10 PM' },
    isVerified: true,
  },
  {
    id: 'diriyah-2',
    name:     { ar: 'مقهى ومحمصة كفة المحلية', en: 'Cofa Local Roastery & Cafe' },
    category: { ar: 'تجربة محلية', en: 'Local Experience' },
    description: {
      ar: 'محمصة قهوة سعودية مختصة بأجواء نجدية دافئة في قلب الدرعية، تجمع بين الموروث المحلي والذوق المعاصر.',
      en: 'Specialty Saudi coffee roastery with warm Najdi ambiance in the heart of Diriyah — blending local heritage with contemporary taste.'
    },
    arrivalTime:  '05:45 PM',
    duration:     { ar: '٤٥ دقيقة', en: '45 min' },
    travelToNext: { ar: '٥ دقائق سيارة', en: '5 min drive' },
    cost:         { ar: '٣٥ ر.س', en: 'SAR 35' },
    image: 'https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&q=80&w=800',
    reason: {
      ar: 'تكمّل زيارتك التراثية بتجربة محلية أصيلة — القهوة السعودية المختصة في أجواء نجدية',
      en: 'Complements your heritage visit with an authentic local experience — specialty Saudi coffee in Najdi surroundings'
    },
    openHours: { ar: '٧ص–١١م', en: '7 AM–11 PM' },
    isVerified: true,
  },
  {
    id: 'diriyah-3',
    name:     { ar: 'مطل البجيري', en: 'Bujairi Terrace' },
    category: { ar: 'مطاعم وإطلالات', en: 'Dining & Views' },
    description: {
      ar: 'منطقة ترفيهية راقية تضم أفضل المطاعم في الرياض، مع إطلالة مباشرة على حي الطريف التاريخي المضاء ليلاً.',
      en: 'Premium dining destination with the best restaurants in Riyadh, featuring direct nighttime views of the illuminated At-Turaif district.'
    },
    arrivalTime:  '06:45 PM',
    duration:     { ar: '٢ ساعة', en: '2 hrs' },
    travelToNext: { ar: '٨ دقائق سيارة', en: '8 min drive' },
    cost:         { ar: '١٢٠ ر.س', en: 'SAR 120' },
    image: 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&q=80&w=800',
    reason: {
      ar: 'أفضل ختام لليوم — عشاء راقٍ مع إطلالة مباشرة على الطريف مضاءً',
      en: 'Perfect way to end the day — premium dinner with a direct lit view of At-Turaif'
    },
    openHours: { ar: '١٢ظ–١ص', en: '12 PM–1 AM' },
    isVerified: true,
  },
  {
    id: 'diriyah-4',
    name:     { ar: 'ممشى وادي حنيفة', en: 'Wadi Hanifah Scenic Walk' },
    category: { ar: 'طبيعة وإطلالة', en: 'Nature & Scenic View' },
    description: {
      ar: 'ممشى هادئ على امتداد الوادي يمنح الرحلة استراحة مفتوحة وإطلالة طبيعية قريبة من الدرعية.',
      en: 'A calm valley-side walk that adds an open-air break and a natural view close to Diriyah.'
    },
    arrivalTime:  '08:55 PM',
    duration:     { ar: '٤٥ دقيقة', en: '45 min' },
    travelToNext: { ar: '١٢ دقيقة سيارة', en: '12 min drive' },
    cost:         { ar: 'مجاني', en: 'Free' },
    image: 'https://images.unsplash.com/photo-1500534314209-a25ddb2bd429?auto=format&fit=crop&q=80&w=800',
    reason: {
      ar: 'يوازن المسار بين التراث والطبيعة، ويمنحك محطة هادئة بإطلالة مناسبة بعد العشاء.',
      en: 'Balances heritage with nature, giving the route a quiet scenic pause after dinner.'
    },
    openHours: { ar: 'مفتوح', en: 'Open' },
    isVerified: true,
  },
  {
    id: 'diriyah-5',
    name:     { ar: 'ساحة سمحان التراثية', en: 'Samhan Heritage Square' },
    category: { ar: 'جلسات تراثية', en: 'Heritage Seating' },
    description: {
      ar: 'ساحة ذات طابع نجدي وجلسات خارجية مناسبة للراحة والتصوير ومتابعة أجواء الدرعية المسائية.',
      en: 'A Najdi-style square with outdoor seating, good for resting, photos, and Diriyah evening ambience.'
    },
    arrivalTime:  '09:52 PM',
    duration:     { ar: 'ساعة', en: '1 hr' },
    travelToNext: { ar: '١٠ دقائق سيارة', en: '10 min drive' },
    cost:         { ar: '٢٥ ر.س', en: 'SAR 25' },
    image: 'https://images.unsplash.com/photo-1523906834658-6e24ef2386f9?auto=format&fit=crop&q=80&w=800',
    reason: {
      ar: 'تضيف محطة جلوس عملية ومناسبة للمجموعات بدون الابتعاد عن روح المسار التراثي.',
      en: 'Adds a practical group-friendly seating stop while staying close to the heritage route.'
    },
    openHours: { ar: '٤م-١٢ص', en: '4 PM-12 AM' },
    isVerified: true,
  },
  {
    id: 'diriyah-6',
    name:     { ar: 'ركن القهوة السعودية', en: 'Saudi Coffee Corner' },
    category: { ar: 'قهوة سعودية', en: 'Saudi Coffee' },
    description: {
      ar: 'محطة ختامية خفيفة للقهوة السعودية والتمر في أجواء دافئة قبل إنهاء اليوم.',
      en: 'A light final stop for Saudi coffee and dates in a warm setting before ending the day.'
    },
    arrivalTime:  '11:02 PM',
    duration:     { ar: '٤٥ دقيقة', en: '45 min' },
    travelToNext: { ar: '١٢ دقيقة سيارة', en: '12 min drive' },
    cost:         { ar: '٤٥ ر.س', en: 'SAR 45' },
    image: 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&q=80&w=800',
    reason: {
      ar: 'ختام محلي مناسب لهدف الرحلة ويمنحك نهاية هادئة وسهلة المشاركة مع الفريق أو العائلة.',
      en: 'A local finish that matches the trip goal and gives the route a calm, shareable ending.'
    },
    openHours: { ar: '٧ص-١٢ص', en: '7 AM-12 AM' },
    isVerified: true,
  },
  {
    id: 'diriyah-7',
    name:     { ar: 'مركز فنون الدرعية', en: 'Diriyah Arts Center' },
    category: { ar: 'فنون وثقافة', en: 'Arts & Culture' },
    description: {
      ar: 'مساحة ثقافية معاصرة تعرض أعمال فنانين سعوديين وتمنح المسار محطة داخلية مكيفة بين التجارب التراثية.',
      en: 'A contemporary cultural space showcasing Saudi artists and adding an air-conditioned indoor pause between heritage stops.'
    },
    arrivalTime:  '11:59 PM',
    duration:     { ar: '٥٠ دقيقة', en: '50 min' },
    travelToNext: { ar: '١٥ دقيقة سيارة', en: '15 min drive' },
    cost:         { ar: '٢٠ ر.س', en: 'SAR 20' },
    image: 'https://images.unsplash.com/photo-1577720580479-7d839d829c73?auto=format&fit=crop&q=80&w=800',
    reason: {
      ar: 'تضيف بعدا فنيا سعوديا للمسار وتناسب المسافرين الذين يريدون تجربة ثقافية هادئة ومكيفة.',
      en: 'Adds a Saudi arts layer to the route and suits travelers who want a calm, air-conditioned cultural experience.'
    },
    openHours: { ar: '٤م-١١م', en: '4 PM-11 PM' },
    isVerified: true,
  },
  {
    id: 'diriyah-8',
    name:     { ar: 'قصر المصمك', en: 'Al Masmak Palace' },
    category: { ar: 'معلم تاريخي', en: 'Historic Landmark' },
    description: {
      ar: 'قصر طيني بارز في وسط الرياض يربط قصة الدرعية ببدايات توحيد المملكة وسردها الوطني.',
      en: 'A landmark mud-brick fortress in central Riyadh connecting Diriyah heritage with the story of Saudi unification.'
    },
    arrivalTime:  '01:04 AM',
    duration:     { ar: 'ساعة', en: '1 hr' },
    travelToNext: { ar: '٨ دقائق سيارة', en: '8 min drive' },
    cost:         { ar: '٣٠ ر.س', en: 'SAR 30' },
    image: 'https://images.unsplash.com/photo-1558981285-6f0c94958bb6?auto=format&fit=crop&q=80&w=800',
    reason: {
      ar: 'يعزز الخط التاريخي للمسار بمحطة معروفة وسهلة الفهم ضمن هوية الرياض التراثية.',
      en: 'Strengthens the route narrative with a recognizable historic stop in Riyadh heritage.'
    },
    openHours: { ar: '٩ص-٩م', en: '9 AM-9 PM' },
    isVerified: true,
  },
  {
    id: 'diriyah-9',
    name:     { ar: 'المتحف الوطني السعودي', en: 'Saudi National Museum' },
    category: { ar: 'متحف وتراث', en: 'Museum & Heritage' },
    description: {
      ar: 'محطة متحفية شاملة تعرض تاريخ الجزيرة العربية وتمنح الرحلة سياقا أوسع بعد مواقع الدرعية.',
      en: 'A comprehensive museum stop presenting Arabian history and giving the Diriyah route a wider cultural context.'
    },
    arrivalTime:  '02:12 AM',
    duration:     { ar: 'ساعة ونصف', en: '1.5 hrs' },
    travelToNext: { ar: '١٨ دقيقة سيارة', en: '18 min drive' },
    cost:         { ar: '١٠ ر.س', en: 'SAR 10' },
    image: 'https://images.unsplash.com/photo-1565060169187-37d5e58c6f5a?auto=format&fit=crop&q=80&w=800',
    reason: {
      ar: 'مناسب لمحبي الثقافة لأنه يربط التجربة المحلية بتاريخ المملكة والجزيرة العربية.',
      en: 'Ideal for culture seekers because it connects the local experience with Saudi and Arabian history.'
    },
    openHours: { ar: '٩ص-٨م', en: '9 AM-8 PM' },
    isVerified: true,
  },
  {
    id: 'diriyah-10',
    name:     { ar: 'ممشى البوليفارد', en: 'Boulevard Promenade' },
    category: { ar: 'ترفيه ومشي', en: 'Entertainment Walk' },
    description: {
      ar: 'ممشى حيوي مناسب للمجموعات والشباب، يضيف محطة مفتوحة للتجول الخفيف والتصوير بعد التجارب الثقافية.',
      en: 'A lively group-friendly walk that adds a light open-air stop for strolling and photos after cultural visits.'
    },
    arrivalTime:  '03:58 AM',
    duration:     { ar: 'ساعة', en: '1 hr' },
    travelToNext: { ar: '١٠ دقائق سيارة', en: '10 min drive' },
    cost:         { ar: '٦٠ ر.س', en: 'SAR 60' },
    image: 'https://images.unsplash.com/photo-1519671482749-fd09be7ccebf?auto=format&fit=crop&q=80&w=800',
    reason: {
      ar: 'يوازن اليوم بمحطة اجتماعية مناسبة للمجموعات دون كسر طابع المسار السعودي.',
      en: 'Balances the day with a social group-friendly stop while keeping the Saudi city experience intact.'
    },
    openHours: { ar: '٤م-٢ص', en: '4 PM-2 AM' },
    isVerified: true,
  },
  {
    id: 'diriyah-11',
    name:     { ar: 'ممشى مركز الملك عبدالله المالي', en: 'KAFD Viewing Walk' },
    category: { ar: 'عمارة وإطلالة', en: 'Architecture & View' },
    description: {
      ar: 'مسار مشي منظم بين واجهات معمارية حديثة يضيف إطلالة حضرية قصيرة وسهلة قبل نهاية اليوم.',
      en: 'A structured walking route among modern architectural facades, adding a short urban-view pause before the day ends.'
    },
    arrivalTime:  '05:08 AM',
    duration:     { ar: '٤٥ دقيقة', en: '45 min' },
    travelToNext: { ar: '١٢ دقيقة سيارة', en: '12 min drive' },
    cost:         { ar: 'مجاني', en: 'Free' },
    image: 'https://images.unsplash.com/photo-1524231757912-21f4fe3a7200?auto=format&fit=crop&q=80&w=800',
    reason: {
      ar: 'يضيف زاوية معمارية وإطلالة هادئة تناسب من يريد محطة خفيفة قبل العودة.',
      en: 'Adds an architectural viewpoint and calm light stop for travelers winding down before returning.'
    },
    openHours: { ar: 'مفتوح', en: 'Open' },
    isFree: true,
    isVerified: true,
  },
  {
    id: 'diriyah-12',
    name:     { ar: 'مسك للفنون', en: 'Misk Art Institute' },
    category: { ar: 'فنون سعودية', en: 'Saudi Arts' },
    description: {
      ar: 'مساحة فنية سعودية مع معارض وبرامج إبداعية، تصلح كمحطة ختامية هادئة للمسار الثقافي الطويل.',
      en: 'A Saudi arts space with exhibitions and creative programming, suitable as a calm final stop for a longer cultural route.'
    },
    arrivalTime:  '06:05 AM',
    duration:     { ar: '٥٠ دقيقة', en: '50 min' },
    cost:         { ar: '٣٥ ر.س', en: 'SAR 35' },
    image: 'https://images.unsplash.com/photo-1594794312433-05a69a98b7a0?auto=format&fit=crop&q=80&w=800',
    reason: {
      ar: 'ينهي المسار بنبرة ثقافية معاصرة ويمنح الرحلة محطة أخيرة قابلة للمشاركة.',
      en: 'Closes the route with a contemporary Saudi cultural note and a shareable final stop.'
    },
    openHours: { ar: '١٠ص-٩م', en: '10 AM-9 PM' },
    isVerified: true,
  },
];

export const STOPS_ALULA: Stop[] = [
  {
    id: 'alula-1',
    name:     { ar: 'مدائن صالح — الحجر', en: 'Hegra (Mada\'in Saleh)' },
    category: { ar: 'تراث عالمي', en: 'World Heritage' },
    description: {
      ar: 'أول موقع سعودي مدرج على قائمة التراث العالمي — مدينة نبطية محفورة في الصخر تعود إلى القرن الأول الميلادي.',
      en: 'Saudi Arabia\'s first UNESCO World Heritage Site — a Nabataean city carved into rock dating back to the 1st century CE.'
    },
    arrivalTime:  '08:00 AM',
    duration:     { ar: '٣ ساعات', en: '3 hrs' },
    travelToNext: { ar: '٢٠ دقيقة سيارة', en: '20 min drive' },
    cost:         { ar: '٩٥ ر.س', en: 'SAR 95' },
    image: 'https://images.unsplash.com/photo-1738006996209-40401cbd3664?auto=format&fit=crop&q=85&w=1200',
    reason: {
      ar: 'يتوافق تماماً مع هدفك في التراث والثقافة — أحد أعظم المواقع الأثرية في شبه الجزيرة العربية',
      en: 'Perfectly aligned with your Heritage & Culture goal — one of the greatest archaeological sites in the Arabian Peninsula'
    },
    isVerified: true,
  },
  {
    id: 'alula-2',
    name:     { ar: 'جبل الفيل', en: 'Elephant Rock (Jabal Al-Fil)' },
    category: { ar: 'طبيعة وجيولوجيا', en: 'Nature & Geology' },
    description: {
      ar: 'صخرة ضخمة طبيعية يبلغ ارتفاعها ٥٢ متراً تشبه الفيل بشكل لافت، تحيط بها مطاعم راقية وإضاءة ليلية ساحرة.',
      en: 'A massive 52-meter natural sandstone formation resembling an elephant, surrounded by fine dining restaurants with magical evening lighting.'
    },
    arrivalTime:  '05:30 PM',
    duration:     { ar: '١.٥ ساعة', en: '1.5 hrs' },
    cost:         { ar: '٨٠ ر.س', en: 'SAR 80' },
    image: 'https://images.unsplash.com/photo-1766135657062-c297dee9a9fd?auto=format&fit=crop&q=85&w=1200',
    reason: {
      ar: 'ختام مثالي لليوم — طبيعة استثنائية وتجربة عشاء فريدة',
      en: 'Perfect day ending — exceptional nature and a unique dining experience'
    },
    isVerified: true,
  },
];

// ---- Itineraries ----

export const ITINERARY_DIRIYAH: Itinerary = {
  id:       'itin-diriyah',
  city:     { ar: 'الدرعية', en: 'Diriyah' },
  region:   { ar: 'الرياض', en: 'Riyadh' },
  goal:     'culture',
  totalDuration: { ar: '١٣ ساعة', en: '13 hours' },
  totalCost:     { ar: '٤٣٠ ر.س', en: 'SAR 430' },
  stops:    STOPS_DIRIYAH,
  generatedAt: new Date().toISOString(),
};

export const MAX_MOCK_STOP_COUNT = STOPS_DIRIYAH.length;

type MockItineraryPreferences = Pick<UserPreferences, 'pace' | 'hours'>;

const DEFAULT_AVAILABLE_HOURS = 5;

const PACE_DURATION_MULTIPLIERS: Record<TravelPace, number> = {
  relaxed:   1.2,
  balanced:  1,
  intensive: 0.6,
};

const PACE_MIN_STOP_MINUTES: Record<TravelPace, number> = {
  relaxed:   45,
  balanced:  35,
  intensive: 30,
};

function toArabicDigits(value: string): string {
  const digits = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
  return value.replace(/\d/g, (digit) => digits[Number(digit)]);
}

function parseDurationMinutes(value?: string): number {
  if (!value) return 0;
  const hourMatch = value.match(/(\d+(?:\.\d+)?)\s*(?:hr|hrs|hour|hours)/i);
  const minuteMatch = value.match(/(\d+(?:\.\d+)?)\s*(?:min|mins|minute|minutes)/i);
  if (hourMatch || minuteMatch) {
    const hours = hourMatch ? Number(hourMatch[1]) * 60 : 0;
    const minutes = minuteMatch ? Number(minuteMatch[1]) : 0;
    return Math.round(hours + minutes);
  }
  const numericMatch = value.match(/(\d+(?:\.\d+)?)/);
  if (!numericMatch) return 0;
  const amount = Number(numericMatch[1]);
  return /hr|hour/i.test(value) ? Math.round(amount * 60) : Math.round(amount);
}

function parseClockMinutes(value: string): number {
  const match = value.match(/(\d{1,2}):(\d{2})\s*(AM|PM)/i);
  if (!match) return 16 * 60;
  const hour = Number(match[1]);
  const minute = Number(match[2]);
  const period = match[3].toUpperCase();
  const hour24 = period === 'PM' && hour !== 12 ? hour + 12 : period === 'AM' && hour === 12 ? 0 : hour;
  return hour24 * 60 + minute;
}

function formatClock(totalMinutes: number): string {
  const dayMinutes = ((totalMinutes % 1440) + 1440) % 1440;
  const hour24 = Math.floor(dayMinutes / 60);
  const minute = dayMinutes % 60;
  const period = hour24 >= 12 ? 'PM' : 'AM';
  const hour12 = hour24 % 12 || 12;
  return `${String(hour12).padStart(2, '0')}:${String(minute).padStart(2, '0')} ${period}`;
}

function parseCostSar(value: string): number {
  const numericMatch = value.match(/SAR\s*(\d+)/i);
  return numericMatch ? Number(numericMatch[1]) : 0;
}

function formatMockTotalDuration(stops: Stop[]): Itinerary['totalDuration'] {
  const totalMinutes = stops.reduce((sum, stop, index) => {
    const travelMinutes = index < stops.length - 1
      ? parseDurationMinutes(stop.travelToNext?.en)
      : 0;
    return sum + parseDurationMinutes(stop.duration.en) + travelMinutes;
  }, 0);
  const hours = totalMinutes / 60;
  const label = Number.isInteger(hours) ? String(hours) : hours.toFixed(1);
  return {
    ar: `${toArabicDigits(label)} ساعات`,
    en: `${label} hours`,
  };
}

function formatMockTotalCost(stops: Stop[]): Itinerary['totalCost'] {
  const totalSar = stops.reduce((sum, stop) => sum + parseCostSar(stop.cost.en), 0);
  return {
    ar: `${toArabicDigits(String(totalSar))} ر.س`,
    en: `SAR ${totalSar}`,
  };
}

function formatDurationLabel(totalMinutes: number): Itinerary['totalDuration'] {
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;

  if (hours > 0 && minutes > 0) {
    const enHourLabel = hours === 1 ? 'hr' : 'hrs';
    const arHourLabel = hours === 1 ? 'ساعة' : `${toArabicDigits(String(hours))} ساعات`;
    return {
      ar: `${arHourLabel} و${toArabicDigits(String(minutes))} دقيقة`,
      en: `${hours} ${enHourLabel} ${minutes} min`,
    };
  }

  if (hours > 0) {
    return {
      ar: hours === 1 ? 'ساعة' : `${toArabicDigits(String(hours))} ساعات`,
      en: `${hours} ${hours === 1 ? 'hr' : 'hrs'}`,
    };
  }

  return {
    ar: `${toArabicDigits(String(totalMinutes))} دقيقة`,
    en: `${totalMinutes} min`,
  };
}

function roundToNearestFive(minutes: number): number {
  return Math.max(5, Math.round(minutes / 5) * 5);
}

function getAvailableMinutes(preferences: MockItineraryPreferences): number {
  const hours = typeof preferences.hours === 'number' && Number.isFinite(preferences.hours)
    ? preferences.hours
    : DEFAULT_AVAILABLE_HOURS;
  return Math.max(1, Math.round(hours * 60));
}

function getPacedDurationMinutes(stop: Stop, pace: TravelPace): number {
  const baseMinutes = parseDurationMinutes(stop.duration.en);
  const pacedMinutes = roundToNearestFive(baseMinutes * PACE_DURATION_MULTIPLIERS[pace]);
  return Math.max(PACE_MIN_STOP_MINUTES[pace], pacedMinutes);
}

function applyPaceToStop(stop: Stop, pace: TravelPace): Stop {
  const durationMinutes = getPacedDurationMinutes(stop, pace);
  return {
    ...stop,
    duration: formatDurationLabel(durationMinutes),
  };
}

function selectItineraryStops(preferences: MockItineraryPreferences): Stop[] {
  const availableMinutes = getAvailableMinutes(preferences);
  const candidateStops = STOPS_DIRIYAH.map((stop) => applyPaceToStop(stop, preferences.pace));
  const selectedStops: Stop[] = [];
  let usedMinutes = 0;

  for (const candidate of candidateStops) {
    const previousStop = selectedStops[selectedStops.length - 1];
    const travelMinutes = previousStop ? parseDurationMinutes(previousStop.travelToNext?.en) : 0;
    const requiredMinutes = travelMinutes + parseDurationMinutes(candidate.duration.en);

    if (usedMinutes + requiredMinutes <= availableMinutes) {
      selectedStops.push(candidate);
      usedMinutes += requiredMinutes;
    }
  }

  if (!selectedStops.length && candidateStops.length) {
    const firstStopDuration = Math.min(
      parseDurationMinutes(candidateStops[0].duration.en),
      availableMinutes
    );
    selectedStops.push({
      ...candidateStops[0],
      duration: formatDurationLabel(Math.max(30, firstStopDuration)),
    });
  }

  return selectedStops.map((stop, index) => (
    index === selectedStops.length - 1
      ? { ...stop, travelToNext: undefined }
      : stop
  ));
}

function reflowMockStops(stops: Stop[]): Stop[] {
  if (!stops.length) return [];
  let cursor = parseClockMinutes(stops[0].arrivalTime);
  return stops.map((stop, index) => {
    const arrivalTime = formatClock(cursor);
    cursor += parseDurationMinutes(stop.duration.en);
    if (index < stops.length - 1) {
      cursor += parseDurationMinutes(stop.travelToNext?.en);
    }
    return { ...stop, arrivalTime };
  });
}

export function createMockItinerary(preferences: MockItineraryPreferences): Itinerary {
  const stops = reflowMockStops(selectItineraryStops(preferences));

  return {
    ...ITINERARY_DIRIYAH,
    id: `${ITINERARY_DIRIYAH.id}-${preferences.pace}-${preferences.hours}h-${stops.length}`,
    totalDuration: formatMockTotalDuration(stops),
    totalCost: formatMockTotalCost(stops),
    stops,
    generatedAt: new Date().toISOString(),
  };
}

export function createMockItineraryForPace(pace: TravelPace, hours = DEFAULT_AVAILABLE_HOURS): Itinerary {
  return createMockItinerary({ pace, hours });
}

export const ITINERARY_ALULA: Itinerary = {
  id:       'itin-alula',
  city:     { ar: 'العُلا', en: 'AlUla' },
  region:   { ar: 'منطقة المدينة المنورة', en: 'Al Madinah Region' },
  goal:     'nature',
  totalDuration: { ar: '٦ ساعات', en: '6 hours' },
  totalCost:     { ar: '١٧٥ ر.س', en: 'SAR 175' },
  stops:    STOPS_ALULA,
  generatedAt: new Date().toISOString(),
};

// ---- Featured Cities ----

export const FEATURED_CITIES: FeaturedCity[] = [
  {
    id: 'diriyah',
    name:    { ar: 'الدرعية', en: 'Diriyah' },
    region:  { ar: 'الرياض', en: 'Riyadh' },
    tag:     { ar: 'تراث عالمي', en: 'World Heritage' },
    tagline: { ar: 'مهد الدولة السعودية', en: 'Cradle of the Saudi State' },
    image:   'https://images.unsplash.com/photo-1586724237569-f3d0c1dee8c6?auto=format&fit=crop&q=80&w=800',
    destinationCount: 12,
  },
  {
    id: 'alula',
    name:    { ar: 'العُلا', en: 'AlUla' },
    region:  { ar: 'منطقة المدينة المنورة', en: 'Al Madinah Region' },
    tag:     { ar: 'حجر وصحراء', en: 'Rock & Desert' },
    tagline: { ar: 'عجائب الطبيعة والتاريخ', en: 'Wonders of Nature & History' },
    image:   'https://images.unsplash.com/photo-1766135657062-c297dee9a9fd?auto=format&fit=crop&q=85&w=1200',
    destinationCount: 18,
  },
  {
    id: 'jeddah',
    name:    { ar: 'جدة التاريخية', en: 'Historic Jeddah' },
    region:  { ar: 'منطقة مكة المكرمة', en: 'Makkah Region' },
    tag:     { ar: 'بحر وأسواق', en: 'Sea & Souqs' },
    tagline: { ar: 'عروس البحر الأحمر', en: 'Bride of the Red Sea' },
    image:   'https://images.unsplash.com/photo-1568322445389-f64ac2515020?auto=format&fit=crop&q=80&w=800',
    destinationCount: 24,
  },
  {
    id: 'riyadh',
    name:    { ar: 'الرياض', en: 'Riyadh' },
    region:  { ar: 'منطقة الرياض', en: 'Riyadh Region' },
    tag:     { ar: 'مدينة التحولات', en: 'City of Transformation' },
    tagline: { ar: 'التقليد يلتقي الحداثة', en: 'Where Tradition Meets Modernity' },
    image:   'https://images.unsplash.com/photo-1564501049412-61c2a3083791?auto=format&fit=crop&q=80&w=800',
    destinationCount: 31,
  },
  {
    id: 'abha',
    name:    { ar: 'أبها', en: 'Abha' },
    region:  { ar: 'منطقة عسير', en: 'Aseer Region' },
    tag:     { ar: 'جبال وسحاب', en: 'Mountains & Mist' },
    tagline: { ar: 'مرتفعات عسير الخضراء', en: 'Green Aseer highlands' },
    image:   'https://images.unsplash.com/photo-1655911153461-d511211b6772?auto=format&fit=crop&q=85&w=1200',
    destinationCount: 16,
  },
  {
    id: 'red-sea',
    name:    { ar: 'البحر الأحمر', en: 'Red Sea' },
    region:  { ar: 'الساحل الغربي', en: 'Western Coast' },
    tag:     { ar: 'شعاب وجزر', en: 'Reefs & Islands' },
    tagline: { ar: 'عوالم بحرية سعودية', en: 'Saudi marine worlds' },
    image:   'https://images.unsplash.com/photo-1708649290066-5f617003b93f?auto=format&fit=crop&q=85&w=1200',
    destinationCount: 22,
  },
];

// ---- Smart Bell ----

export const MOCK_SMART_BELL: SmartBellEvent = {
  id:        'bell-1',
  title:     { ar: 'فرصة اكتشاف قريبة!', en: 'Nearby Discovery Opportunity!' },
  description: {
    ar: 'أنت على بُعد ٤ دقائق من معرض فني محلي يتوافق مع هدف رحلتك.',
    en: 'You are 4 minutes away from a local art gallery matching your trip goal.'
  },
  timeAvailable: { ar: '٤٧ دقيقة متبقية', en: '47 minutes available' },
  distance:      { ar: '٤ دقائق (٣٥٠ م)', en: '4 min walk (350 m)' },
  goalAlignment: {
    ar: 'يتوافق مع هدفك الثقافي ولا يؤثر على موعد محطتك التالية',
    en: 'Aligns with your cultural goal without delaying your next stop'
  },
  dismissed: false,
  accepted:  false,
  timestamp: Date.now(),
  spot: {
    id:       'smart-1',
    name:     { ar: 'معرض الأثينوم الفني', en: 'Athenum Art Space' },
    category: { ar: 'ثقافة وفنون', en: 'Culture & Arts' },
    description: {
      ar: 'معرض فني معاصر يعرض أعمال فنانين سعوديين ناشئين في مساحة صناعية مُعادة التأهيل.',
      en: 'Contemporary art gallery showcasing emerging Saudi artists in a beautifully repurposed industrial space.'
    },
    arrivalTime: 'الآن | Now',
    duration:    { ar: '٣٠ دقيقة', en: '30 min' },
    cost:        { ar: 'مجاني', en: 'Free' },
    image: 'https://images.unsplash.com/photo-1579783902614-a3fb3927b675?auto=format&fit=crop&q=80&w=800',
    reason: {
      ar: 'معرض مجاني يضيف قيمة ثقافية دون الإخلال بخطتك',
      en: 'Free gallery visit adding cultural value without disrupting your plan'
    },
    isFree: true,
  },
};

// ---- Dynamic Adapt Event ----

export const MOCK_ADAPT_EVENT: AdaptEvent = {
  id:             'adapt-1',
  disruptionType: 'traffic',
  trigger:        { ar: 'ازدحام مروري شديد', en: 'Heavy Traffic Detected' },
  description: {
    ar: 'الطريق المؤدي إلى مقهى كفة مغلق بسبب أعمال البنية التحتية. وجدنا بديلاً قريباً يحافظ على هدف رحلتك.',
    en: 'The road to Cofa Cafe is closed due to infrastructure works. We found a nearby alternative that preserves your trip goal.'
  },
  affectedStopId: 'diriyah-2',
  timeDelta:      { ar: '+٥ دقائق فقط', en: '+5 minutes only' },
  costDelta:      { ar: 'لا تغيير', en: 'No change' },
  distanceDelta:  { ar: '+١.٢ كم', en: '+1.2 km' },
  goalAlignment: {
    ar: 'يحافظ على هدفك في التجربة المحلية بنسبة ١٠٠٪',
    en: '100% aligned with your Local Experience goal'
  },
  alternative: {
    id:       'alt-1',
    name:     { ar: 'قهوة البيت الأبيض', en: 'White House Coffee' },
    category: { ar: 'تجربة محلية', en: 'Local Experience' },
    description: {
      ar: 'مقهى محلي أصيل بأجواء نجدية دافئة على بُعد ١٢ دقيقة فقط من موقعك الحالي.',
      en: 'An authentic local cafe with warm Najdi ambiance just 12 minutes from your current location.'
    },
    arrivalTime:  '05:50 PM',
    duration:     { ar: '٤٥ دقيقة', en: '45 min' },
    cost:         { ar: '٣٠ ر.س', en: 'SAR 30' },
    image: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&q=80&w=800',
    reason: {
      ar: 'بديل مثالي — أجواء نجدية متشابهة وسعر أقل',
      en: 'Perfect alternative — similar Najdi ambiance at a lower cost'
    },
    isVerified: true,
  },
};
