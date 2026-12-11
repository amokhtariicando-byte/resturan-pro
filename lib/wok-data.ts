export type DietType = 'veg' | 'non-veg';

export type TableCategoryId =
  | 'to-start'
  | 'from-the-wok'
  | 'from-the-roast'
  | 'noodles-rice'
  | 'something-sweet';

export interface DishIngredient {
  name: string;
  note: string;
  image: string;
  accentColor: string;
  /** Polar angle in degrees around the plate in Dish Detail view */
  angleDeg: number;
  /** Distance factor from plate center */
  radiusPct: number;
}

export interface FlavourProfile {
  heat: number;
  umami: number;
  sweet: number;
  tang: number;
  smoke: number;
}

export interface DishItem {
  id: string;
  indexLabel: string; // e.g. "01"
  nameTop: string;
  nameBottom: string;
  fullName: string;
  category: TableCategoryId;
  categoryLabel: string;
  diet: DietType;
  price: number;
  shortDesc: string;
  detailStory: string;
  flavourTags: string[];
  flavour: FlavourProfile;
  plateImg: string;
  photoImg: string;
  heroBg: string;
  haloColor: string;
  featuredOnHero: boolean;
  ingredients: DishIngredient[];
}

export interface ComboDeal {
  id: string;
  badge: string;
  stationTag: string;
  rating: string;
  reviews: string;
  title: string;
  subtitle: string;
  oldPrice: number;
  price: number;
  saveAmount: number;
  image: string;
}

export interface CravingCategory {
  id: string;
  indexLabel: string;
  label: string;
  metaLabel: string;
  image: string;
  targetSection: 'set-table' | 'menu-book' | 'cocktails';
  tableCategory?: TableCategoryId;
  menuChapter?: number;
}

export interface DiningStrip {
  id: string;
  eyebrow: string;
  title: string;
  verticalLabel: string;
  caption: string;
  image: string;
}

export interface MenuBookEntry {
  name: string;
  desc: string;
  price: number;
  diet: DietType;
}

export interface MenuBookChapter {
  id: string;
  chipLabel: string;
  chapterNum: string;
  chineseTitle: string;
  sealChar: string;
  title: string;
  subtitle: string;
  pageNumberLeft: string;
  pageNumberRight: string;
  photo: string;
  photoTitle: string;
  photoSubtitle: string;
  items: MenuBookEntry[];
}

export interface CocktailItem {
  id: string;
  index: string;
  name: string;
  price: number;
  spirit: string;
  notes: string;
  description: string;
  image: string;
  tiltDeg: number;
}

export interface OfferSlide {
  id: string;
  kickerScript: string;
  headlineTop: string;
  headlineYellow: string;
  schedule: string;
  badgeTop: string;
  badgeMain: string;
  badgeSub: string;
  ctaLabel: string;
  ctaAction: 'set-table' | 'booking';
  deliveryNote: string;
  plateImg: string;
  accentNote: string;
}

export interface MoodNightCard {
  id: string;
  dayPill: string;
  title: string;
  whenLabel: string;
  description: string;
  image: string;
  tiltDeg: number;
}

export type SeatZoneId = 'bar' | 'terrace' | 'lounge' | 'sunset';

export interface SeatZone {
  id: SeatZoneId;
  name: string;
  tagline: string;
  vibe: string;
  image: string;
  cameraHint: string;
}

export interface FloorTable3D {
  id: string;
  label: string;
  zone: SeatZoneId;
  seats: number;
  shape: 'round' | 'rect' | 'stool';
  /** Percentage position inside CSS 3D floor plane */
  xPct: number;
  yPct: number;
  reserved?: boolean;
  vantage: string;
}

export const RESTAURANT_INFO = {
  name: 'The Wok',
  tagline: 'Chinese Kitchen by the Sea',
  openHour: 12,
  closeHour: 23,
  closeMinute: 30,
  hoursDisplay: 'Open Daily · 12:00 – 23:30',
  address: 'Beach Road, Seafront Promenade',
  city: 'Goa · Coastal Strip',
  email: 'hello@thewok.example',
  phone: '+91 98000 00000',
  instagram: '@thewok.bythesea',
  tickerItems: [
    'SUNSET TABLES OPEN FROM 5:45 PM',
    'PRIVATE BEACH CABANAS FOR CELEBRATIONS',
    'TEA PAIRING MENU NOW POURING',
    'LIVE WOK STATION EVERY EVENING',
    'DIM SUM BRUNCH · SATURDAY & SUNDAY',
  ],
};

export const TABLE_CATEGORIES: { id: TableCategoryId; label: string }[] = [
  { id: 'to-start', label: 'TO START' },
  { id: 'from-the-wok', label: 'FROM THE WOK' },
  { id: 'from-the-roast', label: 'FROM THE ROAST' },
  { id: 'noodles-rice', label: 'NOODLES & RICE' },
  { id: 'something-sweet', label: 'SOMETHING SWEET' },
];

