// Gemini API client (Google Cloud Project: "Gemini Project Daniel", default model: gemini-2.5-flash)
// All API calls (including connection test) use @google/genai SDK or Authorization: Bearer header.
// NEVER uses ?key= URL query parameters.

import { LEVEL_MATH_CURRICULUM } from './math.js';

export const GEMINI_PROJECT_NAME = 'Gemini Project Daniel';
export const DEFAULT_GEMINI_MODEL = 'gemini-2.5-flash';

const STORAGE_KEY_API = 'mario_math_gemini_api_key';
const STORAGE_KEY_MODEL = 'mario_math_gemini_model';
const STORAGE_KEY_AI_STORIES = 'mario_math_ai_stories';

let cachedSdkModule = null;
let preferredTransport = null;

export function getGeminiSettings() {
  const apiKey = (localStorage.getItem(STORAGE_KEY_API) || '').trim();
  const model = (localStorage.getItem(STORAGE_KEY_MODEL) || DEFAULT_GEMINI_MODEL).trim() || DEFAULT_GEMINI_MODEL;
  const aiStories = localStorage.getItem(STORAGE_KEY_AI_STORIES) === 'true';
  return { apiKey, model, aiStories, projectName: GEMINI_PROJECT_NAME };
}

export function saveGeminiSettings({ apiKey, model, aiStories }) {
  if (typeof apiKey === 'string') {
    const cleanKey = apiKey.trim();
    if (cleanKey) {
      localStorage.setItem(STORAGE_KEY_API, cleanKey);
    } else {
      localStorage.removeItem(STORAGE_KEY_API);
    }
    preferredTransport = null;
  }
  if (typeof model === 'string') {
    const cleanModel = model.trim() || DEFAULT_GEMINI_MODEL;
    localStorage.setItem(STORAGE_KEY_MODEL, cleanModel);
  }
  if (typeof aiStories === 'boolean') {
    localStorage.setItem(STORAGE_KEY_AI_STORIES, String(aiStories));
  }
}

export function hasGeminiKey() {
  return getGeminiSettings().apiKey.length > 0;
}

async function loadGenAiSdk() {
  if (cachedSdkModule) return cachedSdkModule;
  cachedSdkModule = await import('https://esm.sh/@google/genai');
  return cachedSdkModule;
}

async function callViaSdk(apiKey, model, prompt, systemInstruction, jsonMode) {
  const sdk = await loadGenAiSdk();
  const GoogleGenAI = sdk.GoogleGenAI;
  if (!GoogleGenAI) throw new Error('Brak klasy GoogleGenAI w SDK @google/genai');

  // Keys starting with AQ. are Vertex AI Express / Google Cloud authorization keys
  const isAqKey = apiKey.startsWith('AQ.');
  const client = isAqKey
    ? new GoogleGenAI({ vertexai: true, apiKey })
    : new GoogleGenAI({ apiKey });

  const config = {
    temperature: jsonMode ? 0.7 : 0.6,
    maxOutputTokens: jsonMode ? 320 : 180
  };
  if (systemInstruction) {
    config.systemInstruction = systemInstruction;
  }
  if (jsonMode) {
    config.responseMimeType = 'application/json';
  }

  const response = await client.models.generateContent({
    model,
    contents: prompt,
    config
  });

  const text = (response?.text || '').trim();
  if (!text) throw new Error('Pusta odpowiedź z SDK @google/genai');
  return { text, transport: '@google/genai SDK' };
}

