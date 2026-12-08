import type { Destination } from './types';

/** Madhya Pradesh, Chhattisgarh and the centre. */
export const CENTRAL: Destination[] = [
  {
    name: 'Ujjain',
    state: 'Madhya Pradesh',
    kind: 'temple',
    tradition: 'hindu',
    sets: ['jyotirlinga', 'sapta-puri'],
    knownFor: 'Mahakaleshwar, and the Bhasma Aarti before dawn',
    blurb:
      'Ujjain is a Jyotirlinga town and one of the Sapta Puri, and the thing people plan the whole trip around is the Bhasma Aarti, which happens before first light and needs a booking made in advance — turning up on the morning does not work. The temple is below ground level, down a flight of steps, and phones are not allowed past the gate. Omkareshwar is close enough that the two Jyotirlingas are almost always driven together.',
    bestTime: 'October to March. The Simhastha Kumbh, every twelve years, is another matter entirely.',
    from: ['indore', 'bhopal', 'dewas', 'ratlam', 'ahmedabad', 'jaipur', 'surat', 'nagpur'],
  },
  {
    name: 'Omkareshwar',
    state: 'Madhya Pradesh',
    kind: 'temple',
    tradition: 'hindu',
    sets: ['jyotirlinga'],
    knownFor: 'A Jyotirlinga on an island in the Narmada',
    blurb:
      'Omkareshwar sits on a river island shaped, people say, like the Om symbol, reached by bridge or by boat. It is close enough to Ujjain and Maheshwar that most people string the three together into one hire rather than driving out separately for each. The parikrama around the island is the thing to allow time for.',
    from: ['indore', 'ujjain', 'bhopal', 'khandwa', 'ahmedabad', 'surat'],
  },
  {
    name: 'Maheshwar',
    state: 'Madhya Pradesh',
    kind: 'pilgrimage',
    tradition: 'hindu',
    knownFor: "Ahilya Bai's fort and the Narmada ghats below it",
    blurb:
      'Maheshwar is the quietest stop on the Narmada and the one people are most surprised by: a fort above the river, long flights of ghats below it, and a weaving tradition that still runs in the town. It sits between Indore and Omkareshwar, so it costs almost nothing to add to that drive. Evenings on the ghats are the reason to stay the night rather than passing through.',
    bestTime: 'October to March.',
    from: ['indore', 'khandwa', 'ujjain', 'bhopal', 'dewas', 'surat'],
  },
  {
    name: 'Khajuraho',
    state: 'Madhya Pradesh',
    kind: 'heritage',
    knownFor: 'Chandela temples and their carved exteriors',
    blurb:
      'Khajuraho is three groups of temples rather than one site, and the western group is the one most visitors mean — it is ticketed, walkable and takes a couple of hours. The eastern and southern groups are spread around the town and need the car. The sculpture everyone has heard about is a small fraction of what is actually on the walls.',
    bestTime: 'October to March.',
    from: ['jhansi', 'gwalior', 'bhopal', 'jabalpur', 'agra', 'varanasi', 'satna'],
  },
  {
    name: 'Sanchi',
    state: 'Madhya Pradesh',
    kind: 'heritage',
    tradition: 'buddhist',
    sets: ['buddhist-circuit'],
    knownFor: 'Ashokan stupas and the carved gateways of Stupa 1',
    blurb:
      'Sanchi is a hilltop of stupas and monastery ruins, and the carved gateways around the Great Stupa are the oldest Buddhist stone architecture of their kind still standing. It is a short, easy drive from Bhopal on good road, which makes it the most accessible site on the Buddhist circuit by a wide margin — the rest of that circuit is in Bihar. Udayagiri’s rock-cut caves are close and usually added on the same run.',
    bestTime: 'October to March.',
    from: ['bhopal', 'indore', 'jabalpur', 'gwalior', 'nagpur', 'sagar'],
  },
  {
    name: 'Orchha',
    state: 'Madhya Pradesh',
    kind: 'heritage',
    knownFor: 'Bundela palaces and cenotaphs on the Betwa',
    blurb:
      'Orchha is a small town with a disproportionate amount of architecture in it — the Jahangir Mahal, the Raja Mahal and a line of cenotaphs along the Betwa, most of it empty enough to wander. The Ram Raja temple in the middle is the opposite: a working temple where Ram is worshipped as a king, and the busiest place in town. It is a short drive from Jhansi, which is the usual road or rail head.',
    bestTime: 'October to March.',
    from: ['jhansi', 'gwalior', 'bhopal', 'agra', 'sagar', 'kanpur'],
  },
  {
    name: 'Mandu',
    state: 'Madhya Pradesh',
    kind: 'heritage',
    knownFor: 'A ruined hill city of Afghan-era monuments',
    blurb:
      'Mandu is a plateau fort city rather than a single monument, with the Jami Masjid, Hoshang Shah’s tomb and the Jahaz Mahal spread over kilometres of it — which is exactly why the car matters here and why people underestimate the day. It is at its best just after the monsoon when the tanks are full and the plateau is green. The climb up from the Indore side is gentle and the road is good.',
    bestTime: 'September to March.',
    from: ['indore', 'khandwa', 'ujjain', 'bhopal', 'dewas', 'surat', 'vadodara'],
  },
  {
    name: 'Pachmarhi',
    state: 'Madhya Pradesh',
    kind: 'hill',
    knownFor: 'The only hill station in Madhya Pradesh, in the Satpuras',
    blurb:
      'Pachmarhi is a cantonment town on a Satpura plateau, and the sights — Bee Falls, Jata Shankar, Dhupgarh for the sunset — are strung across a biosphere reserve with gates and timings of their own. Several of the gorge points are reachable only in a licensed local gypsy, so a hired car gets you there and a local vehicle takes over for the last bit. The Mahadeo cave draws a large Shivratri pilgrimage.',
    bestTime: 'October to June. Green and wet in the monsoon.',
    from: ['bhopal', 'nagpur', 'jabalpur', 'chhindwara', 'indore', 'sagar', 'amravati'],
  },
  {
    name: 'Bhimbetka',
    state: 'Madhya Pradesh',
    kind: 'heritage',
    knownFor: 'Rock shelters with paintings up to 10,000 years old',
    blurb:
      'Bhimbetka is a group of sandstone shelters where people painted continuously for thousands of years, and it is the oldest evidence of human life on the subcontinent on open display. The walk is a flat loop of about a kilometre and the painted panels are signed. It is out on the Hoshangabad road from Bhopal, which makes it one easy morning with the Bhojpur Shiva temple on the way back.',
    bestTime: 'October to March.',
    from: ['bhopal', 'indore', 'ujjain', 'sagar', 'jabalpur', 'dewas', 'nagpur'],
  },
  {
    name: 'Bandhavgarh',
    state: 'Madhya Pradesh',
    kind: 'wildlife',
    knownFor: 'The highest density of tigers of any Indian reserve',
    blurb:
      'Bandhavgarh has the best odds of a tiger of any park in the country, and the Tala zone is the one everybody asks for and the hardest to get. Safari permits are sold online months ahead by zone and slot, and your hired car drops you at Tala village for a park gypsy. Jabalpur is the nearest useful airport, and the last stretch of road is slow.',
    bestTime: 'October to June. Closed July to September.',
    from: ['jabalpur', 'katni', 'satna', 'rewa', 'bhopal', 'varanasi', 'nagpur'],
  },
  {
    name: 'Kanha',
    state: 'Madhya Pradesh',
    kind: 'wildlife',
    knownFor: 'Sal forest and meadows, and the barasingha',
    blurb:
      'Kanha is the largest park in central India and the one that saved the hard-ground barasingha from extinction, so it is as much about the open meadows as the tiger. Kisli and Mukki are the two main gates and they are a long way apart by road, which is the single most common planning mistake here — book your stay at the gate your permit names. Jabalpur is the usual road and rail head.',
    bestTime: 'October to June. Closed July to September.',
    from: ['jabalpur', 'nagpur', 'bhopal', 'raipur', 'katni', 'chhindwara', 'bilaspur'],
  },
  {
    name: 'Pench',
    state: 'Madhya Pradesh',
    kind: 'wildlife',
    knownFor: 'The forest behind Kipling’s Jungle Book, on the Nagpur road',
    blurb:
      'Pench straddles the Madhya Pradesh and Maharashtra border and is the closest tiger reserve to Nagpur, which makes it the easiest of the central Indian parks to reach — a short run on good highway. Turia is the main gate on the MP side. It is drier and more open than Kanha, so sightings come quickly in the hot months when the animals come to water.',
    bestTime: 'February to June. Closed July to September.',
    from: ['nagpur', 'chhindwara', 'jabalpur', 'bhopal', 'amravati', 'raipur', 'akola'],
  },
  // ── Chhattisgarh ──────────────────────────────────────────────────────────
  {
    name: 'Chitrakote Falls',
    state: 'Chhattisgarh',
    slug: 'chitrakote',
    kind: 'nature',
    knownFor: 'India’s widest waterfall, on the Indravati river',
    blurb:
      'Chitrakote is a horseshoe nearly three hundred metres across and it is the widest fall in India, which is why it gets called the Niagara of the east — accurately in August, less so in April when it thins to a few channels. Boats go to the base when the water is low enough to be safe. Jagdalpur is the nearest town, and the Bastar circuit usually puts Tirathgarh falls and the Kutumsar caves on the same drive.',
    bestTime: 'August to October for full flow.',
    from: ['jagdalpur', 'raipur', 'bhilai', 'durg', 'visakhapatnam', 'bilaspur', 'rajnandgaon'],
  },
  {
    name: 'Bhoramdeo Temple',
    state: 'Chhattisgarh',
    slug: 'bhoramdeo',
    kind: 'temple',
    tradition: 'hindu',
    knownFor: 'An eleventh-century carved temple called the Khajuraho of Chhattisgarh',
    blurb:
      'Bhoramdeo is a Nagara-style temple of the Nag dynasty, carved on all three outer walls, and the comparison with Khajuraho is earned even if the scale is smaller. The Madwa Mahal and Chhera Paidal shrines are in the same compound. It is at the foot of the Maikal hills near Kawardha and the road continues up to the Kanha buffer if you are heading that way.',
    bestTime: 'October to March.',
    from: ['raipur', 'bilaspur', 'durg', 'bhilai', 'rajnandgaon', 'jabalpur', 'korba'],
  },
  {
    name: 'Sirpur',
    state: 'Chhattisgarh',
    kind: 'heritage',
    tradition: 'buddhist',
    knownFor: 'Excavated Buddhist monasteries and the Lakshmana brick temple',
    blurb:
      'Sirpur was a capital on the Mahanadi that Xuanzang passed through, and what has been dug out of it is a run of Buddhist viharas, Jain shrines and the Lakshmana temple — one of the oldest brick temples in India and still standing. The site is spread along the river bank and signposted but quiet, so an hour or two covers it. It is an easy half day out of Raipur.',
    bestTime: 'October to March.',
    from: ['raipur', 'bhilai', 'durg', 'bilaspur', 'rajnandgaon', 'korba', 'jagdalpur'],
  },
  {
    name: 'Mainpat',
    state: 'Chhattisgarh',
    kind: 'hill',
    knownFor: 'A Tibetan-settled plateau called the Shimla of Chhattisgarh',
    blurb:
      'Mainpat is a plateau in Surguja settled by Tibetan refugees in the 1960s, so there are gompas and a Tibetan market on it alongside the Tiger Point falls and the patch of springy ground locals call Jaljali. It is high enough to be genuinely cool and almost nothing is developed for tourists, which is both the appeal and the warning. The drive up from Ambikapur is short; from Raipur it is most of a day.',
    bestTime: 'October to March. Green in the monsoon.',
    from: ['raipur', 'bilaspur', 'korba', 'rajnandgaon', 'bhilai', 'durg', 'ranchi'],
  },
  {
    name: 'Bhedaghat',
    state: 'Madhya Pradesh',
    kind: 'nature',
    knownFor: 'Marble cliffs on the Narmada, and the Dhuandhar falls',
    blurb:
      'Bhedaghat is a gorge of white and grey marble the Narmada runs through, and the boat ride between the cliffs is the thing people come for — it does not run when the river is high, which is most of the monsoon. Dhuandhar, the fall just downstream, is at its loudest exactly when the boats are off, and there is a cable car over it. The marble is at its best on a full-moon night, when boats run late.',
    bestTime: 'October to May. Boats stop in the monsoon.',
    from: ['jabalpur', 'katni', 'satna', 'rewa', 'bhopal', 'nagpur', 'chhindwara'],
  },
  {
    name: 'Amarkantak',
    state: 'Madhya Pradesh',
    kind: 'pilgrimage',
    tradition: 'hindu',
    knownFor: 'The source of the Narmada, on the Maikal plateau',
    blurb:
      'Amarkantak is where the Narmada rises, and the tank at the source with its ring of small temples is the centre of a pilgrimage that people make on foot over weeks. The Sone also rises on the same plateau a short drive away, and the Kalachuri-era temple group beside the tank is older and better than most visitors expect. It is high enough to be cold at night in winter.',
    bestTime: 'October to March. Narmada Jayanti in February draws crowds.',
    from: ['jabalpur', 'katni', 'rewa', 'satna', 'bilaspur', 'bhopal', 'raipur'],
  },
];
