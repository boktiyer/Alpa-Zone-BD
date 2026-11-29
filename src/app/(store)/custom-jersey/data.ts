// Custom Jersey section — prices, designs and page text in one place.
// Change prices or add designs here only; the page, price table, form and
// WhatsApp message all read from this file.

import type { Locale } from '@/i18n/config';

export const MIN_QUANTITY = 10;

/**
 * Design pictures live in public/images/jerseys/alpa-custom-jersey-01.jpg, -02.jpg, …
 * To add a design: put the next numbered file there and raise this number.
 */
export const DESIGN_COUNT = 14;

export type Design = { id: string; src: string };

export const designs: Design[] = Array.from({ length: DESIGN_COUNT }, (_, index) => {
  const id = String(index + 1).padStart(2, '0');
  return { id, src: `/images/jerseys/alpa-custom-jersey-${id}.jpg` };
});

export type FabricId = 'pp' | 'jacquard';
export type CollarId = 'round' | 'polo';
export type SleeveId = 'half' | 'full';

/** Final customer prices in BDT, per piece. */
export const fabrics: {
  id: FabricId;
  name: string;
  prices: Record<CollarId, Record<SleeveId, number>>;
}[] = [
  {
    id: 'pp',
    name: 'PP / Mesh / Honeycomb / Lorex',
    prices: { round: { half: 300, full: 320 }, polo: { half: 320, full: 340 } },
  },
  {
    id: 'jacquard',
    name: 'Leaf Jacquard / Nike Jacquard',
    prices: { round: { half: 360, full: 380 }, polo: { half: 380, full: 400 } },
  },
];

export function pricePerPiece(fabric: FabricId, collar: CollarId, sleeve: SleeveId): number {
  return fabrics.find((item) => item.id === fabric)!.prices[collar][sleeve];
}

const en = {
  title: 'Custom Jersey – ALPA ZONE BD',
  tagline: 'Your Team. Your Style. Your Identity.',
  intro:
    'Full-sublimation team jerseys for clubs, schools, offices and tournaments. Pick a design or send your own — we print your team name, player names, numbers and logo.',
  exploreDesigns: 'Explore designs',
  orderWhatsApp: 'Order via WhatsApp',
  highlightMin: 'Minimum 10 pieces',
  highlightDelivery: '3–5 working days delivery',
  highlightFree: 'Name, number & logo included',
  fromPrice: 'From {price} per piece',
  homeEyebrow: 'New · Team jerseys',

  pricingTitle: 'Fabric & pricing',
  pricingNote: 'Price per piece. Minimum order 10 pieces.',
  roundNeck: 'Round Neck',
  poloCollar: 'Polo Collar',
  halfSleeve: 'Half Sleeve',
  fullSleeve: 'Full Sleeve',
  type: 'Jersey type',

  designsTitle: 'Jersey designs',
  designsText: 'Tap a design to select it for your inquiry.',
  design: 'Design',
  select: 'Select',
  selected: 'Selected',
  zoom: 'View larger',
  close: 'Close',
  viewAll: 'View all designs',
  showLess: 'Show fewer designs',

  formTitle: 'Custom jersey inquiry',
  formText: 'Fill in the form and send it to us on WhatsApp. We will confirm the final price and order.',
  name: 'Your name',
  phone: 'WhatsApp / phone number',
  team: 'Team or organization name',
  selectedDesign: 'Selected jersey design',
  chooseDesign: 'Choose a design…',
  ownDesignOption: 'My own design (I will send it)',
  fabric: 'Fabric',
  sleeve: 'Sleeve type',
  quantity: 'Quantity (pieces)',
  minHint: 'Minimum 10 pieces',
  upload: 'Upload your own design (image or PDF, optional)',
  uploadNote:
    'Important: the file you pick here is NOT attached to WhatsApp automatically. After the WhatsApp chat opens, please send the file there yourself (tap 📎 → Document or Gallery).',
  notes: 'Additional requirements (optional)',
  notesPlaceholder: 'Colours, logo position, collar colour, shorts, delivery date…',
  required: 'required',

  summaryTitle: 'Price estimate',
  perPiece: 'Price per piece',
  total: 'Estimated total',
  pieces: 'pcs',
  inquiryNote:
    'This is only an inquiry. Your order is confirmed after we check the design and confirm the price with you.',

  errName: 'Please enter your name.',
  errPhone: 'Please enter a valid Bangladeshi mobile number (01XXXXXXXXX).',
  errTeam: 'Please enter your team or organization name.',
  errDesign: 'Please select a design, or choose "My own design".',
  errQuantity: 'Minimum order is 10 pieces.',
  errFile: 'Please choose an image or PDF file under 15 MB.',
  errFileNeeded: 'You chose "My own design" — please upload the file, or pick a design from the gallery.',
  popupBlocked: 'If WhatsApp did not open, tap here:',

  deliveryTitle: 'Delivery & what is included',
  deliveryRegular: 'Regular delivery: 3–5 working days.',
  deliveryStart: 'Delivery time starts after the print file (design) is confirmed.',
  deliveryIncluded: 'Team name, player name, player number and logo are included in the jersey price.',
  deliveryNoExtra: 'No additional charge for these customization items.',

  msgTitle: 'Custom Jersey Inquiry – ALPA ZONE BD',
  msgDesignLink: 'Design picture',
  msgOwnFile: 'Own design file',
  msgOwnFileNote: 'I will send this file separately in this chat',
  msgNotes: 'Additional requirements',
  msgFooter: 'This is an inquiry. Please confirm the final price and order.',
};

