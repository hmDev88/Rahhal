import type { CandidatePlace, NormalizedPreferences, StructuredItineraryPlan } from '../../types/travel';
import { geminiResponseJsonSchema, GeminiPlanSchema } from '../../schemas/gemini.schema';
import { ApiError } from '../../utils/errors';

const GEMINI_ENDPOINT_BASE = 'https://generativelanguage.googleapis.com/v1beta/models';

export function hasGeminiConfig(): boolean {
  return Boolean(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY.trim());
}

export async function planWithGeminiStructuredOutput(
  preferences: NormalizedPreferences,
  candidatePlaces: CandidatePlace[],
  fetchImpl: typeof fetch = fetch,
): Promise<StructuredItineraryPlan> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    throw new ApiError(503, 'Gemini API key is not configured.', 'gemini_unavailable');
  }

  const model = resolveGeminiModel();
  const url = `${GEMINI_ENDPOINT_BASE}/${encodeURIComponent(model)}:generateContent`;
  const prompt = buildPrompt(preferences, candidatePlaces);

  const responseJson = await callGeminiWithStructuredSchema(url, apiKey, prompt, fetchImpl);
  const text = extractGeminiText(responseJson);
  const rawJson = parseJsonText(text);
  return GeminiPlanSchema.parse(rawJson);
}

async function callGeminiWithStructuredSchema(
  url: string,
  apiKey: string,
  prompt: string,
  fetchImpl: typeof fetch,
): Promise<unknown> {
  const body = {
    contents: [{ role: 'user', parts: [{ text: prompt }] }],
    generationConfig: {
      temperature: 0.25,
      responseMimeType: 'application/json',
      responseSchema: geminiResponseJsonSchema,
    },
  };

  const response = await fetchImpl(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-goog-api-key': apiKey,
    },
    body: JSON.stringify(body),
  });

  if (response.ok) {
    return response.json();
  }

  throw new ApiError(502, `Gemini structured output request failed: ${response.status} ${await response.text()}`, 'gemini_failure');
}

function resolveGeminiModel(): string {
  const configured = process.env.GEMINI_MODEL?.trim() || 'gemini-flash-latest';
  return configured.replace(/^models\//, '');
}

function buildPrompt(preferences: NormalizedPreferences, candidatePlaces: CandidatePlace[]): string {
  const candidates = candidatePlaces.map((place) => ({
    id: place.id,
    nameAr: place.nameAr,
    nameEn: place.nameEn,
    category: place.category,
    city: place.city,
    region: place.region,
    estimatedCost: place.estimatedCost,
    visitDurationMinutes: place.visitDurationMinutes,
    openingHours: place.openingHours,
    accessibility: place.accessibility,
    score: place.score,
  }));

  return [
    'You are the RAHHAL structured Saudi travel planning engine.',
    'Return JSON only. Do not write prose outside the JSON object.',
    'You are the primary generator. You may use candidate place ids if provided.',
    'If candidate places are empty or insufficient, you MUST recommend real-world places that are known to exist in the requested city.',
    'Never fabricate place names, coordinates, opening hours, or image URLs.',
    'For any invented places, you MUST provide full details (placeNameAr, placeNameEn, category, latitude, longitude, openingHours, imageUrl) instead of placeId.',
    'The travel pace must control stop count: relaxed 2-3, balanced 4-5, intensive 6-8.',
    'Prefer a logical route, realistic arrival times, concise bilingual reasons, and total cost within budget.',
    '',
    `Traveler preferences: ${JSON.stringify(preferences)}`,
    `Candidate places: ${JSON.stringify(candidates)}`,
  ].join('\n');
}

function extractGeminiText(responseJson: any): string {
  const parts = responseJson?.candidates?.[0]?.content?.parts;
  const text = Array.isArray(parts)
    ? parts.map((part) => part.text ?? '').join('')
    : responseJson?.text ?? '';

  if (!text) {
    throw new ApiError(502, 'Gemini response did not include text content.', 'gemini_failure');
  }

  return text;
}

function parseJsonText(text: string): unknown {
  const cleaned = text
    .trim()
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/```$/i, '')
    .trim();

  try {
    return JSON.parse(cleaned);
  } catch (error) {
    throw new ApiError(502, 'Gemini returned malformed JSON text.', 'invalid_gemini_output', error);
  }
}
