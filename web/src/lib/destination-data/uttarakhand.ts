import type { Destination } from './types';
import { DOON, NCR, YATRA_PLAINS } from './feeders';

export const UTTARAKHAND: Destination[] = [
  // ── Road heads ────────────────────────────────────────────────────────────
  {
    name: 'Haridwar',
    state: 'Uttarakhand',
    kind: 'pilgrimage',
    tradition: 'hindu',
    sets: ['sapta-puri'],
    knownFor: 'Har Ki Pauri and the Ganga aarti',
    blurb:
      'Haridwar and Rishikesh sit close enough together that a car hired for one usually does both, and the evening aarti at Har Ki Pauri is the fixed point most itineraries are built around — be parked and walking in well before it, because the ghat approaches close to traffic. For the Char Dham yatra this is the road head, and in season the whole town is a queue.',
    bestTime: 'October to March, and the summer yatra season.',
    from: [...NCR, 'dehradun', 'chandigarh', 'meerut', 'lucknow', 'agra', 'jaipur'],
  },
  {
    name: 'Rishikesh',
    state: 'Uttarakhand',
    kind: 'pilgrimage',
    tradition: 'hindu',
    knownFor: 'The Ganga, the rafting reach, and Triveni Ghat',
    blurb:
      'Rishikesh is two places at once — the ashrams and ghats on one side, the rafting and camping stretch upriver on the other — and they are far enough apart that the car matters. Laxman Jhula and Ram Jhula are footbridges, so the vehicle goes round. Rafting runs in season only; the river is closed to it through the monsoon.',
    bestTime: 'September to November and February to May.',
    from: [...NCR, 'dehradun', 'haridwar', 'chandigarh', 'meerut', 'lucknow'],
  },

  // ── Chota Char Dham, west to east ─────────────────────────────────────────
  {
    name: 'Yamunotri',
    state: 'Uttarakhand',
    kind: 'pilgrimage',
    tradition: 'hindu',
    sets: ['chota-char-dham'],
    knownFor: 'The source shrine of the Yamuna, above Janki Chatti',
    blurb:
      'Yamunotri is the first of the four and the one most people find hardest to slot in, because the road ends at Janki Chatti and the shrine is a steep trek above it — ponies and palanquins are available at the trailhead and the walk itself takes most of a morning. The hot springs at the temple are used to cook rice as prasad. Barkot is where almost everyone stays the night before, and that is where the car waits.',
    bestTime: 'Open roughly May to late October. Shut all winter.',
    from: [...YATRA_PLAINS, 'roorkee'],
  },
  {
    name: 'Gangotri',
    state: 'Uttarakhand',
    kind: 'pilgrimage',
    tradition: 'hindu',
    sets: ['chota-char-dham'],
    knownFor: 'The Ganga source shrine on the Bhagirathi',
    blurb:
      'Gangotri is the easiest of the four, because the road goes all the way to the temple — which after Yamunotri comes as a relief. The glacier the river actually comes out of, Gaumukh, is a serious multi-day trek beyond it and needs a permit, so most visitors stop at the shrine. Harsil and Uttarkashi are the usual night halts, and the road above Uttarkashi is the slow part.',
    bestTime: 'Open roughly May to late October. Shut all winter.',
    from: [...YATRA_PLAINS, 'roorkee'],
  },
  {
    name: 'Kedarnath',
    state: 'Uttarakhand',
    kind: 'temple',
    tradition: 'hindu',
    sets: ['chota-char-dham', 'jyotirlinga'],
    knownFor: 'A Jyotirlinga below the Kedarnath peak',
    blurb:
      'Kedarnath is a Jyotirlinga and the hardest of the four to reach: the road ends at Gaurikund and the shrine is a long, high trek above it, done on foot, by pony, or by helicopter from Phata, Sersi or Guptkashi when the weather allows. Helicopter slots are booked online in advance and cancelled freely when cloud comes in, so build a spare day in. The car waits at Sonprayag — private vehicles are not allowed the last stretch to Gaurikund.',
    bestTime: 'Open roughly May to November. Shut all winter; the idol moves to Ukhimath.',
    from: [...YATRA_PLAINS, 'roorkee', 'haldwani'],
  },
  {
    name: 'Badrinath',
    state: 'Uttarakhand',
    kind: 'temple',
    tradition: 'hindu',
    sets: ['chota-char-dham', 'char-dham'],
    knownFor: 'The northern Char Dham, on the Alaknanda',
    blurb:
      'Badrinath is the one shrine that belongs to both Char Dham lists, and the one the road reaches right up to — which makes it the most straightforward of the Uttarakhand four despite being the furthest in. Mana, the last village before the border, and the Vasudhara falls are both short runs beyond the temple and worth the extra hours. The Tapt Kund hot spring at the temple steps is where most pilgrims bathe before darshan.',
    bestTime: 'Open roughly May to November. Shut all winter.',
    from: [...YATRA_PLAINS, 'roorkee', 'haldwani'],
  },
  {
    name: 'Tungnath',
    state: 'Uttarakhand',
    kind: 'temple',
    tradition: 'hindu',
    knownFor: 'The highest Shiva temple of the Panch Kedar, above Chopta',
    blurb:
      'Tungnath is the one of the Panch Kedar that an ordinary visitor can realistically do: the road goes to Chopta and the temple is a steady climb of a few kilometres above it, with Chandrashila another short push beyond for the view. The other three — Rudranath, Madhyamaheshwar and Kalpeshwar — are multi-day treks from Gopeshwar and Ukhimath and are not a car trip. Chopta itself is a meadow with almost nothing built on it, which is much of the appeal.',
    bestTime: 'April to November. Snowbound in winter, though Chopta stays reachable.',
    from: [...YATRA_PLAINS, 'roorkee'],
  },
  {
    name: 'Hemkund Sahib',
    state: 'Uttarakhand',
    slug: 'hemkund-sahib',
    kind: 'pilgrimage',
    tradition: 'sikh',
    knownFor: 'A high-altitude gurudwara above Govindghat',
    blurb:
      'Hemkund Sahib is the highest gurudwara there is, beside a glacial lake, and reaching it means a long trek from Govindghat via Ghangaria — the road stops at Govindghat and goes no further. The Valley of Flowers branches off the same trail and most people do both on one trip. The season is short, roughly late May to early October, and that is the whole planning constraint.',
    bestTime: 'Late May to early October. Shut the rest of the year.',
    from: [...YATRA_PLAINS, 'amritsar', 'ludhiana', 'jalandhar'],
  },

  // ── Hills ─────────────────────────────────────────────────────────────────
  {
    name: 'Nainital',
    state: 'Uttarakhand',
    kind: 'hill',
    knownFor: 'The lake, the Mall Road and the Kumaon hills',
    blurb:
      'Nainital is built around one lake and one road along it, and in season that road is closed to through traffic with parking pushed to the edges of town — plan on leaving the car and walking. Most trips carry on to Bhimtal, Sattal or Mukteshwar, which is where the hills open up and the crowds thin out. The climb from the plains is long enough that an early start is the difference between arriving fresh and arriving at dusk.',
    bestTime: 'March to June, and September to November.',
    from: [...NCR, 'moradabad', 'bareilly', 'lucknow', 'dehradun', 'chandigarh', 'haldwani'],
  },
  {
    name: 'Mussoorie',
    state: 'Uttarakhand',
    kind: 'hill',
    knownFor: 'The Queen of the Hills, above Dehradun',
    blurb:
      'Mussoorie is a short, steep climb above Dehradun, which makes it the easiest Himalayan foothill town to reach from Delhi by road. Kempty Falls is what the brochures lead with and is best seen early; Landour, just above the Mall, is the quieter half most repeat visitors end up preferring. Winter brings snow often enough that chains are occasionally a real consideration.',
    bestTime: 'March to June, and September to November.',
    from: [...NCR, ...DOON, 'chandigarh', 'meerut', 'ludhiana'],
  },
];