export const SIGNATURE_DISHES: DishItem[] = [
  {
    id: 'truffle-xlb',
    indexLabel: '01',
    nameTop: 'TRUFFLE',
    nameBottom: 'XIAO LONG BAO',
    fullName: 'Truffle Xiao Long Bao',
    category: 'to-start',
    categoryLabel: 'TO START',
    diet: 'non-veg',
    price: 595,
    shortDesc: 'Six soup dumplings, eighteen pleats each, a shaving of black truffle and ginger vinegar.',
    detailStory:
      'Hand-pleated every morning in translucent wheat wrappers holding slow-simmered broth, finished tableside with aromatic black truffle and aged Chinkiang vinegar.',
    flavourTags: ['Silky', 'Aromatic', 'Rich Broth'],
    flavour: { heat: 15, umami: 96, sweet: 28, tang: 48, smoke: 18 },
    plateImg: '/images/dish-xlb.png',
    photoImg: '/images/photo-xlb.jpg',
    heroBg: '#6B0F1E',
    haloColor: '#E13D2F',
    featuredOnHero: true,
    ingredients: [
      { name: 'Black Truffle', note: 'Shaved fresh', image: '/images/ing-truffle.png', accentColor: '#3B2820', angleDeg: -36, radiusPct: 68 },
      { name: 'Ginger Vinegar', note: 'Aged Chinkiang', image: '/images/ing-garlic.png', accentColor: '#C58B32', angleDeg: 22, radiusPct: 68 },
      { name: 'Bamboo Steam', note: 'Cabbage lined', image: '/images/ing-greens.png', accentColor: '#76A448', angleDeg: 142, radiusPct: 67 },
      { name: 'Star Anise', note: 'Slow broth', image: '/images/ing-staranise.png', accentColor: '#E4CFA9', angleDeg: -144, radiusPct: 67 },
    ],
  },
  {
    id: 'red-oil-wontons',
    indexLabel: '02',
    nameTop: 'RED OIL',
    nameBottom: 'WONTONS',
    fullName: 'Red Oil Wontons',
    category: 'to-start',
    categoryLabel: 'TO START',
    diet: 'non-veg',
    price: 475,
    shortDesc: 'Silky pork wontons in Sichuan chilli oil and black vinegar, crushed peanuts and toasted sesame.',
    detailStory:
      'Eight gossamer wontons bathed in our house-steeped Erjingtiao chilli oil, nutty Sichuan peppercorn infusion, crushed roasted peanuts, and crisp green scallions.',
    flavourTags: ['Silky', 'Tangy', 'Hot'],
    flavour: { heat: 84, umami: 86, sweet: 24, tang: 74, smoke: 32 },
    plateImg: '/images/dish-wontons.png',
    photoImg: '/images/photo-wontons.jpg',
    heroBg: '#7A2416',
    haloColor: '#F04E23',
    featuredOnHero: true,
    ingredients: [
      { name: 'Sichuan Chillies', note: 'House-steeped', image: '/images/ing-chilli.png', accentColor: '#C92A1E', angleDeg: -38, radiusPct: 68 },
      { name: 'Crushed Peanuts', note: 'Slow-roasted', image: '/images/ing-peanuts.png', accentColor: '#D6A462', angleDeg: 24, radiusPct: 68 },
      { name: 'Sichuan Pepper', note: 'Mala infusion', image: '/images/ing-peppercorn.png', accentColor: '#4A2B24', angleDeg: 144, radiusPct: 68 },
      { name: 'Spring Onion', note: 'Crisp finish', image: '/images/ing-scallion.png', accentColor: '#4A9C48', angleDeg: -142, radiusPct: 67 },
    ],
  },
  {
    id: 'kung-pao-prawns',
    indexLabel: '03',
    nameTop: 'KUNG PAO',
    nameBottom: 'PRAWNS',
    fullName: 'Kung Pao Prawns',
    category: 'from-the-wok',
    categoryLabel: 'FROM THE WOK',
    diet: 'non-veg',
    price: 895,
    shortDesc: 'Tiger prawns tossed at full flame with dried chillies, cashews and numbing Sichuan pepper.',
    detailStory:
      'Wild-caught coastal tiger prawns seared in a 400° carbon-steel wok with blistered Heaven-Facing chillies, toasted Goa cashews, and a glossy sweet-tangy lacquer.',
    flavourTags: ['Smoky', 'Nutty', 'Sweet-Hot'],
    flavour: { heat: 78, umami: 88, sweet: 56, tang: 46, smoke: 84 },
    plateImg: '/images/dish-kungpao.png',
    photoImg: '/images/photo-kungpao.jpg',
    heroBg: '#643118',
    haloColor: '#F26422',
    featuredOnHero: true,
    ingredients: [
      { name: 'Dried Red Chillies', note: 'Blistered in wok', image: '/images/ing-chilli.png', accentColor: '#B81D18', angleDeg: -36, radiusPct: 68 },
      { name: 'Roasted Cashews', note: 'Golden crunch', image: '/images/ing-peanuts.png', accentColor: '#DFB168', angleDeg: 20, radiusPct: 69 },
      { name: 'Sichuan Pepper', note: 'Mala tingle', image: '/images/ing-peppercorn.png', accentColor: '#8B3E2F', angleDeg: 146, radiusPct: 68 },
      { name: 'Scallion Stems', note: 'High-heat sear', image: '/images/ing-scallion.png', accentColor: '#4F9A44', angleDeg: -142, radiusPct: 67 },
    ],
  },
  {
    id: 'fire-tossed-pak-choi',
    indexLabel: '04',
    nameTop: 'FIRE-TOSSED',
    nameBottom: 'BABY PAK CHOI',
    fullName: 'Fire-Tossed Baby Pak Choi',
    category: 'from-the-wok',
    categoryLabel: 'FROM THE WOK',
    diet: 'veg',
    price: 445,
    shortDesc: 'Crisp young pak choi blistered at full flame with golden fried garlic chips and dried chilli.',
    detailStory:
      'Sweet tender hearts of baby pak choi kissed by roaring wok hei flame, finished with crisp hand-sliced golden garlic chips and light soy essence.',
    flavourTags: ['Crisp', 'Garlicky', 'Wok Hei'],
    flavour: { heat: 34, umami: 82, sweet: 22, tang: 20, smoke: 90 },
    plateImg: '/images/dish-greens.png',
    photoImg: '/images/photo-greens.jpg',
    heroBg: '#233B27',
    haloColor: '#58A846',
    featuredOnHero: true,
    ingredients: [
      { name: 'Fried Garlic Chips', note: 'Crisp & nutty', image: '/images/ing-garlic.png', accentColor: '#E3B45A', angleDeg: -34, radiusPct: 68 },
      { name: 'Dried Chilli', note: 'Warm aroma', image: '/images/ing-chilli.png', accentColor: '#C4231A', angleDeg: 24, radiusPct: 68 },
      { name: 'Baby Pak Choi', note: 'Wok-charred', image: '/images/ing-greens.png', accentColor: '#478F3E', angleDeg: 144, radiusPct: 67 },
      { name: 'Spring Onion', note: 'Fresh finish', image: '/images/ing-scallion.png', accentColor: '#5E3824', angleDeg: -144, radiusPct: 67 },
    ],
  },
  {
    id: 'cantonese-roast-duck',
    indexLabel: '05',
    nameTop: 'CANTONESE',
    nameBottom: 'ROAST DUCK',
    fullName: 'Cantonese Roast Duck (Half)',
    category: 'from-the-roast',
    categoryLabel: 'FROM THE ROAST',
    diet: 'non-veg',
    price: 1450,
    shortDesc: 'Air-dried 48 hours, lacquered mahogany skin, carved tableside with house plum sauce and cucumber.',
    detailStory:
      'Marinated in five-spice, star anise, and maltose glaze, air-dried for crisp glass-like skin, roasted over glowing embers, and served with chilled plum dipping sauce.',
    flavourTags: ['Crisp Skin', 'Five-Spice', 'Rich'],
    flavour: { heat: 12, umami: 95, sweet: 58, tang: 34, smoke: 86 },
    plateImg: '/images/dish-duck.png',
    photoImg: '/images/photo-duck.jpg',
    heroBg: '#521B15',
    haloColor: '#D95A2B',
    featuredOnHero: true,
    ingredients: [
      { name: 'Star Anise', note: 'Five-spice rub', image: '/images/ing-staranise.png', accentColor: '#6D3724', angleDeg: -36, radiusPct: 68 },
      { name: 'Ginger & Garlic', note: 'Aromatic cure', image: '/images/ing-garlic.png', accentColor: '#9C422B', angleDeg: 22, radiusPct: 68 },
      { name: 'Scallion Batons', note: 'Chilled crunch', image: '/images/ing-scallion.png', accentColor: '#62A84F', angleDeg: 144, radiusPct: 67 },
      { name: 'Sichuan Spice', note: 'Crisp glaze', image: '/images/ing-peppercorn.png', accentColor: '#B86A28', angleDeg: -142, radiusPct: 67 },
    ],
  },
  {
    id: 'dan-dan-noodles',
    indexLabel: '06',
    nameTop: 'DAN DAN',
    nameBottom: 'NOODLES',
    fullName: 'Dan Dan Noodles',
    category: 'noodles-rice',
    categoryLabel: 'NOODLES & RICE',
    diet: 'non-veg',
    price: 545,
    shortDesc: 'Springy wheat noodles in fiery sesame-chilli broth with crispy minced chicken, peanuts and bok choy.',
    detailStory:
      'Arrives artfully unmixed so you stir the silky toasted-sesame paste, blazing red oil, preserved ya cai mustard greens, and crunchy golden minced chicken together.',
    flavourTags: ['Nutty', 'Fiery', 'Umami-Deep'],
    flavour: { heat: 82, umami: 92, sweet: 24, tang: 52, smoke: 44 },
    plateImg: '/images/dish-dandan.png',
    photoImg: '/images/photo-dandan.jpg',
    heroBg: '#7A2512',
    haloColor: '#F55422',
    featuredOnHero: true,
    ingredients: [
      { name: 'Roasted Peanuts', note: 'Crunchy topping', image: '/images/ing-peanuts.png', accentColor: '#C99754', angleDeg: -34, radiusPct: 68 },
      { name: 'Chilli Crisp', note: 'Sichuan heat', image: '/images/ing-chilli.png', accentColor: '#CC281B', angleDeg: 22, radiusPct: 68 },
      { name: 'Baby Bok Choy', note: 'Blanched fresh', image: '/images/ing-greens.png', accentColor: '#4E9844', angleDeg: 146, radiusPct: 67 },
      { name: 'Sichuan Pepper', note: 'Numbs & lifts', image: '/images/ing-peppercorn.png', accentColor: '#D6A462', angleDeg: -144, radiusPct: 67 },
    ],
  },
  {
    id: 'prawn-wok-fried-rice',
    indexLabel: '07',
    nameTop: 'PRAWN WOK',
    nameBottom: 'FRIED RICE',
    fullName: 'Prawn Wok Fried Rice',
    category: 'noodles-rice',
    categoryLabel: 'NOODLES & RICE',
    diet: 'non-veg',
    price: 645,
    shortDesc: 'Smoky golden jasmine rice tossed with egg, sweet pink prawns, scallions and house XO sauce.',
    detailStory:
      'Every grain of aged jasmine rice dances over intense flame until lightly toasted and separate, crowned with a generous spoonful of house-cured smoky XO sauce.',
    flavourTags: ['Smoky', 'Golden', 'XO Rich'],
    flavour: { heat: 32, umami: 90, sweet: 20, tang: 18, smoke: 94 },
    plateImg: '/images/dish-friedrice.png',
    photoImg: '/images/photo-friedrice.jpg',
    heroBg: '#5C3914',
    haloColor: '#E8A025',
    featuredOnHero: true,
    ingredients: [
      { name: 'Dried Chilli XO', note: 'Smoky umami', image: '/images/ing-chilli.png', accentColor: '#7A261B', angleDeg: -36, radiusPct: 68 },
      { name: 'Golden Garlic', note: 'Flash-seared', image: '/images/ing-garlic.png', accentColor: '#E57A64', angleDeg: 22, radiusPct: 68 },
      { name: 'Spring Onion', note: 'Fresh finish', image: '/images/ing-scallion.png', accentColor: '#4E9A44', angleDeg: 144, radiusPct: 67 },
      { name: 'Sichuan Pepper', note: 'Wok spice', image: '/images/ing-peppercorn.png', accentColor: '#F0BD42', angleDeg: -144, radiusPct: 67 },
    ],
  },
  {
    id: 'mango-pomelo-sago',
    indexLabel: '08',
    nameTop: 'MANGO POMELO',
    nameBottom: 'SAGO',
    fullName: 'Mango Pomelo Sago',
    category: 'something-sweet',
    categoryLabel: 'SOMETHING SWEET',
    diet: 'veg',
    price: 395,
    shortDesc: 'Chilled Alphonso mango cream, jewel-like sago pearls, fresh ruby pomelo and garden mint.',
    detailStory:
      'Hong Kong’s beloved cool finale: velvet Alphonso mango nectar folded with coconut milk, bouncy sago pearls, juicy bursts of pink pomelo, and sweet mango cubes.',
    flavourTags: ['Chilled', 'Bright', 'Tropical'],
    flavour: { heat: 0, umami: 14, sweet: 88, tang: 74, smoke: 0 },
    plateImg: '/images/dish-mango.png',
    photoImg: '/images/photo-mango.jpg',
    heroBg: '#7A420C',
    haloColor: '#FFB81C',
    featuredOnHero: true,
    ingredients: [
      { name: 'Alphonso Mango', note: 'Ripe cubes', image: '/images/ing-mango.png', accentColor: '#F7A81B', angleDeg: -34, radiusPct: 68 },
      { name: 'Garden Mint', note: 'Cool lift', image: '/images/ing-greens.png', accentColor: '#4B9B4C', angleDeg: 24, radiusPct: 68 },
      { name: 'Toasted Nuts', note: 'Subtle crunch', image: '/images/ing-peanuts.png', accentColor: '#F0DCA8', angleDeg: 144, radiusPct: 67 },
      { name: 'Star Anise', note: 'Light syrup', image: '/images/ing-staranise.png', accentColor: '#E47272', angleDeg: -142, radiusPct: 67 },
    ],
  },
];

