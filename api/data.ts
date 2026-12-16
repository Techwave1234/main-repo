// Every string, filter list and seed listing on the site lives here.

export const SITE = {
  name: 'Emerald Acres',
  shortName: 'Emerald Acres',
  tagline: 'Verified homes and land across Nigeria.',
  description:
    'Emerald Acres is a nationwide Nigerian real estate marketplace for buying houses, buying land and renting homes, with verified titles and scheduled inspections.',
  phone: '+234 809 555 0192',
  phoneHref: 'tel:+2348095550192',
  whatsapp: '2348095550192',
  email: 'hello@emeraldacres.ng',
  supportEmail: 'support@emeraldacres.ng',
  hours: 'Mon – Sat, 8:00 AM – 6:00 PM (WAT)',
  address: 'Plot 14, Cadastral Zone B02, Durumi District, Abuja, FCT',
  socials: [
    { id: 'facebook', label: 'Facebook', href: 'https://facebook.com' },
    { id: 'instagram', label: 'Instagram', href: 'https://instagram.com' },
    { id: 'x', label: 'X (Twitter)', href: 'https://x.com' },
    { id: 'linkedin', label: 'LinkedIn', href: 'https://linkedin.com' },
  ],
} as const

export const OFFICES = [
  { city: 'Abuja (Head Office)', address: 'Plot 14, Cadastral Zone B02, Durumi District, Abuja, FCT', phone: '+234 809 555 0192' },
  { city: 'Lagos Office', address: '18B Admiralty Way, Lekki Phase 1, Lagos', phone: '+234 802 555 0102' },
  { city: 'Port Harcourt Desk', address: '7 Evo Road, Old GRA, Port Harcourt, Rivers', phone: '+234 807 555 0105' },
] as const

// ---------------------------------------------------------------------------
// Filter vocabulary

export const PURPOSES = ['Buy House', 'Buy Land', 'Rent'] as const
export type Purpose = (typeof PURPOSES)[number]

export const PROPERTY_TYPES = ['Duplex', 'Bungalow', 'Flat', 'Commercial', 'Dry Land', 'Estate Plot'] as const
export type PropertyType = (typeof PROPERTY_TYPES)[number]

export const LAND_TYPES: PropertyType[] = ['Dry Land', 'Estate Plot']
export const HOUSE_TYPES: PropertyType[] = ['Duplex', 'Bungalow', 'Flat', 'Commercial']

export const TITLE_TYPES = ['C of O', "R of O", "Governor's Consent", 'Excision', 'Registered Survey'] as const
export type TitleType = (typeof TITLE_TYPES)[number]

export const TITLE_DOCUMENTS = [
  'Certificate of Occupancy (C of O)',
  "Right of Occupancy (R of O)",
  "Governor's Consent",
  'Excision',
  'Registered Survey',
  'Deed of Assignment',
  'Survey Plan',
] as const

export const INSPECTION_TYPES = [
  { value: 'in-person', label: 'In-Person Site Visit', hint: 'Meet an agent at the property.' },
  { value: 'video', label: 'Live Video Tour', hint: 'Tour the property on WhatsApp video.' },
] as const

export const TIME_SLOTS = ['9:00 AM', '10:00 AM', '11:00 AM', '12:00 PM', '1:00 PM', '2:00 PM', '3:00 PM', '4:00 PM'] as const

export const PRICE_RANGES = [
  { label: 'Any budget', min: 0, max: 0 },
  { label: '₦50M - ₦150M', min: 50_000_000, max: 150_000_000 },
  { label: '₦150M - ₦350M', min: 150_000_000, max: 350_000_000 },
  { label: '₦350M - ₦700M', min: 350_000_000, max: 700_000_000 },
  { label: '₦700M+', min: 700_000_000, max: 0 },
] as const

export const RENT_PRICE_RANGES = [
  { label: 'Any budget', min: 0, max: 0 },
  { label: 'Under ₦2M', min: 0, max: 2_000_000 },
  { label: '₦2M - ₦5M', min: 2_000_000, max: 5_000_000 },
  { label: '₦5M - ₦10M', min: 5_000_000, max: 10_000_000 },
  { label: '₦10M+', min: 10_000_000, max: 0 },
] as const

export const PRICE_STEPS = [
  500_000, 1_000_000, 2_500_000, 5_000_000, 10_000_000, 20_000_000, 50_000_000, 100_000_000, 250_000_000, 500_000_000, 1_000_000_000,
] as const

export const SORT_OPTIONS = [
  { value: 'featured', label: 'Recommended' },
  { value: 'price-asc', label: 'Price: low to high' },
  { value: 'price-desc', label: 'Price: high to low' },
  { value: 'newest', label: 'Newest first' },
] as const
export type SortKey = (typeof SORT_OPTIONS)[number]['value']

export const LISTING_KINDS = [
  { value: 'sale-house', label: 'Sell a house', hint: 'Homes, flats and commercial buildings.' },
  { value: 'sale-land', label: 'Sell land', hint: 'Dry land and estate plots.' },
  { value: 'rent', label: 'Rent out a property', hint: 'Homes, flats and commercial space.' },
] as const
export type ListingKind = (typeof LISTING_KINDS)[number]['value']

export const CONTACT_PREFERENCES = ['WhatsApp', 'Phone call', 'Email'] as const

export const CONTACT_SUBJECTS = [
  'Buying a property',
  'Renting a property',
  'Selling or listing a property',
  'Book or change an inspection',
  'Title verification',
  'Something else',
] as const

// ---------------------------------------------------------------------------
// States: all 36 states plus the FCT

