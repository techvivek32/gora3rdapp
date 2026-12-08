import type { Destination } from './types';

const GOA = ['panaji', 'margao', 'mapusa', 'vasco-da-gama', 'ponda'];
const GOA_FEEDERS = [...GOA, 'belgaum', 'hubli', 'mumbai', 'pune', 'mangalore', 'kolhapur'];

/** Goa, and the Konkan coast either side of it. */
export const GOA_WEST_COAST: Destination[] = [
  {
    name: 'Old Goa',
    state: 'Goa',
    slug: 'old-goa',
    kind: 'heritage',
    tradition: 'christian',
    knownFor: 'Basilica of Bom Jesus and Se Cathedral',
    blurb:
      'Old Goa was the capital until cholera emptied it, and what is left is a cluster of enormous churches within walking distance of each other — the Basilica of Bom Jesus, which holds St Francis Xavier’s remains, and Se Cathedral, the largest church in Asia. It is a short, flat drive from Panaji and the whole site is walkable once you park, which makes it the easiest half day in Goa. The exposition of the relics happens only once in about a decade.',
    bestTime: 'November to February. Mornings, before the coaches.',
    from: GOA_FEEDERS,
  },
  {
    name: 'Dudhsagar Falls',
    state: 'Goa',
    slug: 'dudhsagar-falls',
    kind: 'nature',
    knownFor: 'A four-tier waterfall on the Goa–Karnataka border',
    blurb:
      'Dudhsagar is inside Bhagwan Mahaveer sanctuary and private cars cannot reach it: you drive to Kulem and transfer to a forest-department jeep, which are allotted in batches and stop taking passengers early in the afternoon. The falls run hardest in and just after the monsoon, which is also when the jeep route is sometimes shut altogether. Go for the September-to-November window if you want both water and access.',
    bestTime: 'September to December. Jeeps do not run in heavy monsoon.',
    from: GOA_FEEDERS,
  },
  {
    name: 'Palolem',
    state: 'Goa',
    kind: 'beach',
    knownFor: 'The crescent bay in south Goa',
    blurb:
      'Palolem is the south Goa beach most people mean when they say they want the quiet half of the state — a curved bay with a headland at each end, shacks on the sand in season and almost nothing in the monsoon, when the huts are dismantled entirely. Agonda and Patnem are either side and are quieter still. Margao is the rail head and the drive down is short.',
    bestTime: 'November to February. Shacks shut June to September.',
    from: GOA_FEEDERS,
  },
  {
    name: 'Diu',
    state: 'Dadra and Nagar Haveli and Daman and Diu',
    kind: 'beach',
    knownFor: 'A Portuguese fort island off the Saurashtra coast',
    blurb:
      'Diu is an island joined to Gujarat by a bridge, and it is the quietest coast in the region by some margin — a Portuguese sea fort, St Paul’s church, and Nagoa beach on the far side. It is a short drive from Somnath, which is why nearly every Saurashtra pilgrimage circuit ends here for a day. Being a union territory, its rules on alcohol differ from Gujarat’s, which is the other reason people drive over.',
    bestTime: 'October to March.',
    from: ['veraval', 'junagadh', 'rajkot', 'bhavnagar', 'ahmedabad', 'surat', 'porbandar'],
  },
  {
    name: 'Tarkarli',
    state: 'Maharashtra',
    kind: 'beach',
    knownFor: 'Clear-water Konkan beaches and the Sindhudurg sea fort',
    blurb:
      'Tarkarli has the clearest water on the Maharashtra coast and is the one place in the state with scuba worth the name, run out of Devbagh and Malvan. Sindhudurg fort sits offshore and is reached by boat from Malvan jetty, which does not sail in rough weather. It is a long drive down the Konkan from Mumbai or Pune and the roads are good but slow, so this is a three-day trip rather than a weekend.',
    bestTime: 'November to May. Boats stop in the monsoon.',
    from: ['mumbai', 'pune', 'kolhapur', 'thane', 'sangli', 'ratnagiri', 'panaji'],
  },
  {
    name: 'Ganpatipule',
    state: 'Maharashtra',
    kind: 'beach',
    tradition: 'hindu',
    knownFor: 'A swayambhu Ganpati temple right on the beach',
    blurb:
      'Ganpatipule is a Ganpati temple with the Arabian Sea directly in front of it, which makes it both a pilgrimage and the most used beach in Ratnagiri district. The idol faces west, so the pradakshina here is done around the hill behind the temple rather than around the shrine. Jaigad fort and the Aare-Ware beaches are the short runs out, and the Konkan road down from Mumbai is the long part of the trip.',
    bestTime: 'November to May.',
    from: ['ratnagiri', 'mumbai', 'pune', 'kolhapur', 'thane', 'sangli', 'satara'],
  },
  {
    name: 'Daman',
    state: 'Dadra and Nagar Haveli and Daman and Diu',
    slug: 'daman',
    kind: 'beach',
    knownFor: 'Portuguese forts and Devka beach, the nearest coast to south Gujarat',
    blurb:
      'Daman is split by the Damanganga into Moti Daman, which holds the big fort, the Bom Jesus church and the lighthouse, and Nani Daman across the bridge where most of the hotels are. Devka and Jampore are the two beaches and neither is a swimming beach — the sand is dark and the tide goes a long way out. It is the nearest coast to south Gujarat and the drive from Surat or Vapi is short, which is most of why people come.',
    bestTime: 'October to March.',
    from: ['surat', 'vapi', 'navsari', 'mumbai', 'vadodara', 'bharuch', 'thane', 'ahmedabad'],
  },
  {
    name: 'Calangute and Baga',
    state: 'Goa',
    slug: 'calangute-baga',
    kind: 'beach',
    knownFor: 'The busy heart of north Goa, with Baga creek between them',
    blurb:
      'Calangute and Baga are one continuous stretch of sand with a creek between them, and they are the loudest part of Goa by a wide margin — shacks, water sports, markets at Arpora and Anjuna within a short drive. This is the Goa most first-time visitors mean and the one regulars avoid. Parking near the beach entrances is the real difficulty in season, so a car with a driver is worth more here than further south.',
    bestTime: 'November to February. Shacks shut June to September.',
    from: GOA_FEEDERS,
  },
  {
    name: 'Anjuna',
    state: 'Goa',
    kind: 'beach',
    knownFor: 'A rocky-cove beach, and the Wednesday flea market',
    blurb:
      'Anjuna is a sequence of small coves between black rock rather than one long beach, and the Wednesday flea market is the fixture the whole week there is built around. The cliff end above the beach is the old hippie stretch and still has the Saturday night market up the road at Arpora. Chapora fort and Vagator are the next stops north and all three are usually seen in one afternoon.',
    bestTime: 'November to February. Market runs in season only.',
    from: GOA_FEEDERS,
  },
];
