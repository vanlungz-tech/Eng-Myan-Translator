import type { PhraseCategory, ToneMode } from '../types';

export interface StarterPhrase {
  text: string;
  myanmar: string;
  romanization: string;
  category: PhraseCategory;
  tone: ToneMode;
}

export const TONE_OPTIONS: Array<{
  id: ToneMode;
  label: string;
  myanmarLabel: string;
  description: string;
}> = [
  {
    id: 'natural',
    label: 'Natural',
    myanmarLabel: 'သဘာဝကျ',
    description: 'Clear, everyday phrasing for most situations.',
  },
  {
    id: 'spoken',
    label: 'Spoken',
    myanmarLabel: 'စကားပြော',
    description: 'Warm colloquial endings used in daily conversation.',
  },
  {
    id: 'formal',
    label: 'Formal',
    myanmarLabel: 'ရုံးသုံး',
    description: 'Polite register for business emails and official speech.',
  },
  {
    id: 'literary',
    label: 'Literary',
    myanmarLabel: 'စာပေသုံး',
    description: 'Standard written style for articles, essays, and reports.',
  },
];

export const PHRASE_CATEGORIES: PhraseCategory[] = [
  'Greetings',
  'Daily',
  'Work',
  'Travel',
  'Custom',
];

export const STARTER_PHRASES: StarterPhrase[] = [
  {
    text: 'How have you been lately?',
    myanmar: 'တလောက ဘယ်လိုနေလဲ။',
    romanization: 'ta-law-ka bae-lo nay-lae',
    category: 'Greetings',
    tone: 'spoken',
  },
  {
    text: 'Thank you so much for your help today.',
    myanmar: 'ဒီနေ့ ကူညီပေးတဲ့အတွက် ကျေးဇူးအများကြီးတင်ပါတယ်။',
    romanization: 'di-nay ku-nyi-pay-tae a-twet kyay-zu a-myar-gyi tin-bar-tae',
    category: 'Daily',
    tone: 'formal',
  },
  {
    text: 'Could you please send me the updated document by tomorrow morning?',
    myanmar: 'မနက်ဖြန်မနက်အရောက် ပြင်ဆင်ပြီးသား စာရွက်စာတမ်းကို ကျေးဇူးပြု၍ ပို့ပေးနိုင်မလားခင်ဗျာ။',
    romanization: 'ma-net-phyan ma-net a-yauk pyin-sin-pyi-thar sar-ywet-sar-dan go kyay-zu-pyu-ywae po-pay-naing-ma-lar khin-bya',
    category: 'Work',
    tone: 'formal',
  },
  {
    text: 'Where is the nearest bus stop?',
    myanmar: 'အနီးဆုံး ဘတ်စ်ကားမှတ်တိုင်က ဘယ်မှာလဲ။',
    romanization: 'a-ni-sone bus-kar hmat-taing ga bae-hma-lae',
    category: 'Travel',
    tone: 'spoken',
  },
  {
    text: 'It is nice to finally meet you in person.',
    myanmar: 'အခုလို လူချင်းတွေ့ဆုံရတာ ဝမ်းသာပါတယ်။',
    romanization: 'a-khu-lo lu-chin twae-sone-ya-tar wun-thar-bar-tae',
    category: 'Greetings',
    tone: 'natural',
  },
  {
    text: 'Take your time, there is no rush.',
    myanmar: 'အေးအေးဆေးဆေး လုပ်ပါ၊ မလောပါနဲ့။',
    romanization: 'ay-ay-say-say lote-bar, ma-law-bar-nae',
    category: 'Daily',
    tone: 'spoken',
  },
];
