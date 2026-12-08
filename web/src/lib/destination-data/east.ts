import type { Destination } from './types';
import { BIHAR, ODISHA, WB } from './feeders';

/** Bihar, Jharkhand, West Bengal, Odisha and the north-east. */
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

  // ── The north-east ────────────────────────────────────────────────────────
  {
    name: 'Kamakhya Temple',
    state: 'Assam',
    slug: 'kamakhya-temple',
    kind: 'temple',
    tradition: 'hindu',
    sets: ['shakti-peetha'],
    knownFor: 'The principal Shakti Peetha, on Nilachal hill in Guwahati',
    blurb:
      'Kamakhya is the most important of the Shakti Peethas and sits on Nilachal hill above Guwahati, so the drive up is short but the queue is not — the paid-entry passes save hours and are worth it. The sanctum is a cave below floor level reached by steps and there is no idol, only a spring over a rock cleft. Ambubachi in June closes the temple for three days and then opens it to an enormous crowd.',
    bestTime: 'October to April. Ambubachi in June is its own event.',
    from: ['guwahati', 'tezpur', 'nagaon', 'jorhat', 'silchar', 'siliguri'],
  },
  {
    name: 'Tripura Sundari Temple',
    state: 'Tripura',
    slug: 'tripura-sundari-temple',
    kind: 'temple',
    tradition: 'hindu',
    sets: ['shakti-peetha'],
    knownFor: 'The Matabari Shakti Peetha at Udaipur, Tripura',
    blurb:
      'Tripura Sundari — Matabari — stands on a low hill at Udaipur in south Tripura, built in the shape of a tortoise back, with a large tank beside it whose fish and turtles are fed by visitors. It is an easy drive south from Agartala on good road and is usually done as a half day from there. Diwali brings a mela that draws visitors from across the north-east.',
    bestTime: 'October to March.',
    from: ['agartala', 'silchar'],
  },
];