export const CITIES_BY_STATE: Record<string, string[]> = {
  Abia: ['Aba', 'Umuahia'],
  Adamawa: ['Yola', 'Mubi'],
  'Akwa Ibom': ['Uyo', 'Eket', 'Ikot Ekpene'],
  Anambra: ['Awka', 'Onitsha', 'Nnewi'],
  Bauchi: ['Bauchi', 'Azare'],
  Bayelsa: ['Yenagoa', 'Ogbia'],
  Benue: ['Makurdi', 'Gboko'],
  Borno: ['Maiduguri', 'Biu'],
  'Cross River': ['Calabar', 'Ikom'],
  Delta: ['Asaba', 'Warri', 'Effurun'],
  Ebonyi: ['Abakaliki', 'Afikpo'],
  Edo: ['Benin City', 'Auchi'],
  Ekiti: ['Ado-Ekiti', 'Ikole'],
  Enugu: ['Enugu', 'Nsukka', 'Oji River'],
  'FCT Abuja': ['Abuja', 'Gwagwalada', 'Bwari', 'Kuje'],
  Gombe: ['Gombe', 'Bajoga'],
  Imo: ['Owerri', 'Okigwe'],
  Jigawa: ['Dutse', 'Hadejia'],
  Kaduna: ['Kaduna', 'Zaria', 'Kafanchan'],
  Kano: ['Kano', 'Wudil'],
  Katsina: ['Katsina', 'Daura'],
  Kebbi: ['Birnin Kebbi', 'Argungu'],
  Kogi: ['Lokoja', 'Okene'],
  Kwara: ['Ilorin', 'Offa'],
  Lagos: ['Lagos', 'Epe', 'Ikeja', 'Ikorodu', 'Badagry'],
  Nasarawa: ['Lafia', 'Keffi', 'Karu'],
  Niger: ['Minna', 'Suleja', 'Bida'],
  Ogun: ['Abeokuta', 'Sagamu', 'Ota'],
  Ondo: ['Akure', 'Ondo City', 'Owo'],
  Osun: ['Osogbo', 'Ile-Ife', 'Ilesa'],
  Oyo: ['Ibadan', 'Ogbomoso', 'Oyo'],
  Plateau: ['Jos', 'Bukuru'],
  Rivers: ['Port Harcourt', 'Bonny', 'Omoku'],
  Sokoto: ['Sokoto', 'Wurno'],
  Taraba: ['Jalingo', 'Wukari'],
  Yobe: ['Damaturu', 'Potiskum'],
  Zamfara: ['Gusau', 'Kaura Namoda'],
}

export const STATES = Object.keys(CITIES_BY_STATE)

// ---------------------------------------------------------------------------
// Images

export const PHOTOS = {
  hero: '/images/hero.jpg',
  cities: {
    Abuja: '/images/city-abuja.jpg',
    Lagos: '/images/city-lagos.jpg',
    'Port Harcourt': '/images/city-ph.jpg',
    Enugu: '/images/city-enugu.jpg',
    Ibadan: '/images/city-ibadan.jpg',
    Kano: '/images/city-kano.jpg',
  },
  duplex1: '/images/prop-duplex-1.jpg',
  duplex2: '/images/prop-duplex-2.jpg',
  living: '/images/prop-living.jpg',
  kitchen: '/images/prop-kitchen.jpg',
  bungalow1: '/images/prop-bungalow-1.jpg',
  bungalow2: '/images/prop-bungalow-2.jpg',
  flat1: '/images/prop-flat-1.jpg',
  flatInterior: '/images/prop-flat-interior.jpg',
  commercial: '/images/prop-commercial-1.jpg',
  commercial2: '/images/prop-commercial-2.jpg',
  landDry: '/images/prop-land-dry.jpg',
  landEstate: '/images/prop-land-estate.jpg',
  duplexLekki: '/images/prop-duplex-lekki.jpg',
  duplexAjah: '/images/prop-duplex-ajah.jpg',
  duplexLekki2: '/images/prop-duplex-lekki2.jpg',
  bungalowKano: '/images/prop-bungalow-kano.jpg',
  flatOldGra: '/images/prop-flat-oldgra.jpg',
  flatEnugu: '/images/prop-flat-enugu.jpg',
  flatIbadan: '/images/prop-flat-ibadan.jpg',
  landWoji: '/images/prop-land-woji.jpg',
  plotAlakia: '/images/prop-plot-alakia.jpg',
  plotSharada: '/images/prop-plot-sharada.jpg',
} as const

// ---------------------------------------------------------------------------
// Listings

export type Agent = {
  name: string
  role: string
  phone: string
  whatsapp: string
}

export type Property = {
  slug: string
  title: string
  purpose: Purpose
  type: PropertyType
  state: string
  city: string
  neighborhood: string
  price: number
  beds: number
  baths: number
  sqm: number
  titleType: TitleType
  verified: boolean
  featured?: boolean
  images: string[]
  summary: string
  description: string[]
  features: string[]
  highlights: string[]
  map: { lat: number; lng: number }
  agent: Agent
  listed: string
}

export const AGENTS: Record<string, Agent> = {
  adaeze: { name: 'Adaeze Okafor', role: 'Senior Sales Agent, Abuja', phone: '+234 803 555 0101', whatsapp: '2348035550101' },
  tunde: { name: 'Tunde Bakare', role: 'Property Consultant, Lagos', phone: '+234 802 555 0102', whatsapp: '2348025550102' },
  chinedu: { name: 'Chinedu Eze', role: 'Land & Title Specialist, Enugu', phone: '+234 806 555 0103', whatsapp: '2348065550103' },
  amina: { name: 'Amina Bello', role: 'Regional Agent, Kano', phone: '+234 805 555 0104', whatsapp: '2348055550104' },
  ibimina: { name: 'Ibimina Briggs', role: 'Rental Agent, Port Harcourt', phone: '+234 807 555 0105', whatsapp: '2348075550105' },
  funmi: { name: 'Funmi Adeyemi', role: 'Sales Agent, Ibadan', phone: '+234 809 555 0106', whatsapp: '2348095550106' },
}

