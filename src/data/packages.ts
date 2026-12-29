import { TravelPackage } from '../types/travel';

export const CURATED_TRAVEL_PACKAGES: TravelPackage[] = [
  {
    id: 'pkg-malabar-heritage',
    title: 'Malabar Coast & Spice Heritage',
    durationLabel: '3 Days',
    days: 3,
    focus: 'History, Coast & Maritime Craft',
    summary:
      'Trace Kozhikode’s maritime story across Mananchira civic landmarks, Kuttichira timber architecture, Kappad’s historic shore, and Beypore’s Uru boatyards.',
    highlights: [
      'Guided heritage walk through Mananchira Square & Tali Mahakshetram',
      'Kuttichira Mishkal Mosque quarter & coastal spice bazaar lanes',
      'Beypore Uru shipyard viewing & Pulimuttu breakwater sunset',
      'Morning coastal walk along Kappad Historic Shoreline',
    ],
    indicativePricePerPersonINR: 4200,
    groupSizeLabel: '2 – 6 Travellers (Day Circuit)',
    destinationIds: ['mananchira-square', 'mishkal-mosque', 'tali-temple', 'beypore-beach', 'kappad-beach'],
    imageUrl: '/src/assets/images/beypore_uru_shipyard_1795325184560.jpg',
  },
  {
    id: 'pkg-culinary-bazaar',
    title: 'Kozhikode Culinary & Bazaar Trail',
    durationLabel: '2 Days',
    days: 2,
    focus: 'Food, Local Markets & Coastal Evenings',
    summary:
      'Curated for food travellers exploring SM Street halwa shops, Malabar dum biryani dining rooms, traditional chayakkadas, and Beach Road cool bars.',
    highlights: [
      'Sweetmeat & spice tasting walk along SM Street (Mittayi Theruvu)',
      'Classic Malabar biryani lunch & evening Sulaimani tea pairing',
      'Beach Road sunset walk with milk sarbath & coastal snacks',
      'Morning visit to Mananchira Square & Pazhassi Raja Museum',
    ],
    indicativePricePerPersonINR: 2800,
    groupSizeLabel: '1 – 4 Travellers (Day Circuit)',
    destinationIds: ['sm-street', 'kozhikode-beach', 'mananchira-square', 'pazhassi-raja-museum'],
    imageUrl: '/src/assets/images/malabar_culinary_feast_1795325185747.jpg',
  },
  {
    id: 'pkg-ghats-estuary',
    title: 'Western Ghats Cascades & Estuary Trail',
    durationLabel: '3 Days',
    days: 3,
    focus: 'Nature, Waterfalls & Birding',
    summary:
      'Pair Kadalundi Bird Sanctuary’s mangrove wetlands with misty foothill cascades at Thusharagiri, Kariyathumpara streams, and Kakkayam Dam.',
    highlights: [
      'Early morning migratory birding walk at Kadalundi Estuary',
      'Guided forest walk at Thusharagiri Waterfalls',
      'Scenic Western Ghats circuit covering Kariyathumpara & Kakkayam Dam',
    ],
    indicativePricePerPersonINR: 4900,
    groupSizeLabel: '2 – 6 Travellers (Day Circuit)',
    destinationIds: ['thusharagiri-waterfalls', 'kadalundi-sanctuary', 'kariyathumpara', 'kakkayam-dam'],
    imageUrl: '/src/assets/images/thusharagiri_waterfalls_1795325184930.jpg',
  },
  {
    id: 'pkg-day-coastal-sampler',
    title: 'Kozhikode Coastal & Culture Day Pass',
    durationLabel: '1 Day',
    days: 1,
    focus: 'Day Trip Essentials',
    summary:
      'A compact single-day circuit covering Kozhikode’s civic center, bazaar traditions, and sunset pier—ideal for transit or short city visits.',
    highlights: [
      'Morning circuit of Mananchira Square & Regional Science Centre',
      'Midday Malabar meal & SM Street craft browsing',
      'Golden hour stroll along Kozhikode Beach & Old Pier',
    ],
    indicativePricePerPersonINR: 1350,
    groupSizeLabel: '1 – 4 Travellers (Day Circuit)',
    destinationIds: ['mananchira-square', 'regional-science-centre', 'sm-street', 'kozhikode-beach'],
    imageUrl: '/src/assets/images/kozhikode_beach_hero_1795325184859.jpg',
  },
];