/** Extra dishes selectable in Set Your Own Table so every tab is rich and faithful to screenshots */
export const EXTRA_TABLE_DISHES: DishItem[] = [
  {
    id: 'crispy-spring-rolls',
    indexLabel: '09',
    nameTop: 'CRISPY',
    nameBottom: 'SPRING ROLLS',
    fullName: 'Crispy Spring Rolls',
    category: 'to-start',
    categoryLabel: 'TO START',
    diet: 'veg',
    price: 345,
    shortDesc: 'Golden rolls of cabbage, carrot and glass noodles with house sweet chilli dip.',
    detailStory: 'Shatteringly crisp hand-rolled cigars stuffed with wok-seared vegetables and vermicelli.',
    flavourTags: ['Crispy', 'Light', 'Sweet-Chilli'],
    flavour: { heat: 25, umami: 60, sweet: 45, tang: 35, smoke: 20 },
    plateImg: '/images/dish-wontons.png',
    photoImg: '/images/photo-wontons.jpg',
    heroBg: '#6B0F1E',
    haloColor: '#E13D2F',
    featuredOnHero: false,
    ingredients: [],
  },
  {
    id: 'prawn-har-gow',
    indexLabel: '10',
    nameTop: 'PRAWN',
    nameBottom: 'HAR GOW',
    fullName: 'Prawn Har Gow',
    category: 'to-start',
    categoryLabel: 'TO START',
    diet: 'non-veg',
    price: 495,
    shortDesc: 'Translucent crystal-skin dumplings filled with whole prawn and crisp bamboo shoot.',
    detailStory: 'Steamed to order in bamboo baskets for delicate snap and sweet coastal prawn flavour.',
    flavourTags: ['Delicate', 'Sweet Prawn', 'Steamed'],
    flavour: { heat: 5, umami: 88, sweet: 35, tang: 15, smoke: 5 },
    plateImg: '/images/dish-xlb.png',
    photoImg: '/images/photo-xlb.jpg',
    heroBg: '#6B0F1E',
    haloColor: '#E13D2F',
    featuredOnHero: false,
    ingredients: [],
  },
  {
    id: 'black-pepper-chicken',
    indexLabel: '11',
    nameTop: 'BLACK PEPPER',
    nameBottom: 'CHICKEN',
    fullName: 'Black Pepper Chicken',
    category: 'from-the-wok',
    categoryLabel: 'FROM THE WOK',
    diet: 'non-veg',
    price: 695,
    shortDesc: 'Cracked Tellicherry peppercorn glaze, sweet shallots and charred bell peppers.',
    detailStory: 'High-heat wok-tossed chicken with fragrant freshly cracked Malabar black pepper.',
    flavourTags: ['Peppery', 'Smoky', 'Savoury'],
    flavour: { heat: 65, umami: 88, sweet: 25, tang: 20, smoke: 80 },
    plateImg: '/images/dish-kungpao.png',
    photoImg: '/images/photo-kungpao.jpg',
    heroBg: '#643118',
    haloColor: '#F26422',
    featuredOnHero: false,
    ingredients: [],
  },
  {
    id: 'garlic-broccoli',
    indexLabel: '12',
    nameTop: 'GARLIC',
    nameBottom: 'BROCCOLI',
    fullName: 'Garlic Broccoli',
    category: 'from-the-wok',
    categoryLabel: 'FROM THE WOK',
    diet: 'veg',
    price: 425,
    shortDesc: 'Tender wok-charred florets glazed with roasted garlic oil and white pepper.',
    detailStory: 'Bright green crunch kissed by smoky flame and crispy garlic bits.',
    flavourTags: ['Crisp', 'Garlicky', 'Clean'],
    flavour: { heat: 15, umami: 72, sweet: 18, tang: 15, smoke: 75 },
    plateImg: '/images/dish-greens.png',
    photoImg: '/images/photo-greens.jpg',
    heroBg: '#233B27',
    haloColor: '#58A846',
    featuredOnHero: false,
    ingredients: [],
  },
  {
    id: 'char-siu-pork',
    indexLabel: '13',
    nameTop: 'CHAR SIU',
    nameBottom: 'GLAZED PORK',
    fullName: 'Char Siu Glazed Pork',
    category: 'from-the-roast',
    categoryLabel: 'FROM THE ROAST',
    diet: 'non-veg',
    price: 895,
    shortDesc: 'Honey-maltose lacquered Cantonese roast pork with caramelized edges and pickled radish.',
    detailStory: 'Slow-roasted over charcoal until sticky, tender, and smoky at the edges.',
    flavourTags: ['Sweet-Smoky', 'Caramelized', 'Tender'],
    flavour: { heat: 10, umami: 90, sweet: 70, tang: 25, smoke: 82 },
    plateImg: '/images/dish-duck.png',
    photoImg: '/images/photo-duck.jpg',
    heroBg: '#521B15',
    haloColor: '#D95A2B',
    featuredOnHero: false,
    ingredients: [],
  },
  {
    id: 'hakka-wok-noodles',
    indexLabel: '14',
    nameTop: 'HAKKA WOK',
    nameBottom: 'NOODLES',
    fullName: 'Hakka Wok Noodles',
    category: 'noodles-rice',
    categoryLabel: 'NOODLES & RICE',
    diet: 'veg',
    price: 465,
    shortDesc: 'High-flame tossed noodles with shredded cabbage, bean sprouts, chives and dark soy.',
    detailStory: 'Classic street-style wok hei noodles with crisp vegetables and smoky aromatics.',
    flavourTags: ['Smoky', 'Classic', 'Comforting'],
    flavour: { heat: 25, umami: 80, sweet: 20, tang: 18, smoke: 88 },
    plateImg: '/images/dish-dandan.png',
    photoImg: '/images/photo-dandan.jpg',
    heroBg: '#5C3914',
    haloColor: '#E8A025',
    featuredOnHero: false,
    ingredients: [],
  },
  {
    id: 'egg-fried-rice',
    indexLabel: '15',
    nameTop: 'EGG',
    nameBottom: 'FRIED RICE',
    fullName: 'Egg Fried Rice',
    category: 'noodles-rice',
    categoryLabel: 'NOODLES & RICE',
    diet: 'non-veg',
    price: 395,
    shortDesc: 'Golden wok-tossed jasmine rice with farm eggs, spring onions and white pepper.',
    detailStory: 'Light, fluffy, and aromatic — the essential anchor for every roast or wok main.',
    flavourTags: ['Fluffy', 'Golden', 'Smoky'],
    flavour: { heat: 5, umami: 78, sweet: 15, tang: 10, smoke: 84 },
    plateImg: '/images/dish-friedrice.png',
    photoImg: '/images/photo-friedrice.jpg',
    heroBg: '#5C3914',
    haloColor: '#E8A025',
    featuredOnHero: false,
    ingredients: [],
  },
  {
    id: 'coconut-pudding',
    indexLabel: '16',
    nameTop: 'COCONUT',
    nameBottom: 'PUDDING',
    fullName: 'Coconut Pudding',
    category: 'something-sweet',
    categoryLabel: 'SOMETHING SWEET',
    diet: 'veg',
    price: 345,
    shortDesc: 'Chilled tender-coconut milk jelly topped with toasted sesame crumble and palm syrup.',
    detailStory: 'Light, silky, and delicately floral after fiery Sichuan plates.',
    flavourTags: ['Silky', 'Cooling', 'Floral'],
    flavour: { heat: 0, umami: 10, sweet: 78, tang: 15, smoke: 0 },
    plateImg: '/images/dish-mango.png',
    photoImg: '/images/photo-mango.jpg',
    heroBg: '#7A420C',
    haloColor: '#FFB81C',
    featuredOnHero: false,
    ingredients: [],
  },
  {
    id: 'sesame-balls',
    indexLabel: '17',
    nameTop: 'SESAME',
    nameBottom: 'BALLS',
    fullName: 'Sesame Balls',
    category: 'something-sweet',
    categoryLabel: 'SOMETHING SWEET',
    diet: 'veg',
    price: 325,
    shortDesc: 'Warm crisp glutinous rice spheres filled with molten black-sesame lotus paste.',
    detailStory: 'Fried golden to order and rolled in fragrant white and black sesame seeds.',
    flavourTags: ['Warm', 'Nutty', 'Chewy-Crisp'],
    flavour: { heat: 0, umami: 20, sweet: 82, tang: 5, smoke: 15 },
    plateImg: '/images/dish-mango.png',
    photoImg: '/images/photo-mango.jpg',
    heroBg: '#7A420C',
    haloColor: '#FFB81C',
    featuredOnHero: false,
    ingredients: [],
  },
];

