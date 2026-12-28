export type LanguageCode = 'en' | 'my';
export type SourceLanguageOption = 'en' | 'my' | 'auto';
export type ToneMode = 'natural' | 'spoken' | 'formal' | 'literary';
export type ActiveView = 'translator' | 'dictionary' | 'phrasebook' | 'history';

export interface AlternativeTranslation {
  text: string;
  nuance: string;
}

export interface GrammarNote {
  term: string;
  meaning: string;
  note: string;
}

export interface ExampleSentence {
  source: string;
  target: string;
  romanization: string;
}

export interface TranslationResult {
  translation: string;
  romanization: string;
  detectedSource: LanguageCode;
  resolvedTarget: LanguageCode;
  tone: ToneMode;
  alternatives: AlternativeTranslation[];
  grammarNotes: GrammarNote[];
  examples: ExampleSentence[];
}

export interface HistoryItem {
  id: string;
  sourceText: string;
  sourceLang: LanguageCode;
  targetLang: LanguageCode;
  tone: ToneMode;
  result: TranslationResult;
  createdAt: number;
}

export type PhraseCategory = 'Greetings' | 'Work' | 'Travel' | 'Daily' | 'Custom';

export interface SavedPhrase {
  id: string;
  sourceText: string;
  translatedText: string;
  romanization: string;
  sourceLang: LanguageCode;
  targetLang: LanguageCode;
  tone: ToneMode;
  category: PhraseCategory;
  note: string;
  savedAt: number;
}
