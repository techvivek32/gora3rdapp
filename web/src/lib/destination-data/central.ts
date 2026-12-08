import type { Destination } from './types';

/** Madhya Pradesh and the centre. */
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
];
