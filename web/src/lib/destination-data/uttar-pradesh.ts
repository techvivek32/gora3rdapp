import type { Destination } from './types';
import { NCR, UP_EAST } from './feeders';

export const UTTAR_PRADESH: Destination[] = [
  // ── Braj ──────────────────────────────────────────────────────────────────
  {
    name: 'Mathura',
    state: 'Uttar Pradesh',
    kind: 'temple',
    tradition: 'hindu',
    sets: ['sapta-puri', 'braj'],
    knownFor: "Krishna's birthplace, and the Yamuna ghats",
    blurb:
      'Mathura is one of the Sapta Puri and the centre of Braj, and in practice it is half of one trip — Vrindavan is minutes away and the temples worth seeing are split between the two. The Krishna Janmasthan complex is the fixed point here; the Vishram Ghat and the evening aarti on the Yamuna are the other. Security around the main complex is tight and phones are not permitted inside.',
    bestTime: 'October to March; Janmashtami and Holi if you want the festival.',
    from: [...NCR, 'agra', 'aligarh', 'jaipur', 'lucknow', 'kanpur', 'gwalior'],
  },
  {
    name: 'Vrindavan',
    state: 'Uttar Pradesh',
    kind: 'temple',
    tradition: 'hindu',
    sets: ['braj'],
    knownFor: 'Banke Bihari, ISKCON and the Braj temples',
    blurb:
      'Vrindavan and Mathura are one trip — they are minutes apart and the temples worth seeing are split between them. The old lanes around Banke Bihari are too narrow for a car and the parking is some way out, so expect to walk or take a rickshaw the last stretch. Holi here is a fortnight-long event, not a day, and the town is unrecognisably full for all of it.',
    bestTime: 'October to March; Holi and Janmashtami if you want the festival.',
    from: [...NCR, 'agra', 'mathura', 'aligarh', 'jaipur', 'lucknow', 'kanpur'],
  },
  {
    name: 'Govardhan',
    state: 'Uttar Pradesh',
    kind: 'pilgrimage',
    tradition: 'hindu',
    sets: ['braj'],
    knownFor: 'The Govardhan hill parikrama and Radha Kund',
    blurb:
      'Govardhan is a walk rather than a building: the parikrama around the hill takes several hours on foot, and the point of hiring a car is that it can meet you at the far side instead of waiting where it dropped you. Radha Kund and Kusum Sarovar are both on the route and both worth the stop. Guru Purnima and the days after Diwali are when the circuit is busiest.',
    bestTime: 'October to March. The walk is unshaded in parts.',
    from: [...NCR, 'mathura', 'agra', 'aligarh', 'jaipur'],
  },
  {
    name: 'Barsana',
    state: 'Uttar Pradesh',
    kind: 'temple',
    tradition: 'hindu',
    sets: ['braj'],
    knownFor: "Radha's village, and the Lathmar Holi",
    blurb:
      'Barsana is held to be Radha’s village, and the Radha Rani temple is at the top of a hill reached by a long stepped climb from the town. It is best known outside Braj for Lathmar Holi, which falls days before the main Holi and draws a crowd the lanes cannot really hold. Nandgaon is close by and the two are normally done together on a Braj circuit.',
    bestTime: 'October to March; Lathmar Holi in late February or March.',
    from: [...NCR, 'mathura', 'agra', 'aligarh', 'jaipur', 'bharatpur'],
  },

  // ── The Ganga cities ──────────────────────────────────────────────────────
  {
    name: 'Varanasi',
    state: 'Uttar Pradesh',
    kind: 'pilgrimage',
    tradition: 'hindu',
    sets: ['jyotirlinga', 'sapta-puri'],
    knownFor: 'Kashi Vishwanath, the ghats and the Ganga aarti',
    blurb:
      'Varanasi carries a Jyotirlinga, a Sapta Puri and the best known ghats in the country, and the practical shape of a visit is set by one fact: the old city is a maze of lanes no vehicle enters. The car parks at the edge and everything else is on foot or by boat. The Ganga aarti at Dashashwamedh is in the evening and the boat ride is at dawn, so a single night here is not really enough.',
    bestTime: 'October to March. Dev Deepawali in November is extraordinary and impossible.',
    from: [...UP_EAST, 'patna', 'gaya', 'gorakhpur', 'allahabad', 'lucknow'],
  },
  {
    name: 'Sarnath',
    state: 'Uttar Pradesh',
    kind: 'heritage',
    tradition: 'buddhist',
    sets: ['buddhist-circuit'],
    knownFor: 'Where the Buddha gave his first sermon',
    blurb:
      'Sarnath is where the Buddha preached his first sermon after enlightenment, and what remains is the Dhamek Stupa, the ruins of the monasteries around it and a very good museum holding the Ashokan lion capital. It is a short drive out of Varanasi on ordinary road, which makes it a half-day rather than a journey. It is also the quietest place within reach of Varanasi, which is reason enough on a third day there.',
    bestTime: 'October to March.',
    from: ['varanasi', 'prayagraj', 'gorakhpur', 'patna', 'lucknow', 'gaya'],
  },
  {
    name: 'Prayagraj',
    state: 'Uttar Pradesh',
    kind: 'pilgrimage',
    tradition: 'hindu',
    knownFor: 'The Triveni Sangam, and the Kumbh Mela',
    blurb:
      'Prayagraj is the confluence of the Ganga, the Yamuna and the notional Saraswati, and a visit means a boat out to the sangam itself rather than a temple. The fort, the Anand Bhavan house museum and Bade Hanuman beside the river are the other fixed stops. Every twelfth year the Kumbh turns the floodplain into a city of its own and every assumption about roads and timings goes out of the window.',
    bestTime: 'October to March. Magh Mela every January; Kumbh on its own cycle.',
    from: ['varanasi', 'lucknow', 'kanpur', 'ayodhya', 'gorakhpur', 'patna', 'allahabad'],
  },
  {
    name: 'Ayodhya',
    state: 'Uttar Pradesh',
    kind: 'temple',
    tradition: 'hindu',
    sets: ['sapta-puri'],
    knownFor: 'The Ram Janmabhoomi temple and the Saryu ghats',
    blurb:
      'Ayodhya has changed more in the last few years than anywhere else on this list, and the practical consequence is that the town is now built around managing crowds: vehicles stop well short of the temple, entry is through security with phones left behind, and the walk in is a long one. Hanuman Garhi and Kanak Bhavan are the other two most visitors include. The Saryu ghats in the evening are the quiet part of the day.',
    bestTime: 'October to March. Ram Navami fills the town completely.',
    from: ['lucknow', 'varanasi', 'gorakhpur', 'prayagraj', 'kanpur', 'patna', 'delhi'],
  },
  {
    name: 'Chitrakoot',
    state: 'Uttar Pradesh',
    kind: 'pilgrimage',
    tradition: 'hindu',
    knownFor: 'The Ramayana exile country on the Mandakini',
    blurb:
      'Chitrakoot is where Ram is held to have spent much of the exile, and the sites — Ramghat, Kamadgiri, Hanuman Dhara, Gupt Godavari — are spread over several kilometres on both sides of the Uttar Pradesh–Madhya Pradesh border, which is precisely why a car for the day makes the difference here. The Kamadgiri parikrama is a flat walk of about five kilometres. Amavasya days bring large crowds to Ramghat.',
    bestTime: 'October to March.',
    from: ['prayagraj', 'varanasi', 'kanpur', 'lucknow', 'satna', 'jhansi'],
  },
  {
    name: 'Vindhyachal',
    state: 'Uttar Pradesh',
    kind: 'temple',
    tradition: 'hindu',
    sets: ['shakti-peetha'],
    knownFor: 'Vindhyavasini Devi, above the Ganga near Mirzapur',
    blurb:
      'Vindhyachal is the Vindhyavasini temple on the Ganga near Mirzapur, and the full visit is the Trikon Parikrama — this shrine plus Kali Khoh and Ashtabhuja on the hill above, which is a circuit of some kilometres and the reason to keep the car. Navratri is the peak and the approach road is closed to vehicles for much of it. It falls on the Varanasi–Prayagraj side of the river and folds into that drive.',
    bestTime: 'October to March.',
    from: ['varanasi', 'mirzapur', 'prayagraj', 'lucknow', 'kanpur', 'gorakhpur'],
  },
  {
    name: 'Naimisharanya',
    state: 'Uttar Pradesh',
    kind: 'pilgrimage',
    tradition: 'hindu',
    knownFor: 'The Chakra Tirth and the Puranic forest',
    blurb:
      'Naimisharanya, in Sitapur district, is where the Puranas are held to have been recited, and the Chakra Tirth tank at its centre is the fixed point of a visit. It is quiet, rural and far less visited than its standing would suggest. The practical note is that the sites — Chakra Tirth, Vyas Gaddi, Hanuman Garhi, Lalita Devi — are scattered around the area rather than together, so the car works all day.',
    bestTime: 'October to March.',
    from: ['lucknow', 'kanpur', 'bareilly', 'shahjahanpur', 'ayodhya', 'delhi'],
  },
  {
    name: 'Kushinagar',
    state: 'Uttar Pradesh',
    kind: 'pilgrimage',
    tradition: 'buddhist',
    sets: ['buddhist-circuit'],
    knownFor: 'Where the Buddha attained parinirvana',
    blurb:
      'Kushinagar is where the Buddha died, and the site is centred on the Mahaparinirvana temple with its reclining figure and the Ramabhar Stupa where he was cremated. Like Bodh Gaya it is ringed by monasteries built by other Buddhist countries, which is much of what makes a day here worth it. Gorakhpur is the practical base and the drive from there is short and easy.',
    bestTime: 'October to March.',
    from: ['gorakhpur', 'varanasi', 'lucknow', 'patna', 'muzaffarpur', 'ayodhya'],
  },

  // ── Agra belt heritage people hire a car for ──────────────────────────────
  {
    name: 'Fatehpur Sikri',
    state: 'Uttar Pradesh',
    slug: 'fatehpur-sikri',
    kind: 'heritage',
    knownFor: "Akbar's abandoned capital, and the Salim Chishti dargah",
    blurb:
      'Fatehpur Sikri is a complete Mughal capital that was occupied for barely more than a decade and then left, which is why it is so intact. Two things sit side by side: the ticketed palace complex, and the Jama Masjid with the Salim Chishti dargah, which is free and still a working shrine. Private vehicles stop at a car park below and a shuttle runs up, so the car waits.',
    bestTime: 'October to March.',
    from: [...NCR, 'agra', 'mathura', 'jaipur', 'bharatpur', 'gwalior'],
  },
  {
    name: 'Shravasti',
    state: 'Uttar Pradesh',
    kind: 'pilgrimage',
    tradition: 'buddhist',
    knownFor: 'Jetavana, where the Buddha spent most of his rainy seasons',
    blurb:
      'Shravasti is where the Buddha passed more of his monsoon retreats than anywhere else, and the excavated Jetavana park with the Anandabodhi tree and the Gandhakuti platform is the centre of it. Saheth and Maheth are the two mounds — the monastery and the old city — a short drive apart. Sri Lankan, Thai, Burmese and Korean temples ring the site, each worth a look, and the whole thing is quiet compared with Sarnath.',
    bestTime: 'October to March.',
    from: [...UP_EAST, 'lucknow', 'gorakhpur', 'bareilly', 'kanpur'],
  },
  {
    name: 'Dudhwa',
    state: 'Uttar Pradesh',
    kind: 'wildlife',
    knownFor: 'Terai grassland with tiger, swamp deer and rhino',
    blurb:
      'Dudhwa is terai — tall wet grassland and sal forest along the Nepal border — and it holds the barasingha herds and a small reintroduced rhino population in a fenced enclosure at Sathiana, besides the tigers. It is far less visited than Corbett and the sightings are harder won for it. Entry is at Dudhwa and Kishanpur, which are separate gates a long way apart by road, so pick one.',
    bestTime: 'November to May. Closed mid-June to mid-November.',
    from: ['lucknow', 'bareilly', 'kanpur', 'moradabad', 'delhi', 'gorakhpur', 'haldwani'],
  },
];
