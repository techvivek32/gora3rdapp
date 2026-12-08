/**
 * The canonical collections, and the editorial each one's page carries.
 *
 * Why these are pages of their own: "12 jyotirlinga tour by car", "char dham
 * yatra taxi", "ashtavinayak darshan in one day" are searches with an entire
 * multi-day hire behind them, and no individual temple page can answer one.
 * The query is about the set — which places, in what order, how many days,
 * which of them the car cannot reach. That is a real question with a real
 * answer, and answering it is worth more than another page about one temple.
 *
 * `members` is the order the yatra is actually done in where there is a
 * traditional order (Ashtavinayak starts and ends at Morgaon; the Uttarakhand
 * Char Dham runs west to east), and geographic order where there is not.
 * `index.ts` checks every slug here resolves to a real destination.
 */
import type { DestinationSetId } from './types';

export interface DestinationSet {
  id: DestinationSetId;
  /** Display name. */
  name: string;
  /** The h1, when it should differ from the name. */
  heading?: string;
  /** One line for a card and the meta description. */
  knownFor: string;
  /** Two or three paragraphs: what the set is, and how it is done by road. */
  about: string[];
  /** The practical shape of the trip — days, order, where the road stops. */
  howItIsDone: string;
  /** Destination slugs, in the order a traveller does them. */
  members: string[];
}