export const PROPERTIES: Property[] = [
  {
    slug: 'guzape-5-bedroom-detached-duplex',
    title: '5-Bedroom Detached Duplex with Cinema Room',
    purpose: 'Buy House',
    type: 'Duplex',
    state: 'FCT Abuja',
    city: 'Abuja',
    neighborhood: 'Guzape District',
    price: 450_000_000,
    beds: 5,
    baths: 6,
    sqm: 620,
    titleType: 'C of O',
    verified: true,
    featured: true,
    images: [PHOTOS.duplex1, PHOTOS.living, PHOTOS.kitchen, PHOTOS.duplex2],
    summary: 'A quiet, gated family duplex on the Guzape hills with a private cinema and staff quarters.',
    description: [
      'Set behind a private gate on the quiet slopes of Guzape District, this detached duplex gives you space, privacy and a clear view of the Abuja skyline. Every room is finished with imported porcelain tiles, tall windows and built-in wardrobes.',
      'The ground floor holds a double-volume living room, a fitted kitchen with a breakfast island, a guest bedroom and a private cinema. Upstairs, the master suite opens onto a wide balcony, with three more en-suite bedrooms for family or guests. A detached two-room boys quarter sits at the back.',
    ],
    features: ['Private cinema room', '2-room boys quarter', 'Fitted kitchen with island', 'All rooms en-suite', 'CCTV and electric fence', 'Inverter and solar backup', '3-car interlocking driveway', 'Borehole with treatment plant'],
    highlights: ['5 minutes to Guzape Roundabout and the Aso Rock view point', 'Close to top private schools and diplomatic offices', 'Paved, well-lit street with controlled access', 'Quiet low-density residential neighbourhood'],
    map: { lat: 9.0456, lng: 7.5255 },
    agent: AGENTS.adaeze,
    listed: '2026-11-20',
  },
  {
    slug: 'mabushi-4-bedroom-smart-duplex',
    title: '4-Bedroom Smart Duplex with BQ',
    purpose: 'Buy House',
    type: 'Duplex',
    state: 'FCT Abuja',
    city: 'Abuja',
    neighborhood: 'Mabushi',
    price: 285_000_000,
    beds: 4,
    baths: 5,
    sqm: 480,
    titleType: "Governor's Consent",
    verified: true,
    featured: true,
    images: [PHOTOS.duplex2, PHOTOS.kitchen, PHOTOS.living],
    summary: 'A modern smart home in central Mabushi, minutes from the Federal Secretariat and Wuse market.',
    description: [
      'This newly finished duplex in Mabushi combines a clean contemporary facade with a practical family layout. Smart switches, smart locks and pre-installed AC units are included.',
      'The ground floor has a bright living area, a dining space, a fitted kitchen and a guest room. All four bedrooms are en-suite, and the master bedroom has a walk-in closet and private balcony. The boys quarter is attached at the side.',
    ],
    features: ['Smart locks and switches', 'Pre-installed air conditioners', 'Attached boys quarter', 'Walk-in closet in master suite', 'Fitted kitchen with pantry', 'Ample parking for 4 cars', 'Water heater and borehole', 'Gated compound'],
    highlights: ['Walking distance to Mabushi Market and banks', '10 minutes to Federal Secretariat and Wuse 2', 'Estate has 24-hour security and refuse collection', 'Easy link to Airport Road and Jabi Lake'],
    map: { lat: 9.0765, lng: 7.4862 },
    agent: AGENTS.adaeze,
    listed: '2026-12-01',
  },
  {
    slug: 'lekki-phase-1-oceanfront-duplex',
    title: 'Oceanfront 5-Bedroom Duplex in Lekki Phase 1',
    purpose: 'Buy House',
    type: 'Duplex',
    state: 'Lagos',
    city: 'Lagos',
    neighborhood: 'Lekki Phase 1',
    price: 620_000_000,
    beds: 5,
    baths: 6,
    sqm: 750,
    titleType: 'C of O',
    verified: true,
    featured: true,
    images: [PHOTOS.duplexLekki, PHOTOS.living, PHOTOS.kitchen, PHOTOS.duplex1],
    summary: 'A premium detached duplex on a quiet Lekki Phase 1 street with a private pool and BQ.',
    description: [
      'A rare detached duplex on one of the most desirable streets in Lekki Phase 1. The house sits on a full plot with a landscaped garden, a private pool and parking for five cars.',
      'Inside, the layout flows from a grand double-height living room into a dining area and a modern fitted kitchen. All five bedrooms are en-suite, and the master suite has a dressing room and a terrace over the garden.',
    ],
    features: ['Private swimming pool', 'Landscaped garden', '2-room boys quarter', 'Fitted kitchen with appliances', 'Family lounge upstairs', 'Elevator shaft provision', '24-hour security and CCTV', '5-car parking'],
    highlights: ['Short drive to Admiralty Way and Lekki-Ikoyi Link Bridge', 'Close to leading restaurants, gyms and banks', '5 minutes to top-rated private schools', 'Flood-free, well-drained street'],
    map: { lat: 6.4421, lng: 3.4616 },
    agent: AGENTS.tunde,
    listed: '2026-11-12',
  },
  {
    slug: 'ajah-contemporary-4-bedroom-duplex',
    title: 'Contemporary 4-Bedroom Duplex in Ajah',
    purpose: 'Buy House',
    type: 'Duplex',
    state: 'Lagos',
    city: 'Lagos',
    neighborhood: 'Ajah',
    price: 165_000_000,
    beds: 4,
    baths: 5,
    sqm: 400,
    titleType: 'Excision',
    verified: true,
    featured: true,
    images: [PHOTOS.duplexAjah, PHOTOS.living, PHOTOS.kitchen],
    summary: 'A well-priced family duplex in a gated Ajah estate with excellent road access.',
    description: [
      'This contemporary duplex sits in a small gated estate in Ajah with a functioning residents association and a single entrance gate. It is finished to a high standard and ready for immediate occupation.',
      'The layout includes a spacious living room, a fitted kitchen, a guest bedroom and a store on the ground floor. Three more bedrooms, all en-suite, are upstairs.',
    ],
    features: ['Gated estate with security', 'All rooms en-suite', 'Fitted kitchen', 'Boys quarter', 'Interlocked compound', 'Borehole water supply', 'Pre-installed wardrobes', 'Space for 3 cars'],
    highlights: ['Close to Lagos Business School and Ajah Market', 'Direct access to Lekki-Epe Expressway', 'New estates, schools and malls nearby', '15 minutes to Novare Mall Sangotedo'],
    map: { lat: 6.4665, lng: 3.5672 },
    agent: AGENTS.tunde,
    listed: '2026-12-05',
  },
  {
    slug: 'enugu-independence-layout-bungalow',
    title: '3-Bedroom Detached Bungalow, Independence Layout',
    purpose: 'Buy House',
    type: 'Bungalow',
    state: 'Enugu',
    city: 'Enugu',
    neighborhood: 'Independence Layout',
    price: 78_000_000,
    beds: 3,
    baths: 3,
    sqm: 260,
    titleType: 'C of O',
    verified: true,
    images: [PHOTOS.bungalow1, PHOTOS.living, PHOTOS.kitchen],
    summary: 'A solid family bungalow on a spacious plot in one of Enugu’s most established neighbourhoods.',
    description: [
      'A well-built detached bungalow on a full plot in Independence Layout, surrounded by mature trees and long-standing family homes. The house has been freshly painted and rewired.',
      'It offers three bedrooms, a large living room, a separate dining area and a fitted kitchen. The compound is fenced, with a gate, a borehole and space to extend.',
    ],
    features: ['Fenced compound with gate', 'Fresh paint and new wiring', 'Borehole and overhead tank', 'En-suite master bedroom', 'Space for a garden or extension', 'Kitchen store and pantry', '2-car carport', 'C of O title'],
    highlights: ['Close to Ogui Road and Enugu State Secretariat', 'Near reputable primary and secondary schools', 'Quiet, tree-lined street', '10 minutes to Polo Park Mall'],
    map: { lat: 6.4413, lng: 7.5038 },
    agent: AGENTS.chinedu,
    listed: '2026-10-28',
  },
  {
    slug: 'ibadan-bodija-4-bedroom-bungalow',
    title: '4-Bedroom Family Bungalow in Bodija',
    purpose: 'Buy House',
    type: 'Bungalow',
    state: 'Oyo',
    city: 'Ibadan',
    neighborhood: 'Bodija',
    price: 95_000_000,
    beds: 4,
    baths: 4,
    sqm: 320,
    titleType: 'Registered Survey',
    verified: false,
    images: [PHOTOS.bungalow2, PHOTOS.living],
    summary: 'A roomy bungalow on a corner plot in old Bodija, ideal for a large family or home office.',
    description: [
      'This four-bedroom bungalow sits on a corner plot in the leafy Bodija area of Ibadan. The rooms are generous, and the sitting room can hold a large family gathering with ease.',
      'There is a separate boys quarter, a fenced yard and a gate. The title has a registered survey and the seller is processing the deed of assignment.',
    ],
    features: ['Corner plot with two gates', 'Separate boys quarter', 'All rooms en-suite', 'Large sitting room', 'Kitchen with store', 'Fenced and gated', 'Water borehole', 'Space for 4 cars'],
    highlights: ['Close to Bodija Market and Iwo Road', 'Near University of Ibadan and UCH', 'Wide, motorable streets', 'Established, peaceful residential area'],
    map: { lat: 7.4162, lng: 3.9051 },
    agent: AGENTS.funmi,
    listed: '2026-11-02',
  },
  {
    slug: 'kano-nassarawa-gra-garden-bungalow',
    title: '3-Bedroom Bungalow with Garden, Nassarawa GRA',
    purpose: 'Buy House',
    type: 'Bungalow',
    state: 'Kano',
    city: 'Kano',
    neighborhood: 'Nassarawa GRA',
    price: 62_000_000,
    beds: 3,
    baths: 3,
    sqm: 240,
    titleType: 'R of O',
    verified: true,
    images: [PHOTOS.bungalowKano, PHOTOS.kitchen, PHOTOS.bungalow1],
    summary: 'A cool, well-kept bungalow with a private garden in the calm Nassarawa GRA.',
    description: [
      'A neat bungalow in the government reserved area of Nassarawa, Kano. The house is built for comfort in the northern climate, with high ceilings and cross ventilation in every room.',
      'A shaded garden runs along the side of the house. There is a living room, a dining area, a fitted kitchen and a small store. The Right of Occupancy is registered and up to date.',
    ],
    features: ['Registered R of O', 'Private garden', 'High ceilings and cross ventilation', 'Fitted kitchen', 'En-suite master bedroom', 'Boys quarter', 'Borehole and tank', 'Secure parking for 2 cars'],
    highlights: ['Close to Nassarawa General Hospital', 'Near Kano Golf Club and government offices', 'Calm, low-traffic street', '15 minutes to Kano city centre'],
    map: { lat: 12.0062, lng: 8.5312 },
    agent: AGENTS.amina,
    listed: '2026-09-18',
  },
  {
    slug: 'gwarinpa-3-bedroom-serviced-flat-rent',
    title: '3-Bedroom Serviced Flat in Gwarinpa',
    purpose: 'Rent',
    type: 'Flat',
    state: 'FCT Abuja',
    city: 'Abuja',
    neighborhood: 'Gwarinpa',
    price: 4_500_000,
    beds: 3,
    baths: 3,
    sqm: 150,
    titleType: 'C of O',
    verified: true,
    featured: true,
    images: [PHOTOS.flat1, PHOTOS.flatInterior, PHOTOS.living],
    summary: 'A serviced three-bedroom flat in a secure Gwarinpa estate with backup power and water.',
    description: [
      'A bright, serviced flat on the first floor of a small block in Gwarinpa. The rent includes security, refuse collection, water and maintenance of the common areas.',
      'The flat has a fitted kitchen, a balcony overlooking the courtyard and three bedrooms, including a master bedroom with its own bathroom. Service charge is included in the annual rent shown.',
    ],
    features: ['24-hour security', 'Diesel generator backup', 'Treated borehole water', 'Fitted kitchen cabinets', 'Balcony', 'All rooms en-suite', 'Dedicated parking space', 'Refuse collection included'],
    highlights: ['Close to Gwarinpa Modern Market and 3rd Avenue', 'Near good schools and clinics', 'Direct road to Wuse, Jabi and Kubwa', 'Quiet, family-friendly estate'],
    map: { lat: 9.1081, lng: 7.4062 },
    agent: AGENTS.adaeze,
    listed: '2026-12-08',
  },
  {
    slug: 'ikoyi-2-bedroom-luxury-flat-rent',
    title: '2-Bedroom Luxury Flat in Ikoyi',
    purpose: 'Rent',
    type: 'Flat',
    state: 'Lagos',
    city: 'Lagos',
    neighborhood: 'Ikoyi',
    price: 8_500_000,
    beds: 2,
    baths: 3,
    sqm: 140,
    titleType: 'C of O',
    verified: true,
    featured: true,
    images: [PHOTOS.flatInterior, PHOTOS.living, PHOTOS.flat1],
    summary: 'An elegant two-bedroom flat in Old Ikoyi with a balcony, pool access and 24-hour power.',
    description: [
      'A tastefully finished two-bedroom apartment in a small, well-managed building in Ikoyi. The flat is let partly furnished and has a wide balcony facing the pool.',
      'The building offers 24-hour power, a lift, a gym and secure parking. The annual rent is inclusive of service charge.',
    ],
    features: ['Partly furnished', '24-hour power supply', 'Swimming pool and gym', 'Elevator', '24-hour security', 'Balcony', 'Fitted kitchen with oven', 'One covered parking space'],
    highlights: ['Close to Awolowo Road and Falomo Shopping Centre', 'Near top restaurants and private schools', 'Short drive to Ikoyi Link Bridge and Victoria Island', 'Quiet, secure street'],
    map: { lat: 6.4523, lng: 3.4362 },
    agent: AGENTS.tunde,
    listed: '2026-12-02',
  },
  {
    slug: 'wuse-2-2-bedroom-flat-rent',
    title: '2-Bedroom Flat in Wuse 2',
    purpose: 'Rent',
    type: 'Flat',
    state: 'FCT Abuja',
    city: 'Abuja',
    neighborhood: 'Wuse 2',
    price: 6_000_000,
    beds: 2,
    baths: 2,
    sqm: 120,
    titleType: "Governor's Consent",
    verified: true,
    images: [PHOTOS.living, PHOTOS.flatInterior, PHOTOS.kitchen],
    summary: 'A central city flat in Wuse 2, steps from offices, banks and restaurants.',
    description: [
      'A modern two-bedroom flat in the heart of Wuse 2, ideal for professionals or a small family. The apartment has an open living and dining area, a fitted kitchen and two en-suite bedrooms.',
      'The compound is gated with 24-hour security and backup power. Rent is paid yearly, and a professional service charge applies.',
    ],
    features: ['24-hour security', 'Backup generator', 'Fitted kitchen', 'En-suite bedrooms', 'Gated compound', 'Parking space', 'Water heater', 'Lift access'],
    highlights: ['Walking distance to Wuse 2 offices and banks', 'Close to Jabi Lake Mall and Sheraton', 'Many restaurants and cafes nearby', 'Easy transport to Maitama and Garki'],
    map: { lat: 9.0735, lng: 7.4665 },
    agent: AGENTS.adaeze,
    listed: '2026-11-25',
  },
  {
    slug: 'old-gra-port-harcourt-2-bedroom-flat-rent',
    title: '2-Bedroom Flat in Old GRA, Port Harcourt',
    purpose: 'Rent',
    type: 'Flat',
    state: 'Rivers',
    city: 'Port Harcourt',
    neighborhood: 'Old GRA',
    price: 3_800_000,
    beds: 2,
    baths: 2,
    sqm: 118,
    titleType: 'C of O',
    verified: false,
    images: [PHOTOS.flatOldGra, PHOTOS.flatInterior, PHOTOS.flat1],
    summary: 'A quiet, well-kept flat in Old GRA with a large balcony and secure parking.',
    description: [
      'A comfortable two-bedroom flat on the first floor of a family-owned block in Old GRA. The rooms are spacious and the balcony looks over a tree-filled compound.',
      'The compound has a gate, steady water supply and parking for two cars. The landlord accepts annual rent with a refundable caution deposit.',
    ],
    features: ['Large balcony', 'Gated compound', 'Parking for 2 cars', 'Borehole water', 'Fitted kitchen', 'En-suite master bedroom', 'Water heater', 'Prepaid meter'],
    highlights: ['Close to GRA Junction and Aba Road', 'Near Port Harcourt Golf Club', 'Short drive to Government House and banks', 'Quiet residential street'],
    map: { lat: 4.7932, lng: 7.0034 },
    agent: AGENTS.ibimina,
    listed: '2026-10-15',
  },
  {
    slug: 'trans-ekulu-enugu-3-bedroom-flat-rent',
    title: '3-Bedroom Flat in Trans-Ekulu, Enugu',
    purpose: 'Rent',
    type: 'Flat',
    state: 'Enugu',
    city: 'Enugu',
    neighborhood: 'Trans-Ekulu',
    price: 1_800_000,
    beds: 3,
    baths: 2,
    sqm: 130,
    titleType: 'Registered Survey',
    verified: false,
    images: [PHOTOS.flatEnugu, PHOTOS.flatInterior, PHOTOS.living, PHOTOS.flat1],
    summary: 'A family-sized flat in Trans-Ekulu with a spacious living room and easy access to Abakpa.',
    description: [
      'This three-bedroom flat in Trans-Ekulu offers good value for families working in Enugu. The living room is large enough for a dining corner, and the kitchen has a separate store.',
      'The block sits in a fenced compound with a borehole and parking. Annual rent is paid in advance, and the landlord asks for a caution deposit.',
    ],
    features: ['Fenced compound', 'Borehole water', 'Kitchen store', 'Spacious living room', 'Parking space', 'Prepaid meter', 'En-suite master bedroom', 'Tiled floors throughout'],
    highlights: ['Close to Abakpa Market and Nike Road', 'Near primary and secondary schools', 'Easy transport to Ogui and Enugu city centre', '10 minutes to Enugu State University of Science and Technology'],
    map: { lat: 6.4691, lng: 7.5221 },
    agent: AGENTS.chinedu,
    listed: '2026-11-08',
  },
  {
    slug: 'ring-road-ibadan-2-bedroom-flat-rent',
    title: '2-Bedroom Flat near Ring Road, Ibadan',
    purpose: 'Rent',
    type: 'Flat',
    state: 'Oyo',
    city: 'Ibadan',
    neighborhood: 'Ring Road',
    price: 1_500_000,
    beds: 2,
    baths: 2,
    sqm: 100,
    titleType: 'R of O',
    verified: false,
    images: [PHOTOS.flatIbadan, PHOTOS.flatInterior, PHOTOS.flat1],
    summary: 'An affordable two-bedroom flat in a quiet Ibadan block close to Ring Road.',
    description: [
      'A neat two-bedroom flat in a well-kept block off Ring Road, Ibadan. The flat has been recently repainted and has prepaid electricity.',
      'It is ideal for a young family or professionals. Water is available from a shared borehole, and there is room to park two cars in the compound.',
    ],
    features: ['Freshly painted', 'Prepaid electricity meter', 'Borehole water', 'En-suite master bedroom', 'Kitchen cabinets', 'Parking for 2 cars', 'Tiled floors', 'Shared compound'],
    highlights: ['Close to Ring Road Shopping Centre', 'Near University College Hospital (UCH)', 'Good road links to Challenge and Mokola', 'Near schools and a local market'],
    map: { lat: 7.3582, lng: 3.8751 },
    agent: AGENTS.funmi,
    listed: '2026-11-28',
  },
  {
    slug: 'lekki-phase-2-4-bedroom-duplex-rent',
    title: '4-Bedroom Duplex in Lekki Phase 2',
    purpose: 'Rent',
    type: 'Duplex',
    state: 'Lagos',
    city: 'Lagos',
    neighborhood: 'Lekki Phase 2',
    price: 12_000_000,
    beds: 4,
    baths: 5,
    sqm: 350,
    titleType: 'Excision',
    verified: true,
    images: [PHOTOS.duplexLekki2, PHOTOS.living, PHOTOS.kitchen],
    summary: 'A bright family duplex in a gated Lekki Phase 2 estate with a private garden.',
    description: [
      'A modern four-bedroom duplex in a gated estate in Lekki Phase 2, let on an annual basis. The house has a private garden, a fitted kitchen and a large living room.',
      'All four bedrooms are en-suite. The estate provides 24-hour security, a playground and constant power from a shared generator.',
    ],
    features: ['Gated estate with 24-hour security', 'Private garden', 'All rooms en-suite', 'Fitted kitchen with oven', 'Shared generator backup', 'Boys quarter', 'Parking for 3 cars', 'Estate playground'],
    highlights: ['Short drive to Lekki Phase 1 and Nike Art Gallery', 'Close to schools and supermarkets on Admiralty Way', 'Easy access to Lekki-Epe Expressway', 'Quiet cul-de-sac with families'],
    map: { lat: 6.4487, lng: 3.4812 },
    agent: AGENTS.tunde,
    listed: '2026-12-06',
  },
  {
    slug: 'wuse-commercial-office-building',
    title: 'Commercial Office Building on 800 sqm, Wuse',
    purpose: 'Buy House',
    type: 'Commercial',
    state: 'FCT Abuja',
    city: 'Abuja',
    neighborhood: 'Wuse Zone 4',
    price: 380_000_000,
    beds: 0,
    baths: 6,
    sqm: 800,
    titleType: "Governor's Consent",
    verified: true,
    images: [PHOTOS.commercial, PHOTOS.commercial2],
    summary: 'A fully let three-floor office building in Wuse Zone 4 with steady rental income.',
    description: [
      'A standalone commercial building in Wuse Zone 4, currently let to two corporate tenants. The building has three floors, a lift, a large car park and a standby generator.',
      'Each floor is finished with open-plan offices, meeting rooms and male and female toilets. The property comes with a valid Governor’s Consent and a renewing tenancy schedule.',
    ],
    features: ['Three floors plus penthouse', 'Elevator', 'Standby generator', '12-car parking', 'Currently let to 2 tenants', 'Fire alarm and CCTV', 'Central air conditioning', 'Good title documentation'],
    highlights: ['Central Wuse business district location', 'Close to banks, embassies and government offices', 'Direct access to Ahmadu Bello Way', 'Strong rental demand in the area'],
    map: { lat: 9.0678, lng: 7.4712 },
    agent: AGENTS.adaeze,
    listed: '2026-10-22',
  },
  {
    slug: 'victoria-island-commercial-space-rent',
    title: 'Prime Commercial Space on Adeola Odeku',
    purpose: 'Rent',
    type: 'Commercial',
    state: 'Lagos',
    city: 'Lagos',
    neighborhood: 'Victoria Island',
    price: 18_000_000,
    beds: 0,
    baths: 2,
    sqm: 300,
    titleType: 'C of O',
    verified: true,
    images: [PHOTOS.commercial2, PHOTOS.commercial],
    summary: 'A ground-floor commercial space in a busy Victoria Island office building.',
    description: [
      'This ground-floor space sits in a prime building on Adeola Odeku Street, Victoria Island. It has a wide glass frontage, high foot traffic and a private entrance.',
      'The unit is suitable for a bank branch, restaurant, showroom or corporate office. Building facilities include 24-hour security, lifts and parking for staff.',
    ],
    features: ['Wide glass frontage', 'Private entrance', '24-hour power supply', 'Elevator access', 'Secure parking', 'Fire safety system', 'Male and female toilets', 'High foot traffic'],
    highlights: ['On Adeola Odeku Street, near major banks', 'Close to Eko Hotel and Silverbird Galleria', 'Surrounded by offices and retail', 'Easy access to Ozumba Mbadiwe Avenue'],
    map: { lat: 6.4282, lng: 3.4206 },
    agent: AGENTS.tunde,
    listed: '2026-11-15',
  },
  {
    slug: 'kiyami-serviced-estate-plot-abuja',
    title: 'Serviced Estate Plot in Kiyami, Abuja',
    purpose: 'Buy Land',
    type: 'Estate Plot',
    state: 'FCT Abuja',
    city: 'Abuja',
    neighborhood: 'Kiyami',
    price: 42_000_000,
    beds: 0,
    baths: 0,
    sqm: 500,
    titleType: "Governor's Consent",
    verified: true,
    featured: true,
    images: [PHOTOS.landEstate, PHOTOS.landDry],
    summary: 'A fully serviced 500 sqm plot in a gated Abuja estate, ready to build.',
    description: [
      'A clean, surveyed plot of 500 sqm in the gated Kiyami Estate, off the Airport Road corridor. The plot is dry, level and fenced at the perimeter of the estate.',
      'The estate provides tarred roads, street lights, a central borehole and a gatehouse. Governor’s Consent is available, and building can start immediately.',
    ],
    features: ['500 sqm corner plot', 'Dry, level land', 'Tarred estate roads', 'Street lighting', 'Central water supply', 'Gatehouse and security', 'Allocation letter and survey', 'No hidden fees'],
    highlights: ['15 minutes to Nnamdi Azikiwe International Airport', 'Close to Kiyami and Lugbe communities', 'Fast-developing residential corridor', 'Ready for immediate building'],
    map: { lat: 9.0082, lng: 7.3718 },
    agent: AGENTS.adaeze,
    listed: '2026-11-30',
  },
  {
    slug: 'epe-dry-land-two-plots',
    title: '2 Plots of Dry Land near Epe Resort Road',
    purpose: 'Buy Land',
    type: 'Dry Land',
    state: 'Lagos',
    city: 'Epe',
    neighborhood: 'Epe Resort Road',
    price: 18_000_000,
    beds: 0,
    baths: 0,
    sqm: 1000,
    titleType: 'Excision',
    verified: true,
    featured: true,
    images: [PHOTOS.landDry, PHOTOS.landEstate],
    summary: 'Two contiguous dry plots with excision, ideal for a country home or farm estate.',
    description: [
      'Two contiguous plots of 500 sqm each (1,000 sqm total) on dry, sandy land near Epe Resort Road. The land is clear, with no drainage or erosion issues.',
      'The title is covered by a registered excision. It is a short drive from Epe town and the proposed Lekki-Epe International Airport site.',
    ],
    features: ['Two plots sold together', 'Dry, sandy soil', 'Registered excision', 'Clear boundary and survey beacons', 'Motorable access road', 'Fast-growing area', 'Ideal for a country home', 'No government acquisition'],
    highlights: ['Short drive to Epe town and Epe Fish Market', 'Near the proposed Lekki Airport site', 'Growing demand for holiday homes', 'Accessible from Lekki-Epe Expressway'],
    map: { lat: 6.5852, lng: 3.9834 },
    agent: AGENTS.tunde,
    listed: '2026-11-18',
  },
  {
    slug: 'woji-port-harcourt-dry-land',
    title: 'Palm-Fringed Dry Land in Woji, Port Harcourt',
    purpose: 'Buy Land',
    type: 'Dry Land',
    state: 'Rivers',
    city: 'Port Harcourt',
    neighborhood: 'Woji',
    price: 24_000_000,
    beds: 0,
    baths: 0,
    sqm: 1000,
    titleType: 'C of O',
    verified: true,
    images: [PHOTOS.landWoji, PHOTOS.landEstate, PHOTOS.landDry],
    summary: 'A full plot of dry land in Woji with a C of O, suitable for a family home or rental block.',
    description: [
      'A 1,000 sqm plot of dry land on a quiet street in Woji, Port Harcourt. The land is well above flood level and has palm trees along the back boundary.',
      'A Certificate of Occupancy is available. The area is fast developing with new homes, schools and small businesses.',
    ],
    features: ['1,000 sqm plot', 'C of O title', 'Dry and elevated land', 'Survey beacons in place', 'Motorable access road', 'No flooding history', 'Suitable for residential or commercial use', 'Clean, unencumbered title'],
    highlights: ['Close to Woji Road and Trans-Amadi', 'Short drive to Port Harcourt city centre', 'Near schools and a new mall', 'Developing residential neighbourhood'],
    map: { lat: 4.8512, lng: 7.0624 },
    agent: AGENTS.ibimina,
    listed: '2026-10-30',
  },
  {
    slug: 'alakia-ibadan-estate-plot',
    title: 'Estate Plot in Alakia GRA, Ibadan',
    purpose: 'Buy Land',
    type: 'Estate Plot',
    state: 'Oyo',
    city: 'Ibadan',
    neighborhood: 'Alakia',
    price: 9_500_000,
    beds: 0,
    baths: 0,
    sqm: 450,
    titleType: 'Registered Survey',
    verified: false,
    images: [PHOTOS.plotAlakia, PHOTOS.landEstate, PHOTOS.landDry],
    summary: 'An affordable 450 sqm plot in a developing estate near Alakia, Ibadan.',
    description: [
      'A 450 sqm plot in a planned residential estate near Alakia GRA, Ibadan. The estate is graded and a new access road is under construction.',
      'The plot is covered by a registered survey. The seller provides a deed of assignment and allocation letter at handover.',
    ],
    features: ['450 sqm plot', 'Registered survey', 'Graded estate layout', 'New access road', 'Deed of assignment', 'Allocation letter', 'Dry land', 'Flexible payment plan available'],
    highlights: ['Close to Alakia and Olodo', 'Near the Ibadan-Iwo Road axis', 'Quiet residential area', 'Fast-developing neighbourhood'],
    map: { lat: 7.3841, lng: 3.9642 },
    agent: AGENTS.funmi,
    listed: '2026-11-05',
  },
  {
    slug: 'sharada-kano-corner-estate-plot',
    title: 'Corner Estate Plot in Sharada, Kano',
    purpose: 'Buy Land',
    type: 'Estate Plot',
    state: 'Kano',
    city: 'Kano',
    neighborhood: 'Sharada',
    price: 7_200_000,
    beds: 0,
    baths: 0,
    sqm: 600,
    titleType: 'R of O',
    verified: true,
    images: [PHOTOS.plotSharada, PHOTOS.landEstate, PHOTOS.landDry],
    summary: 'A corner plot of 600 sqm in Sharada with a registered Right of Occupancy.',
    description: [
      'A spacious corner plot in the Sharada area of Kano, close to the industrial layout and the ring road. The land is dry and level, with a wall on one side.',
      'The plot has a registered Right of Occupancy and a valid survey plan. It is suitable for a family compound or rental flats.',
    ],
    features: ['600 sqm corner plot', 'Registered R of O', 'Dry and level land', 'Survey plan available', 'Motorable road access', 'Perimeter wall on one side', 'Close to ring road', 'Clean title'],
    highlights: ['Near Sharada Industrial Estate', 'Easy link to Kano city centre', 'Growing demand for rental homes', 'Close to schools and a market'],
    map: { lat: 11.9732, lng: 8.4683 },
    agent: AGENTS.amina,
    listed: '2026-10-10',
  },
]