async function callViaBearerVertex(apiKey, model, prompt, systemInstruction, jsonMode) {
  const url = `https://aiplatform.googleapis.com/v1/publishers/google/models/${encodeURIComponent(model)}:generateContent`;
  const body = {
    contents: [{ role: 'user', parts: [{ text: prompt }] }],
    generationConfig: {
      temperature: jsonMode ? 0.7 : 0.6,
      maxOutputTokens: jsonMode ? 320 : 180,
      ...(jsonMode ? { responseMimeType: 'application/json' } : {})
    }
  };
  if (systemInstruction) {
    body.systemInstruction = { parts: [{ text: systemInstruction }] };
  }

  const res = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`
    },
    body: JSON.stringify(body)
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw new Error(`Vertex Bearer HTTP ${res.status}: ${errText.slice(0, 140)}`);
  }

  const data = await res.json();
  const text = data?.candidates?.[0]?.content?.parts?.map((p) => p.text || '').join('').trim();
  if (!text) throw new Error('Pusta odpowiedź z Vertex Bearer API');
  return { text, transport: 'Authorization: Bearer (Vertex AI)' };
}

async function callViaBearerOpenAiCompat(apiKey, model, prompt, systemInstruction, jsonMode) {
  const url = 'https://generativelanguage.googleapis.com/v1beta/openai/chat/completions';
  const messages = [];
  if (systemInstruction) {
    messages.push({ role: 'system', content: systemInstruction });
  }
  messages.push({ role: 'user', content: prompt });

  const body = {
    model,
    messages,
    temperature: jsonMode ? 0.7 : 0.6,
    max_tokens: jsonMode ? 320 : 180,
    ...(jsonMode ? { response_format: { type: 'json_object' } } : {})
  };

  const res = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`
    },
    body: JSON.stringify(body)
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw new Error(`Gemini Bearer HTTP ${res.status}: ${errText.slice(0, 140)}`);
  }

  const data = await res.json();
  const text = (data?.choices?.[0]?.message?.content || '').trim();
  if (!text) throw new Error('Pusta odpowiedź z Gemini Bearer API');
  return { text, transport: 'Authorization: Bearer (Gemini API)' };
}

async function callViaBearerDirect(apiKey, model, prompt, systemInstruction, jsonMode) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;
  const body = {
    contents: [{ role: 'user', parts: [{ text: prompt }] }],
    generationConfig: {
      temperature: jsonMode ? 0.7 : 0.6,
      maxOutputTokens: jsonMode ? 320 : 180,
      ...(jsonMode ? { responseMimeType: 'application/json' } : {})
    }
  };
  if (systemInstruction) {
    body.systemInstruction = { parts: [{ text: systemInstruction }] };
  }

  const res = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`
    },
    body: JSON.stringify(body)
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw new Error(`GenerativeLanguage Bearer HTTP ${res.status}: ${errText.slice(0, 140)}`);
  }

  const data = await res.json();
  const text = data?.candidates?.[0]?.content?.parts?.map((p) => p.text || '').join('').trim();
  if (!text) throw new Error('Pusta odpowiedź z GenerativeLanguage Bearer API');
  return { text, transport: 'Authorization: Bearer (Generative Language)' };
}

export async function callGemini(prompt, {
  apiKey: overrideKey,
  model: overrideModel,
  systemInstruction = '',
  jsonMode = false
} = {}) {
  const settings = getGeminiSettings();
  const apiKey = (overrideKey ?? settings.apiKey).trim();
  const model = (overrideModel ?? settings.model).trim() || DEFAULT_GEMINI_MODEL;

  if (!apiKey) {
    throw new Error('Brak klucza API Gemini. Wpisz klucz w Ustawieniach AI.');
  }

  const transports = [
    { id: 'sdk', fn: callViaSdk },
    { id: 'vertex-bearer', fn: callViaBearerVertex },
    { id: 'openai-bearer', fn: callViaBearerOpenAiCompat },
    { id: 'gl-bearer', fn: callViaBearerDirect }
  ];

  // Try previously successful transport first for low latency
  if (preferredTransport) {
    transports.sort((a, b) => (a.id === preferredTransport ? -1 : b.id === preferredTransport ? 1 : 0));
  }

  const errors = [];
  for (const t of transports) {
    try {
      const result = await t.fn(apiKey, model, prompt, systemInstruction, jsonMode);
      preferredTransport = t.id;
      return result;
    } catch (err) {
      errors.push(`${t.id}: ${err?.message || err}`);
    }
  }

  throw new Error(errors[0] || 'Nie udało się połączyć z Gemini API.');
}

export async function testGeminiConnection(apiKey, model = DEFAULT_GEMINI_MODEL) {
  const start = performance.now();
  preferredTransport = null;
  const result = await callGemini(
    'Odpowiedz krótko jednym zdaniem po polsku jako wesoły hydraulik Mario, że połączenie działa!',
    {
      apiKey,
      model,
      systemInstruction: 'Jesteś przyjaznym pomocnikiem w grze matematycznej dla 8-latka. Odpowiedz krótko (maks 12 słów).'
    }
  );
  const ms = Math.round(performance.now() - start);
  return {
    ok: true,
    reply: result.text,
    transport: result.transport,
    latencyMs: ms,
    model
  };
}

export async function getAiMathHint(puzzle) {
  const prompt = puzzle.story
    ? `Zadanie dla 8-latka: "${puzzle.story}" (działanie: ${puzzle.expression}). Podaj bardzo krótką, ciepłą podpowiedź po polsku (1-2 zdania), jak to policzyć krok po kroku. NIE podawaj końcowego wyniku (${puzzle.answer})!`
    : `Działanie dla 8-latka: ${puzzle.expression} = ?. Podaj bardzo krótką, prostą i zabawną podpowiedź po polsku (1-2 zdania), jak sprytnie to policzyć w pamięci. NIE podawaj gotowego wyniku (${puzzle.answer})!`;

  const result = await callGemini(prompt, {
    systemInstruction: 'Jesteś Profesorem Rurkiem, sympatycznym przewodnikiem po kanałach Mario. Pomagasz 8-letniemu dziecku zrozumieć matematykę bez podawania gotowej odpowiedzi.'
  });
  return result.text;
}

export async function generateAiStoryPuzzle(levelNumber) {
  const curr = LEVEL_MATH_CURRICULUM[Math.max(0, Math.min(LEVEL_MATH_CURRICULUM.length - 1, levelNumber - 1))];
  const prompt = `Stwórz JEDNĄ krótką, wesołą zagadkę matematyczną po polsku dla 8-latka w klimacie gry Super Mario (rury, kanały, złote monety, grzybki, gwiazdki).
