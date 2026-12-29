import { ShoppingVenue } from '../types/travel';

const IMG_HERITAGE = '/src/assets/images/mananchira_heritage_square_1795325185016.jpg';
const IMG_FOOD = '/src/assets/images/malabar_culinary_feast_1795325185747.jpg';

export const KOZHIKODE_SHOPPING_VENUES: ShoppingVenue[] = [
  {
    id: 'lulu-mall-kozhikode',
    name: 'LuLu Mall Kozhikode',
    type: 'Shopping Mall',
    location: 'Mankavu, Mini Bypass Road, Kozhikode',
    zone: 'City Core',
    operationalStatus: 'Operational (Opened September 2024)',
    openingHours: '10:00 AM – 11:00 PM (Daily)',
    facilities: [
      'LuLu Hypermarket (groceries & Malabar specialties)',
      '400+ seat multi-cuisine food court',
      'Funtura family gaming & entertainment zone',
      'Multi-level parking & wheelchair access',
    ],
    summary:
      'Three-floor retail hub on Mankavu Mini Bypass housing the LuLu Hypermarket, fashion stores, electronics, dining court, and Funtura entertainment.',
    coordinates: [11.2364, 75.8022],
    imageUrl: IMG_HERITAGE,
    sourceRef: 'LuLu Mall Kozhikode Official',
  },
  {
    id: 'hilite-mall',
    name: 'HiLITE Mall',
    type: 'Shopping Mall',
    location: 'Thondayad Bypass, Pantheerankavu, Kozhikode',
    zone: 'City Core',
    operationalStatus: 'Fully Operational',
    openingHours: '10:00 AM – 10:30 PM (Daily; confirm multiplex late shows)',
    facilities: [
      '8-screen multiplex cinema',
      'Large multi-cuisine food court & Salkara dining',
      'National & international fashion brands',
      'Family gaming & indoor activity zones',
    ],
    summary:
      'One of Kerala’s largest integrated malls along the Thondayad Bypass with major apparel anchors, food courts, and an 8-screen multiplex.',
    coordinates: [11.2484, 75.8342],
    imageUrl: IMG_HERITAGE,
    sourceRef: 'HiLITE Mall Kozhikode',
  },
  {
    id: 'gokulam-galleria',
    name: 'Gokulam Galleria Mall',
    type: 'Shopping Mall',
    location: 'Arayidathupalam, Mavoor Road, Kozhikode',
    zone: 'City Core',
    operationalStatus: 'Fully Operational',
    openingHours: '10:00 AM – 10:00 PM (Daily; confirm cinema timings)',
    facilities: [
      'Cinepolis multiplex cinema',
      'Nesto Hypermarket',
      'Apparel anchors (Westside, Pantaloons, Max)',
      'Food court & cafes',
    ],
    summary:
      'Central lifestyle mall at Arayidathupalam combining department retail anchors, hypermarket shopping, Cinepolis screens, and casual dining.',
    coordinates: [11.2602, 75.7921],
    imageUrl: IMG_HERITAGE,
    sourceRef: 'Gokulam Galleria Official',
  },
  {
    id: 'focus-mall',
    name: 'Focus Mall',
    type: 'Shopping Mall',
    location: 'Rajaji Road, near New Bus Stand, Kozhikode',
    zone: 'City Core',
    operationalStatus: 'Fully Operational',
    openingHours: '10:00 AM – 10:00 PM (Daily)',
    facilities: [
      'Multiplex cinema',
      'City-center fashion & footwear outlets',
      'Food court & gaming arcade',
    ],
    summary:
      'Kerala’s pioneering multiplex shopping mall located on Rajaji Road in central Kozhikode, convenient for central shopping and cinema visits.',
    coordinates: [11.2577, 75.7848],
    imageUrl: IMG_HERITAGE,
    sourceRef: 'Focus Mall Kozhikode',
  },
  {
    id: 'blue-diamond-mall',
    name: 'Blue Diamond Mall',
    type: 'Shopping Mall',
    location: 'Mavoor Road (Opposite Mofussil Bus Stand), Kozhikode',
    zone: 'City Core',
    operationalStatus: 'Operational',
    openingHours: '10:00 AM – 10:00 PM (Daily)',
    facilities: [
      'Miraj Cinemas multiplex',
      'Nesto Supermarket',
      'Food court & children’s play zone',
      'Fashion & electronics retail',
    ],
    summary:
      'Mavoor Road retail complex opposite the Mofussil Bus Stand offering supermarket shopping, family dining, and Miraj Cinemas.',
    coordinates: [11.2579, 75.7888],
    imageUrl: IMG_HERITAGE,
    sourceRef: 'Kozhikode Retail Directory',
  },
  {
    id: 'rp-mall',
    name: 'RP Mall',
    type: 'Shopping Mall',
    location: 'Mavoor Road, Arayidathupalam, Kozhikode',
    zone: 'City Core',
    operationalStatus: 'Fully Operational',
    openingHours: '10:00 AM – 10:00 PM (Daily)',
    facilities: [
      'PVS Film City 6-screen multiplex',
      'Sportswear & lifestyle outlets',
      'Casual snack & cafe counters',
    ],
    summary:
      'Mavoor Road commercial hub best known for the 6-screen PVS Film City cinema alongside sportswear and retail stores.',
    coordinates: [11.2609, 75.7905],
    imageUrl: IMG_HERITAGE,
    sourceRef: 'Kozhikode Retail Directory',
  },
  {
    id: 'sm-street-shopping',
    name: 'SM Street (Mittayi Theruvu) Bazaar',
    type: 'Heritage Bazaar',
    location: 'Palayam, beside Mananchira Square',
    zone: 'City Core',
    operationalStatus: 'Operational Daily',
    openingHours: '10:00 AM – 9:30 PM (Daily)',
    facilities: [
      'Pedestrian-friendly heritage lane',
      'Kozhikodan halwa & banana chip shops',
      'Handloom textiles, spices & bookshops',
    ],
    summary:
      'Kozhikode’s signature 500-year-old market street—essential for buying fresh halwa, Malabar spices, traditional textiles, and local crafts.',
    coordinates: [11.2558, 75.7805],
    imageUrl: IMG_FOOD,
    sourceRef: 'Kerala Tourism · Kozhikode',
  },
];
