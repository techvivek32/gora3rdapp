import type { Destination } from './types';

const ASSAM = ['guwahati', 'tezpur', 'nagaon', 'jorhat', 'dibrugarh', 'tinsukia'];
/** Siliguri is the road head for all of Sikkim and most of north Bengal. */
const SILIGURI_BELT = ['siliguri', 'darjeeling', 'kolkata', 'malda'];

export const NORTHEAST: Destination[] = [
  // ── Assam ─────────────────────────────────────────────────────────────────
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
    name: 'Kaziranga',
    state: 'Assam',
    kind: 'wildlife',
    knownFor: 'Two-thirds of the world’s one-horned rhinos',
    blurb:
      'Kaziranga holds most of the one-horned rhinos left anywhere and the sighting rate is unlike any other Indian park — this is the one place where seeing the headline animal is close to certain. Safaris are jeep or elephant-back in fixed morning and afternoon slots, booked by range, and your hired car takes you to the range gate and no further. The park shuts for the monsoon, when the Brahmaputra floods most of it.',
    bestTime: 'November to April. Closed roughly May to October.',
    from: ASSAM,
  },
  {
    name: 'Majuli',
    state: 'Assam',
    kind: 'nature',
    knownFor: 'A river island of satras on the Brahmaputra',
    blurb:
      'Majuli is one of the largest river islands there is, and the way in is a ferry from Nimati Ghat at Jorhat — vehicles go across on it, but sailings are few and stop in the afternoon, so missing one costs you the day. What is on the island is the Vaishnava satras, monastic villages that have kept Assamese dance, mask-making and music alive for centuries. The island is shrinking to erosion, which is not a selling point but is true.',
    bestTime: 'November to March. Ferries are unreliable in high water.',
    from: ['jorhat', 'dibrugarh', 'guwahati', 'tezpur', 'nagaon', 'tinsukia'],
  },

  // ── Meghalaya ─────────────────────────────────────────────────────────────
  {
    name: 'Cherrapunji',
    state: 'Meghalaya',
    kind: 'nature',
    knownFor: 'Nohkalikai falls, the living root bridges and the wettest rain',
    blurb:
      'Cherrapunji — Sohra locally — is a plateau edge with waterfalls dropping off it, and the famous rainfall is also the catch: in the monsoon the cloud sits on the viewpoints and you see nothing at all. The living root bridge at Nongriat is a steep descent of around three thousand steps down and the same back up, which is a full day on its own. Mawsmai cave, Seven Sisters and Arwah are the easy stops a car reaches directly.',
    bestTime: 'October to April. September for full falls with some visibility.',
    from: ['shillong', 'guwahati', 'silchar', 'nagaon', 'agartala'],
  },
  {
    name: 'Dawki',
    state: 'Meghalaya',
    kind: 'nature',
    knownFor: 'The clear Umngot river at the Bangladesh border',
    blurb:
      'Dawki is where the Umngot runs so clear that the boats appear to float above the riverbed, which is the single image that put Meghalaya on most itineraries. Go in winter: after rain the river is brown and the whole point of the trip is gone. The road down from Shillong is long and winding and the boat queues build by mid-morning, so this is an early start rather than an afternoon add-on.',
    bestTime: 'November to March, when the water is clear.',
    from: ['shillong', 'guwahati', 'silchar', 'nagaon'],
  },
  {
    name: 'Mawlynnong',
    state: 'Meghalaya',
    kind: 'nature',
    knownFor: 'The village that calls itself the cleanest in Asia',
    blurb:
      'Mawlynnong is a Khasi village that organised itself around keeping clean and now runs on the visitors that brought — bamboo bins on every path, a sky walk through the canopy, and a living root bridge at Riwai just outside. It is close to Dawki, so the two are one long day from Shillong rather than two trips. Homestays in the village are the way to do it properly.',
    bestTime: 'October to April.',
    from: ['shillong', 'guwahati', 'silchar'],
  },

  // ── Sikkim ────────────────────────────────────────────────────────────────
  {
    name: 'Gangtok',
    state: 'Sikkim',
    kind: 'hill',
    knownFor: 'MG Marg, Rumtek and the road to Tsomgo',
    blurb:
      'Gangtok is reached by road from Siliguri or Bagdogra up the Teesta valley, and that drive is several hours of river gorge — there is no shorter way in. MG Marg in the centre is pedestrian-only and spotless; Rumtek monastery, Ganesh Tok and the ropeway are the half-day runs out. Anything towards Tsomgo and Nathula needs a permit arranged a day ahead through a local operator, and a locally registered vehicle.',
    bestTime: 'March to May and October to December.',
    from: SILIGURI_BELT,
  },
  {
    name: 'Tsomgo Lake',
    state: 'Sikkim',
    slug: 'tsomgo-lake',
    kind: 'nature',
    knownFor: 'A glacial lake on the old Silk Route, with Nathula beyond',
    blurb:
      'Tsomgo — Changu — sits at around twelve thousand feet on the road towards Nathula, and the trip is entirely a permit exercise: protected-area permits are issued through registered Gangtok operators with a day’s notice, Nathula needs a separate one, and the pass is closed on some weekdays. Your own car cannot do this run; the permit is tied to a local vehicle and driver. Snow shuts the road without warning in winter.',
    bestTime: 'March to May and October to December.',
    from: SILIGURI_BELT,
  },
  {
    name: 'Pelling',
    state: 'Sikkim',
    kind: 'hill',
    knownFor: 'Kanchenjunga at close range, and Pemayangtse monastery',
    blurb:
      'Pelling exists for one reason, which is the view of Kanchenjunga from it on a clear winter morning — closer and less obstructed than anywhere else that has a road. Pemayangtse monastery, the Rabdentse ruins and the glass skywalk at Sanga Choeling are the things to do between dawns. It is a long drive from Siliguri on narrow hill road and most trips pair it with Gangtok as a loop rather than a there-and-back.',
    bestTime: 'October to December and March to May for the clearest views.',
    from: SILIGURI_BELT,
  },

  // ── Arunachal, Nagaland, Manipur, Mizoram, Tripura ────────────────────────
  {
    name: 'Tawang',
    state: 'Arunachal Pradesh',
    kind: 'pilgrimage',
    tradition: 'buddhist',
    knownFor: 'The largest monastery in India, over Sela Pass',
    blurb:
      'Tawang monastery is the biggest in the country and the drive to it is the hardest on this list after Spiti: up from Tezpur through Bomdila and over Sela Pass at around thirteen and a half thousand feet, two days each way in practice. Indian citizens need an Inner Line Permit and foreign nationals a Protected Area Permit, both arranged in advance. Sela and the Nuranang falls below it are the reason nobody regrets the driving.',
    bestTime: 'April to June and September to October. Sela closes in heavy snow.',
    from: ['tezpur', 'guwahati', 'itanagar', 'nagaon', 'jorhat'],
  },
  {
    name: 'Dzukou Valley',
    state: 'Nagaland',
    slug: 'dzukou-valley',
    kind: 'nature',
    knownFor: 'A high valley of seasonal flowers behind Kohima',
    blurb:
      'Dzukou is a flat-floored valley on the Nagaland–Manipur boundary, and it is a trek rather than a drive: the car reaches Viswema or Jakhama and the climb takes several hours from either. The Dzukou lily flowers in June and July, which is also when it rains hardest. Kohima and the war cemetery are what most trips combine it with, and the Hornbill festival in December fills every room in the state.',
    bestTime: 'June to September for flowers, October to March for clear walking.',
    from: ['kohima', 'dimapur', 'imphal', 'guwahati', 'silchar'],
  },
  {
    name: 'Loktak Lake',
    state: 'Manipur',
    slug: 'loktak-lake',
    kind: 'nature',
    knownFor: 'The floating phumdis, and Keibul Lamjao national park',
    blurb:
      'Loktak is the largest freshwater lake in the north-east and it is covered in phumdis — floating mats of vegetation, some big enough to live on — which is what makes it look like nowhere else. Keibul Lamjao, on the southern phumdis, is the only floating national park there is and the last home of the sangai deer. Sendra and Thanga are the two viewpoints a car reaches, and a boat from either is the rest of the visit.',
    bestTime: 'October to March.',
    from: ['imphal', 'silchar', 'guwahati', 'kohima', 'dimapur'],
  },
  {
    name: 'Reiek',
    state: 'Mizoram',
    kind: 'hill',
    knownFor: 'A ridge over Aizawl, and the Mizo heritage village',
    blurb:
      'Reiek is the short drive out of Aizawl everyone does: a forested ridge with a reconstructed Mizo village at the base and a climb of an hour or so to the top, from which the Bangladesh plains are visible on a clear day. The Anthurium festival is held here in September. Roads in Mizoram are narrow and steep throughout, so even short distances take longer than they look.',
    bestTime: 'October to March.',
    from: ['aizawl', 'silchar', 'guwahati', 'agartala'],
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
  {
    name: 'Unakoti',
    state: 'Tripura',
    kind: 'heritage',
    tradition: 'hindu',
    knownFor: 'Rock-cut Shaiva carvings in forest in north Tripura',
    blurb:
      'Unakoti is a hillside of enormous rock-cut reliefs — a Shiva head several metres high, Ganesha panels, a waterfall running through the middle of it — carved somewhere around the eighth century and left in the forest. It is a long drive north from Agartala and sees very few visitors, which is much of why it is worth the day. Ashokastami in April is the one time it is busy.',
    bestTime: 'October to March.',
    from: ['agartala', 'silchar'],
  },
  {
    name: 'Ziro Valley',
    state: 'Arunachal Pradesh',
    slug: 'ziro',
    kind: 'nature',
    knownFor: 'Apatani rice-and-fish terraces, and the September music festival',
    blurb:
      'Ziro is a flat valley of Apatani paddy fields where the same plots grow rice and fish together, ringed by pine hills, and it is on the UNESCO tentative list for that farming system. The Ziro Festival of Music in September is what put it on most itineraries and is also the one week accommodation is impossible. Inner Line Permits are needed by Indian visitors from outside the state and are easiest to get online before you set out.',
    bestTime: 'March to October. The festival is in late September.',
    from: ['itanagar', 'naharlagun', 'guwahati', 'tezpur', 'jorhat', 'nagaon'],
  },
  {
    name: 'Khonoma',
    state: 'Nagaland',
    kind: 'heritage',
    knownFor: 'India’s first green village, and the last Angami stand against the British',
    blurb:
      'Khonoma is an Angami village that banned hunting and logging on its own land and now runs a community forest above it, and the old stone gates and khel walls are still standing from the sieges of the 1870s. Stays are in village homes rather than hotels, which is the point of coming. It is a short drive beyond Kohima on a narrow road, and the Hornbill Festival in the first week of December fills every room in the district.',
    bestTime: 'October to April. Hornbill Festival in early December.',
    from: ['kohima', 'dimapur', 'guwahati', 'imphal', 'jorhat', 'nagaon'],
  },
  {
    name: 'Vantawng Falls',
    state: 'Mizoram',
    slug: 'vantawng',
    kind: 'nature',
    knownFor: 'The highest waterfall in Mizoram, near Thenzawl',
    blurb:
      'Vantawng drops about two hundred metres in two steps through dense bamboo near Thenzawl, and it is seen from a viewing tower across the gorge — there is no path to the base. The flow is heavy from May to September and thin by March. Thenzawl is a long winding road out of Aizawl, and the deer park and the handloom weaving centre there make the drive worth a full day.',
    bestTime: 'June to October for full flow.',
    from: ['aizawl', 'silchar', 'guwahati', 'imphal', 'agartala'],
  },
  {
    name: 'Neermahal',
    state: 'Tripura',
    kind: 'heritage',
    knownFor: 'A water palace in the middle of Rudrasagar lake',
    blurb:
      'Neermahal is a 1930s summer palace built on an island in Rudrasagar lake, half Hindu and half Mughal in style, and the only way in is the boat from Melaghar jetty — which stops running in the late afternoon and in rough weather. The lake draws migratory birds in winter. It is an easy run out of Agartala and usually combined with the Udaipur temples on the same drive.',
    bestTime: 'October to March.',
    from: ['agartala', 'silchar', 'guwahati', 'kolkata'],
  },
];
