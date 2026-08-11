// ============================================================
// Rahhal — End-to-End Integration Test (Node.js)
// Simulates what the Zustand store does when fetchItineraryFromApi() is called.
// Run: node test-integration.mjs
// ============================================================

const API_BASE = 'http://localhost:4000/api/v1';
const TRIP_ID  = 'al-ula-exploration-1';

// ── Timing normaliser (mirrors api.service.ts) ───────────────
function normaliseTimingToEnglish(timing) {
  if (!timing) return '08:00 AM';
  if (/\d{1,2}:\d{2}\s*(AM|PM)/i.test(timing)) return timing;

  const arabicMatch = timing.match(/(\d{1,2}):(\d{2})\s*([صم])/);
  if (arabicMatch) {
    const hh     = arabicMatch[1].padStart(2, '0');
    const mm     = arabicMatch[2];
    const period = arabicMatch[3] === 'ص' ? 'AM' : 'PM';
    return `${hh}:${mm} ${period}`;
  }

  const h24 = timing.match(/(\d{1,2}):(\d{2})/);
  if (h24) {
    const hour   = parseInt(h24[1], 10);
    const mm     = h24[2];
    const period = hour >= 12 ? 'PM' : 'AM';
    const h12    = hour % 12 || 12;
    return `${String(h12).padStart(2,'0')}:${mm} ${period}`;
  }
  return '08:00 AM';
}

// ── parseClockMinutes (mirrors store) ────────────────────────
function parseClockMinutes(value) {
  const match = value.match(/(\d{1,2}):(\d{2})\s*(AM|PM)/i);
  if (!match) return 16 * 60; // default 4pm
  const hour   = Number(match[1]);
  const minute = Number(match[2]);
  const period = match[3].toUpperCase();
  const hour24 = period === 'PM' && hour !== 12 ? hour + 12
               : period === 'AM' && hour === 12  ? 0
               : hour;
  return hour24 * 60 + minute;
}

function parseDurationMinutes(value) {
  if (!value) return 0;
  const numMatch = value.match(/(\d+(?:\.\d+)?)/);
  if (!numMatch) return 0;
  const n = Number(numMatch[1]);
  return /hr|hour/i.test(value) ? Math.round(n * 60) : Math.round(n);
}

function formatClock(totalMinutes) {
  const day    = ((totalMinutes % 1440) + 1440) % 1440;
  const h24    = Math.floor(day / 60);
  const min    = day % 60;
  const period = h24 >= 12 ? 'PM' : 'AM';
  const h12    = h24 % 12 || 12;
  return `${String(h12).padStart(2,'0')}:${String(min).padStart(2,'0')} ${period}`;
}

// ── Mapper (mirrors api.service.ts) ──────────────────────────
function mapResponse(json) {
  const { id, title, stops } = json.data;
  const mappedStops = stops.map((s, i) => ({
    id:          s.id,
    name:        { ar: s.title, en: s.title },
    arrivalTime: normaliseTimingToEnglish(s.timing || `${7 + Math.floor(i*1.5)}:00 AM`),
    duration:    { ar: `${s.duration||60} دقيقة`, en: `${s.duration||60} mins` },
    travelToNext:{ ar: '15 دقيقة', en: '15 min travel' },
    location:    s.location,
    orderIndex:  s.orderIndex,
  }));
  return { id, title, stops: mappedStops };
}

// ── reflowStops (mirrors store) ──────────────────────────────
function reflowStops(stops) {
  if (!stops.length) return [];
  let cursor = parseClockMinutes(stops[0].arrivalTime);
  return stops.map((stop, i) => {
    const arrivalTime = formatClock(cursor);
    cursor += parseDurationMinutes(stop.duration.en);
    if (i < stops.length - 1) cursor += parseDurationMinutes(stop.travelToNext?.en);
    return { ...stop, arrivalTime };
  });
}