export const ALL_DISHES: DishItem[] = [...SIGNATURE_DISHES, ...EXTRA_TABLE_DISHES];

export const CRAVING_CATEGORIES: CravingCategory[] = [
  {
    id: 'craving-dimsum',
    indexLabel: '01',
    label: 'Dim Sum',
    metaLabel: '05 PLATES · ₹425',
    image: '/images/dish-xlb.png',
    targetSection: 'set-table',
    tableCategory: 'to-start',
  },
  {
    id: 'craving-wok',
    indexLabel: '02',
    label: 'From the Wok',
    metaLabel: '04 PLATES · ₹495',
    image: '/images/dish-kungpao.png',
    targetSection: 'set-table',
    tableCategory: 'from-the-wok',
  },
  {
    id: 'craving-roast',
    indexLabel: '03',
    label: 'Roast',
    metaLabel: '03 PLATES · ₹895',
    image: '/images/dish-duck.png',
    targetSection: 'set-table',
    tableCategory: 'from-the-roast',
  },
  {
    id: 'craving-noodles',
    indexLabel: '04',
    label: 'Noodles',
    metaLabel: '03 PLATES · ₹465',
    image: '/images/dish-dandan.png',
    targetSection: 'set-table',
    tableCategory: 'noodles-rice',
  },
  {
    id: 'craving-rice',
    indexLabel: '05',
    label: 'Rice',
    metaLabel: '02 PLATES · ₹395',
    image: '/images/dish-friedrice.png',
    targetSection: 'set-table',
    tableCategory: 'noodles-rice',
  },
  {
    id: 'craving-cocktails',
    indexLabel: '06',
    label: 'Cocktails',
    metaLabel: '08 POURS · ₹695',
    image: '/images/cocktail-sichuan-rita.jpg',
    targetSection: 'cocktails',
  },
  {
    id: 'craving-gimlets',
    indexLabel: '07',
    label: 'Gimlets',
    metaLabel: '03 POURS · ₹725',
    image: '/images/cocktail-neon-sour.jpg',
    targetSection: 'cocktails',
  },
  {
    id: 'craving-mocktails',
    indexLabel: '08',
    label: 'Mocktails',
    metaLabel: '04 POURS · ₹345',
    image: '/images/cocktail-lychee-spritz.jpg',
    targetSection: 'menu-book',
    menuChapter: 5,
  },
  {
    id: 'craving-tea',
    indexLabel: '09',
    label: 'Tea',
    metaLabel: '04 POTS · ₹395',
    image: '/images/cocktail-oolong-fashioned.jpg',
    targetSection: 'menu-book',
    menuChapter: 5,
  },
  {
    id: 'craving-share',
    indexLabel: '10',
    label: 'To Share',
    metaLabel: '04 FEASTS · ₹1,690',
    image: '/images/dish-mango.png',
    targetSection: 'set-table',
    tableCategory: 'something-sweet',
  },
];

