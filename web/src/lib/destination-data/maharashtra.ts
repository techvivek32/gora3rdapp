import type { Destination } from './types';
import { MARATHWADA, MUM, MUM_PUNE, PUNE_BELT } from './feeders';

export const MAHARASHTRA: Destination[] = [
  // ── The pilgrimage routes people actually drive ───────────────────────────
  {
    name: 'Shirdi',
    state: 'Maharashtra',
    kind: 'temple',
    tradition: 'hindu',
    knownFor: "Sai Baba's samadhi mandir",
    blurb:
      'Shirdi is probably the most-driven pilgrimage route in western India, and the reason is simple: it is an overnight-and-back trip from Mumbai or Pune rather than a holiday. Most people leave late at night, reach for the early darshan and are home the same evening, which is why cars for this route are usually hired round trip with the driver waiting. Darshan passes are booked online and the queue without one is long enough to undo the whole point of driving.',
    from: [...MUM_PUNE, 'aurangabad', 'ahmednagar', 'solapur', 'kolhapur', 'surat'],
  },
  {
    name: 'Shani Shingnapur',
    state: 'Maharashtra',
    slug: 'shani-shingnapur',
    kind: 'temple',
    tradition: 'hindu',
    knownFor: 'The Shani shrine in the village with no doors',
    blurb:
      'Shingnapur is famous for the houses having no doors, and for the Shani shrine in the open air at the centre of the village. It is close to Shirdi and almost every Shirdi trip adds it, which is the sensible way to do it rather than driving out for the shrine alone. Saturdays and Shani Amavasya are the busy days by a wide margin.',
    from: ['ahmednagar', 'pune', 'mumbai', 'nashik', 'aurangabad', 'thane'],
  },
  {
    name: 'Trimbakeshwar',
    state: 'Maharashtra',
    kind: 'temple',
    tradition: 'hindu',
    sets: ['jyotirlinga'],
    knownFor: 'A Jyotirlinga at the source of the Godavari',
    blurb:
      'Trimbakeshwar is a short drive out of Nashik and is usually done together with it, either side of the Kumbh sites in the city. The temple is one of the twelve Jyotirlingas and the lingam here is unusual — three faces rather than one. Many visitors come specifically for the Narayan Nagbali and Kaalsarp rituals, which are booked with a priest in advance and take most of a day.',
    from: ['nashik', 'mumbai', 'pune', 'thane', 'aurangabad', 'surat'],
  },
  {
    name: 'Bhimashankar',
    state: 'Maharashtra',
    kind: 'temple',
    tradition: 'hindu',
    sets: ['jyotirlinga'],
    knownFor: 'A Jyotirlinga inside a Sahyadri wildlife sanctuary',
    blurb:
      'Bhimashankar is a Jyotirlinga reached through a wildlife sanctuary, and the last stretch is a narrow ghat where meeting a bus means someone reverses. It is worth taking a driver who has done the road. The temple is below the road level with a flight of steps down to it, and the forest around it is the only habitat of the Indian giant squirrel.',
    bestTime: 'Winter. The ghat is slow and slippery through the monsoon.',
    from: ['pune', 'mumbai', 'thane', 'nashik'],
  },
  {
    name: 'Grishneshwar',
    state: 'Maharashtra',
    kind: 'temple',
    tradition: 'hindu',
    sets: ['jyotirlinga'],
    knownFor: 'The last of the twelve Jyotirlingas, beside Ellora',
    blurb:
      'Grishneshwar is at Verul, a few minutes from the Ellora caves, which means almost nobody drives out for it alone and almost everybody who sees Ellora sees it. The temple is older than it looks from outside and the carving on the courtyard walls is worth the few minutes. Men are required to remove shirts before entering the sanctum, which is worth knowing in advance.',
    bestTime: 'November to February.',
    from: ['aurangabad', 'pune', 'mumbai', 'nashik', 'nagpur', 'jalgaon'],
  },
  {
    name: 'Pandharpur',
    state: 'Maharashtra',
    kind: 'pilgrimage',
    tradition: 'hindu',
    knownFor: 'Vithoba on the Bhima, and the Ashadhi wari',
    blurb:
      'Pandharpur is the heart of the Varkari tradition and the destination of the wari, the walking pilgrimage that converges here on Ashadhi Ekadashi — during which the roads for a hundred kilometres around carry walkers rather than cars and the town is beyond full. On an ordinary month it is an easy drive from Solapur or Pune on good road. The Chandrabhaga ghats beside the temple are as much a part of the visit as the darshan.',
    bestTime: 'November to February. Avoid Ashadhi and Kartik Ekadashi unless that is why you are going.',
    from: ['solapur', 'pune', 'mumbai', 'kolhapur', 'sangli', 'satara', 'latur'],
  },
  {
    name: 'Tuljapur',
    state: 'Maharashtra',
    kind: 'temple',
    tradition: 'hindu',
    sets: ['shakti-peetha'],
    knownFor: 'Tulja Bhavani, the kuladevi of much of Maharashtra',
    blurb:
      'Tulja Bhavani is the family deity of a very large number of Maharashtrian households, which is why Tuljapur sees steady traffic all year and not only at festivals. The temple is below the level of the town and reached by a flight of steps down. Navratri turns the place over entirely, and the Solapur road in is the better of the two approaches.',
    from: ['solapur', 'latur', 'pune', 'mumbai', 'aurangabad', 'nanded', 'hyderabad'],
  },
  {
    name: 'Kolhapur',
    state: 'Maharashtra',
    kind: 'temple',
    tradition: 'hindu',
    sets: ['shakti-peetha'],
    knownFor: 'Mahalakshmi — Ambabai — and the old city around her',
    blurb:
      'The Mahalakshmi temple is in the middle of the old city and the lanes around it are not for a car, so the drive ends at a parking area and the rest is on foot. Kolhapur rewards the extra day more than most pilgrimage stops: Panhala fort, the Rankala lake and the town’s own cooking are all reasons people stay the night. Kiranotsav, when the setting sun lights the idol directly, happens over a few days twice a year.',
    from: ['pune', 'mumbai', 'sangli', 'satara', 'solapur', 'belgaum', 'ichalkaranji'],
  },
  {
    name: 'Saptashrungi',
    state: 'Maharashtra',
    kind: 'temple',
    tradition: 'hindu',
    sets: ['shakti-peetha'],
    knownFor: 'A Shakti Peetha on a cliff face above Vani',
    blurb:
      'Saptashrungi sits on the face of a cliff above the village of Vani, north of Nashik, and the shrine is cut into the rock itself. The road climbs to a car park and the last stretch is several hundred steps, with a funicular as the alternative. It is usually driven together with Trimbakeshwar on a Nashik hire rather than on its own.',
    bestTime: 'October to March. Navratri is the peak, by a long way.',
    from: ['nashik', 'mumbai', 'pune', 'thane', 'dhule', 'aurangabad', 'surat'],
  },
  {
    name: 'Jejuri',
    state: 'Maharashtra',
    kind: 'temple',
    tradition: 'hindu',
    knownFor: 'Khandoba on the hill, and the turmeric showers',
    blurb:
      'Jejuri is the Khandoba temple on a hill above the town, reached by a couple of hundred steps lined with lamp towers, and it is known for the bhandara — handfuls of turmeric thrown in the air until everything and everyone is yellow. Wear something you do not mind losing to it. It is close enough to Pune to be a half-day run, and it folds neatly into an Ashtavinayak route via Morgaon.',
    from: ['pune', 'mumbai', 'satara', 'solapur', 'thane', 'ahmednagar'],
  },

  // ── Ashtavinayak, in the order the yatra is done ──────────────────────────
  {
    name: 'Morgaon',
    state: 'Maharashtra',
    kind: 'temple',
    tradition: 'hindu',
    sets: ['ashtavinayak'],
    knownFor: 'Mayureshwar — where the Ashtavinayak yatra starts and ends',
    blurb:
      'Mayureshwar at Morgaon is the first and the last of the eight: the traditional yatra opens here and closes here, so a car doing the circuit properly comes back this way. The temple sits inside a walled courtyard with minarets at the corners, which is not what people expect of a Ganpati temple. It is an easy run south-east of Pune on reasonable road, and Jejuri is close enough to add.',
    from: PUNE_BELT,
  },
  {
    name: 'Siddhatek',
    state: 'Maharashtra',
    kind: 'temple',
    tradition: 'hindu',
    sets: ['ashtavinayak'],
    knownFor: 'Siddhivinayak, on the Bhima river in Ahmednagar district',
    blurb:
      'Siddhatek is the most out-of-the-way of the eight — across in Ahmednagar district on the bank of the Bhima, and the one that adds the most driving to the circuit. It is the only one of the eight where the trunk of the idol turns to the right. Because of where it sits, most two-day plans take it on the way between Morgaon and the Pune cluster rather than doubling back.',
    from: ['pune', 'ahmednagar', 'solapur', 'mumbai', 'thane', 'nashik'],
  },
  {
    name: 'Pali (Ballaleshwar)',
    state: 'Maharashtra',
    slug: 'pali-ballaleshwar',
    kind: 'temple',
    tradition: 'hindu',
    sets: ['ashtavinayak'],
    knownFor: 'Ballaleshwar, in Raigad across the ghats',
    blurb:
      'Ballaleshwar at Pali is in Raigad, over the ghats from Pune, and it is the only one of the eight named after a devotee rather than the deity. It is usually paired with Varadvinayak at Mahad, which is close — the two together are what turn a one-day Ashtavinayak into a two-day one. Coming from Mumbai rather than Pune, this pair is the easy half of the circuit.',
    from: [...MUM, 'pune', 'ratnagiri'],
  },
  {
    name: 'Mahad (Varadvinayak)',
    state: 'Maharashtra',
    slug: 'mahad-varadvinayak',
    kind: 'temple',
    tradition: 'hindu',
    sets: ['ashtavinayak'],
    knownFor: 'Varadvinayak, in the Konkan below the ghats',
    blurb:
      'Varadvinayak is at Mahad in Raigad, and the oil lamp in the sanctum is said to have burned continuously since the eighteenth century. Visitors are allowed into the sanctum itself here, which is unusual among the eight. It is a short hop from Pali, so the two are always done together, and the Mumbai–Goa road passes close by.',
    from: [...MUM, 'pune', 'ratnagiri'],
  },
  {
    name: 'Theur',
    state: 'Maharashtra',
    kind: 'temple',
    tradition: 'hindu',
    sets: ['ashtavinayak'],
    knownFor: 'Chintamani, the nearest of the eight to Pune',
    blurb:
      'Chintamani at Theur is the closest of the eight to Pune and the one people visit without doing the circuit at all — it is a short drive out past Hadapsar. The hall in front of the sanctum is wooden and built by the Peshwas, and Madhavrao Peshwa died here, which the complex still marks. Being so close to the city, it is the sensible first or last stop on a two-day plan.',
    from: PUNE_BELT,
  },
  {
    name: 'Lenyadri',
    state: 'Maharashtra',
    kind: 'temple',
    tradition: 'hindu',
    sets: ['ashtavinayak'],
    knownFor: 'Girijatmaj, in a Buddhist cave above Junnar',
    blurb:
      'Girijatmaj is the odd one of the eight: the shrine is inside a rock-cut Buddhist cave in a row of them above Junnar, reached by around three hundred steps, and the hall has no supporting pillars at all. There is no electric lighting in the sanctum — the cave is lit by the opening. It pairs with Ozar, which is in the same direction from Pune, and the pair make a good half-day.',
    bestTime: 'The steps are exposed; go early or late, not at midday.',
    from: ['pune', 'mumbai', 'nashik', 'thane', 'ahmednagar'],
  },
  {
    name: 'Ozar',
    state: 'Maharashtra',
    kind: 'temple',
    tradition: 'hindu',
    sets: ['ashtavinayak'],
    knownFor: 'Vighnahar, with the golden dome, near Junnar',
    blurb:
      'Vighneshwar at Ozar is the one of the eight with a gilded dome, and the complex around it is the best kept of the set. It sits on the Kukadi river near Junnar, a short way from Lenyadri, so the two are always driven together. Shivneri fort — Shivaji’s birthplace — is close enough that many trips add it on the same day.',
    from: ['pune', 'mumbai', 'nashik', 'thane', 'ahmednagar'],
  },
  {
    name: 'Ranjangaon',
    state: 'Maharashtra',
    kind: 'temple',
    tradition: 'hindu',
    sets: ['ashtavinayak'],
    knownFor: 'Mahaganapati, on the Pune–Ahmednagar road',
    blurb:
      'Mahaganapati at Ranjangaon sits directly on the Pune–Ahmednagar highway, which makes it the easiest of the eight to reach and a natural stop on the way to Shirdi. The temple is built so that the sun falls on the idol at the equinoxes. The original idol is held to be in a basement chamber below the one on display.',
    from: ['pune', 'ahmednagar', 'mumbai', 'thane', 'nashik', 'aurangabad'],
  },

  // ── Takht ─────────────────────────────────────────────────────────────────
  {
    name: 'Nanded',
    state: 'Maharashtra',
    kind: 'pilgrimage',
    tradition: 'sikh',
    sets: ['sikh-takht'],
    knownFor: 'Takht Hazur Sahib, where Guru Gobind Singh died',
    blurb:
      'Hazur Sahib at Nanded is the southernmost of the five Takhts and the place Guru Gobind Singh spent his last months. The gurudwara complex is large, calm and set beside the Godavari, and like every Takht it runs its own langar and accommodation, which makes a visit here simpler to arrange than most pilgrimages. It is a long drive from anywhere in Punjab, so it is almost always hired locally from Nanded, Aurangabad or Hyderabad.',
    from: [...MARATHWADA, 'hyderabad', 'pune', 'mumbai', 'nagpur'],
  },

  // ── Hills, caves and coast ────────────────────────────────────────────────
  {
    name: 'Mahabaleshwar',
    state: 'Maharashtra',
    kind: 'hill',
    knownFor: 'Strawberry country and the Sahyadri viewpoints',
    blurb:
      'Mahabaleshwar and Panchgani are effectively one trip — they are minutes apart and most itineraries do both. The viewpoints are spread around the plateau and several kilometres apart, so this is a place where keeping the car for the day earns its fare instead of a drop. Weekend traffic on the ghat from Pune is the thing to leave early for.',
    bestTime: 'October to June. The monsoon closes viewpoints in cloud.',
    from: ['pune', 'mumbai', 'thane', 'satara', 'kolhapur', 'solapur'],
  },
  {
    name: 'Lonavala',
    state: 'Maharashtra',
    kind: 'hill',
    knownFor: 'The monsoon hills on the Mumbai–Pune expressway',
    blurb:
      'Lonavala is the easiest hill trip in the state because the expressway goes straight past it, which is also why it is packed every weekend from June to September. The forts and the lakes are the point rather than the town itself, and they need a vehicle — Lohagad, Bhushi, Tiger Point and Karla are in different directions from the centre.',
    bestTime: 'June to September for the waterfalls, winter for clear forts.',
    from: ['mumbai', 'pune', 'thane', 'nashik'],
  },
  {
    name: 'Matheran',
    state: 'Maharashtra',
    kind: 'hill',
    knownFor: "Asia's only vehicle-free hill station",
    blurb:
      'No cars are allowed in Matheran at all, which is the whole character of the place and the one thing to plan for. Vehicles stop at Dasturi Naka and from there it is on foot, on horseback, or on the toy train. Red earth paths and no engines — people come for exactly that, so do not expect to be driven to your hotel door.',
    bestTime: 'October to May.',
    from: ['mumbai', 'pune', 'thane', 'navi-mumbai'],
  },
  {
    name: 'Alibaug',
    state: 'Maharashtra',
    kind: 'beach',
    knownFor: 'Konkan beaches and the sea fort at Kolaba',
    blurb:
      'Alibaug is the weekend coast for Mumbai, and there are two ways to arrive — the ferry from the Gateway, or the road round through Panvel. Taking the car the whole way is slower but it leaves you with a vehicle at the other end, which matters because the beaches worth the trip are spread down the coast well past the town. Kolaba fort can be walked to at low tide and not otherwise.',
    bestTime: 'November to February.',
    from: ['mumbai', 'thane', 'pune', 'navi-mumbai'],
  },
  {
    name: 'Ellora Caves',
    state: 'Maharashtra',
    slug: 'ellora-caves',
    kind: 'heritage',
    knownFor: 'Kailasa temple, carved downward out of one rock',
    blurb:
      'Ellora is thirty-four caves cut side by side by Buddhists, Hindus and Jains, and Cave 16 — Kailasa — was excavated from the top down out of a single piece of basalt, which is the thing you go for. It pairs naturally with Ajanta, but the two are in opposite directions from Aurangabad and a long way apart, so trying to do both in one day means seeing neither properly. Ellora closes on Tuesdays and Ajanta on Mondays.',
    bestTime: 'November to February.',
    from: ['aurangabad', 'pune', 'mumbai', 'nashik', 'nagpur', 'solapur'],
  },
  {
    name: 'Ajanta Caves',
    state: 'Maharashtra',
    slug: 'ajanta-caves',
    kind: 'heritage',
    knownFor: 'Buddhist rock-cut viharas and their surviving paintings',
    blurb:
      'Ajanta is the paintings — second-century BCE onward, in caves cut into a horseshoe gorge above the Waghora river. Private vehicles stop at a visitor centre some distance from the caves and the last leg is by shuttle bus, so build that in rather than expecting to be dropped at the entrance. Closed Mondays.',
    bestTime: 'November to February; the gorge is at its best just after the rains.',
    from: ['aurangabad', 'jalgaon', 'pune', 'mumbai', 'nashik', 'nagpur'],
  },
  {
    name: 'Panchgani',
    state: 'Maharashtra',
    kind: 'hill',
    knownFor: 'Table Land, the second-largest plateau in Asia',
    blurb:
      'Panchgani sits on the same ghat as Mahabaleshwar and is the drier, brighter of the two — Table Land is a flat volcanic plateau you walk out onto, and Sydney Point looks down on the Dhom backwaters. It is nineteen kilometres short of Mahabaleshwar, so most trips take in both and stay in whichever is cheaper that weekend. The strawberry farms along the road sell direct in season.',
    bestTime: 'October to May. Strawberries from December to March.',
    from: [...MUM_PUNE, 'satara', 'sangli', 'kolhapur', 'solapur'],
  },
  {
    name: 'Bhandardara',
    state: 'Maharashtra',
    kind: 'nature',
    knownFor: 'Arthur lake, Randha falls and the Kalsubai trek',
    blurb:
      'Bhandardara is a reservoir ringed by the highest hills in the state, with the Wilson dam and Randha falls below it and Kalsubai — the highest point in Maharashtra — starting from Bari village nearby. It is the monsoon and winter destination for Mumbai and Pune, and it is the best dark sky within reach of either. There is almost no town, so book a stay before you set out.',
    bestTime: 'July to February. Fireflies in late May and June.',
    from: [...MUM_PUNE, 'ahmednagar', 'kalyan', 'vasai-virar', 'navi-mumbai'],
  },
  {
    name: 'Raigad Fort',
    state: 'Maharashtra',
    slug: 'raigad',
    kind: 'heritage',
    knownFor: 'Shivaji’s capital, and his samadhi on the hill',
    blurb:
      'Raigad was the capital of the Maratha empire and Shivaji was crowned and buried here, which makes it the one fort in the state that is a pilgrimage as much as a monument. The ropeway from the base saves about fourteen hundred steps and does not run in bad weather or on its maintenance days. The road in from Mahad is narrow and the last few kilometres are steep, so a smaller car is easier.',
    bestTime: 'September to February. The ropeway shuts in heavy rain.',
    from: [...MUM, 'pune', 'thane', 'satara', 'ratnagiri', 'kolhapur'],
  },
  {
    name: 'Tadoba',
    state: 'Maharashtra',
    kind: 'wildlife',
    knownFor: 'The state’s oldest tiger reserve, east of Nagpur',
    blurb:
      'Tadoba is the most reliable tiger reserve in Maharashtra and the easiest of the big ones to reach, on good road out of Nagpur. Moharli and Kolara are the main gates and permits are booked online by gate and slot well in advance; buffer-zone safaris are easier to get at short notice and still productive. It stays open through the summer, which is when sightings at the waterholes are best.',
    bestTime: 'February to June. Core zones close in the monsoon.',
    from: ['nagpur', 'chandrapur', 'amravati', 'akola', 'aurangabad', 'pune', 'mumbai'],
  },
  {
    name: 'Shegaon',
    state: 'Maharashtra',
    kind: 'pilgrimage',
    tradition: 'hindu',
    knownFor: 'The Gajanan Maharaj samadhi, and Anand Sagar',
    blurb:
      'Shegaon is the samadhi of Gajanan Maharaj and the trust that runs it is famous for how well it runs — free lodging, a clean queue system and the Anand Sagar garden complex on the edge of town, which has become a day out in its own right. Nothing is sold inside the temple. It is in Buldhana district on the Nagpur–Bhusawal line, and the road from Akola is the usual approach.',
    bestTime: 'October to March. Rishi Panchami in September is the biggest day.',
    from: ['akola', 'amravati', 'jalgaon', 'aurangabad', 'nagpur', 'nashik', 'dhule'],
  },
  {
    name: 'Akkalkot',
    state: 'Maharashtra',
    kind: 'pilgrimage',
    tradition: 'hindu',
    knownFor: 'The Swami Samarth Vatavruksha and Gurumandir',
    blurb:
      'Akkalkot is where Swami Samarth lived for over twenty years, and the pilgrimage is to two places a short distance apart — the banyan tree he sat under at Vatavruksha and the Gurumandir that holds his padukas. Thursdays are the day people come. It is close to Solapur and almost always combined with Pandharpur or Tuljapur, which are on the same road.',
    bestTime: 'October to February. Thursdays are the crowded day.',
    from: ['solapur', 'pune', 'latur', 'kolhapur', 'sangli', 'mumbai', 'nanded'],
  },
  {
    name: 'Ganagapur',
    state: 'Karnataka',
    kind: 'pilgrimage',
    tradition: 'hindu',
    knownFor: 'A principal Dattatreya seat, on the Bhima river',
    blurb:
      'Ganagapur is one of the main Dattatreya shrines and the padukas here are its centre, with the sangam of the Bhima and Amarja a short distance away where pilgrims bathe first. It is across the border in Kalaburagi district but almost everyone who comes is driving from Maharashtra, usually in the same trip as Akkalkot. Thursdays and Datta Jayanti in December are when it is full.',
    bestTime: 'October to February.',
    from: ['gulbarga', 'solapur', 'pune', 'bijapur', 'latur', 'kolhapur', 'hyderabad'],
  },
  {
    name: 'Narsobawadi',
    state: 'Maharashtra',
    kind: 'pilgrimage',
    tradition: 'hindu',
    knownFor: 'Narasimha Saraswati’s seat at the Krishna–Panchganga sangam',
    blurb:
      'Narsobawadi is the Dattatreya seat where Narasimha Saraswati stayed, and the shrine sits right at the confluence of the Krishna and the Panchganga — close enough to the water that it floods in a heavy monsoon and the padukas are moved. The approach is through sugarcane country from Kolhapur or Sangli. It completes the Datta circuit with Ganagapur and Audumbar.',
    bestTime: 'October to February. The shrine can be cut off in flood.',
    from: ['kolhapur', 'sangli', 'ichalkaranji', 'solapur', 'pune', 'satara', 'belgaum'],
  },
  {
    name: 'Kaas Plateau',
    state: 'Maharashtra',
    slug: 'kaas',
    kind: 'nature',
    knownFor: 'A UNESCO plateau that flowers for about four weeks a year',
    blurb:
      'Kaas is a lateritic plateau above Satara that turns into sheets of wildflowers after the monsoon, and it is the single most time-sensitive trip in the state — outside that window it is bare rock. Visitor numbers are capped and entry is by a timed online booking, with vehicles parked below and a shuttle up. Walking off the marked paths is what killed parts of it, so the ropes are taken seriously now.',
    bestTime: 'Late August to early October only. Book entry online first.',
    from: ['satara', 'pune', 'mumbai', 'kolhapur', 'sangli', 'thane', 'solapur'],
  },
  {
    name: 'Panhala',
    state: 'Maharashtra',
    kind: 'heritage',
    knownFor: 'The largest fort in the Deccan, above Kolhapur',
    blurb:
      'Panhala is a fort you can drive into rather than climb, which is unusual in Maharashtra, and there is a small town living inside the walls. The Andhar Bavdi well, the three enormous granaries and the Teen Darwaza are the set pieces, and Pavankhind, where Baji Prabhu held the pass, is nearby. It is a short climb from Kolhapur and an easy half day on a Mahabaleshwar or Konkan trip.',
    bestTime: 'June to February. Green and misty in the monsoon.',
    from: ['kolhapur', 'sangli', 'ichalkaranji', 'satara', 'pune', 'belgaum', 'solapur'],
  },
  {
    name: 'Igatpuri',
    state: 'Maharashtra',
    kind: 'hill',
    knownFor: 'Monsoon ghats, Vipassana’s world centre and Kalsubai',
    blurb:
      'Igatpuri sits at the top of the Thal ghat on the Mumbai–Nashik road and it is the first properly green place either city reaches in the monsoon — waterfalls off the rock, Tringalwadi fort above and the Vipassana international academy, which is a ten-day course rather than a visit. Kalsubai and Bhandardara are on the same side. The ghat is slow and slippery in heavy rain.',
    bestTime: 'June to October for the rain; November to February for the air.',
    from: ['nashik', 'mumbai', 'thane', 'pune', 'kalyan', 'vasai-virar', 'navi-mumbai'],
  },
  {
    name: 'Karla Caves',
    state: 'Maharashtra',
    slug: 'karla-caves',
    kind: 'heritage',
    tradition: 'buddhist',
    knownFor: 'The largest rock-cut chaitya hall in India, above Lonavala',
    blurb:
      'Karla has the biggest chaitya hall of any rock-cut site in the country, with its ribbed stone roof cut to imitate timber and a lion pillar at the entrance. The Ekvira temple built against the cave front is a working shrine and busier than the cave. It is a flight of steps up from the Mumbai–Pune expressway near Lonavala, and Bhaja and Bedse are on the same ridge.',
    bestTime: 'June to February.',
    from: [...MUM_PUNE, 'kalyan', 'navi-mumbai', 'satara', 'nashik'],
  },
  {
    name: 'Chikhaldara',
    state: 'Maharashtra',
    kind: 'hill',
    knownFor: 'The only hill station in Vidarbha, above Melghat',
    blurb:
      'Chikhaldara is a plateau above the Melghat tiger reserve and the only hill station in Vidarbha, which is why Nagpur and Amravati drive up in May when the plains are unbearable. The viewpoints look straight down into the Gavilgad valley and the fort there is worth the walk. Melghat safaris are booked separately at Semadoh and are a different day from the hill station itself.',
    bestTime: 'October to June. Coffee grows here, unusually for the state.',
    from: ['amravati', 'nagpur', 'akola', 'jalgaon', 'aurangabad', 'chandrapur', 'nanded'],
  },
];