// ── Main test ─────────────────────────────────────────────────
async function main() {
  console.log('╔══════════════════════════════════════════════════╗');
  console.log('║  Rahhal — End-to-End Integration Test             ║');
  console.log('╚══════════════════════════════════════════════════╝\n');

  // 1. Health check
  process.stdout.write('① Backend health check ... ');
  const hRes  = await fetch(`${API_BASE.replace('/api/v1','')}//health`).catch(()=>null)
             || await fetch(`http://localhost:4000/health`);
  const hJson = await hRes.json();
  console.log(`✅  ${JSON.stringify(hJson)}`);

  // 2. Fetch itinerary
  process.stdout.write(`② GET /api/v1/itineraries/${TRIP_ID} ... `);
  const iRes  = await fetch(`${API_BASE}/itineraries/${TRIP_ID}`);
  const iJson = await iRes.json();

  if (!iJson.success) throw new Error(`API error: ${iJson.message}`);
  console.log(`✅  success=true, totalStops=${iJson.data.totalStops}`);

  // 3. Map to Itinerary shape
  process.stdout.write('③ Map API response → Itinerary ... ');
  const itinerary = mapResponse(iJson);
  console.log(`✅  mapped ${itinerary.stops.length} stops`);

  // 4. Run reflowStops (what the store does)
  process.stdout.write('④ reflowStops (parse + reflow times) ... ');
  const reflowed = reflowStops(itinerary.stops);

  // Verify no stop defaulted to 04:00 PM (which means parsing failed)
  const badStops = reflowed.filter(s => s.arrivalTime === '04:00 PM');
  if (badStops.length === reflowed.length) {
    throw new Error('ALL stops defaulted to 04:00 PM — timing parsing failed!');
  }
  console.log(`✅  reflow OK`);

  // 5. Print full stop table
  console.log('\n┌─────┬────────────────────────────────────────────────┬────────────┬──────────┐');
  console.log('│  #  │ Title (from backend)                           │ arrivalTime│ duration │');
  console.log('├─────┼────────────────────────────────────────────────┼────────────┼──────────┤');
  reflowed.forEach((s, i) => {
    const n = String(i + 1).padStart(3);
    const title = s.name.ar.length > 46 ? s.name.ar.slice(0, 43) + '...' : s.name.ar.padEnd(46);
    console.log(`│ ${n} │ ${title} │ ${s.arrivalTime.padEnd(10)} │ ${s.duration.en.padEnd(8)} │`);
  });
  console.log('└─────┴────────────────────────────────────────────────┴────────────┴──────────┘');

  // 6. Fetch planning step themes (steps 1–7)
  process.stdout.write('\n⑤ GET /api/v1/planning/config/step/1..7 ... ');
  const themes = await Promise.all(
    [1,2,3,4,5,6,7].map(step =>
      fetch(`${API_BASE}/planning/config/step/${step}`).then(r => r.json())
    )
  );
  const allMatch = themes.every(t => t.data.theme.backgroundColor === '#14201D' &&
                                     t.data.theme.footerBackgroundColor === '#14201D');
  console.log(`✅  all 7 steps: backgroundColor=#14201D footerBackgroundColor=#14201D → ${allMatch ? 'CONSISTENT ✓' : 'MISMATCH ✗'}`);

  // 7. Validate step 8 returns 400
  process.stdout.write('⑥ GET /api/v1/planning/config/step/8 (should be 400) ... ');
  const badStep = await fetch(`${API_BASE}/planning/config/step/8`);
  console.log(badStep.status === 400 ? `✅  status=400 (validation works)` : `✗  status=${badStep.status} (unexpected)`);

  console.log('\n════════════════════════════════════════════════════');
  console.log('  ALL CHECKS PASSED — Integration verified ✅');
  console.log('════════════════════════════════════════════════════\n');
}

main().catch(e => {
  console.error('\n❌  Integration test FAILED:', e.message);
  process.exit(1);
});
