import dotenv from 'dotenv';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

const ALLOWED_TONES = new Set(['natural', 'spoken', 'formal', 'literary']);
const ALLOWED_LANGS = new Set(['en', 'my', 'auto']);

const TONE_INSTRUCTIONS: Record<string, string> = {
  natural:
    'Use clear, everyday natural phrasing that sounds completely authentic to a native speaker.',
  spoken:
    'Use colloquial spoken Burmese (စကားပြော) endings and phrasing (e.g., တယ်, မယ်, ဘူး, နော်, ပါ). Never use stiff literary particles when translating into Myanmar.',
  formal:
    'Use polite, respectful, and professional register appropriate for business emails, official announcements, or elders (e.g., ခင်ဗျာ / ရှင် / ကျေးဇူးပြု၍ / မင်္ဂလာပါ).',
  literary:
    'Use standard written/literary Burmese (စာအရေး) grammar and particles (e.g., သည်, မည်, ၏, ၍, ၌) suitable for articles, books, and formal essays.',
};

const FAST_TRANSLATION_SCHEMA = {
  type: 'object',
  properties: {
    translation: {
      type: 'string',
      description:
        'The primary accurate translation in the target language. Always output standard Myanmar Unicode (never Zawgyi) when translating to Myanmar.',
    },
    romanization: {
      type: 'string',
      description:
        'Concise English-letter phonetic pronunciation guide for the Myanmar text.',
    },
    detectedSource: {
      type: 'string',
      enum: ['en', 'my'],
      description: 'The detected language of the source text: "en" or "my".',
    },
  },
  required: ['translation', 'romanization', 'detectedSource'],
};

const DETAILS_SCHEMA = {
  type: 'object',
  properties: {
    alternatives: {
      type: 'array',
      description: '1 to 3 alternative natural phrasings with brief nuance descriptions.',
      items: {
        type: 'object',
        properties: {
          text: { type: 'string' },
          nuance: { type: 'string' },
        },
        required: ['text', 'nuance'],
      },
    },
    grammarNotes: {
      type: 'array',
      description:
        'Up to 3 concise notes explaining key words, idioms, polite particles, or spoken vs literary differences.',
      items: {
        type: 'object',
        properties: {
          term: { type: 'string' },
          meaning: { type: 'string' },
          note: { type: 'string' },
        },
        required: ['term', 'meaning', 'note'],
      },
    },
    examples: {
      type: 'array',
      description:
        'Up to 2 short practical example sentences illustrating the word or phrase in context.',
      items: {
        type: 'object',
        properties: {
          source: { type: 'string' },
          target: { type: 'string' },
          romanization: { type: 'string' },
        },
        required: ['source', 'target', 'romanization'],
      },
    },
  },
  required: ['alternatives', 'grammarNotes', 'examples'],
};

function getHttpStatus(err: unknown): number {
  if (typeof err === 'object' && err !== null) {
    const maybeStatus = (err as { status?: unknown }).status;
    if (typeof maybeStatus === 'number' && maybeStatus >= 400 && maybeStatus < 600) {
      return maybeStatus;
    }
  }
  return 500;
}

function getErrorMessage(err: unknown): string {
  const raw = err instanceof Error ? err.message : String(err);
  if (/API_KEY_INVALID|PERMISSION_DENIED/i.test(raw)) {
    return 'API key is missing or invalid. Please check your key in Settings > Secrets.';
  }
  if (/RESOURCE_EXHAUSTED|429/i.test(raw)) {
    return 'Rate limit reached. Please wait a moment and try again.';
  }
  return 'Translation service could not complete this request. Please try again.';
}