export type JerseyCopy = typeof en;

const bn: JerseyCopy = {
  title: 'কাস্টম জার্সি – ALPA ZONE BD',
  tagline: 'Your Team. Your Style. Your Identity.',
  intro:
    'ক্লাব, স্কুল, অফিস ও টুর্নামেন্টের জন্য ফুল-সাবলিমেশন টিম জার্সি। আমাদের ডিজাইন বেছে নিন বা নিজের ডিজাইন পাঠান — টিমের নাম, প্লেয়ারের নাম, নম্বর ও লোগো প্রিন্ট করে দেব।',
  exploreDesigns: 'ডিজাইন দেখুন',
  orderWhatsApp: 'WhatsApp-এ অর্ডার করুন',
  highlightMin: 'সর্বনিম্ন ১০ পিস',
  highlightDelivery: '৩–৫ কর্মদিবসে ডেলিভারি',
  highlightFree: 'নাম, নম্বর ও লোগো ফ্রি',
  fromPrice: 'প্রতি পিস মাত্র {price} থেকে',
  homeEyebrow: 'নতুন · টিম জার্সি',

  pricingTitle: 'ফেব্রিক ও দাম',
  pricingNote: 'প্রতি পিসের দাম। সর্বনিম্ন অর্ডার ১০ পিস।',
  roundNeck: 'রাউন্ড নেক',
  poloCollar: 'পোলো কলার',
  halfSleeve: 'হাফ হাতা',
  fullSleeve: 'ফুল হাতা',
  type: 'জার্সির ধরন',

  designsTitle: 'জার্সি ডিজাইন',
  designsText: 'যে ডিজাইনটি পছন্দ, সেটিতে ট্যাপ করে সিলেক্ট করুন।',
  design: 'ডিজাইন',
  select: 'সিলেক্ট',
  selected: 'সিলেক্টেড',
  zoom: 'বড় করে দেখুন',
  close: 'বন্ধ করুন',
  viewAll: 'সব ডিজাইন দেখুন',
  showLess: 'কম দেখান',

  formTitle: 'কাস্টম জার্সি ইনকোয়ারি',
  formText: 'ফর্মটি পূরণ করে WhatsApp-এ পাঠান। আমরা চূড়ান্ত দাম ও অর্ডার কনফার্ম করব।',
  name: 'আপনার নাম',
  phone: 'WhatsApp / ফোন নম্বর',
  team: 'টিম বা প্রতিষ্ঠানের নাম',
  selectedDesign: 'বাছাই করা জার্সি ডিজাইন',
  chooseDesign: 'একটি ডিজাইন বেছে নিন…',
  ownDesignOption: 'আমার নিজের ডিজাইন (আমি পাঠাব)',
  fabric: 'ফেব্রিক',
  sleeve: 'হাতার ধরন',
  quantity: 'পরিমাণ (পিস)',
  minHint: 'সর্বনিম্ন ১০ পিস',
  upload: 'নিজের ডিজাইন আপলোড করুন (ছবি বা PDF, ঐচ্ছিক)',
  uploadNote:
    'জরুরি: এখানে বাছাই করা ফাইল WhatsApp-এ নিজে থেকে যাবে না। WhatsApp চ্যাট খোলার পর ফাইলটি সেখানে আলাদাভাবে পাঠিয়ে দিন (📎 → Document বা Gallery)।',
  notes: 'অতিরিক্ত চাহিদা (ঐচ্ছিক)',
  notesPlaceholder: 'রং, লোগোর জায়গা, কলারের রং, প্যান্ট, ডেলিভারির তারিখ…',
  required: 'আবশ্যক',

  summaryTitle: 'দামের হিসাব',
  perPiece: 'প্রতি পিস',
  total: 'আনুমানিক মোট',
  pieces: 'পিস',
  inquiryNote:
    'এটি শুধু একটি ইনকোয়ারি। ডিজাইন দেখে দাম কনফার্ম করার পরই অর্ডার নিশ্চিত হবে।',

  errName: 'আপনার নাম লিখুন।',
  errPhone: 'সঠিক মোবাইল নম্বর দিন (01XXXXXXXXX)।',
  errTeam: 'টিম বা প্রতিষ্ঠানের নাম লিখুন।',
  errDesign: 'একটি ডিজাইন বেছে নিন, অথবা "আমার নিজের ডিজাইন" সিলেক্ট করুন।',
  errQuantity: 'সর্বনিম্ন অর্ডার ১০ পিস।',
  errFile: '১৫ MB-এর কম একটি ছবি বা PDF ফাইল দিন।',
  errFileNeeded: 'আপনি "নিজের ডিজাইন" বেছেছেন — ফাইলটি আপলোড করুন, অথবা গ্যালারি থেকে একটি ডিজাইন বেছে নিন।',
  popupBlocked: 'WhatsApp না খুললে এখানে ট্যাপ করুন:',

  deliveryTitle: 'ডেলিভারি ও যা যা থাকছে',
  deliveryRegular: 'সাধারণ ডেলিভারি: ৩–৫ কর্মদিবস।',
  deliveryStart: 'প্রিন্ট ফাইল (ডিজাইন) কনফার্ম হওয়ার পর থেকে ডেলিভারির সময় গণনা শুরু হবে।',
  deliveryIncluded: 'টিমের নাম, প্লেয়ারের নাম, প্লেয়ারের নম্বর ও লোগো জার্সির দামের মধ্যেই।',
  deliveryNoExtra: 'এগুলোর জন্য কোনো অতিরিক্ত চার্জ নেই।',

  msgTitle: 'কাস্টম জার্সি ইনকোয়ারি – ALPA ZONE BD',
  msgDesignLink: 'ডিজাইনের ছবি',
  msgOwnFile: 'নিজের ডিজাইন ফাইল',
  msgOwnFileNote: 'ফাইলটি এই চ্যাটে আলাদাভাবে পাঠাচ্ছি',
  msgNotes: 'অতিরিক্ত চাহিদা',
  msgFooter: 'এটি একটি ইনকোয়ারি। দয়া করে চূড়ান্ত দাম ও অর্ডার কনফার্ম করুন।',
};

export function jerseyCopy(locale: Locale): JerseyCopy {
  return locale === 'bn' ? bn : en;
}
