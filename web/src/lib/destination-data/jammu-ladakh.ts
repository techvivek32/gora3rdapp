import type { Destination } from './types';
import { NCR } from './feeders';

/** Kashmir, Jammu and Ladakh — where the car and the season decide the trip. */
const KASHMIR = ['srinagar', 'jammu', 'chandigarh', 'amritsar', 'pathankot', 'ludhiana'];

export const JAMMU_LADAKH: Destination[] = [
  {
    name: 'Katra',
    state: 'Jammu and Kashmir',
    kind: 'pilgrimage',
    tradition: 'hindu',
    sets: ['shakti-peetha'],
    knownFor: 'The base town for the Vaishno Devi yatra',
    blurb:
      'Katra is where the road ends and the yatra begins — the shrine is a climb of about thirteen kilometres from Banganga, on foot, by pony, or by helicopter in clear weather. Registration is compulsory and done before you start. A car gets you to Katra and no further, so hire it on that basis rather than expecting to be driven up.',
    bestTime: 'March to October. Winter closes the track in snow at times.',
    from: ['jammu', 'amritsar', 'chandigarh', 'ludhiana', 'delhi', 'pathankot'],
  },
  {
    name: 'Amarnath',
    state: 'Jammu and Kashmir',
    kind: 'pilgrimage',
    tradition: 'hindu',
    knownFor: 'The ice lingam cave above Pahalgam and Baltal',
    blurb:
      'Amarnath is open for a few weeks a year and nothing about it is a road trip: the car reaches Pahalgam or Baltal and the cave is a trek of two days from the first or a long single day from the second, with ponies, palkis and helicopters all running in season. Registration and a compulsory health certificate are done well in advance and the yatra is capped. Treat the car as transport to the base camp and book the rest separately.',
    bestTime: 'The yatra window only, roughly late June to August.',
    from: KASHMIR,
  },
  {
    name: 'Gulmarg',
    state: 'Jammu and Kashmir',
    kind: 'hill',
    knownFor: 'The Gondola, the meadow, and skiing in winter',
    blurb:
      'Gulmarg is a short, steep drive up from Srinagar and the Gondola is the reason to come — two stages, the second going close to Apharwat, with tickets that sell out and close in wind. In winter the road needs chains and is sometimes shut for a day at a time, which is worth planning a buffer for. Outstation cars are stopped at the town gate and local taxis cover the last stretch to the Gondola base.',
    bestTime: 'April to June for the meadow, January to March for snow.',
    from: KASHMIR,
  },
  {
    name: 'Pahalgam',
    state: 'Jammu and Kashmir',
    kind: 'hill',
    knownFor: 'The Lidder valley, Betaab and Aru',
    blurb:
      'Pahalgam sits where two streams meet in the Lidder valley and is the greenest of the Kashmir hill stops. Betaab valley, Aru and Chandanwari are the three runs out from it, and local union taxis hold a monopoly on all three — your outstation car waits in town, which catches people out every time. It is also the long-route base camp for Amarnath, so in the yatra weeks the town is a different place entirely.',
    bestTime: 'April to October.',
    from: KASHMIR,
  },
  {
    name: 'Sonamarg',
    state: 'Jammu and Kashmir',
    kind: 'nature',
    knownFor: 'The meadow of gold, and the Thajiwas glacier',
    blurb:
      'Sonamarg is on the road to Ladakh and is usually seen as a long day from Srinagar rather than a stay, with the Thajiwas glacier reached by pony or on foot from the roadhead. The road beyond it over Zoji La is the Leh route and shuts with the snow, which also closes Sonamarg itself for much of the winter. Go early: the valley clouds over through the afternoon.',
    bestTime: 'May to September.',
    from: KASHMIR,
  },
  {
    name: 'Pangong Tso',
    state: 'Ladakh',
    slug: 'pangong-tso',
    kind: 'nature',
    knownFor: 'The high-altitude lake over Chang La',
    blurb:
      'Pangong is reached from Leh over Chang La, one of the highest motorable passes there is, and the lake changes colour through the day in a way the photographs do not exaggerate. Inner-line permits are required and arranged in Leh; so is a vehicle with local registration on some stretches, which an outstation car cannot be. Nights at the lake are genuinely cold in every month and the altitude catches people who have not spent two days in Leh first.',
    bestTime: 'May to September. Chang La closes with heavy snow.',
    from: ['leh', 'srinagar', 'manali', 'chandigarh', 'jammu', 'delhi'],
  },
  {
    name: 'Nubra Valley',
    state: 'Ladakh',
    slug: 'nubra-valley',
    kind: 'nature',
    knownFor: 'Hunder dunes, Diskit monastery and Khardung La on the way',
    blurb:
      'Nubra is over Khardung La from Leh and the pass is most of what people come for, though the valley itself — sand dunes at Hunder with the Karakoram behind them, and the big Maitreya figure at Diskit — is the better half. Permits are needed and the drive is long enough that an overnight at Hunder or Turtuk is the sane plan. Like Pangong, parts of the route are restricted to locally registered vehicles.',
    bestTime: 'May to September.',
    from: ['leh', 'srinagar', 'manali', 'chandigarh', 'delhi'],
  },
  {
    name: 'Thiksey Monastery',
    state: 'Ladakh',
    slug: 'thiksey-monastery',
    kind: 'pilgrimage',
    tradition: 'buddhist',
    knownFor: 'A twelve-storey gompa above the Indus, and the dawn prayers',
    blurb:
      'Thiksey is the one monastery to see if you only see one: a white gompa stacked up a hill above the Indus, with a two-storey Maitreya inside and morning prayers that visitors may sit in on if they arrive early enough. It is on the Leh–Manali road with Shey and Hemis close by, so the three are one easy half-day loop. The drive is short, flat and the only Ladakh outing that needs no permit.',
    bestTime: 'May to September, and April or October for an empty road.',
    from: ['leh', 'srinagar', 'manali', 'chandigarh', 'delhi'],
  },
  {
    name: 'Lamayuru',
    state: 'Ladakh',
    kind: 'pilgrimage',
    tradition: 'buddhist',
    knownFor: 'The oldest gompa in Ladakh, above the moonland badlands',
    blurb:
      'Lamayuru is the oldest monastery in Ladakh and it sits above a stretch of eroded grey hillside everyone calls the moonland, which is the reason the viewpoint below it is a compulsory stop on the Leh–Kargil road. The gompa itself holds an old cave shrine and a large Maitreya. The road there crosses Fotu La, the highest pass on the Srinagar highway, so it is a long day out of Leh.',
    bestTime: 'June to September. The highway closes in winter.',
    from: ['leh', 'srinagar', 'jammu', 'chandigarh', 'amritsar'],
  },
  {
    name: 'Tso Moriri',
    state: 'Ladakh',
    slug: 'tso-moriri',
    kind: 'nature',
    knownFor: 'A high-altitude lake in Changthang, at about 4,500 metres',
    blurb:
      'Tso Moriri is the quieter of the two great Ladakhi lakes, in the Changthang wetland reserve with Korzok village at one end and black-necked cranes breeding on the marsh. Camping on the shore is restricted now because the lake was being wrecked by it, so stays are in Korzok. Inner Line Permits are required and the altitude is higher than Pangong, so acclimatise in Leh first rather than driving straight up.',
    bestTime: 'June to September.',
    from: ['leh', 'srinagar', 'jammu', 'chandigarh', 'amritsar'],
  },
  {
    name: 'Magnetic Hill',
    state: 'Ladakh',
    slug: 'magnetic-hill',
    kind: 'nature',
    knownFor: 'An optical-illusion slope on the Leh–Kargil road',
    blurb:
      'Magnetic Hill is a stretch of road where a car left in neutral appears to roll uphill, and the explanation is an illusion created by the surrounding slopes rather than anything magnetic — which is worth knowing before you spend an afternoon on it. It is on the way to Lamayuru and is almost always done with the Sangam of the Indus and Zanskar and the Pathar Sahib gurdwara on the same short drive.',
    bestTime: 'May to September.',
    from: ['leh', 'srinagar', 'jammu', 'chandigarh', 'amritsar'],
  },
];
