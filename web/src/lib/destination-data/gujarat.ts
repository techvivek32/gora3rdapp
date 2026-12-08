import type { Destination } from './types';
import { GUJ, SAURASHTRA } from './feeders';

export const GUJARAT: Destination[] = [
  {
    name: 'Somnath',
    state: 'Gujarat',
    kind: 'temple',
    tradition: 'hindu',
    sets: ['jyotirlinga'],
    knownFor: 'The first of the twelve Jyotirlingas, on the Arabian Sea',
    blurb:
      'Somnath is the reason most people hire a car in Saurashtra at all. The temple stands directly on the shore, so the sea is part of the darshan rather than a view from somewhere else in town, and the evening light show runs after dark — which is worth knowing when you plan the drive, because arriving late afternoon gets you both. Most visitors pair it with Dwarka in the same trip; the coastal road between them is good and the two together make a comfortable two-day hire rather than two separate journeys.',
    bestTime: 'October to March. Avoid the monsoon, when the coast road is slow.',
    from: [...GUJ, ...SAURASHTRA, 'veraval', 'mumbai', 'surat'],
  },
  {
    name: 'Dwarka',
    state: 'Gujarat',
    kind: 'temple',
    tradition: 'hindu',
    sets: ['char-dham', 'sapta-puri'],
    knownFor: 'Dwarkadhish temple and one of the four Char Dham',
    blurb:
      'Dwarka is a Char Dham town and a Jyotirlinga town at once — Dwarkadhish in the centre, Nageshwar a short drive out, and Bet Dwarka reached by boat from Okha. That spread is the reason a car matters here more than at most pilgrimage stops: the three are too far apart to walk between and the local transport is thin. Drivers who know the route usually suggest doing Bet Dwarka first thing, because the boat queue grows through the day.',
    bestTime: 'October to March, and around Janmashtami if you want the crowd.',
    from: [...SAURASHTRA, ...GUJ, 'veraval', 'morbi'],
  },
  {
    name: 'Nageshwar',
    state: 'Gujarat',
    kind: 'temple',
    tradition: 'hindu',
    sets: ['jyotirlinga'],
    knownFor: 'A Jyotirlinga between Dwarka and Bet Dwarka',
    blurb:
      'Nageshwar is one of the twelve Jyotirlingas and the shortest hop of any of them — it sits on the road out of Dwarka towards Okha, which means nobody drives here for it alone and everybody includes it. The enormous seated Shiva figure outside is what you see first and is visible from some way off. Because it is on the Bet Dwarka road, the sensible order is Nageshwar on the way out and Dwarkadhish in the evening.',
    bestTime: 'October to March.',
    from: [...SAURASHTRA, 'ahmedabad', 'rajkot', 'veraval', 'gandhidham'],
  },
  {
    name: 'Statue of Unity',
    state: 'Gujarat',
    slug: 'statue-of-unity',
    kind: 'heritage',
    knownFor: "The world's tallest statue, at Kevadia on the Narmada",
    blurb:
      'Kevadia has turned into a full day out rather than a photo stop — the viewing gallery inside the statue, the valley of flowers along the approach, the jungle safari and the river cruise are all separate ticketed things spread over a few kilometres. Private vehicles stop at a designated parking area and shuttles run from there, so the car waits; book the gallery slot before you set off, because it sells out on weekends and there is nothing to do about it once you have driven down.',
    bestTime: 'November to February. Summer afternoons on the dam are punishing.',
    from: ['vadodara', 'ahmedabad', 'surat', 'bharuch', 'anand', 'gandhinagar', 'rajkot'],
  },
  {
    name: 'Ambaji',
    state: 'Gujarat',
    kind: 'temple',
    tradition: 'hindu',
    sets: ['shakti-peetha'],
    knownFor: 'One of the fifty-one Shakti Peethas, in the Aravalli foothills',
    blurb:
      'Ambaji sits where Gujarat meets Rajasthan, which is why so many people arrive here on the way to or from Mount Abu rather than as a trip of its own. The shrine has no idol — the object of worship is an inscribed yantra — and photography inside is not allowed. During Bhadarvi Poonam the approach roads carry hundreds of thousands of pilgrims on foot and a car will not get close; any other month it is an easy half-day drive from north Gujarat.',
    from: ['ahmedabad', 'gandhinagar', 'mehsana', 'palanpur', 'udaipur', 'surat', 'vadodara'],
  },
  {
    name: 'Palitana',
    state: 'Gujarat',
    kind: 'pilgrimage',
    tradition: 'jain',
    sets: ['jain-tirth'],
    knownFor: 'Shatrunjaya hill, with hundreds of Jain temples at the summit',
    blurb:
      'The temples are at the top of Shatrunjaya and the only way up is the stepped climb — roughly three and a half thousand steps, which people do at first light to beat the heat. Cars stop at the base of the hill, so plan on the vehicle waiting several hours rather than dropping and leaving. Doli carriers are available at the foot for anyone who cannot manage the stairs.',
    bestTime: 'November to February, starting before sunrise.',
    from: ['bhavnagar', 'ahmedabad', 'rajkot', 'surat', 'vadodara', 'junagadh'],
  },
  {
    name: 'Girnar',
    state: 'Gujarat',
    kind: 'pilgrimage',
    tradition: 'jain',
    sets: ['jain-tirth'],
    knownFor: 'Jain and Hindu temples up a volcanic hill above Junagadh',
    blurb:
      'Girnar is one hill with two pilgrimages on it: a cluster of Jain temples partway up, and the Amba Mata and Dattatreya shrines higher still, which makes the full climb one of the hardest day ascents in western India. The ropeway has changed the trip completely — what used to be ten thousand steps is now a cable car to the Jain level, with the steps above it still on foot. The car stops at the Girnar Taleti car park at the bottom either way.',
    bestTime: 'November to February. Start at dawn whichever way you go up.',
    from: ['junagadh', 'rajkot', 'ahmedabad', 'veraval', 'bhavnagar', 'porbandar', 'surat'],
  },
  {
    name: 'Mahudi',
    state: 'Gujarat',
    kind: 'temple',
    tradition: 'jain',
    sets: ['jain-tirth'],
    knownFor: 'The Ghantakarna Mahavir shrine north of Ahmedabad',
    blurb:
      'Mahudi is a small Jain tirth that draws a steady stream of day visitors from Ahmedabad, chiefly for the Ghantakarna Mahavir shrine and the sukhadi prasad, which by custom is eaten within the temple precinct and not carried away. It is an easy half-day run on good road through Mehsana district. Most trips fold in Vijapur or Taranga on the same drive rather than coming out for Mahudi alone.',
    from: ['ahmedabad', 'gandhinagar', 'mehsana', 'vadodara', 'surat', 'palanpur'],
  },
  {
    name: 'Modhera Sun Temple',
    state: 'Gujarat',
    slug: 'modhera-sun-temple',
    kind: 'heritage',
    knownFor: 'An eleventh-century Solanki sun temple and its stepped tank',
    blurb:
      'Modhera is a Solanki-period sun temple with a huge stepped tank in front of it, built so that the light falls into the sanctum at the equinoxes. It is less visited than it deserves and it is quiet for that reason. The usual way to see it is as one stop on a north Gujarat day out with the Rani ki Vav stepwell at Patan, which is close and is the better known of the two.',
    bestTime: 'November to February. The site is open ground with no shade.',
    from: ['ahmedabad', 'mehsana', 'gandhinagar', 'palanpur', 'vadodara', 'surat', 'rajkot'],
  },
  {
    name: 'Dakor',
    state: 'Gujarat',
    kind: 'temple',
    tradition: 'hindu',
    knownFor: 'The Ranchhodrai temple between Ahmedabad and Vadodara',
    blurb:
      'Dakor is the Ranchhodrai temple and the tank beside it, and it is one of the most visited shrines in central Gujarat largely because of where it sits — just off the Ahmedabad–Vadodara road, which makes it a stop rather than a journey. Purnima days, and Kartik Purnima above all, bring crowds that fill the approach lanes. On any other day it is twenty minutes off the highway.',
    from: ['ahmedabad', 'vadodara', 'nadiad', 'anand', 'gandhinagar', 'surat', 'rajkot'],
  },
  {
    name: 'Sasan Gir',
    state: 'Gujarat',
    slug: 'sasan-gir',
    kind: 'wildlife',
    knownFor: 'The only wild population of Asiatic lions',
    blurb:
      'Gir is the one place on earth with wild Asiatic lions, and the safari is a permit system rather than a turn-up-and-go: slots are booked online well in advance and the gypsy and guide are assigned, not chosen. Your hired car gets you to the gate and no further. The park closes for the monsoon months, which catches people out more than anything else about the trip.',
    bestTime: 'December to March. Closed mid-June to mid-October.',
    from: ['junagadh', 'rajkot', 'veraval', 'ahmedabad', 'bhavnagar', 'porbandar', 'surat'],
  },
  {
    name: 'Saputara',
    state: 'Gujarat',
    kind: 'hill',
    knownFor: "Gujarat's only hill station, on the Sahyadri ridge",
    blurb:
      'Saputara is a short, steep climb off the Nashik–Surat road, and it is the one hill station Gujarat has, which means it fills up every long weekend. The ghat section is the part to plan around — it is fine in daylight and unpleasant in rain after dark. The monsoon festival in August and September is when the place actually looks like the photographs.',
    bestTime: 'August to November for the green, March to May as a heat escape.',
    from: ['surat', 'nashik', 'ahmedabad', 'vadodara', 'mumbai', 'thane'],
  },
  {
    name: 'Rann of Kutch',
    state: 'Gujarat',
    slug: 'rann-of-kutch',
    kind: 'nature',
    knownFor: 'The white salt desert at Dhordo, and the Rann Utsav',
    blurb:
      'The white Rann is only white for part of the year — it is under water through the monsoon and takes weeks to dry out, so a trip before November usually finds mud rather than salt. Dhordo is the access point and needs a permit, which is issued at Bhirandiyara on the way in. Full moon nights are the ones worth timing for, and they are also the ones where every tent is booked months ahead.',
    bestTime: 'November to February, around the full moon.',
    from: ['ahmedabad', 'rajkot', 'gandhinagar', 'morbi', 'surat', 'gandhidham'],
  },
];