export const DESTINATION_SETS: DestinationSet[] = [
  {
    id: 'jyotirlinga',
    name: '12 Jyotirlingas',
    heading: 'The 12 Jyotirlingas — Cab & Tour by Road',
    knownFor: 'The twelve Jyotirlinga shrines of Shiva, across nine states',
    about: [
      'The twelve Jyotirlingas are spread from Somnath on the Arabian Sea to Rameswaram at the bottom of the peninsula and Baidyanath Dham in Jharkhand, which is why nobody does all twelve in one journey. They are driven in regional groups, and the groups are the useful unit: three in Maharashtra, two in Madhya Pradesh, two in Gujarat, and the rest standing alone.',
      'The Maharashtra three — Trimbakeshwar, Bhimashankar and Grishneshwar — are the one cluster that genuinely works as a single hire, and most people add Shirdi and Shani Shingnapur to it because they are on the same roads. The Madhya Pradesh pair, Mahakaleshwar at Ujjain and Omkareshwar, is the other natural pair, and Maheshwar sits between them.',
      'Two of the twelve are not a drive at all. Kedarnath is a long trek or a helicopter from Gaurikund and is shut for winter; Rameswaram is reached over the Pamban bridge and is a journey in its own right. Plan those separately rather than folding them into a circuit.',
    ],
    howItIsDone:
      'Most hires cover one cluster at a time: Maharashtra in three or four days from Mumbai or Pune, Madhya Pradesh in two from Indore, Gujarat in two or three from Ahmedabad. A single car and driver for the whole cluster costs materially less than booking each temple as its own round trip, and the driver waits at each one while you are inside.',
    members: [
      'somnath',
      'nageshwar',
      'trimbakeshwar',
      'bhimashankar',
      'grishneshwar',
      'ujjain',
      'omkareshwar',
      'varanasi',
      'kedarnath',
      'deoghar',
      'srisailam',
      'rameswaram',
    ],
  },
  {
    id: 'char-dham',
    name: 'Char Dham',
    heading: 'Char Dham — The Four Corners, by Road',
    knownFor: 'Badrinath, Dwarka, Puri and Rameswaram — the four cardinal dhams',
    about: [
      'The original Char Dham is the set Adi Shankara is held to have established at the four corners of the subcontinent: Badrinath in the north, Dwarka in the west, Puri in the east and Rameswaram in the south. It is not a circuit anybody drives end to end — the four are thousands of kilometres apart and most pilgrims reach each region by train or air and hire a car there.',
      'This is worth being clear about, because the phrase "Char Dham" is used for two different things. The four cardinal dhams are one. The Chota Char Dham in Uttarakhand — Yamunotri, Gangotri, Kedarnath and Badrinath — is the other, and that one genuinely is a road journey. Badrinath is the only shrine in both.',
    ],
    howItIsDone:
      'Each dham is hired locally: a car from Haridwar or Rishikesh for Badrinath, from Rajkot or Jamnagar for Dwarka, from Bhubaneswar for Puri, from Madurai for Rameswaram. If you meant the Uttarakhand yatra, see the Chota Char Dham below — that is the one done as a single hire.',
    members: ['badrinath', 'dwarka', 'puri', 'rameswaram'],
  },
  {
    id: 'chota-char-dham',
    name: 'Chota Char Dham',
    heading: 'Chota Char Dham Yatra by Car — Uttarakhand',
    knownFor: 'Yamunotri, Gangotri, Kedarnath and Badrinath in the Garhwal Himalaya',
    about: [
      'This is the yatra people mean when they ask for a Char Dham car. Four shrines in the Garhwal Himalaya, done west to east — Yamunotri, Gangotri, Kedarnath, Badrinath — from a road head at Haridwar, Rishikesh or Dehradun. It is the single longest hire most drivers on this site take.',
      'Two of the four need you to leave the car. Yamunotri is a trek from Janki Chatti and Kedarnath a much longer one from Gaurikund, with ponies and, in clear weather, helicopters for both. Gangotri and Badrinath you can be driven to. That asymmetry is the whole shape of the trip: the car is doing mountain road for days with gaps where it waits.',
      'The shrines open around Akshaya Tritiya in late April or May and close around Diwali, and the road is at its worst in the monsoon months in between — landslides close stretches of it for hours or days most years. Hiring a driver who has done the Garhwal roads matters more here than on any other route.',
    ],
    howItIsDone:
      'Ten to twelve days from Haridwar for all four at a sane pace; eight is possible and tiring. Many bookings do two — Kedarnath and Badrinath — in five or six days instead, which covers the two best known and skips the hardest driving. The car stays with you throughout, including the days you are on the trek.',
    members: ['yamunotri', 'gangotri', 'kedarnath', 'badrinath'],
  },
  {
    id: 'sapta-puri',
    name: 'Sapta Puri',
    heading: 'Sapta Puri — The Seven Sacred Cities',
    knownFor: 'Ayodhya, Mathura, Haridwar, Varanasi, Kanchipuram, Ujjain and Dwarka',
    about: [
      'The seven cities of the Sapta Puri are scattered across the country rather than grouped, so like the cardinal Char Dham this is a list people work through over years rather than a single drive. What does work as one hire is the northern four — Mathura, Ayodhya, Varanasi and Haridwar — which sit roughly along a line across the Ganga plain.',
      'Each of the seven is a working city as well as a pilgrimage town, which changes the trip: there are hotels, the roads are ordinary highway, and a car is useful inside the city as well as getting there, because the temples are spread through old quarters a vehicle cannot enter.',
    ],
    howItIsDone:
      'The northern four are commonly done as a seven to ten day hire out of Delhi, with Vrindavan and Prayagraj added because they fall on the way. Ujjain pairs with Omkareshwar out of Indore, Dwarka with Somnath out of Ahmedabad or Rajkot, and Kanchipuram is a day trip from Chennai.',
    members: ['ayodhya', 'mathura', 'haridwar', 'varanasi', 'kanchipuram', 'ujjain', 'dwarka'],
  },
  {
    id: 'shakti-peetha',
    name: 'Shakti Peethas',
    heading: 'Shakti Peetha Temples — Cab & Darshan Tours',
    knownFor: 'The Shakti Peethas, from Kamakhya in Assam to Kanyakumari',
    about: [
      'The Shakti Peethas are the shrines where, in the Daksha Yagna story, parts of Sati are held to have fallen. Lists differ — fifty-one and fifty-two are both quoted, and a few of the sites are outside India — so there is no single itinerary. What there is instead is a handful of genuine clusters, and those are what a car is hired for.',
      'The strongest cluster by far is in Himachal: Jwalamukhi, Chintpurni, Chamunda Devi, Brajeshwari and Naina Devi are close enough to each other that they are done as one circuit, usually from Pathankot, Chandigarh or Amritsar, and usually in two or three days. Nothing else in the set is as neatly grouped.',
      'The rest stand alone and are hired locally: Kamakhya from Guwahati, Vaishno Devi from Jammu, Ambaji from Ahmedabad, Tuljapur and Kolhapur from Pune or Solapur, Kanaka Durga at Vijayawada, Vindhyavasini near Mirzapur.',
    ],
    howItIsDone:
      'The Himachal five as a two or three day hire; everything else as its own round trip from the nearest city, with the driver waiting. Several of these shrines are on hills with the last stretch closed to vehicles, so budget for a climb or a ropeway at Naina Devi, Chamunda Devi and Vaishno Devi.',
    members: [
      'jwalamukhi',
      'chintpurni',
      'chamunda-devi',
      'brajeshwari-devi',
      'naina-devi',
      'katra',
      'kamakhya-temple',
      'ambaji',
      'tuljapur',
      'kolhapur',
      'saptashrungi',
      'vindhyachal',
      'kanaka-durga-temple',
      'srisailam',
      'tarapith',
      'tripura-sundari-temple',
    ],
  },
  {
    id: 'ashtavinayak',
    name: 'Ashtavinayak',
    heading: 'Ashtavinayak Darshan by Car — All Eight Temples',
    knownFor: 'The eight self-manifested Ganpati temples around Pune',
    about: [
      'Eight Ganpati temples in Pune, Ahmednagar and Raigad districts, and the one set on this list that is genuinely a single, finishable drive. The traditional yatra starts at Morgaon, works round the other seven, and returns to Morgaon to close the circuit — which is why the order below is the order rather than the geography.',
      'The eight are Mayureshwar at Morgaon, Siddhivinayak at Siddhatek, Ballaleshwar at Pali, Varadvinayak at Mahad, Chintamani at Theur, Girijatmaj in the Lenyadri caves, Vighnahar at Ozar and Mahaganapati at Ranjangaon. Girijatmaj is the odd one out: it is cut into a rock face and reached by a long flight of steps.',
      'Two of them — Pali and Mahad — are over the ghats in Raigad, which is what turns a one-day plan into a two-day one. The other six are within reach of Pune on ordinary roads.',
    ],
    howItIsDone:
      'Two days from Pune is the comfortable version and the usual booking: six temples on the first day, the Raigad pair on the second. One day is done, with a pre-dawn start and no stopping, and most people regret it. The same car and driver throughout — the temples are too far apart and too poorly connected for anything else.',
    members: [
      'morgaon',
      'siddhatek',
      'pali-ballaleshwar',
      'mahad-varadvinayak',
      'theur',
      'lenyadri',
      'ozar',
      'ranjangaon',
    ],
  },
  {
    id: 'pancha-bhoota',
    name: 'Pancha Bhoota Stalams',
    heading: 'Pancha Bhoota Stalams — The Five Elements',
    knownFor: 'Five Shiva temples, one for each element, in Tamil Nadu and Andhra',
    about: [
      'Five temples, each representing one of the five elements: earth at Ekambareswarar in Kanchipuram, water at Jambukeswarar in Thiruvanaikaval, fire at Arunachaleswarar in Tiruvannamalai, air at Srikalahasti, and space at the Nataraja temple in Chidambaram. Four are in Tamil Nadu and one in Andhra Pradesh.',
      'They form a workable circuit because they are not far apart — Kanchipuram, Tiruvannamalai and Chidambaram are all within reach of Chennai, Srikalahasti is just over the Andhra border near Tirupati, and Thiruvanaikaval is beside Tiruchirappalli at the far end. These are also five of the largest temple complexes in the south, so each takes real time rather than twenty minutes.',
    ],
    howItIsDone:
      'Four days from Chennai covers all five without hurrying, and it combines naturally with Tirupati, which is next to Srikalahasti. Girivalam at Tiruvannamalai — the walk around the hill — is done on full moon nights and adds a night to the plan if you want it.',
    members: [
      'kanchipuram',
      'thiruvanaikaval',
      'tiruvannamalai',
      'srikalahasti',
      'chidambaram',
    ],
  },
  {
    id: 'arupadai-veedu',
    name: 'Arupadai Veedu',
    heading: 'Arupadai Veedu — The Six Abodes of Murugan',
    knownFor: "Murugan's six battle camps, all in Tamil Nadu",
    about: [
      'The six abodes of Murugan are all in Tamil Nadu, which makes this the most self-contained set on the list after the Ashtavinayak. Palani and Thiruchendur are the two that draw the biggest crowds; Thiruparankundram and Pazhamudircholai are both close to Madurai; Swamimalai is near Kumbakonam and Thiruthani is up towards Chennai.',
      'Palani is a hill temple with a winch train and a ropeway as well as the steps, and Thiruchendur sits right on the coast at the other end of the state. The geography is a long diagonal, so the circuit is driven rather than flown.',
    ],
    howItIsDone:
      'Five or six days as a single hire, usually starting at Chennai or Madurai and working down and across. Thaipusam in January and February is when these temples are at their fullest, and when the roads into Palani in particular are given over to pilgrims on foot.',
    members: [
      'thiruparankundram',
      'pazhamudircholai',
      'thiruchendur',
      'palani',
      'swamimalai',
      'thiruthani',
    ],
  },
  {
    id: 'sikh-takht',
    name: 'Five Takhts',
    heading: 'The Five Takhts — Sikh Pilgrimage by Road',
    knownFor: 'Amritsar, Anandpur Sahib, Damdama Sahib, Patna Sahib and Hazur Sahib',
    about: [
      'The five Takhts are the seats of Sikh temporal authority: the Akal Takht at the Golden Temple in Amritsar, Keshgarh Sahib at Anandpur Sahib, Damdama Sahib at Talwandi Sabo, Patna Sahib in Bihar and Hazur Sahib at Nanded in Maharashtra. Three are in Punjab and two are most of a country away.',
      'The Punjab three are a straightforward two or three day drive and are usually done together, with Chandigarh or Amritsar as the base. Patna Sahib and Hazur Sahib are separate journeys hired locally — Patna Sahib from Patna, Hazur Sahib from Nanded, Aurangabad or Hyderabad.',
      'Hemkund Sahib in Uttarakhand is not a Takht but is on most pilgrims’ lists, and it is the hardest of the lot: a trek beyond Govindghat, open only in the short summer season.',
    ],
    howItIsDone:
      'Punjab three in two or three days from Amritsar or Chandigarh, with Paonta Sahib added if you are continuing towards Dehradun. The other two as their own round trips. Langar and accommodation at the gurudwaras themselves mean a simpler trip than most pilgrimages — the car is the main cost.',
    members: ['amritsar', 'anandpur-sahib', 'talwandi-sabo', 'patna-sahib', 'nanded'],
  },
  {
    id: 'buddhist-circuit',
    name: 'Buddhist Circuit',
    heading: 'Buddhist Circuit by Car — Bodh Gaya & Sarnath',
    knownFor: "The sites of the Buddha's life, across Bihar and Uttar Pradesh",
    about: [
      'The circuit follows the Buddha’s life: Bodh Gaya where he attained enlightenment, Sarnath where he gave the first sermon, Rajgir and Nalanda where he taught and where the monastic university later stood, Vaishali where he preached his last sermon, and Kushinagar where he died. Sanchi, in Madhya Pradesh, holds the stupas built under Ashoka and is usually a separate trip.',
      'Almost all of it is in Bihar and eastern Uttar Pradesh on ordinary two and four lane highway, and the distances between the sites are short enough that a car covers two or three in a day. Gaya and Varanasi are the two practical bases, and both have airports.',
      'Winter is the season, and not only for the weather — the Tibetan community comes down to Bodh Gaya in December and January, and the teachings and the crowds both arrive with them.',
    ],
    howItIsDone:
      'Five to seven days from Gaya or Varanasi covers Bodh Gaya, Rajgir, Nalanda, Vaishali, Kushinagar and Sarnath. One car and driver throughout; the sites are rural and local transport between them is thin. Sanchi is hired from Bhopal instead.',
    members: ['bodh-gaya', 'rajgir', 'nalanda', 'vaishali', 'kushinagar', 'sarnath', 'sanchi'],
  },
  {
    id: 'jain-tirth',
    name: 'Jain Tirths',
    heading: 'Jain Tirth Yatra by Car — The Major Pilgrimages',
    knownFor: 'Palitana, Shikharji, Ranakpur, Dilwara, Shravanabelagola and Girnar',
    about: [
      'The two great Jain pilgrimages are Shikharji in Jharkhand, where twenty of the twenty-four Tirthankaras are held to have attained moksha, and Palitana in Gujarat, where hundreds of temples stand on the summit of Shatrunjaya. Both are climbs, both are done at first light, and at both the car waits at the bottom for hours rather than minutes.',
      'The others are more about the buildings than the ascent. Ranakpur’s fourteen hundred carved pillars and the Dilwara temples at Mount Abu are the two finest pieces of marble carving in the country, and they sit close enough together to be done on one Rajasthan hire. Shravanabelagola in Karnataka is a single colossal figure at the top of Vindhyagiri, reached by around six hundred steps.',
      'Girnar above Junagadh has Jain temples partway up a hill that is also a major Hindu pilgrimage, and Mahudi and Nakoda are the two smaller tirths that regularly get added to a Gujarat or Rajasthan circuit.',
    ],
    howItIsDone:
      'Palitana and Girnar together as a three or four day Saurashtra hire from Ahmedabad; Ranakpur, Dilwara and Nakoda as a Rajasthan circuit from Udaipur or Jodhpur; Shikharji on its own from Ranchi or Dhanbad; Shravanabelagola as a day trip from Bangalore or Mysore. Every one of them involves steps — plan the climb, not just the drive.',
    members: [
      'palitana',
      'shikharji',
      'ranakpur',
      'mount-abu',
      'shravanabelagola',
      'girnar',
      'mahudi',
      'nakoda',
    ],
  },
  {
    id: 'braj',
    name: 'Braj Parikrama',
    heading: 'Braj Yatra by Car — Mathura & Vrindavan',
    knownFor: 'The Krishna country around Mathura, and its temples',
    about: [
      'Braj is the country around Mathura associated with Krishna’s life, and it is small — Mathura, Vrindavan, Govardhan, Barsana, Gokul and Nandgaon are all within an easy drive of each other, which is why this is one of the few pilgrimages that is comfortably a long weekend rather than a fortnight.',
      'A car matters here for a particular reason: the temples themselves are in old lanes no vehicle can enter, so the pattern of the trip is drive, park, walk, repeat, several times a day. The Govardhan parikrama is a walk of some hours around the hill, and the car meets you at the other end.',
      'Holi at Barsana and Nandgaon is a fortnight-long event rather than a day, and Janmashtami fills Mathura and Vrindavan completely. Both are worth timing for deliberately — and worth avoiding deliberately if crowds are not what you came for.',
    ],
    howItIsDone:
      'Two or three days from Delhi or Agra covers all of it without rushing. One long day from Delhi gets you Mathura and Vrindavan only. The same car throughout, waiting at each temple while you walk in.',
    members: ['mathura', 'vrindavan', 'govardhan', 'barsana'],
  },
  {
    id: 'navagraha',
    name: 'Navagraha Temples',
    heading: 'Navagraha Temple Tour by Car — Nine Planets',
    knownFor: 'Nine shrines for the nine planets, scattered around Kumbakonam',
    about: [
      'Nine temples in the Kaveri delta, one for each of the nine planets of Vedic astrology, and this is the circuit people most often hire a car specifically to do — because the reason for going is usually a particular planet in a particular position, and a priest has named it.',
      'They are spread across villages within about sixty kilometres of Kumbakonam, which sounds close and is not: the roads between them are narrow, the villages are not signposted for visitors, and there is no sensible way to do more than two or three in a day without a vehicle waiting. Most are small temples with a short darshan, so the day is mostly driving.',
      'Each planet has its day of the week and that is when its temple is busiest — Saturday at Thirunallar most of all, where the queue can run for hours. Thirunallar is also the only one of the nine outside Tamil Nadu: it is a Puducherry enclave, which changes nothing about the drive and surprises people who notice.',
    ],
    howItIsDone:
      'Two days from Kumbakonam or Thanjavur does all nine at a reasonable pace; one very long day is possible and means starting before dawn. Many bookings do four or five — the planets they were told to — and skip the rest. Kumbakonam itself is the sensible base, and the great Chola temples at Darasuram and Gangaikonda Cholapuram are on the same roads.',
    members: [
      'suryanar-kovil',
      'thingalur',
      'vaitheeswaran-koil',
      'thiruvenkadu',
      'alangudi',
      'kanjanur',
      'thirunallar',
      'thirunageswaram',
      'keezhaperumpallam',
    ],
  },
  {
    id: 'pancha-kedar',
    name: 'Pancha Kedar',
    heading: 'Pancha Kedar Yatra by Car — the Five Kedars',
    knownFor: 'Five Shiva shrines in Garhwal, where different parts of the bull were found',
    about: [
      'Five shrines in the Garhwal Himalaya where, in the story, the Pandavas found the parts of the bull Shiva had turned himself into — the hump at Kedarnath, the arms at Tungnath, the face at Rudranath, the navel at Madhyamaheshwar and the hair at Kalpeshwar.',
      'This is a harder trip than the Chota Char Dham and far less travelled. Only Kalpeshwar is close to a road; the other four are treks of between a few hours and two days each, and Rudranath is the longest of them. The car is doing Garhwal mountain road between road heads — Gaurikund, Chopta, Sagar, Ransi, Helang — and waiting, sometimes for days.',
      'Four of the five shut for the winter and shift their worship down to Ukhimath; Kalpeshwar stays open all year. Nobody should plan this as a first Himalayan trip, and nobody should plan it in the monsoon.',
    ],
    howItIsDone:
      'Twelve to sixteen days from Haridwar or Rishikesh for all five with the treks walked at a sane pace. A common shorter version is Kedarnath, Tungnath and Kalpeshwar in about a week, leaving the two hardest for another year. The same car throughout, which is the only way the road-head logistics work.',
    members: ['kedarnath', 'tungnath', 'rudranath', 'madhyamaheshwar', 'kalpeshwar'],
  },
];

const SET_BY_ID = new Map(DESTINATION_SETS.map((s) => [s.id, s]));

export function destinationSet(id: string): DestinationSet | undefined {
  return SET_BY_ID.get(id as DestinationSetId);
}
