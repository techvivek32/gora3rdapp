import type { Destination } from './types';
import { HP_PLAINS, NCR } from './feeders';

export const HIMACHAL: Destination[] = [
  // ── The two everybody drives to ───────────────────────────────────────────
  {
    name: 'Manali',
    state: 'Himachal Pradesh',
    kind: 'hill',
    knownFor: 'Old Manali, Solang and the gateway to Lahaul',
    blurb:
      'Manali is the single most driven hill route out of Delhi and the drive is most of the trip: an overnight run up through Chandigarh, Bilaspur, Mandi and the Kullu valley, with the Atal Tunnel at the top now putting Lahaul and Sissu within a day trip instead of a season. Solang and Rohtang both need a permit and a registered local vehicle beyond a point, which an outstation car cannot supply — so plan on changing vehicles there rather than being driven up. Old Manali and Vashisht are the parts people end up liking more than the Mall.',
    bestTime: 'March to June, and September to November. December to February for snow.',
    from: [...NCR, ...HP_PLAINS, 'ludhiana', 'jalandhar', 'amritsar', 'dehradun'],
  },
  {
    name: 'Shimla',
    state: 'Himachal Pradesh',
    kind: 'hill',
    knownFor: 'The Mall, the Ridge, and the Kalka toy train',
    blurb:
      'Shimla is the closest proper hill station to Delhi and the easiest to reach, which is exactly why the last climb from Solan is slow every weekend of the year. The Mall and the Ridge are pedestrian-only, so the car parks at the lift or at Sanjauli and you walk — this surprises people more than anything else about the trip. Kufri, Mashobra, Naldehra and Chail are the half-day runs out, and they are where a car for the day earns its fare.',
    bestTime: 'March to June and September to November; January for snow.',
    from: [...NCR, ...HP_PLAINS, 'ludhiana', 'patiala', 'dehradun', 'amritsar'],
  },
  {
    name: 'Kullu',
    state: 'Himachal Pradesh',
    kind: 'hill',
    knownFor: 'The Beas valley, river rafting and Kullu Dussehra',
    blurb:
      'Kullu is the valley the Manali road runs through, so almost nobody books it as a destination and almost everybody passes a day in it — the rafting put-in at Pirdi, the Bijli Mahadev temple up on the ridge, and the shawl workshops along the highway. Bijli Mahadev is the one worth planning: a drive to the roadhead and then a climb of a few kilometres. Kullu Dussehra in October fills the valley and the hotels for a week.',
    bestTime: 'March to June and September to November.',
    from: [...NCR, ...HP_PLAINS, 'ludhiana', 'jalandhar', 'dehradun'],
  },

  // ── The quieter hills ─────────────────────────────────────────────────────
  {
    name: 'Kasauli',
    state: 'Himachal Pradesh',
    kind: 'hill',
    knownFor: 'A small cantonment town an easy drive from Chandigarh',
    blurb:
      'Kasauli is the shortest hill trip from Delhi or Chandigarh that still feels like the hills — a cantonment town of cobbled lanes, pines and almost nothing to do, which is the point of it. There is very little parking and the Mall is closed to vehicles, so a weekend arrival means leaving the car below the town. It works best as an overnight rather than a day trip, and it is the usual first stop on the way to Shimla.',
    bestTime: 'March to June and September to November.',
    from: [...NCR, 'chandigarh', 'panchkula', 'ambala', 'ludhiana', 'patiala'],
  },
  {
    name: 'Chail',
    state: 'Himachal Pradesh',
    kind: 'hill',
    knownFor: "The world's highest cricket ground, and deodar forest",
    blurb:
      'Chail was built as a summer capital by the Maharaja of Patiala after he was barred from Shimla, and the cricket ground he levelled off a hilltop is still the highest there is. It is quieter than Shimla and a short drive from it, which makes it the standard escape for people who found Shimla too full. The road in from Kandaghat is narrow and winding and best not driven after dark.',
    bestTime: 'March to June and September to November.',
    from: [...NCR, 'chandigarh', 'shimla', 'solan', 'ambala', 'ludhiana'],
  },
  {
    name: 'Dalhousie',
    state: 'Himachal Pradesh',
    kind: 'hill',
    knownFor: 'Colonial-era Chamba hills, and Khajjiar next door',
    blurb:
      'Dalhousie is spread over five hills with the road looping between them, so distances inside the town are longer than the map suggests and the car stays useful all day. Khajjiar — the meadow ringed with deodar that gets called mini Switzerland — is a short drive out and is the reason most people come. Pathankot is the road and rail head, and the climb from there is steady rather than steep.',
    bestTime: 'March to June and September to November.',
    from: ['pathankot', 'amritsar', 'jalandhar', 'chandigarh', 'ludhiana', 'delhi', 'dharamshala'],
  },
  {
    name: 'Khajjiar',
    state: 'Himachal Pradesh',
    kind: 'nature',
    knownFor: 'A deodar-ringed meadow with a lake in the middle',
    blurb:
      'Khajjiar is one meadow, one small lake and a ring of deodar, and the whole visit is an hour or two — which is why it is always done as part of a Dalhousie or Chamba trip rather than on its own. The road from Dalhousie runs through forest and is the better half of the outing. It is at its best early, before the horse rides and the zorbing set up for the day.',
    bestTime: 'March to June and September to November.',
    from: ['pathankot', 'dharamshala', 'amritsar', 'jalandhar', 'chandigarh', 'delhi'],
  },
  {
    name: 'Dharamshala',
    state: 'Himachal Pradesh',
    kind: 'hill',
    tradition: 'buddhist',
    knownFor: 'McLeod Ganj, the Dalai Lama temple and the Dhauladhar',
    blurb:
      'Dharamshala is really two towns stacked up a hillside — the Himachali one below and McLeod Ganj, the Tibetan one, above it, with the Tsuglagkhang complex and the Dalai Lama’s residence at the top. The road between them is steep, narrow and jammed in season, which is the single practical thing to know. Bhagsu, Dharamkot and the Triund trailhead are all above McLeod Ganj and all worth the extra day.',
    bestTime: 'March to June and September to November.',
    from: ['pathankot', 'chandigarh', 'amritsar', 'jalandhar', 'ludhiana', 'delhi', 'mandi'],
  },
  {
    name: 'Bir Billing',
    state: 'Himachal Pradesh',
    slug: 'bir-billing',
    kind: 'nature',
    knownFor: 'The paragliding take-off at Billing, above Bir',
    blurb:
      'Bir and Billing are one place in two halves: the landing field and the Tibetan colony at Bir below, and the take-off at Billing fourteen hundred metres above it, reached by a rough road that most operators run their own jeeps on. Flying is seasonal and weather-dependent, so a fixed single-day plan here often fails. The Chokling monastery and the cafes at Bir are what people do with the waiting.',
    bestTime: 'October to November and March to May for flying.',
    from: ['pathankot', 'dharamshala', 'chandigarh', 'amritsar', 'jalandhar', 'delhi', 'mandi'],
  },
  {
    name: 'Jibhi',
    state: 'Himachal Pradesh',
    kind: 'hill',
    knownFor: 'The Tirthan valley, and Jalori Pass above it',
    blurb:
      'Jibhi and Tirthan are what people go to now instead of Manali — a river valley of wooden houses and trout streams on the old Shimla–Kullu road, with the Great Himalayan National Park behind it. Jalori Pass sits above the village and closes with the first real snow, which cuts the loop road to Shimla. The last stretch in is narrow and a small car is a genuine advantage.',
    bestTime: 'March to June and September to November.',
    from: [...NCR, ...HP_PLAINS, 'ludhiana', 'dehradun'],
  },
  {
    name: 'Kalpa',
    state: 'Himachal Pradesh',
    kind: 'hill',
    knownFor: 'Kinnaur Kailash across the valley, above Reckong Peo',
    blurb:
      'Kalpa looks straight across the Sutlej at the Kinnaur Kailash range, and it is the reason people drive the old Hindustan–Tibet road rather than flying anywhere. That road is the trip: cut into cliffs, single lane in places, with the Sutlej a long way below — a driver who has done it is not optional. Inner-line permits are needed only beyond Kinnaur towards Spiti, not for Kalpa itself.',
    bestTime: 'April to June and September to October.',
    from: [...NCR, 'shimla', 'chandigarh', 'solan', 'mandi', 'ludhiana'],
  },
  {
    name: 'Spiti Valley',
    state: 'Himachal Pradesh',
    slug: 'spiti-valley',
    kind: 'nature',
    tradition: 'buddhist',
    knownFor: 'Key monastery, Chandratal and the cold desert',
    blurb:
      'Spiti is a cold desert at well over three thousand metres and it is the most demanding drive on this list — two ways in, the Shimla–Kinnaur road which is open most of the year, and the Manali–Kunzum La road which is open only in high summer. Doing it as a loop in one direction is the usual plan. Altitude is the real constraint, not the road: the standard mistake is going up too fast, and Kaza is not a place to be ill in.',
    bestTime: 'June to September for the full loop; the Kinnaur road into May and October.',
    from: [...NCR, 'shimla', 'manali', 'chandigarh', 'mandi', 'ludhiana'],
  },
  {
    name: 'Manikaran',
    state: 'Himachal Pradesh',
    kind: 'pilgrimage',
    tradition: 'sikh',
    knownFor: 'Hot springs, a gurudwara and a Shiva temple in the Parvati valley',
    blurb:
      'Manikaran is a hot-spring town in the Parvati valley where the gurudwara cooks its langar in the springs themselves, and a Shiva temple and a Ram temple stand within the same few lanes. The road in from Bhuntar is narrow with the river beside it the whole way. Kasol and the Malana trailhead are further up the same road and most trips carry on.',
    bestTime: 'March to June and September to November.',
    from: [...NCR, ...HP_PLAINS, 'ludhiana', 'jalandhar'],
  },

  // ── The Shakti Peetha circuit ─────────────────────────────────────────────
  {
    name: 'Jwalamukhi',
    state: 'Himachal Pradesh',
    kind: 'temple',
    tradition: 'hindu',
    sets: ['shakti-peetha'],
    knownFor: 'A Shakti Peetha with natural flames and no idol',
    blurb:
      'Jwalaji has no image at all — what is worshipped is a set of natural flames burning out of the rock inside the sanctum, which is unlike anywhere else on the Himachal circuit. It is the usual first stop of the five-temple run through Kangra and Una, and the roads between them are narrow but good. Navratri doubles the traffic on every one of them.',
    bestTime: 'March to June and September to November.',
    from: ['pathankot', 'dharamshala', 'chandigarh', 'amritsar', 'jalandhar', 'hoshiarpur', 'delhi'],
  },
  {
    name: 'Chintpurni',
    state: 'Himachal Pradesh',
    kind: 'temple',
    tradition: 'hindu',
    sets: ['shakti-peetha'],
    knownFor: 'Chhinnamasta Devi, in Una district',
    blurb:
      'Chintpurni sits on a ridge in Una district and is the busiest of the Himachal five on an ordinary weekend, largely because it is the easiest to reach from Punjab. The last climb into the town is slow and the parking is some way below the temple. It is normally driven in the same run as Jwalamukhi, which is close.',
    bestTime: 'March to June and September to November.',
    from: ['hoshiarpur', 'jalandhar', 'pathankot', 'chandigarh', 'amritsar', 'ludhiana', 'delhi'],
  },
  {
    name: 'Chamunda Devi',
    state: 'Himachal Pradesh',
    slug: 'chamunda-devi',
    kind: 'temple',
    tradition: 'hindu',
    sets: ['shakti-peetha'],
    knownFor: 'A Shakti Peetha on the Baner river below Dharamshala',
    blurb:
      'Chamunda Devi is on the Baner river with the Dhauladhar wall standing straight up behind it, and of the Himachal five it has the best setting by a distance. It is a short drive from Dharamshala and Palampur, so it is usually done on a Kangra valley trip rather than as part of the pilgrimage circuit alone. The riverside below the temple is where most people end up sitting for a while.',
    bestTime: 'March to June and September to November.',
    from: ['dharamshala', 'pathankot', 'chandigarh', 'amritsar', 'jalandhar', 'mandi', 'delhi'],
  },
  {
    name: 'Brajeshwari Devi',
    state: 'Himachal Pradesh',
    slug: 'brajeshwari-devi',
    kind: 'temple',
    tradition: 'hindu',
    sets: ['shakti-peetha'],
    knownFor: 'The Kangra Devi temple, in the old town',
    blurb:
      'Brajeshwari Devi, usually just called Kangra Devi, is in the middle of Kangra town rather than on a hilltop, which makes it the simplest stop of the five — the car gets close and the visit is short. The temple was repeatedly sacked for its wealth over the centuries and rebuilt after the 1905 earthquake. Kangra fort is minutes away and is the better part of the half day.',
    bestTime: 'March to June and September to November.',
    from: ['dharamshala', 'pathankot', 'chandigarh', 'amritsar', 'jalandhar', 'mandi', 'delhi'],
  },
  {
    name: 'Naina Devi',
    state: 'Himachal Pradesh',
    slug: 'naina-devi',
    kind: 'temple',
    tradition: 'hindu',
    sets: ['shakti-peetha'],
    knownFor: 'A hilltop Shakti Peetha above the Govind Sagar',
    blurb:
      'Naina Devi stands on a hilltop in Bilaspur district looking down on the Govind Sagar reservoir, and there is a ropeway as well as the road and the steps. It is the closest of the five to Anandpur Sahib, so pilgrimages of both kinds often share the same drive. Shravan Ashtami in August is the biggest mela of its year.',
    bestTime: 'March to June and September to November.',
    from: ['chandigarh', 'mohali', 'ludhiana', 'jalandhar', 'shimla', 'mandi', 'delhi'],
  },
  {
    name: 'Paonta Sahib',
    state: 'Himachal Pradesh',
    slug: 'paonta-sahib',
    kind: 'pilgrimage',
    tradition: 'sikh',
    knownFor: 'The gurudwara on the Yamuna where Guru Gobind Singh lived',
    blurb:
      'Paonta Sahib stands on the bank of the Yamuna where Guru Gobind Singh spent several years and wrote much of his poetry, and the weapons gallery inside the complex is the part most visitors stay longest at. It is on the Dehradun–Nahan road, which makes it an easy add on the way to or from the hills rather than a journey. The riverside is the calm part of the visit.',
    bestTime: 'October to March, and the monsoon when the river is full.',
    from: [...NCR, 'dehradun', 'chandigarh', 'ambala', 'haridwar', 'ludhiana'],
  },
  {
    name: 'Kufri',
    state: 'Himachal Pradesh',
    kind: 'hill',
    knownFor: 'The snow point above Shimla, with the Himalayan nature park',
    blurb:
      'Kufri is the short drive out of Shimla everyone makes in the snow season, and the honest thing to say about it is that the last stretch to the top is closed to cars — it is a walk, a pony or nothing, and the pony touts are relentless. The Himalayan Nature Park on the way up is the better stop. Go early in the day or the single road out of Shimla jams solid.',
    bestTime: 'December to February for snow; April to June for the air.',
    from: [...HP_PLAINS, ...NCR, 'ludhiana'],
  },
  {
    name: 'Chitkul',
    state: 'Himachal Pradesh',
    kind: 'nature',
    knownFor: 'The last village before the Tibet border, in the Sangla valley',
    blurb:
      'Chitkul is the end of the road in the Baspa valley — the last village civilians can drive to before the border — and the drive in from Karcham through Sangla is cut into the gorge wall and is the most exposed stretch of highway in Kinnaur. Snow closes it from about December, and even in season it is a slow, careful drive. There is almost nothing in the village beyond homestays and the old wooden temple.',
    bestTime: 'May to October. The road closes under snow in winter.',
    from: [...HP_PLAINS, ...NCR],
  },
  {
    name: 'Rewalsar',
    state: 'Himachal Pradesh',
    kind: 'pilgrimage',
    knownFor: 'A lake sacred to Buddhists, Hindus and Sikhs alike',
    blurb:
      'Rewalsar is a small lake with three claims on it — Padmasambhava is held to have left for Tibet from here, Guru Gobind Singh stayed on its bank, and the rishi Lomas is said to have meditated there, so a gompa, a gurdwara and Hindu temples share one shoreline. The enormous Padmasambhava statue above the lake is visible from the valley. It is a short climb from Mandi.',
    bestTime: 'March to November.',
    from: [...HP_PLAINS, ...NCR, 'ludhiana'],
  },
  {
    name: 'Palampur',
    state: 'Himachal Pradesh',
    kind: 'hill',
    knownFor: 'Kangra tea gardens under the Dhauladhar wall',
    blurb:
      'Palampur is tea country with the Dhauladhar rising straight behind it, and it is the quiet alternative to staying in Dharamshala half an hour away. The Neugal khad, the Tashi Jong monastery and the Baijnath Shiva temple are the three short drives, and Bir Billing is on the same side for paragliding. It is green rather than snowy, which makes it a better bet outside winter.',
    bestTime: 'March to June, and September to November.',
    from: [...HP_PLAINS, ...NCR, 'pathankot', 'jalandhar'],
  },
  {
    name: 'Kasol',
    state: 'Himachal Pradesh',
    kind: 'hill',
    knownFor: 'The Parvati valley, with Tosh and Malana above it',
    blurb:
      'Kasol is the Parvati valley base — a riverside village of cafes and guest houses, with Tosh and Kutla a shared-jeep ride up and Malana a trek beyond that. The road in from Bhuntar is narrow, shares the gorge with the river and is genuinely dangerous in heavy rain. Kheerganga, the hot spring up the trail from Barshaini, is the walk most people come for, and Manikaran is on the way in.',
    bestTime: 'March to June, and September to November.',
    from: [...HP_PLAINS, ...NCR, 'ludhiana'],
  },
];
