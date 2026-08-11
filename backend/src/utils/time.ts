export const DEFAULT_START_TIME = '16:00';

export function parseClockToMinutes(value: string): number {
  const trimmed = value.trim();
  const amPmMatch = trimmed.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
  if (amPmMatch) {
    const rawHour = Number(amPmMatch[1]);
    const minute = Number(amPmMatch[2]);
    const period = amPmMatch[3].toUpperCase();
    if (rawHour < 1 || rawHour > 12 || minute < 0 || minute > 59) return Number.NaN;
    const hour = period === 'PM' && rawHour !== 12
      ? rawHour + 12
      : period === 'AM' && rawHour === 12
        ? 0
        : rawHour;
    return hour * 60 + minute;
  }

  const h24Match = trimmed.match(/^(\d{1,2}):(\d{2})$/);
  if (h24Match) {
    const hour = Number(h24Match[1]);
    const minute = Number(h24Match[2]);
    if (hour < 0 || hour > 23 || minute < 0 || minute > 59) return Number.NaN;
    return hour * 60 + minute;
  }

  return Number.NaN;
}

export function formatClock24(totalMinutes: number): string {
  const dayMinutes = ((Math.round(totalMinutes) % 1440) + 1440) % 1440;
  const hour = Math.floor(dayMinutes / 60);
  const minute = dayMinutes % 60;
  return `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
}

export function formatClock12(totalMinutes: number): string {
  const dayMinutes = ((Math.round(totalMinutes) % 1440) + 1440) % 1440;
  const hour24 = Math.floor(dayMinutes / 60);
  const minute = dayMinutes % 60;
  const period = hour24 >= 12 ? 'PM' : 'AM';
  const hour12 = hour24 % 12 || 12;
  return `${String(hour12).padStart(2, '0')}:${String(minute).padStart(2, '0')} ${period}`;
}

export function minutesBetween(start: string, end: string): number {
  const startMinutes = parseClockToMinutes(start);
  const endMinutes = parseClockToMinutes(end);
  if (!Number.isFinite(startMinutes) || !Number.isFinite(endMinutes)) return Number.NaN;
  return endMinutes > startMinutes
    ? endMinutes - startMinutes
    : endMinutes + 1440 - startMinutes;
}

export function addMinutesToClock(start: string, minutes: number): string {
  const startMinutes = parseClockToMinutes(start);
  return formatClock24(startMinutes + minutes);
}

export function normalizeForwardClock(value: string, floorMinutes: number): number {
  let minutes = parseClockToMinutes(value);
  if (!Number.isFinite(minutes)) return Number.NaN;
  while (minutes + 120 < floorMinutes) {
    minutes += 1440;
  }
  return minutes;
}

export function toArabicDigits(value: string): string {
  const digits = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
  return value.replace(/\d/g, (digit) => digits[Number(digit)]);
}

export function formatDurationLabel(totalMinutes: number): { ar: string; en: string } {
  const minutes = Math.max(0, Math.round(totalMinutes));
  const hours = Math.floor(minutes / 60);
  const remainder = minutes % 60;

  if (hours > 0 && remainder > 0) {
    return {
      ar: `${toArabicDigits(String(hours))} ساعة و${toArabicDigits(String(remainder))} دقيقة`,
      en: `${hours} ${hours === 1 ? 'hr' : 'hrs'} ${remainder} min`,
    };
  }

  if (hours > 0) {
    return {
      ar: hours === 1 ? 'ساعة' : `${toArabicDigits(String(hours))} ساعات`,
      en: `${hours} ${hours === 1 ? 'hr' : 'hrs'}`,
    };
  }

  return {
    ar: `${toArabicDigits(String(minutes))} دقيقة`,
    en: `${minutes} min`,
  };
}

export function formatCostLabel(sar: number): { ar: string; en: string } {
  const rounded = Math.max(0, Math.round(sar));
  if (rounded === 0) return { ar: 'مجاني', en: 'Free' };
  return {
    ar: `${toArabicDigits(String(rounded))} ر.س`,
    en: `SAR ${rounded}`,
  };
}