Zakres trudności (Poziom ${levelNumber}): ${curr.badge}.
Zwróć wyłącznie czysty obiekt JSON bez markdown w formacie:
{
  "story": "Krótkie zadanie tekstowe (1-2 zdania, maks 110 znaków)",
  "expression": "np. 4 × 6",
  "answer": 24,
  "options": [20, 24, 26, 28],
  "hint": "Krótka podpowiedź bez podawania wyniku"
}
Wymagania:
- answer musi być dokładną liczbą całkowitą >= 0
- options musi mieć dokładnie 4 różne liczby całkowite >= 0, w tym answer
- dla dzielenia wynik musi być całkowity bez reszty`;

  const result = await callGemini(prompt, {
    systemInstruction: 'Zwracasz wyłącznie poprawny JSON z bezbłędną matematyką dla dzieci w wieku 8 lat.',
    jsonMode: true
  });

  // Extract JSON safely even if wrapped in code fences
  let raw = result.text.trim();
  const fenceMatch = raw.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fenceMatch) raw = fenceMatch[1].trim();
  const startIdx = raw.indexOf('{');
  const endIdx = raw.lastIndexOf('}');
  if (startIdx >= 0 && endIdx > startIdx) {
    raw = raw.slice(startIdx, endIdx + 1);
  }

  const parsed = JSON.parse(raw);
  const answer = Number(parsed.answer);
  if (!Number.isInteger(answer) || answer < 0) {
    throw new Error('Nieprawidłowa odpowiedź w zagadce AI');
  }

  const uniqueOpts = new Set([answer]);
  if (Array.isArray(parsed.options)) {
    for (const o of parsed.options) {
      const n = Number(o);
      if (Number.isInteger(n) && n >= 0) uniqueOpts.add(n);
      if (uniqueOpts.size >= 4) break;
    }
  }
  let delta = 1;
  while (uniqueOpts.size < 4) {
    uniqueOpts.add(answer + delta);
    if (uniqueOpts.size < 4 && answer - delta >= 0) uniqueOpts.add(answer - delta);
    delta++;
  }

  const options = Array.from(uniqueOpts).sort(() => Math.random() - 0.5);

  return {
    story: String(parsed.story || '').slice(0, 160),
    expression: String(parsed.expression || `${answer}`),
    question: `${String(parsed.expression || '?')} = ?`,
    answer,
    options,
    hint: String(parsed.hint || 'Przeczytaj uważnie treść zadania i policz powoli!'),
    visual: { type: 'none' },
    source: 'gemini'
  };
}

export async function getAiLevelPraise(levelName, score, firstTryCount, totalPuzzles) {
  const prompt = `Gracz (8-latek) właśnie ukończył poziom "${levelName}" w grze Super Mario Matematyka! Zdobył ${score} punktów i rozwiązał ${firstTryCount} z ${totalPuzzles} zagadek za pierwszym razem. Napisz krótką, mega entuzjastyczną pochwałę po polsku (1-2 zdania) z emoji.`;

  const result = await callGemini(prompt, {
    systemInstruction: 'Jesteś Profesorem Rurkiem z gry Super Mario Matematyka. Piszesz krótkie, motywujące pochwały dla 8-latka.'
  });
  return result.text;
}
