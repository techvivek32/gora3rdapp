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
    sets: ['pancha-kedar', 'chota-char-dham', 'jyotirlinga'],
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
    sets: ['pancha-kedar'],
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
  {
    name: 'Jim Corbett',
    state: 'Uttarakhand',
    slug: 'jim-corbett',
    kind: 'wildlife',
    knownFor: 'India’s oldest national park, in the Ramganga valley',
    blurb:
      'Corbett is the oldest national park in the country and the one most Delhi families drive to on the Moradabad road, and the zone you get decides the trip: Dhikala for the grasslands and an overnight inside the park, Bijrani and Jhirna for day safaris, Durga Devi for birds. Dhikala permits open months ahead and sell out at once. Ramnagar is where the car drops you and the park gypsies take over.',
    bestTime: 'November to June. Dhikala shuts mid-June to mid-November.',
    from: [...NCR, 'moradabad', 'bareilly', 'haldwani', 'rudrapur', 'kashipur', 'dehradun'],
  },
  {
    name: 'Auli',
    state: 'Uttarakhand',
    kind: 'hill',
    knownFor: 'India’s best-known ski slope, facing Nanda Devi',
    blurb:
      'Auli is a meadow slope above Joshimath with Nanda Devi straight ahead, and it is the one place in India with a lift-served ski run — the season is January to March and the artificial lake above it feeds the snow guns in a thin year. The car goes as far as Joshimath or Auli itself, and the cable car from Joshimath is the scenic way up. It is on the Badrinath road, so a lot of people fold it into the yatra drive.',
    bestTime: 'January to March for snow; April to June for the views.',
    from: [...YATRA_PLAINS, 'roorkee', 'moradabad'],
  },
  {
    name: 'Valley of Flowers',
    state: 'Uttarakhand',
    slug: 'valley-of-flowers',
    kind: 'nature',
    knownFor: 'A high alpine meadow that blooms for about ten weeks a year',
    blurb:
      'The Valley of Flowers opens only from June to early October and the bloom peaks in late July and August, which is a narrow window to plan a drive around. The road ends at Govindghat; from there it is a trek to Ghangaria and a day walk into the valley itself, with no overnight stay allowed inside. Hemkund Sahib shares the same trail, so Sikh pilgrims and botanists walk up together.',
    bestTime: 'Mid-July to mid-August for the bloom. Shut in winter.',
    from: [...YATRA_PLAINS, 'roorkee', 'amritsar'],
  },
  {
    name: 'Ranikhet',
    state: 'Uttarakhand',
    kind: 'hill',
    knownFor: 'A cantonment hill town with a golf course and Jhula Devi temple',
    blurb:
      'Ranikhet is army country and that is why it looks the way it does — deodar instead of concrete, a golf course at Upat, and the Jhula Devi temple hung with thousands of bells left by people whose wishes came good. There is no real bazaar tourism here, which is the appeal. Kumaon trips usually run Nainital, Ranikhet and Kausani in one loop, and the roads between them are good.',
    bestTime: 'March to June, and September to November.',
    from: [...NCR, 'haldwani', 'rudrapur', 'kashipur', 'moradabad', 'bareilly', 'dehradun'],
  },
  {
    name: 'Kausani',
    state: 'Uttarakhand',
    kind: 'hill',
    knownFor: 'A three-hundred-kilometre Himalayan skyline, from Trishul to Nanda Devi',
    blurb:
      'Kausani is a ridge with almost nothing on it and one of the widest Himalayan views in the country — Trishul, Nanda Devi and Panchachuli in a single sweep on a clear morning. Gandhi stayed here and called it the Switzerland of India, and the Anasakti Ashram still marks the spot. Baijnath temple and the Kausani tea estate are the two short drives out; come in winter or just after the monsoon or the haze will cost you the view.',
    bestTime: 'October to February for clear peaks.',
    from: [...NCR, 'haldwani', 'rudrapur', 'kashipur', 'bareilly', 'moradabad', 'dehradun'],
  },
  // ── The two Pancha Kedar shrines the road does not reach ───────────────
  {
    name: 'Rudranath',
    state: 'Uttarakhand',
    kind: 'temple',
    tradition: 'hindu',
    sets: ['pancha-kedar'],
    knownFor: 'Shiva’s face, in a cave shrine on a high meadow',
    blurb:
      'Rudranath is the hardest of the Pancha Kedar to reach — the car goes to Sagar village near Gopeshwar and the rest is the longest trek of the five, through forest and then open bugyal, with no road alternative at all. The shrine is a natural rock cave and the face of Shiva is what is worshipped here. Do it with a guide and a stay in Gopeshwar either side; this is not a day trip from the plains.',
    bestTime: 'May to October. Shut and snowbound in winter.',
    from: [...YATRA_PLAINS, 'roorkee', 'moradabad'],
  },
  {
    name: 'Madhyamaheshwar',
    state: 'Uttarakhand',
    kind: 'temple',
    tradition: 'hindu',
    sets: ['pancha-kedar'],
    knownFor: 'Shiva’s navel, below the Chaukhamba wall',
    blurb:
      'Madhyamaheshwar is where the middle of Shiva is worshipped, and the road ends at Ransi or Gaundar — after that it is a walk of a few hours up a river valley to the temple, with Budha Madhyamaheshwar and its Chaukhamba view a further climb above. It is the quietest of the five and the stone temple is older-looking than Kedarnath. Ukhimath is the usual base and where the deity winters.',
    bestTime: 'May to October. Closed through the winter.',
    from: [...YATRA_PLAINS, 'roorkee', 'moradabad'],
  },
  {
    name: 'Kalpeshwar',
    state: 'Uttarakhand',
    kind: 'temple',
    tradition: 'hindu',
    sets: ['pancha-kedar'],
    knownFor: 'Shiva’s hair, and the only Pancha Kedar open all year',
    blurb:
      'Kalpeshwar is the one of the five that never closes, because it is low enough to stay reachable in winter, and it is also the shortest walk — the road now goes almost to Urgam and the shrine is a cave a few minutes further on, where the jata, the matted hair of Shiva, is worshipped. The Urgam valley around it is apple country. It is off the Badrinath road near Helang, so it folds into that drive.',
    bestTime: 'All year. The only Pancha Kedar shrine that stays open.',
    from: [...YATRA_PLAINS, 'roorkee', 'moradabad'],
  },
  {
    name: 'Kainchi Dham',
    state: 'Uttarakhand',
    slug: 'kainchi-dham',
    kind: 'temple',
    tradition: 'hindu',
    knownFor: 'Neem Karoli Baba’s ashram, on the Nainital–Almora road',
    blurb:
      'Kainchi Dham is Neem Karoli Baba’s ashram in a bend of the Kosi gorge — the name comes from the scissor-shaped hairpins the road makes there — and it has gone from a quiet Hanuman temple to one of the busiest stops in Kumaon in about a decade. The 15th of June, the pratishtha day, is when the road itself is closed to traffic for the crowds. Parking is on the highway and the ashram keeps its own visiting hours, so this is not a late-evening stop.',
    bestTime: 'March to June, and September to December. Avoid 15 June unless that is why you are going.',
    from: [...NCR, 'haldwani', 'rudrapur', 'kashipur', 'moradabad', 'bareilly', 'dehradun'],
  },
  {
    name: 'Mukteshwar',
    state: 'Uttarakhand',
    kind: 'hill',
    knownFor: 'A Shiva temple on a ridge, with Chauli ki Jali below it',
    blurb:
      'Mukteshwar is a ridge at about two and a half thousand metres with a small Shiva temple at the top and the Chauli ki Jali rock face just below — a cliff edge with a hole in the rock that people climb around, with nothing but the drop beneath. It is quieter than Nainital, which is the reason to come, and the Himalayan view on a clear winter morning is wider. The last stretch of road is narrow and best not driven after dark.',
    bestTime: 'March to June, and October to February for clear peaks.',
    from: [...NCR, 'haldwani', 'rudrapur', 'kashipur', 'bareilly', 'moradabad', 'dehradun'],
  },
];
