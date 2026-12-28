import type { LanguageCode, ToneMode } from '../types';

export type OfflineCategory =
  | 'Greetings'
  | 'Daily'
  | 'Travel'
  | 'Food & Drink'
  | 'Work & Study'
  | 'Shopping'
  | 'Health & Emergency'
  | 'Time & Numbers';

export interface OfflineEntry {
  id: string;
  en: string;
  my: string;
  romanization: string;
  category: OfflineCategory;
  tone: ToneMode;
  note?: string;
}

export const OFFLINE_CATEGORIES: OfflineCategory[] = [
  'Greetings',
  'Daily',
  'Travel',
  'Food & Drink',
  'Work & Study',
  'Shopping',
  'Health & Emergency',
  'Time & Numbers',
];

export const OFFLINE_DICTIONARY: OfflineEntry[] = [
  // Greetings
  { id: 'gr-1', en: 'Hello', my: 'မင်္ဂလာပါ', romanization: 'min-ga-la-ba', category: 'Greetings', tone: 'formal', note: 'Standard polite greeting for any time of day.' },
  { id: 'gr-2', en: 'Good morning', my: 'မင်္ဂလာနံနက်ခင်းပါ', romanization: 'min-ga-la na-net-khin ba', category: 'Greetings', tone: 'formal' },
  { id: 'gr-3', en: 'Good afternoon', my: 'မင်္ဂလာနေ့လယ်ခင်းပါ', romanization: 'min-ga-la nay-le-khin ba', category: 'Greetings', tone: 'formal' },
  { id: 'gr-4', en: 'Good evening', my: 'မင်္ဂလာညနေခင်းပါ', romanization: 'min-ga-la nya-nay-khin ba', category: 'Greetings', tone: 'formal' },
  { id: 'gr-5', en: 'Good night', my: 'ကောင်းသောညပါ', romanization: 'kaung-thaw nya ba', category: 'Greetings', tone: 'natural' },
  { id: 'gr-6', en: 'How are you?', my: 'နေကောင်းလား', romanization: 'nay-kaung-la', category: 'Greetings', tone: 'spoken' },
  { id: 'gr-7', en: 'I am fine', my: 'နေကောင်းပါတယ်', romanization: 'nay-kaung-ba-de', category: 'Greetings', tone: 'spoken' },
  { id: 'gr-8', en: 'Nice to meet you', my: 'တွေ့ရတာ ဝမ်းသာပါတယ်', romanization: 'twae-ya-da wun-tha-ba-de', category: 'Greetings', tone: 'formal' },
  { id: 'gr-9', en: 'What is your name?', my: 'နာမည် ဘယ်လိုခေါ်လဲ', romanization: 'na-me bae-lo khaw-le', category: 'Greetings', tone: 'spoken' },
  { id: 'gr-10', en: 'My name is...', my: 'ကျွန်တော့်နာမည်က ... ပါ', romanization: 'kya-naw na-me ga ... ba', category: 'Greetings', tone: 'spoken', note: 'Use ကျွန်မ (kya-ma) if female.' },
  { id: 'gr-11', en: 'See you later', my: 'နောက်မှတွေ့မယ်', romanization: 'nauk-hma twae-me', category: 'Greetings', tone: 'spoken' },
  { id: 'gr-12', en: 'See you tomorrow', my: 'မနက်ဖြန် တွေ့မယ်', romanization: 'ma-net-phyan twae-me', category: 'Greetings', tone: 'spoken' },
  { id: 'gr-13', en: 'Goodbye', my: 'သွားတော့မယ်နော်', romanization: 'thwa-daw-me naw', category: 'Greetings', tone: 'spoken', note: 'Literally "I will go now."' },
  { id: 'gr-14', en: 'Welcome', my: 'ကြိုဆိုပါတယ်', romanization: 'kyo-so-ba-de', category: 'Greetings', tone: 'formal' },
  { id: 'gr-15', en: 'Have you eaten?', my: 'ထမင်းစားပြီးပြီလား', romanization: 'hta-min sa-pyi-byi-la', category: 'Greetings', tone: 'spoken', note: 'A warm traditional everyday greeting.' },
  { id: 'gr-16', en: 'How have you been?', my: 'ဘယ်လိုနေလဲ', romanization: 'bae-lo nay-le', category: 'Greetings', tone: 'spoken' },
  { id: 'gr-17', en: 'Long time no see', my: 'မတွေ့တာကြာပြီ', romanization: 'ma-twae-da kya-byi', category: 'Greetings', tone: 'spoken' },
  { id: 'gr-18', en: 'Take care', my: 'ဂရုစိုက်ပါနော်', romanization: 'ga-yu-saik-ba naw', category: 'Greetings', tone: 'spoken' },

  // Daily
  { id: 'da-1', en: 'Thank you', my: 'ကျေးဇူးတင်ပါတယ်', romanization: 'kyay-zu tin-ba-de', category: 'Daily', tone: 'formal' },
  { id: 'da-2', en: 'Thank you very much', my: 'ကျေးဇူးအများကြီးတင်ပါတယ်', romanization: 'kyay-zu a-myar-gyi tin-ba-de', category: 'Daily', tone: 'formal' },
  { id: 'da-3', en: 'You are welcome', my: 'ရပါတယ်', romanization: 'ya-ba-de', category: 'Daily', tone: 'spoken' },
  { id: 'da-4', en: 'Please', my: 'ကျေးဇူးပြု၍', romanization: 'kyay-zu-pyu-ywae', category: 'Daily', tone: 'formal', note: 'In speech, adding ပါ (ba) at the end makes a request polite.' },
  { id: 'da-5', en: 'Excuse me', my: 'တစ်ဆိတ်လောက်', romanization: 'ta-seik-lauk', category: 'Daily', tone: 'spoken' },
  { id: 'da-6', en: 'I am sorry', my: 'တောင်းပန်ပါတယ်', romanization: 'taung-ban-ba-de', category: 'Daily', tone: 'formal' },
  { id: 'da-7', en: 'No problem', my: 'ပြဿနာမရှိပါဘူး', romanization: 'pyat-tha-na ma-shi-ba-bu', category: 'Daily', tone: 'spoken' },
  { id: 'da-8', en: 'Yes', my: 'ဟုတ်ကဲ့', romanization: 'hoke-ke', category: 'Daily', tone: 'formal' },
  { id: 'da-9', en: 'No', my: 'မဟုတ်ဘူး', romanization: 'ma-hoke-bu', category: 'Daily', tone: 'spoken' },
  { id: 'da-10', en: 'I understand', my: 'နားလည်ပါတယ်', romanization: 'na-le-ba-de', category: 'Daily', tone: 'spoken' },
  { id: 'da-11', en: 'I do not understand', my: 'နားမလည်ဘူး', romanization: 'na ma-le-bu', category: 'Daily', tone: 'spoken' },
  { id: 'da-12', en: 'Please speak slowly', my: 'ဖြည်းဖြည်းပြောပေးပါ', romanization: 'phye-phye pyaw-pay-ba', category: 'Daily', tone: 'spoken' },
  { id: 'da-13', en: 'Please say that again', my: 'ပြန်ပြောပေးပါဦး', romanization: 'pyan pyaw-pay-ba-ohn', category: 'Daily', tone: 'spoken' },
  { id: 'da-14', en: 'Wait a moment', my: 'ခဏစောင့်ပါ', romanization: 'kha-na saung-ba', category: 'Daily', tone: 'spoken' },
  { id: 'da-15', en: 'Take your time', my: 'အေးအေးဆေးဆေး လုပ်ပါ', romanization: 'ay-ay-say-say lote-ba', category: 'Daily', tone: 'spoken' },
  { id: 'da-16', en: 'What does this mean?', my: 'ဒါက ဘာအဓိပ္ပာယ်လဲ', romanization: 'da ga ba a-deik-bae-le', category: 'Daily', tone: 'spoken' },
  { id: 'da-17', en: 'I do not know', my: 'မသိဘူး', romanization: 'ma-thi-bu', category: 'Daily', tone: 'spoken' },
  { id: 'da-18', en: 'Good luck', my: 'ကံကောင်းပါစေ', romanization: 'kan-kaung-ba-say', category: 'Daily', tone: 'natural' },
  { id: 'da-19', en: 'Help me please', my: 'ကူညီပေးပါ', romanization: 'ku-nyi pay-ba', category: 'Daily', tone: 'spoken' },
  { id: 'da-20', en: 'Can you speak English?', my: 'အင်္ဂလိပ်လို ပြောတတ်လား', romanization: 'in-ga-leik lo pyaw-tat-la', category: 'Daily', tone: 'spoken' },
  { id: 'da-21', en: 'I am learning Myanmar', my: 'မြန်မာစာ သင်နေပါတယ်', romanization: 'myan-ma-sa thin-nay-ba-de', category: 'Daily', tone: 'spoken' },
  { id: 'da-22', en: 'That is great', my: 'အရမ်းကောင်းတယ်', romanization: 'a-yan kaung-de', category: 'Daily', tone: 'spoken' },
  { id: 'da-23', en: 'Friend', my: 'သူငယ်ချင်း', romanization: 'tha-nge-chin', category: 'Daily', tone: 'natural' },
  { id: 'da-24', en: 'Family', my: 'မိသားစု', romanization: 'mi-tha-zu', category: 'Daily', tone: 'natural' },
  { id: 'da-25', en: 'Home', my: 'အိမ်', romanization: 'ein', category: 'Daily', tone: 'natural' },
  { id: 'da-26', en: 'Water', my: 'ရေ', romanization: 'yay', category: 'Daily', tone: 'natural' },
  { id: 'da-27', en: 'Love', my: 'အချစ်', romanization: 'a-chit', category: 'Daily', tone: 'natural' },
  { id: 'da-28', en: 'Happy', my: 'ပျော်ရွှင်', romanization: 'pyaw-shwin', category: 'Daily', tone: 'natural' },

  // Travel
  { id: 'tr-1', en: 'Where is the bathroom?', my: 'သန့်စင်ခန်း ဘယ်မှာလဲ', romanization: 'thant-zin-khan bae-hma-le', category: 'Travel', tone: 'spoken' },
  { id: 'tr-2', en: 'Where is the bus stop?', my: 'ဘတ်စ်ကားမှတ်တိုင် ဘယ်မှာလဲ', romanization: 'bus-ka hmat-taing bae-hma-le', category: 'Travel', tone: 'spoken' },
  { id: 'tr-3', en: 'Airport', my: 'လေဆိပ်', romanization: 'lay-seik', category: 'Travel', tone: 'natural' },
  { id: 'tr-4', en: 'Hotel', my: 'ဟိုတယ်', romanization: 'ho-tel', category: 'Travel', tone: 'natural' },
  { id: 'tr-5', en: 'Train station', my: 'ဘူတာရုံ', romanization: 'bu-da-yone', category: 'Travel', tone: 'natural' },
  { id: 'tr-6', en: 'Turn left', my: 'ဘယ်ဘက်ကို ကွေ့ပါ', romanization: 'bae-bet ko kwae-ba', category: 'Travel', tone: 'spoken' },
  { id: 'tr-7', en: 'Turn right', my: 'ညာဘက်ကို ကွေ့ပါ', romanization: 'nya-bet ko kwae-ba', category: 'Travel', tone: 'spoken' },
  { id: 'tr-8', en: 'Go straight', my: 'တည့်တည့်သွားပါ', romanization: 'te-de thwa-ba', category: 'Travel', tone: 'spoken' },
  { id: 'tr-9', en: 'Please stop here', my: 'ဒီမှာ ရပ်ပေးပါ', romanization: 'di-hma yat-pay-ba', category: 'Travel', tone: 'spoken' },
  { id: 'tr-10', en: 'How far is it?', my: 'ဘယ်လောက်ဝေးလဲ', romanization: 'bae-lauk way-le', category: 'Travel', tone: 'spoken' },
  { id: 'tr-11', en: 'Near', my: 'နီးတယ်', romanization: 'ni-de', category: 'Travel', tone: 'spoken' },
  { id: 'tr-12', en: 'Far', my: 'ဝေးတယ်', romanization: 'way-de', category: 'Travel', tone: 'spoken' },
  { id: 'tr-13', en: 'Ticket', my: 'လက်မှတ်', romanization: 'let-hmat', category: 'Travel', tone: 'natural' },
  { id: 'tr-14', en: 'Passport', my: 'နိုင်ငံကူးလက်မှတ်', romanization: 'naing-ngan-ku let-hmat', category: 'Travel', tone: 'formal' },
  { id: 'tr-15', en: 'Map', my: 'မြေပုံ', romanization: 'myay-bone', category: 'Travel', tone: 'natural' },
  { id: 'tr-16', en: 'I am lost', my: 'လမ်းပျောက်နေပါတယ်', romanization: 'lan-pyauk nay-ba-de', category: 'Travel', tone: 'spoken' },
  { id: 'tr-17', en: 'Take me to this address', my: 'ဒီလိပ်စာကို ပို့ပေးပါ', romanization: 'di leik-sa ko po-pay-ba', category: 'Travel', tone: 'spoken' },

  // Food & Drink
  { id: 'fd-1', en: 'Food', my: 'အစားအစာ', romanization: 'a-sa a-sa', category: 'Food & Drink', tone: 'natural' },
  { id: 'fd-2', en: 'Rice', my: 'ထမင်း', romanization: 'hta-min', category: 'Food & Drink', tone: 'natural' },
  { id: 'fd-3', en: 'Noodles', my: 'ခေါက်ဆွဲ', romanization: 'khauk-swe', category: 'Food & Drink', tone: 'natural' },
  { id: 'fd-4', en: 'Tea', my: 'လက်ဖက်ရည်', romanization: 'la-phet-yay', category: 'Food & Drink', tone: 'natural' },
  { id: 'fd-5', en: 'Coffee', my: 'ကော်ဖီ', romanization: 'kaw-phi', category: 'Food & Drink', tone: 'natural' },
  { id: 'fd-6', en: 'Delicious', my: 'အရသာရှိတယ်', romanization: 'a-ya-tha shi-de', category: 'Food & Drink', tone: 'spoken' },
  { id: 'fd-7', en: 'Not spicy please', my: 'အစပ်မထည့်ပါနဲ့', romanization: 'a-sat ma-hte-ba-nae', category: 'Food & Drink', tone: 'spoken' },
  { id: 'fd-8', en: 'I am hungry', my: 'ဗိုက်ဆာတယ်', romanization: 'baik-sa-de', category: 'Food & Drink', tone: 'spoken' },
  { id: 'fd-9', en: 'I am thirsty', my: 'ရေငတ်တယ်', romanization: 'yay-ngat-de', category: 'Food & Drink', tone: 'spoken' },
  { id: 'fd-10', en: 'Check please', my: 'ရှင်းပေးပါ', romanization: 'shin-pay-ba', category: 'Food & Drink', tone: 'spoken', note: 'Commonly used at restaurants and tea shops to ask for the bill.' },
  { id: 'fd-11', en: 'Menu', my: 'ဟင်းလျာစာရင်း', romanization: 'hin-lya sa-yin', category: 'Food & Drink', tone: 'natural' },
  { id: 'fd-12', en: 'Drinking water', my: 'သောက်ရေ', romanization: 'thauk-yay', category: 'Food & Drink', tone: 'natural' },
  { id: 'fd-13', en: 'Vegetarian', my: 'သက်သတ်လွတ်', romanization: 'thet-that-lut', category: 'Food & Drink', tone: 'natural' },
  { id: 'fd-14', en: 'Breakfast', my: 'မနက်စာ', romanization: 'ma-net-sa', category: 'Food & Drink', tone: 'natural' },
  { id: 'fd-15', en: 'Lunch', my: 'နေ့လယ်စာ', romanization: 'nay-le-sa', category: 'Food & Drink', tone: 'natural' },
  { id: 'fd-16', en: 'Dinner', my: 'ညစာ', romanization: 'nya-sa', category: 'Food & Drink', tone: 'natural' },

  // Shopping
  { id: 'sh-1', en: 'How much is this?', my: 'ဒါ ဘယ်လောက်လဲ', romanization: 'da bae-lauk-le', category: 'Shopping', tone: 'spoken' },
  { id: 'sh-2', en: 'Too expensive', my: 'ဈေးကြီးတယ်', romanization: 'zay-gyi-de', category: 'Shopping', tone: 'spoken' },
  { id: 'sh-3', en: 'Cheap', my: 'ဈေးသက်သာတယ်', romanization: 'zay thet-tha-de', category: 'Shopping', tone: 'spoken' },
  { id: 'sh-4', en: 'Can you lower the price?', my: 'ဈေးလျှော့ပေးလို့ရမလား', romanization: 'zay shaw-pay lo ya-ma-la', category: 'Shopping', tone: 'spoken' },
  { id: 'sh-5', en: 'I will buy this', my: 'ဒါကို ယူမယ်', romanization: 'da ko yu-me', category: 'Shopping', tone: 'spoken' },
  { id: 'sh-6', en: 'Just looking', my: 'ကြည့်ရုံပါပဲ', romanization: 'kyi-yone ba-be', category: 'Shopping', tone: 'spoken' },
  { id: 'sh-7', en: 'Cash', my: 'ငွေသား', romanization: 'ngway-tha', category: 'Shopping', tone: 'natural' },
  { id: 'sh-8', en: 'Receipt', my: 'ပြေစာ', romanization: 'pyay-sa', category: 'Shopping', tone: 'natural' },
  { id: 'sh-9', en: 'Market', my: 'ဈေး', romanization: 'zay', category: 'Shopping', tone: 'natural' },
  { id: 'sh-10', en: 'Bag', my: 'အိတ်', romanization: 'eik', category: 'Shopping', tone: 'natural' },
  { id: 'sh-11', en: 'Open', my: 'ဖွင့်ထားတယ်', romanization: 'phwint-hta-de', category: 'Shopping', tone: 'spoken' },
  { id: 'sh-12', en: 'Closed', my: 'ပိတ်ထားတယ်', romanization: 'peik-hta-de', category: 'Shopping', tone: 'spoken' },

  // Work & Study
  { id: 'wk-1', en: 'Work / Job', my: 'အလုပ်', romanization: 'a-lote', category: 'Work & Study', tone: 'natural' },
  { id: 'wk-2', en: 'Office', my: 'ရုံး', romanization: 'yone', category: 'Work & Study', tone: 'natural' },
  { id: 'wk-3', en: 'Meeting', my: 'အစည်းအဝေး', romanization: 'a-si a-way', category: 'Work & Study', tone: 'formal' },
  { id: 'wk-4', en: 'Document', my: 'စာရွက်စာတမ်း', romanization: 'sa-ywet sa-dan', category: 'Work & Study', tone: 'formal' },
  { id: 'wk-5', en: 'Please send me', my: 'ပို့ပေးပါ', romanization: 'po-pay-ba', category: 'Work & Study', tone: 'formal' },
  { id: 'wk-6', en: 'Please check', my: 'စစ်ဆေးပေးပါ', romanization: 'sit-say pay-ba', category: 'Work & Study', tone: 'formal' },
  { id: 'wk-7', en: 'I agree', my: 'သဘောတူပါတယ်', romanization: 'tha-baw tu-ba-de', category: 'Work & Study', tone: 'formal' },
  { id: 'wk-8', en: 'Deadline', my: 'နောက်ဆုံးသတ်မှတ်ရက်', romanization: 'nauk-sone that-hmat yet', category: 'Work & Study', tone: 'formal' },
  { id: 'wk-9', en: 'School', my: 'ကျောင်း', romanization: 'kyaung', category: 'Work & Study', tone: 'natural' },
  { id: 'wk-10', en: 'Teacher', my: 'ဆရာ / ဆရာမ', romanization: 'sa-ya / sa-ya-ma', category: 'Work & Study', tone: 'formal' },
  { id: 'wk-11', en: 'Student', my: 'ကျောင်းသား / ကျောင်းသူ', romanization: 'kyaung-tha / kyaung-thu', category: 'Work & Study', tone: 'natural' },
  { id: 'wk-12', en: 'Book', my: 'စာအုပ်', romanization: 'sa-oke', category: 'Work & Study', tone: 'natural' },
  { id: 'wk-13', en: 'Computer', my: 'ကွန်ပျူတာ', romanization: 'kun-pyu-ta', category: 'Work & Study', tone: 'natural' },
  { id: 'wk-14', en: 'Internet', my: 'အင်တာနက်', romanization: 'in-ta-net', category: 'Work & Study', tone: 'natural' },
  { id: 'wk-15', en: 'Phone number', my: 'ဖုန်းနံပါတ်', romanization: 'phone nan-bat', category: 'Work & Study', tone: 'natural' },
  { id: 'wk-16', en: 'Please call me', my: 'ဖုန်းဆက်ပေးပါ', romanization: 'phone set-pay-ba', category: 'Work & Study', tone: 'spoken' },

  // Health & Emergency
  { id: 'he-1', en: 'Emergency', my: 'အရေးပေါ်', romanization: 'a-yay-paw', category: 'Health & Emergency', tone: 'formal' },
  { id: 'he-2', en: 'Hospital', my: 'ဆေးရုံ', romanization: 'say-yone', category: 'Health & Emergency', tone: 'natural' },
  { id: 'he-3', en: 'Doctor', my: 'ဆရာဝန်', romanization: 'sa-ya-wun', category: 'Health & Emergency', tone: 'natural' },
  { id: 'he-4', en: 'Medicine', my: 'ဆေး', romanization: 'say', category: 'Health & Emergency', tone: 'natural' },
  { id: 'he-5', en: 'Pharmacy', my: 'ဆေးဆိုင်', romanization: 'say-saing', category: 'Health & Emergency', tone: 'natural' },
  { id: 'he-6', en: 'I am sick', my: 'နေမကောင်းဘူး', romanization: 'nay ma-kaung-bu', category: 'Health & Emergency', tone: 'spoken' },
  { id: 'he-7', en: 'Headache', my: 'ခေါင်းကိုက်တယ်', romanization: 'gaung kaike-de', category: 'Health & Emergency', tone: 'spoken' },
  { id: 'he-8', en: 'Fever', my: 'ဖျားနေတယ်', romanization: 'phya nay-de', category: 'Health & Emergency', tone: 'spoken' },
  { id: 'he-9', en: 'Police station', my: 'ရဲစခန်း', romanization: 'ye sa-khan', category: 'Health & Emergency', tone: 'natural' },
  { id: 'he-10', en: 'Call an ambulance', my: 'လူနာတင်ကား ခေါ်ပေးပါ', romanization: 'lu-na-tin-ka khaw-pay-ba', category: 'Health & Emergency', tone: 'formal' },

  // Time & Numbers
  { id: 'tm-1', en: 'Today', my: 'ဒီနေ့', romanization: 'di-nay', category: 'Time & Numbers', tone: 'spoken' },
  { id: 'tm-2', en: 'Tomorrow', my: 'မနက်ဖြန်', romanization: 'ma-net-phyan', category: 'Time & Numbers', tone: 'natural' },
  { id: 'tm-3', en: 'Yesterday', my: 'မနေ့က', romanization: 'ma-nay-ga', category: 'Time & Numbers', tone: 'natural' },
  { id: 'tm-4', en: 'Now', my: 'အခု', romanization: 'a-khu', category: 'Time & Numbers', tone: 'natural' },
  { id: 'tm-5', en: 'Later', my: 'နောက်မှ', romanization: 'nauk-hma', category: 'Time & Numbers', tone: 'spoken' },
  { id: 'tm-6', en: 'What time is it?', my: 'ဘယ်နှနာရီရှိပြီလဲ', romanization: 'bae-hna na-yi shi-byi-le', category: 'Time & Numbers', tone: 'spoken' },
  { id: 'tm-7', en: 'Morning', my: 'မနက်', romanization: 'ma-net', category: 'Time & Numbers', tone: 'natural' },
  { id: 'tm-8', en: 'Evening', my: 'ညနေ', romanization: 'nya-nay', category: 'Time & Numbers', tone: 'natural' },
  { id: 'tm-9', en: 'Night', my: 'ည', romanization: 'nya', category: 'Time & Numbers', tone: 'natural' },
  { id: 'tm-10', en: 'One (1)', my: 'တစ် (၁)', romanization: 'tit', category: 'Time & Numbers', tone: 'natural' },
  { id: 'tm-11', en: 'Two (2)', my: 'နှစ် (၂)', romanization: 'hnit', category: 'Time & Numbers', tone: 'natural' },
  { id: 'tm-12', en: 'Three (3)', my: 'သုံး (၃)', romanization: 'thone', category: 'Time & Numbers', tone: 'natural' },
  { id: 'tm-13', en: 'Four (4)', my: 'လေး (၄)', romanization: 'lay', category: 'Time & Numbers', tone: 'natural' },
  { id: 'tm-14', en: 'Five (5)', my: 'ငါး (၅)', romanization: 'nga', category: 'Time & Numbers', tone: 'natural' },
  { id: 'tm-15', en: 'Ten (10)', my: 'တစ်ဆယ် (၁၀)', romanization: 'ta-se', category: 'Time & Numbers', tone: 'natural' },
  { id: 'tm-16', en: 'One hundred (100)', my: 'တစ်ရာ (၁၀၀)', romanization: 'ta-ya', category: 'Time & Numbers', tone: 'natural' },
  { id: 'tm-17', en: 'One thousand (1,000)', my: 'တစ်ထောင် (၁,၀၀၀)', romanization: 'ta-htaung', category: 'Time & Numbers', tone: 'natural' },
];

export function searchOfflineDictionary(query: string): OfflineEntry[] {
  const q = query.trim().toLowerCase();
  if (!q) return OFFLINE_DICTIONARY;
  return OFFLINE_DICTIONARY.filter(
    (entry) =>
      entry.en.toLowerCase().includes(q) ||
      entry.my.includes(query.trim()) ||
      entry.romanization.toLowerCase().includes(q) ||
      entry.category.toLowerCase().includes(q)
  );
}

export function lookupExactOfflineTranslation(
  query: string,
  sourceLang: LanguageCode | 'auto'
): OfflineEntry | null {
  const normalized = query.trim().toLowerCase().replace(/[.!?၊။]+$/g, '');
  if (!normalized) return null;

  return (
    OFFLINE_DICTIONARY.find((entry) => {
      const enClean = entry.en.toLowerCase().replace(/[.!?()]+$/g, '').trim();
      const myClean = entry.my.replace(/[၊။]+$/g, '').trim();
      if (sourceLang === 'en') {
        return enClean === normalized;
      }
      if (sourceLang === 'my') {
        return myClean === normalized;
      }
      return enClean === normalized || myClean === normalized;
    }) ?? null
  );
}