export const COMBO_DEALS: ComboDeal[] = [
  {
    id: 'dim-sum-party-box',
    badge: "CHEF'S PICK",
    stationTag: 'STEAMER',
    rating: '4.9',
    reviews: '3.8K',
    title: 'DIM SUM PARTY BOX',
    subtitle: '4 baskets · 2 teas · for 2',
    oldPrice: 2180,
    price: 1690,
    saveAmount: 490,
    image: '/images/kitchen-steam-dimsum.jpg',
  },
  {
    id: 'roast-duck-feast',
    badge: 'SIGNATURE',
    stationTag: 'ROAST',
    rating: '4.9',
    reviews: '2.1K',
    title: 'ROAST DUCK FEAST',
    subtitle: 'Half duck · fried rice · 2 cocktails',
    oldPrice: 3450,
    price: 2750,
    saveAmount: 700,
    image: '/images/photo-duck.jpg',
  },
  {
    id: 'wok-spritz-two',
    badge: 'DATE NIGHT',
    stationTag: 'WOK',
    rating: '4.8',
    reviews: '1.6K',
    title: 'WOK & SPRITZ FOR TWO',
    subtitle: '2 wok mains · noodles · 2 spritz',
    oldPrice: 2690,
    price: 2190,
    saveAmount: 500,
    image: '/images/kitchen-wok-fire.jpg',
  },
  {
    id: 'sunset-table-six',
    badge: 'GROUP',
    stationTag: 'SHARING',
    rating: '5.0',
    reviews: '940',
    title: 'SUNSET TABLE FOR SIX',
    subtitle: 'Hotpot · 6 mains · pitcher',
    oldPrice: 8900,
    price: 6990,
    saveAmount: 1910,
    image: '/images/venue-sunset-terrace.jpg',
  },
];

export const DINING_STRIPS: DiningStrip[] = [
  {
    id: 'roast-duck',
    eyebrow: 'THE WOK',
    title: 'Roast Duck',
    verticalLabel: 'ROAST DUCK',
    caption: '48-hour air-dried mahogany skin carved warm at the table.',
    image: '/images/photo-duck.jpg',
  },
  {
    id: 'dim-sum',
    eyebrow: 'THE WOK',
    title: 'Dim Sum',
    verticalLabel: 'DIM SUM',
    caption: 'Hand-pleated every morning, lifted straight from cedar steam.',
    image: '/images/kitchen-steam-dimsum.jpg',
  },
  {
    id: 'wok-station',
    eyebrow: 'THE WOK',
    title: 'Wok Station',
    verticalLabel: 'WOK STATION',
    caption: '400° seasoned carbon steel — fast, smoky, electric wok hei.',
    image: '/images/strip-wok-flame.jpg',
  },
  {
    id: 'hand-pulled',
    eyebrow: 'THE WOK',
    title: 'Hand-Pulled',
    verticalLabel: 'HAND-PULLED',
    caption: 'Springy wheat noodles dressed in toasted sesame & chilli oil.',
    image: '/images/photo-dandan.jpg',
  },
  {
    id: 'oolong-service',
    eyebrow: 'THE WOK',
    title: 'Oolong Service',
    verticalLabel: 'OOLONG SERVICE',
    caption: 'High-mountain roasted teas brewed gongfu-style at sunset.',
    image: '/images/cocktail-oolong-fashioned.jpg',
  },
  {
    id: 'sichuan-pantry',
    eyebrow: 'THE WOK',
    title: 'Sichuan Pantry',
    verticalLabel: 'SICHUAN PANTRY',
    caption: 'Erjingtiao chillies, numbing peppercorns and house-steeped red oil.',
    image: '/images/photo-wontons.jpg',
  },
  {
    id: 'dumpling-bar',
    eyebrow: 'THE WOK',
    title: 'Dumpling Bar',
    verticalLabel: 'DUMPLING BAR',
    caption: 'Front-row counter seats watching our pastry chefs fold & steam.',
    image: '/images/strip-dumpling-bar.jpg',
  },
  {
    id: 'the-bar',
    eyebrow: 'THE WOK',
    title: 'The Bar',
    verticalLabel: 'THE BAR',
    caption: 'Yuzu, Sichuan pepper, jasmine and champagne poured late.',
    image: '/images/cocktail-neon-sour.jpg',
  },
  {
    id: 'long-tables',
    eyebrow: 'THE WOK',
    title: 'Long Tables',
    verticalLabel: 'LONG TABLES',
    caption: 'Coastal breeze, clinking coupes and lazy-Susan feasts by the sea.',
    image: '/images/venue-sunset-terrace.jpg',
  },
];