export function findProperty(slug: string | undefined) {
  return PROPERTIES.find((p) => p.slug === slug)
}

export const FEATURED_CITIES = [
  { city: 'Abuja', state: 'FCT Abuja', image: PHOTOS.cities.Abuja, blurb: 'The capital, with premium homes in Guzape, Mabushi and Wuse.' },
  { city: 'Lagos', state: 'Lagos', image: PHOTOS.cities.Lagos, blurb: 'From Lekki and Ikoyi to Epe, find homes, flats and land.' },
  { city: 'Port Harcourt', state: 'Rivers', image: PHOTOS.cities['Port Harcourt'], blurb: 'Riverside homes, family flats and dry land in Woji.' },
  { city: 'Enugu', state: 'Enugu', image: PHOTOS.cities.Enugu, blurb: 'Cool, calm neighbourhoods like Independence Layout.' },
  { city: 'Ibadan', state: 'Oyo', image: PHOTOS.cities.Ibadan, blurb: 'Spacious bungalows and affordable estate plots.' },
  { city: 'Kano', state: 'Kano', image: PHOTOS.cities.Kano, blurb: 'Well-planned GRA homes and estate land in Sharada.' },
] as const

export const TRUST_POINTS = [
  { id: 'coverage', title: 'Nationwide coverage', body: 'Listings in all 36 states and the FCT, with agents on the ground.' },
  { id: 'titles', title: 'Verified land documentation', body: 'Every title is checked before it earns our gold Verified Title badge.' },
  { id: 'fees', title: 'Transparent agency fees', body: 'Clear fees agreed in writing before any inspection or payment.' },
  { id: 'inspections', title: 'Fast inspection scheduling', body: 'Book a site visit or live video tour in under a minute.' },
] as const
