import type { Destination } from './types';
import { BIHAR, ODISHA, WB } from './feeders';

/** Odisha, Jharkhand, Bihar and West Bengal. */
export const EAST: Destination[] = [
  // ── Odisha ────────────────────────────────────────────────────────────────
  {
    name: 'Puri',
    state: 'Odisha',
    kind: 'temple',
    tradition: 'hindu',
    sets: ['char-dham'],
    knownFor: 'Jagannath temple, and the eastern Char Dham',
    blurb:
      'Puri is the eastern dham of the cardinal four, and the Jagannath temple dominates the town completely — non-Hindus are not admitted inside, and the library roof opposite is where visitors who cannot enter get their view. Phones, cameras and leather are left at the lockers outside. The Rath Yatra in Ashadha moves the deities onto chariots and draws a crowd that effectively closes the town for days.',
    bestTime: 'October to February. Rath Yatra falls in June or July.',
    from: [...ODISHA, 'kolkata', 'visakhapatnam', 'ranchi'],
  },
  {
    name: 'Konark',
    state: 'Odisha',
    kind: 'heritage',
    knownFor: 'The Sun Temple, built as a stone chariot',
    blurb:
      'Konark is the thirteenth-century Sun Temple, built as a chariot with twenty-four carved wheels, and what stands is the jagamohana — the main tower collapsed centuries ago. It is a short, flat drive up the coast from Puri, which is why the two are almost always one trip, with Chandrabhaga beach in between. The carving is at its best in low morning light.',
    bestTime: 'October to February.',
    from: [...ODISHA, 'kolkata', 'visakhapatnam'],
  },

  {
    name: 'Chilika Lake',
    state: 'Odisha',
    slug: 'chilika',
    kind: 'nature',
    knownFor: 'Asia’s largest brackish lagoon, and the Irrawaddy dolphins',
    blurb:
      'Chilika is a lagoon the size of a small district, and which jetty you drive to decides what you see: Satapada for the Irrawaddy dolphins, Barkul or Rambha for the islands, and Mangalajodi at the north end for the winter birds. They are hours apart by road, so pick one. Kalijai temple on its island is the pilgrimage side of the lake and busiest at Makar Sankranti.',
    bestTime: 'November to February for birds; dolphins all year.',
    from: [...ODISHA, 'bhubaneswar', 'visakhapatnam'],
  },
  {
    name: 'Simlipal',
    state: 'Odisha',
    kind: 'wildlife',
    knownFor: 'A tiger reserve with the Barehipani and Joranda falls',
    blurb:
      'Simlipal is a tiger reserve big enough to drive through, with the Barehipani fall dropping nearly four hundred metres inside it, and the forest department issues vehicle permits at Pithabata and Jashipur for a route rather than a safari slot. Private cars are allowed on that route with a permit, which is unusual among Indian parks. It is closed through the monsoon and the inner roads are rough in any season.',
    bestTime: 'November to June. Closed mid-June to mid-October.',
    from: ['baripada', 'balasore', 'cuttack', 'bhubaneswar', 'kolkata', 'rourkela', 'jamshedpur'],
  },
  {
    name: 'Chandipur',
    state: 'Odisha',
    kind: 'beach',
    knownFor: 'A beach where the sea withdraws kilometres at low tide',
    blurb:
      'Chandipur is the beach where the water goes out so far at low tide that you walk on the seabed, and comes back the same way — which means the whole visit is planned around the tide table rather than the time of day. Locals sell red crabs and the dunes behind the beach are worth the walk. It is near Balasore on the north Odisha coast and is a straightforward drive from Kolkata.',
    bestTime: 'October to March. Check the tide times before you set out.',
    from: ['balasore', 'baripada', 'cuttack', 'bhubaneswar', 'kolkata', 'kharagpur', 'rourkela'],
  },
  {
    name: 'Gopalpur',
    state: 'Odisha',
    kind: 'beach',
    knownFor: 'An old colonial port beach south of Berhampur',
    blurb:
      'Gopalpur-on-Sea was a working port for Burma trade and the broken jetty and the lighthouse are still there, which gives the beach a character the newer resorts on this coast do not have. The sea here has a strong undertow and is better for walking than swimming. It is close to Berhampur and usually combined with Chilika or Taptapani on the same trip.',
    bestTime: 'October to March.',
    from: ['berhampur', 'bhubaneswar', 'cuttack', 'puri', 'visakhapatnam', 'sambalpur', 'rourkela'],
  },
  {
    name: 'Daringbadi',
    state: 'Odisha',
    kind: 'hill',
    knownFor: 'The Kashmir of Odisha, in the Kandhamal hills',
    blurb:
      'Daringbadi is the one place in Odisha that gets cold enough for frost, a pine-and-coffee plateau in Kandhamal with Doluri river and Putudi falls below it. It is a long climb up from Berhampur or Bhubaneswar on narrow district roads and there is very little in the town itself, so book a stay first. Tribal weekly markets along the way are the better part of the drive.',
    bestTime: 'November to February for the cold; monsoon for the green.',
    from: ['berhampur', 'bhubaneswar', 'cuttack', 'sambalpur', 'puri', 'rourkela'],
  },
  {
    name: 'Bhitarkanika',
    state: 'Odisha',
    kind: 'wildlife',
    knownFor: 'Mangrove creeks with the largest saltwater crocodiles in India',
    blurb:
      'Bhitarkanika is reached by boat from Khola or Gupti after the road ends, and it holds the biggest saltwater crocodiles in the country — some over six metres — along with a heronry at Bagagahana in the breeding season. Gahirmatha beach nearby is where olive ridley turtles come ashore in lakhs, and that stretch is closed to visitors while they do. Permits come through the forest department at the entry point.',
    bestTime: 'November to February. Closed in the monsoon.',
    from: ['cuttack', 'bhubaneswar', 'balasore', 'puri', 'baripada', 'kolkata', 'berhampur'],
  },
  // ── Jharkhand ─────────────────────────────────────────────────────────────
  {
    name: 'Deoghar',
    state: 'Jharkhand',
    kind: 'temple',
    tradition: 'hindu',
    sets: ['jyotirlinga'],
    knownFor: 'Baidyanath Dham, one of the twelve Jyotirlingas',
    blurb:
      'Baidyanath Dham at Deoghar is a Jyotirlinga, and what makes it unlike the others is Shravan: through that month lakhs of kanwariyas walk the road from Sultanganj on the Ganga carrying water, and the highway is given over to them — a car will not get near the temple and should not try. Outside Shravan it is a straightforward drive from Dhanbad, Patna or Ranchi. Basukinath, a short distance away, is part of the same pilgrimage for most visitors.',
    bestTime: 'October to March. Shravan, roughly July to August, is extraordinary and impassable.',
    from: ['dhanbad', 'ranchi', 'bokaro', 'patna', 'bhagalpur', 'giridih', 'kolkata', 'asansol'],
  },
  {
    name: 'Shikharji',
    state: 'Jharkhand',
    kind: 'pilgrimage',
    tradition: 'jain',
    sets: ['jain-tirth'],
    knownFor: 'Parasnath hill, where twenty Tirthankaras attained moksha',
    blurb:
      'Shikharji on Parasnath hill is the holiest site in Jainism, and it is also the hardest day on this list: the full parikrama over the summit tonks is a walk of around twenty-seven kilometres, started in the dark and finished in the afternoon. Doli carriers are available and heavily used. Madhuban at the foot is where the dharamshalas are and where the car waits — which it does for most of a day.',
    bestTime: 'November to February. Start before dawn.',
    from: ['giridih', 'dhanbad', 'bokaro', 'ranchi', 'patna', 'kolkata', 'asansol', 'jamshedpur'],
  },

  {
    name: 'Netarhat',
    state: 'Jharkhand',
    kind: 'hill',
    knownFor: 'The queen of the Chotanagpur plateau, and Magnolia Point',
    blurb:
      'Netarhat is a plateau hill station well out from Ranchi, and what people come for is Magnolia Point for the sunset and the Lower Ghaghri falls below it. There is very little town — a school, a few guest houses and a lot of sal forest — so plan to eat where you sleep. The road in is single-lane through forest for the last stretch and is best driven in daylight.',
    bestTime: 'October to March.',
    from: ['ranchi', 'hazaribagh', 'bokaro', 'dhanbad', 'jamshedpur', 'patna', 'gaya'],
  },
  {
    name: 'Betla',
    state: 'Jharkhand',
    kind: 'wildlife',
    knownFor: 'Palamu tiger reserve, with two forts inside the forest',
    blurb:
      'Betla is the visitor end of Palamu, the reserve where the first scientific tiger census in the world was carried out in 1932, and the two Palamu forts sitting inside the forest are the reason it is worth a day even when the animals do not show. Elephant and gaur are the likelier sightings. It is an easy run from Ranchi and often paired with Netarhat on the same loop.',
    bestTime: 'November to March.',
    from: ['ranchi', 'hazaribagh', 'dhanbad', 'bokaro', 'gaya', 'patna', 'jamshedpur'],
  },
  {
    name: 'Rajrappa',
    state: 'Jharkhand',
    kind: 'temple',
    tradition: 'hindu',
    knownFor: 'Chhinnamasta Devi at the Damodar–Bhera confluence',
    blurb:
      'Rajrappa is a Chhinnamasta temple at the point where the Bhera falls into the Damodar, and it is one of the few major shrines to that form of the goddess anywhere — a Tantric site, with animal sacrifice still performed, which visitors should know before they arrive. The waterfall at the sangam is the other half of the visit. It is a short run from Ramgarh and an easy half day from Ranchi or Bokaro.',
    bestTime: 'October to March. Busiest on Tuesdays and at Navratri.',
    from: ['ranchi', 'bokaro', 'hazaribagh', 'dhanbad', 'giridih', 'jamshedpur', 'deoghar'],
  },
  {
    name: 'Patratu Valley',
    state: 'Jharkhand',
    slug: 'patratu',
    kind: 'nature',
    knownFor: 'A hairpin ghat road above the Patratu dam',
    blurb:
      'Patratu is a drive rather than a destination — a set of hairpins down from the Ranchi plateau with the dam reservoir opening up below, and the viewpoints along the ghat are the whole point. There is boating on the lake at the bottom and very little else, which suits a half day. The road is good and the traffic is almost all weekend traffic from Ranchi.',
    bestTime: 'July to February. Best in and just after the monsoon.',
    from: ['ranchi', 'bokaro', 'hazaribagh', 'dhanbad', 'jamshedpur', 'giridih'],
  },
  {
    name: 'Hundru Falls',
    state: 'Jharkhand',
    slug: 'hundru',
    kind: 'nature',
    knownFor: 'The Subarnarekha dropping ninety-eight metres',
    blurb:
      'Hundru is the Subarnarekha coming off the Ranchi plateau in one long drop, and the way to see it properly is the staircase of some seven hundred steps down to the pool at the base — which is a harder walk back up than it looks. The flow is enormous in the monsoon and modest by March. Jonha and Dassam falls are on different roads out of Ranchi and make a separate day each.',
    bestTime: 'August to December.',
    from: ['ranchi', 'bokaro', 'dhanbad', 'hazaribagh', 'jamshedpur', 'giridih', 'purnia'],
  },
  // ── Bihar: the Buddhist circuit and Patna Sahib ───────────────────────────
  {
    name: 'Bodh Gaya',
    state: 'Bihar',
    slug: 'bodh-gaya',
    kind: 'pilgrimage',
    tradition: 'buddhist',
    sets: ['buddhist-circuit'],
    knownFor: 'The Mahabodhi temple and the Bodhi tree',
    blurb:
      'Bodh Gaya is where the Buddha is held to have attained enlightenment, and the Mahabodhi complex around the Bodhi tree is a World Heritage site. The town is small and ringed by monasteries built by almost every Buddhist country, which is a large part of what makes a day here interesting. Winter brings the Tibetan community down in numbers and the teachings that come with them.',
    bestTime: 'October to March.',
    from: ['gaya', 'patna', 'varanasi', 'ranchi', 'kolkata', 'bihar-sharif'],
  },
  {
    name: 'Rajgir',
    state: 'Bihar',
    kind: 'pilgrimage',
    tradition: 'buddhist',
    sets: ['buddhist-circuit'],
    knownFor: 'Vulture’s Peak, the hot springs and the Vishwa Shanti Stupa',
    blurb:
      'Rajgir was the capital of Magadha and the place the Buddha spent several rainy seasons, and it is the most varied stop on the circuit: Gridhakuta where he preached, the hot springs still in use, the Jain temples on the ridges, and the Vishwa Shanti Stupa at the top reached by a single-seat ropeway. The ropeway is the thing people remember. Nalanda is minutes away, so the two are one day.',
    bestTime: 'October to March.',
    from: [...BIHAR, 'ranchi', 'varanasi', 'kolkata'],
  },
  {
    name: 'Nalanda',
    state: 'Bihar',
    kind: 'heritage',
    tradition: 'buddhist',
    sets: ['buddhist-circuit'],
    knownFor: 'The excavated ruins of the monastic university',
    blurb:
      'Nalanda is the excavated footprint of what was a monastic university for some seven centuries — brick viharas and stupas across a large open site, which takes longer to walk than people allow for. The museum opposite holds what was found there and is worth the extra half hour. It pairs with Rajgir, which is close, and both are an easy drive from Patna or Gaya.',
    bestTime: 'October to March. The site has little shade.',
    from: [...BIHAR, 'ranchi', 'varanasi', 'kolkata'],
  },
  {
    name: 'Vaishali',
    state: 'Bihar',
    kind: 'heritage',
    tradition: 'buddhist',
    sets: ['buddhist-circuit'],
    knownFor: "Where the Buddha preached his last sermon, and an Ashokan pillar",
    blurb:
      'Vaishali is where the Buddha gave his final sermon and where the second Buddhist council was held, and it is also a major Jain site as the birthplace of Mahavira. What stands today is the Ashokan pillar, the relic stupa and the Kutagarasala Vihara, spread across open country north of the Ganga. It is a short run from Muzaffarpur or Patna and usually done on the way between them.',
    bestTime: 'October to March.',
    from: ['patna', 'muzaffarpur', 'darbhanga', 'gaya', 'varanasi', 'bihar-sharif'],
  },
  {
    name: 'Patna Sahib',
    state: 'Bihar',
    slug: 'patna-sahib',
    kind: 'pilgrimage',
    tradition: 'sikh',
    sets: ['sikh-takht'],
    knownFor: 'Takht Sri Harmandir Ji, where Guru Gobind Singh was born',
    blurb:
      'Takht Patna Sahib stands where Guru Gobind Singh was born, in the old quarter of Patna City east of the modern centre — and that is the practical point: it is a long, slow drive across Patna rather than a short hop from the station or airport. The complex holds relics of the Guru and runs the usual langar. Prakash Parv, his birth anniversary, is the day the city fills.',
    bestTime: 'October to March.',
    from: [...BIHAR, 'varanasi', 'ranchi', 'kolkata', 'lucknow'],
  },

  // ── West Bengal ───────────────────────────────────────────────────────────
  {
    name: 'Tarapith',
    state: 'West Bengal',
    kind: 'temple',
    tradition: 'hindu',
    sets: ['shakti-peetha'],
    knownFor: 'The Tara temple and the cremation ground beside it',
    blurb:
      'Tarapith in Birbhum is a Shakta site of a particular kind: the temple is one half of it and the Mahashmashan, the cremation ground behind it where the sadhus live, is the other, and visitors should understand that before they arrive. It is a straightforward drive from Kolkata or Durgapur on reasonable road. Amavasya nights are when it is most crowded and most itself.',
    bestTime: 'October to March.',
    from: [...WB, 'malda', 'patna'],
  },
  {
    name: 'Mayapur',
    state: 'West Bengal',
    kind: 'pilgrimage',
    tradition: 'hindu',
    knownFor: 'Chaitanya’s birthplace and the ISKCON world headquarters',
    blurb:
      'Mayapur is where Chaitanya Mahaprabhu was born and it is the headquarters of ISKCON worldwide, so the campus is large, organised and used to visitors — guest houses, a prasadam hall and the Temple of the Vedic Planetarium going up beside it. Navadwip across the river is the older half of the same pilgrimage and worth the ferry. It is a straightforward drive from Kolkata and the usual trip is one night over a weekend.',
    bestTime: 'October to March. Gaura Purnima in March is the big festival.',
    from: [...WB, 'malda', 'kharagpur'],
  },
  {
    name: 'Sundarbans',
    state: 'West Bengal',
    kind: 'wildlife',
    knownFor: 'Mangrove tiger country in the Ganga delta',
    blurb:
      'The Sundarbans cannot be seen from a car at all: you drive to Godkhali or Namkhana, leave the vehicle and the rest is a boat, usually two nights on one with watchtower stops at Sajnekhali and Sudhanyakhali. Tiger sightings are rare and nobody honest promises them; the point is the creeks, the crocodiles and the birds. Permits are arranged through the boat operator and foreign nationals need extra clearance.',
    bestTime: 'November to February.',
    from: ['kolkata', 'howrah', 'haldia', 'bardhaman', 'durgapur', 'asansol', 'kharagpur'],
  },
  {
    name: 'Digha',
    state: 'West Bengal',
    kind: 'beach',
    knownFor: 'The closest sea beach to Kolkata',
    blurb:
      'Digha is the beach Kolkata drives to for a weekend — a straight run down good highway, a long shallow shore at Old Digha and the newer, cleaner stretch at New Digha with the marine aquarium. Shankarpur and Mandarmani are quieter and on the same road, and Mandarmani is the one you can drive on the sand at. The sea here is muddy rather than blue; people come for the air, not the water.',
    bestTime: 'October to February. Avoid the monsoon high tides.',
    from: ['kolkata', 'howrah', 'kharagpur', 'haldia', 'bardhaman', 'durgapur', 'asansol'],
  },
  {
    name: 'Darjeeling',
    state: 'West Bengal',
    slug: 'darjeeling',
    kind: 'hill',
    knownFor: 'Tea gardens, the toy train and Kanchenjunga from Tiger Hill',
    blurb:
      'Darjeeling is up from Siliguri on a road that shares its alignment with the toy train, and the two things everyone plans around are the pre-dawn run to Tiger Hill for Kanchenjunga and a leg of the Darjeeling Himalayan Railway. The Himalayan Mountaineering Institute, the zoo and Happy Valley tea estate fill the rest of a day. Vehicles are restricted on some of the central roads, so hotels are often a short walk from where the car can stop.',
    bestTime: 'March to May and October to December.',
    from: ['siliguri', 'kolkata', 'malda', 'kharagpur', 'durgapur', 'asansol', 'howrah'],
  },
  {
    name: 'Kalimpong',
    state: 'West Bengal',
    kind: 'hill',
    knownFor: 'Flower nurseries, Durpin monastery and the Teesta valley road',
    blurb:
      'Kalimpong is the warmer, lower hill town on the other side of the Teesta from Darjeeling, known for its orchid and cactus nurseries, the Zang Dhok Palri monastery at Durpin and Deolo hill above the town. The drive up the Teesta valley from Siliguri is the prettier of the two hill roads. People usually combine it with Darjeeling or use it as the stop on the way to Gangtok.',
    bestTime: 'March to May and October to December.',
    from: ['siliguri', 'darjeeling', 'kolkata', 'malda', 'durgapur', 'asansol', 'howrah'],
  },
  {
    name: 'Bishnupur',
    state: 'West Bengal',
    kind: 'heritage',
    tradition: 'hindu',
    knownFor: 'Malla terracotta temples, and Baluchari weaving',
    blurb:
      'Bishnupur is a cluster of terracotta temples the Malla kings built when stone was not available, so the whole surface of the Rasmancha and the Jor Bangla is moulded brick panels of the epics. The temples are spread across the town with a single combined ticket. It is also where Baluchari saris are woven and where the Bishnupur gharana of music comes from, and both can be seen in a day.',
    bestTime: 'October to March. The Bishnupur Mela is in December.',
    from: [...WB, 'kharagpur', 'malda'],
  },
  {
    name: 'Shantiniketan',
    state: 'West Bengal',
    kind: 'heritage',
    knownFor: 'Tagore’s university town, now a UNESCO site',
    blurb:
      'Shantiniketan is the school and university Rabindranath Tagore built at Bolpur, where classes were held under the trees, and it carries a UNESCO listing as of 2023. Uttarayan, the house complex, and the Kala Bhavana murals are the set pieces, and the Saturday haat at Sonajhuri is the other reason people come. Term-time access to parts of the campus is restricted, so go on a weekend or during a festival.',
    bestTime: 'October to March. Poush Mela in December and Basanta Utsav at Holi.',
    from: [...WB, 'malda', 'kharagpur'],
  },
  {
    name: 'Murshidabad',
    state: 'West Bengal',
    kind: 'heritage',
    knownFor: 'Hazarduari palace, and the last capital of Bengal',
    blurb:
      'Murshidabad was the capital of Bengal before Plassey and the Hazarduari palace, the Katra mosque and the Nizamat Imambara are strung along the Bhagirathi within a short drive of each other. Across the river at Khushbagh is Siraj ud-Daulah’s grave, reached by ferry. It is a long day from Kolkata and a comfortable one from Malda, and the local silk at Jiaganj is worth the stop.',
    bestTime: 'October to March.',
    from: ['malda', 'kolkata', 'howrah', 'bardhaman', 'durgapur', 'asansol', 'siliguri'],
  },
  {
    name: 'Jaldapara',
    state: 'West Bengal',
    kind: 'wildlife',
    knownFor: 'One-horned rhino in the Dooars grassland',
    blurb:
      'Jaldapara is the Bengal rhino park, tall elephant grass along the Torsa with a sizeable one-horned population, and the elephant-back ride at dawn out of Hollong is still the way most sightings happen — slots are few and allotted to the forest lodge first. Jeep safaris run from Madarihat. It is in the Dooars on the road between Siliguri and Cooch Behar, and Gorumara is a short drive on.',
    bestTime: 'October to May. Closed mid-June to mid-September.',
    from: ['siliguri', 'darjeeling', 'kolkata', 'malda', 'asansol', 'durgapur', 'guwahati'],
  },
  {
    name: 'Mandarmani',
    state: 'West Bengal',
    kind: 'beach',
    knownFor: 'A long drivable beach on the Purba Medinipur coast',
    blurb:
      'Mandarmani is the beach Kolkata goes to when Digha is too crowded, and the distinguishing feature is that you can drive on the hard sand for kilometres at low tide — which is also how cars get stuck when the tide turns. Red crabs cover the sand in the quiet hours. Tajpur and Shankarpur are the next two coves along the same road and are quieter still.',
    bestTime: 'October to March. Watch the tide if you drive on the sand.',
    from: ['kolkata', 'howrah', 'kharagpur', 'haldia', 'bardhaman', 'durgapur', 'asansol'],
  },
];