export const MENU_BOOK_CHAPTERS: MenuBookChapter[] = [
  {
    id: 'dim-sum',
    chipLabel: 'DIM SUM',
    chapterNum: 'CHAPTER I',
    chineseTitle: '点心',
    sealChar: '点',
    title: 'DIM SUM',
    subtitle: 'Folded by hand every morning, steamed to order',
    pageNumberLeft: '02',
    pageNumberRight: '03',
    photo: '/images/kitchen-steam-dimsum.jpg',
    photoTitle: 'WELCOME TO THE WOK',
    photoSubtitle:
      'Wok hei is the smoky breath a seasoned wok gives food only at full fire. Everything on these pages is cooked for it: fast, hot, and to order.',
    items: [
      { name: 'Truffle Xiao Long Bao', desc: 'Soup dumplings, black truffle, ginger vinegar', price: 595, diet: 'non-veg' },
      { name: 'Crystal Prawn Har Gow', desc: 'Translucent wheat-starch skin, bamboo shoot', price: 545, diet: 'non-veg' },
      { name: 'Red Oil Wontons', desc: 'Pork & chive, Sichuan chilli oil, black vinegar', price: 475, diet: 'non-veg' },
      { name: 'Golden Pot Stickers', desc: 'Pan-crisped, lacy base, sesame soy dip', price: 445, diet: 'non-veg' },
      { name: 'Jade Spinach Dumplings', desc: 'Water chestnut, shiitake, glass noodle', price: 425, diet: 'veg' },
    ],
  },
  {
    id: 'from-the-wok',
    chipLabel: 'FROM THE WOK',
    chapterNum: 'CHAPTER II',
    chineseTitle: '镬炒',
    sealChar: '炒',
    title: 'FROM THE WOK',
    subtitle: 'Seared fast, intense heat, wok hei in every bite',
    pageNumberLeft: '04',
    pageNumberRight: '05',
    photo: '/images/kitchen-wok-fire.jpg',
    photoTitle: 'From the Wok',
    photoSubtitle: 'Full flame, deep aromatics, clean glossy sauces.',
    items: [
      { name: 'Kung Pao Prawns', desc: 'Tiger prawns, dried chillies, roasted cashews', price: 895, diet: 'non-veg' },
      { name: 'Black Pepper Lamb', desc: 'Cracked Tellicherry pepper, charred shallots', price: 945, diet: 'non-veg' },
      { name: 'Fire-Tossed Greens', desc: 'Baby pak choi, fried garlic chips, chilli', price: 445, diet: 'veg' },
      { name: 'Sichuan Mapo Tofu', desc: 'Silken tofu, fermented bean paste, mala oil', price: 525, diet: 'veg' },
      { name: 'Black Pepper Chicken', desc: 'Wok-seared thigh, bell peppers, superior soy', price: 695, diet: 'non-veg' },
    ],
  },
  {
    id: 'roast',
    chipLabel: 'ROAST',
    chapterNum: 'CHAPTER III',
    chineseTitle: '烧味',
    sealChar: '烧',
    title: 'ROAST',
    subtitle: 'Hung, glazed and roasted in-house, carved at the table',
    pageNumberLeft: '06',
    pageNumberRight: '07',
    photo: '/images/photo-duck.jpg',
    photoTitle: 'Roast',
    photoSubtitle: '48-hour dry-aged, lacquered crisp, served warm.',
    items: [
      { name: 'Cantonese Roast Duck (Half)', desc: 'Plum sauce, cucumber & scallion batons', price: 1450, diet: 'non-veg' },
      { name: 'Char Siu', desc: 'Honey-maltose glazed pork, pickled radish', price: 895, diet: 'non-veg' },
      { name: 'Carving Roast Duck for Two', desc: 'Whole bird, steamed pancakes, hoisin & plum', price: 2650, diet: 'non-veg' },
      { name: 'Crispy Five-Spice Belly', desc: 'Crackling skin, yellow mustard & sweet soy', price: 845, diet: 'non-veg' },
    ],
  },
  {
    id: 'noodles-rice',
    chipLabel: 'NOODLES & RICE',
    chapterNum: 'CHAPTER IV',
    chineseTitle: '面饭',
    sealChar: '面',
    title: 'NOODLES & RICE',
    subtitle: 'Tossed smoky in iron woks, finished with house oils',
    pageNumberLeft: '08',
    pageNumberRight: '09',
    photo: '/images/photo-dandan.jpg',
    photoTitle: 'Noodles & Rice',
    photoSubtitle: 'Pulled, seared, and layered with deep umami.',
    items: [
      { name: 'Dan Dan Noodles', desc: 'Sesame-chilli sauce, crispy minced chicken, peanuts', price: 545, diet: 'non-veg' },
      { name: 'Prawn Wok Fried Rice', desc: 'Golden jasmine rice, pink prawns, house XO sauce', price: 645, diet: 'non-veg' },
      { name: 'Hakka Wok Noodles', desc: 'Cabbage, bean sprouts, chives, dark soy', price: 465, diet: 'veg' },
      { name: 'XO Chilli Garlic Noodles', desc: 'Hand-pulled wheat noodles, crispy shallots', price: 525, diet: 'veg' },
      { name: 'Egg Fried Rice', desc: 'Farm eggs, spring onion, toasted sesame oil', price: 395, diet: 'non-veg' },
    ],
  },
  {
    id: 'bar-tea',
    chipLabel: 'BAR & TEA',
    chapterNum: 'CHAPTER V',
    chineseTitle: '茶酒',
    sealChar: '酒',
    title: 'BAR & TEA',
    subtitle: 'Cocktails built on Chinese spirits, teas and spice',
    pageNumberLeft: '10',
    pageNumberRight: '11',
    photo: '/images/cocktail-oolong-fashioned.jpg',
    photoTitle: 'Bar & Tea',
    photoSubtitle: 'Botanical infusions, smoked ice & high-mountain tea.',
    items: [
      { name: 'Sichuan Chilli Margarita', desc: 'Blanco tequila, blood orange, mala salt rim', price: 795, diet: 'veg' },
      { name: 'Five-Spice Negroni', desc: 'Jasmine gin, sweet vermouth, star anise', price: 845, diet: 'veg' },
      { name: 'Oolong Old Fashioned', desc: 'Tea-washed bourbon, smoked orange peel', price: 895, diet: 'veg' },
      { name: 'Lychee & Yuzu Spritz', desc: 'Sparkling prosecco, fresh lychee, citrus mist', price: 695, diet: 'veg' },
      { name: 'High-Mountain Oolong Pot', desc: 'Alishan whole-leaf roasted tea, serves two', price: 395, diet: 'veg' },
    ],
  },
];