async function createApp() {
  const app = express();
  app.use(express.json({ limit: '128kb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.post('/api/translate', async (req, res) => {
    const body = req.body as {
      text?: unknown;
      sourceLang?: unknown;
      targetLang?: unknown;
      tone?: unknown;
    };

    const text = typeof body.text === 'string' ? body.text.trim() : '';
    const sourceLang =
      typeof body.sourceLang === 'string' && ALLOWED_LANGS.has(body.sourceLang)
        ? body.sourceLang
        : 'en';
    const targetLang =
      typeof body.targetLang === 'string' && (body.targetLang === 'en' || body.targetLang === 'my')
        ? body.targetLang
        : 'my';
    const tone =
      typeof body.tone === 'string' && ALLOWED_TONES.has(body.tone) ? body.tone : 'natural';

    if (!text) {
      res.status(400).json({ error: 'Please enter text to translate.' });
      return;
    }

    if (text.length > 5000) {
      res.status(400).json({ error: 'Text exceeds the 5,000-character limit.' });
      return;
    }

    if (!process.env.GEMINI_API_KEY) {
      res.status(503).json({
        error: 'Translation API key is not configured. Please check Settings > Secrets.',
      });
      return;
    }

    const directionLabel =
      sourceLang === 'auto'
        ? 'Auto-detect English or Myanmar. Translate Myanmar to English, or English to Myanmar.'
        : sourceLang === 'en' && targetLang === 'my'
          ? 'Translate English to Myanmar (Burmese).'
          : 'Translate Myanmar (Burmese) to English.';

    const systemInstruction = [
      'You are an expert bilingual English and Myanmar (Burmese) translator.',
      'Translate faithfully without omitting any detail, number, or phrase.',
      'Always output pure standard Myanmar Unicode (never Zawgyi, and never mix in characters from other scripts). Preserve line breaks and formatting.',
      directionLabel,
      `Tone: ${TONE_INSTRUCTIONS[tone]}`,
      'Also return a brief English-letter pronunciation guide for the Myanmar text.',
      'If input is Zawgyi, interpret it accurately and return Unicode.',
    ].join('\n');

    try {
      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        input: text,
        system_instruction: systemInstruction,
        generation_config: { thinking_level: 'minimal' },
        store: false,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: FAST_TRANSLATION_SCHEMA,
        },
      });

      const rawOutput = interaction.output_text?.trim();
      if (!rawOutput) {
        res.status(502).json({ error: 'No translation was returned. Please try again.' });
        return;
      }

      const parsed = JSON.parse(rawOutput) as {
        translation: string;
        romanization: string;
        detectedSource: 'en' | 'my';
      };

      const resolvedTarget =
        sourceLang === 'auto' ? (parsed.detectedSource === 'my' ? 'en' : 'my') : targetLang;

      res.json({
        translation: parsed.translation ?? '',
        romanization: parsed.romanization ?? '',
        detectedSource: parsed.detectedSource === 'my' ? 'my' : 'en',
        resolvedTarget,
        tone,
        alternatives: [],
        grammarNotes: [],
        examples: [],
      });
    } catch (err) {
      const status = getHttpStatus(err);
      res.status(status >= 400 && status < 600 ? status : 500).json({
        error: getErrorMessage(err),
      });
    }
  });

  app.post('/api/translate/details', async (req, res) => {
    const body = req.body as {
      text?: unknown;
      translation?: unknown;
      sourceLang?: unknown;
      targetLang?: unknown;
      tone?: unknown;
    };

    const text = typeof body.text === 'string' ? body.text.trim() : '';
    const translation = typeof body.translation === 'string' ? body.translation.trim() : '';
    const sourceLang = body.sourceLang === 'my' ? 'my' : 'en';
    const targetLang = body.targetLang === 'en' ? 'en' : 'my';
    const tone =
      typeof body.tone === 'string' && ALLOWED_TONES.has(body.tone) ? body.tone : 'natural';

    if (!text || !translation) {
      res.status(400).json({ error: 'Source text and translation are required.' });
      return;
    }

    if (!process.env.GEMINI_API_KEY) {
      res.status(503).json({
        error: 'Translation API key is not configured.',
      });
      return;
    }

    const systemInstruction = [
      'You are an expert English and Myanmar (Burmese) linguist.',
      'Always output pure standard Myanmar Unicode (never Zawgyi, and never mix in other scripts).',
      `Source language: ${sourceLang === 'my' ? 'Myanmar' : 'English'}. Target language: ${targetLang === 'my' ? 'Myanmar' : 'English'}. Tone: ${tone}.`,
      'Provide up to 3 alternative natural phrasings (in the target language), up to 3 concise vocabulary/grammar notes (explanations in English), and up to 2 short example sentences with pronunciation.',
      'Keep every explanation concise.',
    ].join('\n');

    try {
      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        input: `Source: ${text}\nPrimary translation: ${translation}`,
        system_instruction: systemInstruction,
        generation_config: { thinking_level: 'minimal' },
        store: false,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: DETAILS_SCHEMA,
        },
      });

      const rawOutput = interaction.output_text?.trim();
      if (!rawOutput) {
        res.status(502).json({ error: 'Could not load usage notes.' });
        return;
      }

      const parsed = JSON.parse(rawOutput) as {
        alternatives: Array<{ text: string; nuance: string }>;
        grammarNotes: Array<{ term: string; meaning: string; note: string }>;
        examples: Array<{ source: string; target: string; romanization: string }>;
      };

      res.json({
        alternatives: Array.isArray(parsed.alternatives) ? parsed.alternatives.slice(0, 3) : [],
        grammarNotes: Array.isArray(parsed.grammarNotes) ? parsed.grammarNotes.slice(0, 3) : [],
        examples: Array.isArray(parsed.examples) ? parsed.examples.slice(0, 2) : [],
      });
    } catch (err) {
      const status = getHttpStatus(err);
      res.status(status >= 400 && status < 600 ? status : 500).json({
        error: getErrorMessage(err),
      });
    }
  });

  if (isProduction) {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);

    app.use('*', async (req, res, next) => {
      try {
        const url = req.originalUrl;
        const templatePath = path.resolve(__dirname, 'index.html');
        let template = fs.readFileSync(templatePath, 'utf-8');
        template = await vite.transformIndexHtml(url, template);
        res.status(200).set({ 'Content-Type': 'text/html' }).end(template);
      } catch (e) {
        vite.ssrFixStacktrace(e as Error);
        next(e);
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Sarpay Translate running on http://localhost:${PORT}`);
  });
}

createApp();
