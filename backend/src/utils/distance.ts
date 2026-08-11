export function distanceKm(a: { latitude: number; longitude: number }, b: { latitude: number; longitude: number }): number {
  const radiusKm = 6371;
  const dLat = toRad(b.latitude - a.latitude);
  const dLon = toRad(b.longitude - a.longitude);
  const lat1 = toRad(a.latitude);
  const lat2 = toRad(b.latitude);

  const h =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1) * Math.cos(lat2) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);

  return 2 * radiusKm * Math.asin(Math.sqrt(h));
}

export function estimateDriveMinutes(distance: number): number {
  if (distance <= 0.15) return 3;
  return Math.max(4, Math.round((distance / 28) * 60));
}

function toRad(value: number): number {
  return value * Math.PI / 180;
}