export const TASTING_MENU = {
  chineseHeader: '镬气宴',
  title: 'THE FIRE TASTING',
  subtitle: 'Seven courses across dim sum, wok & roast — served to the whole table',
  price: 2950,
  unit: 'per guest · min. 2',
  courses: [
    '01 · Truffle Xiao Long Bao & Ginger Vinegar',
    '02 · Red Oil Wontons with Roasted Peanuts',
    '03 · Kung Pao Tiger Prawns over Blistered Chilli',
    '04 · Cantonese Roast Duck Carved Tableside',
    '05 · Fire-Tossed Baby Pak Choi & Crispy Garlic',
    '06 · Prawn Wok Fried Rice with House XO',
    '07 · Chilled Mango Pomelo Sago & Oolong Tea',
  ],
};

export const COCKTAILS: CocktailItem[] = [
  {
    id: 'sichuan-rita',
    index: '01',
    name: 'SICHUAN RITA',
    price: 795,
    spirit: 'Blanco Tequila · Blood Orange',
    notes: 'Bright · Citrus · Tingling Rim',
    description: 'Agave spirit shaken with ruby blood orange, fresh lime, and a custom numbing Sichuan pepper & sea-salt rim.',
    image: '/images/cocktail-sichuan-rita.jpg',
    tiltDeg: -2.2,
  },
  {
    id: 'neon-sour',
    index: '02',
    name: 'NEON SOUR',
    price: 745,
    spirit: 'Hibiscus Gin · Yuzu Foam',
    notes: 'Tart · Silky · Vibrant',
    description: 'Steeped crimson hibiscus botanicals, fresh Japanese yuzu juice, and a velvety citrus cloud served ice-cold.',
    image: '/images/cocktail-neon-sour.jpg',
    tiltDeg: 1.8,
  },
  {
    id: 'jasmine-negroni',
    index: '03',
    name: 'JASMINE NEGRONI',
    price: 845,
    spirit: 'Jasmine-Infused Gin · Campari',
    notes: 'Floral · Bittersweet · Crisp',
    description: 'Slow-infused silver-needle jasmine petals elevate a stirred bittersweet classic over hand-cut crystal ice.',
    image: '/images/cocktail-jasmine-negroni.jpg',
    tiltDeg: -1.6,
  },
  {
    id: 'oolong-fashioned',
    index: '04',
    name: 'OOLONG FASHIONED',
    price: 895,
    spirit: 'Roasted Oolong Bourbon · Five-Spice',
    notes: 'Smoky · Toasty · Bold',
    description: 'Small-batch bourbon fat-washed with roasted Taiwanese oolong tea, aromatic five-spice bitters, and flame-expressed orange oil.',
    image: '/images/cocktail-oolong-fashioned.jpg',
    tiltDeg: 2.1,
  },
  {
    id: 'yuzu-sunset',
    index: '05',
    name: 'YUZU SUNSET',
    price: 765,
    spirit: 'Vodka · Yuzu · Mandarin',
    notes: 'Golden · Zesty · Refreshing',
    description: 'Built for the 5:45 PM seafront golden hour — sparkling citrus perfume with a clean mandarin honey finish.',
    image: '/images/cocktail-yuzu-sunset.jpg',
    tiltDeg: -2.0,
  },
  {
    id: 'lychee-spritz',
    index: '06',
    name: 'LYCHEE SPRITZ',
    price: 695,
    spirit: 'Prosecco · Fresh Lychee · Mint',
    notes: 'Bubbly · Lush · Coastal',
    description: 'Chilled Italian bubbles poured over crushed lychee puree, elderflower mist, and garden mint sprigs.',
    image: '/images/cocktail-lychee-spritz.jpg',
    tiltDeg: 1.7,
  },
  {
    id: 'golden-coupe',
    index: '07',
    name: 'GOLDEN COUPE',
    price: 945,
    spirit: 'Aged Rum · Ginger · Champagne',
    notes: 'Luxe · Spiced · Effervescent',
    description: 'Golden rum kissed with fiery young ginger cordial and topped with crisp brut champagne in a chilled coupe.',
    image: '/images/cocktail-golden-coupe.jpg',
    tiltDeg: -1.8,
  },
  {
    id: 'champagne-rain',
    index: '08',
    name: 'CHAMPAGNE RAIN',
    price: 1150,
    spirit: 'Brut Reserve · Peach Oolong',
    notes: 'Celebratory · Dry · Velvety',
    description: 'Our late-night signature toast — dry French bubbles misted with white-peach oolong distillate.',
    image: '/images/cocktail-champagne-rain.jpg',
    tiltDeg: 2.0,
  },
];

export const OFFER_SLIDES: OfferSlide[] = [
  {
    id: 'offer-todays-special',
    kickerScript: "Today's",
    headlineTop: 'SPECIAL',
    headlineYellow: 'RED OIL & WOK NIGHT',
    schedule: 'Every Evening · From 6:00 PM',
    badgeTop: 'COMPLIMENTARY',
    badgeMain: '20% OFF',
    badgeSub: 'PRE-ORDERS',
    ctaLabel: 'ORDER NOW',
    ctaAction: 'set-table',
    deliveryNote: '24/7 Home delivery',
    plateImg: '/images/dish-wontons.png',
    accentNote: 'Sichuan Red Oil Wontons & Kung Pao Pairings',
  },
  {
    id: 'offer-dim-sum-brunch',
    kickerScript: 'Hand-folded',
    headlineTop: 'DIM SUM',
    headlineYellow: 'BRUNCH FEAST',
    schedule: 'Saturday & Sunday',
    badgeTop: 'UP TO',
    badgeMain: 'SAVE 30%',
    badgeSub: 'OFF',
    ctaLabel: 'ORDER NOW',
    ctaAction: 'set-table',
    deliveryNote: '24/7 Home delivery',
    plateImg: '/images/dish-xlb.png',
    accentNote: 'Unlimited baskets & gongfu tea · 12:00 – 15:30',
  },
  {
    id: 'offer-roast-duck',
    kickerScript: 'Carved for you',
    headlineTop: 'ROAST DUCK',
    headlineYellow: 'NIGHT',
    schedule: 'Thursday & Friday · Limited Birds',
    badgeTop: 'INCLUDES',
    badgeMain: '2 FREE',
    badgeSub: 'COCKTAILS',
    ctaLabel: 'BOOK NOW',
    ctaAction: 'booking',
    deliveryNote: 'Reserve ahead',
    plateImg: '/images/dish-duck.png',
    accentNote: '48-hour dry-aged Cantonese duck carved tableside',
  },
];

export const MOOD_NIGHTS: MoodNightCard[] = [
  {
    id: 'sunset-sessions',
    dayPill: 'DAILY · 5:45 PM',
    title: 'SUNSET SESSIONS',
    whenLabel: 'DAILY 5:45 PM',
    description: 'Golden hour cocktails on the seafront deck with live balearic vinyl and complimentary dim sum bites.',
    image: '/images/venue-sunset-terrace.jpg',
    tiltDeg: -2,
  },
  {
    id: 'after-work',
    dayPill: 'TUE – THU',
    title: 'AFTER WORK',
    whenLabel: 'TUE – THU · 6 PM',
    description: 'Two-for-one Lychee Spritz & Oolong Old Fashioneds paired with fiery bar plates straight off the wok.',
    image: '/images/cocktail-lychee-spritz.jpg',
    tiltDeg: 1.8,
  },
  {
    id: 'red-room',
    dayPill: 'THE LOUNGE',
    title: 'RED ROOM',
    whenLabel: 'THE LOUNGE',
    description: 'Candlelit velvet booths, deep-cut funk & neo-soul selectors, and smoked tea infusions poured past midnight.',
    image: '/images/cocktail-jasmine-negroni.jpg',
    tiltDeg: -1.6,
  },
  {
    id: 'sichuan-rita-night',
    dayPill: 'SIGNATURE',
    title: 'SICHUAN RITA',
    whenLabel: 'SIGNATURE',
    description: 'Blood orange, chilli salt rim, a sprig of fire — our most-ordered bar ritual every single night.',
    image: '/images/venue-crimson-lounge.jpg',
    tiltDeg: 1.5,
  },
  {
    id: 'late-night',
    dayPill: 'WEEKENDS',
    title: 'LATE NIGHT',
    whenLabel: 'FRI & SAT · 10 PM',
    description: 'The wok burns late for midnight Dan Dan noodles, champagne coupes, and ocean-breeze terrace tables.',
    image: '/images/cocktail-yuzu-sunset.jpg',
    tiltDeg: -2.1,
  },
  {
    id: 'neon-fridays',
    dayPill: 'FRIDAY',
    title: 'NEON FRIDAYS',
    whenLabel: 'EVERY FRIDAY',
    description: 'Resident DJ sets, glowing ruby Neon Sours, and bottle service across the bar counter and lounge.',
    image: '/images/cocktail-neon-sour.jpg',
    tiltDeg: 1.9,
  },
  {
    id: 'slow-sundays',
    dayPill: 'SUNDAY',
    title: 'SLOW SUNDAYS',
    whenLabel: 'SUNDAY · 12 PM',
    description: 'Long coastal lunches, rolling bamboo steamers, roasted oolong pots, and acoustic sunset grooves.',
    image: '/images/kitchen-steam-dimsum.jpg',
    tiltDeg: -1.4,
  },
  {
    id: 'warm-the-bar',
    dayPill: 'EVERY NIGHT',
    title: 'WARM THE BAR',
    whenLabel: 'BAR COUNTER',
    description: 'Front-row seats watching our bartenders smoke oolong ice blocks and pour flaming citrus twists.',
    image: '/images/cocktail-oolong-fashioned.jpg',
    tiltDeg: 1.7,
  },
];

export const SEAT_ZONES: SeatZone[] = [
  {
    id: 'bar',
    name: 'Bar Counter',
    tagline: 'Front row to smoke, shakers & glowing bottles',
    vibe: 'Lively · 1–4 Guests',
    image: '/images/cocktail-oolong-fashioned.jpg',
    cameraHint: 'Center-left crimson marble bar',
  },
  {
    id: 'terrace',
    name: 'Terrace',
    tagline: 'Open-air palms, lanterns & lazy-Susan feasts',
    vibe: 'Breezy · 2–8 Guests',
    image: '/images/venue-sunset-terrace.jpg',
    cameraHint: 'Garden lantern pavilion',
  },
  {
    id: 'lounge',
    name: 'Lounge',
    tagline: 'Velvet crimson booths & moody candlelight',
    vibe: 'Intimate · 2–6 Guests',
    image: '/images/venue-crimson-lounge.jpg',
    cameraHint: 'Plush velvet corner alcove',
  },
  {
    id: 'sunset',
    name: 'Sunset Deck',
    tagline: 'Direct seafront view for 5:45 PM golden hour',
    vibe: 'Scenic · 2–6 Guests',
    image: '/images/cocktail-lychee-spritz.jpg',
    cameraHint: 'Oceanfront edge tables',
  },
];

export const FLOOR_TABLES_3D: FloorTable3D[] = [
  // Bar Counter (top-left)
  { id: 'B1', label: 'Bar Stools 1–2', zone: 'bar', seats: 2, shape: 'stool', xPct: 18, yPct: 24, vantage: 'Direct bartender showcase' },
  { id: 'B2', label: 'Bar Stools 3–4', zone: 'bar', seats: 2, shape: 'stool', xPct: 33, yPct: 24, vantage: 'Center smoked-ice station' },
  { id: 'B3', label: 'Bar Corner 5–6', zone: 'bar', seats: 2, shape: 'stool', xPct: 48, yPct: 24, reserved: true, vantage: 'Near wok pass glow' },
  // Lounge (bottom-left)
  { id: 'L1', label: 'Red Booth L1', zone: 'lounge', seats: 4, shape: 'rect', xPct: 20, yPct: 58, vantage: 'Deep velvet booth · quiet acoustics' },
  { id: 'L2', label: 'Red Booth L2', zone: 'lounge', seats: 6, shape: 'rect', xPct: 22, yPct: 80, vantage: 'Private corner banquette' },
  { id: 'L3', label: 'Lounge Round L3', zone: 'lounge', seats: 4, shape: 'round', xPct: 44, yPct: 68, reserved: true, vantage: 'Center ambient lighting' },
  // Terrace (top-right)
  { id: 'T1', label: 'Lantern Table T1', zone: 'terrace', seats: 4, shape: 'round', xPct: 68, yPct: 24, vantage: 'Under warm cedar lanterns' },
  { id: 'T2', label: 'Feast Table T2', zone: 'terrace', seats: 8, shape: 'rect', xPct: 82, yPct: 44, vantage: 'Lazy-Susan group celebration table' },
  { id: 'T3', label: 'Palm Table T3', zone: 'terrace', seats: 4, shape: 'round', xPct: 64, yPct: 48, vantage: 'Breezy corner by the dim sum pass' },
  // Sunset Deck (bottom-right oceanfront)
  { id: 'S1', label: 'Sunset Edge S1', zone: 'sunset', seats: 2, shape: 'round', xPct: 64, yPct: 78, vantage: 'Unobstructed 5:45 PM sunset view' },
  { id: 'S2', label: 'Sunset Edge S2', zone: 'sunset', seats: 4, shape: 'round', xPct: 82, yPct: 76, vantage: 'Prime seafront horizon corner' },
];

export const BOOKING_TIME_SLOTS = [
  '6:30 PM',
  '7 PM',
  '7:30 PM',
  '8 PM',
  '8:30 PM',
  '9 PM',
  '9:30 PM',
  '10 PM',
  '11 PM',
];

export function formatINR(amount: number): string {
  return `₹${amount.toLocaleString('en-IN')}`;
}

export function getOpenStatus(now: Date = new Date()): { isOpen: boolean; label: string } {
  const mins = now.getHours() * 60 + now.getMinutes();
  const openMins = RESTAURANT_INFO.openHour * 60;
  const closeMins = RESTAURANT_INFO.closeHour * 60 + RESTAURANT_INFO.closeMinute;
  if (mins >= openMins && mins < closeMins) {
    return { isOpen: true, label: 'OPEN NOW · UNTIL 23:30' };
  }
  return { isOpen: false, label: 'OPENS DAILY AT 12:00' };
}
