import type { Destination } from './types';
import { NCR, PUNJAB } from './feeders';

/** Punjab, Haryana, Himachal and Jammu — the northern plains and foothills. */
export const NORTH: Destination[] = [
  // ── Sikh pilgrimage ───────────────────────────────────────────────────────
  {
    name: 'Amritsar',
    state: 'Punjab',
    kind: 'pilgrimage',
    tradition: 'sikh',
    sets: ['sikh-takht'],
    knownFor: 'The Golden Temple and the Akal Takht',
    blurb:
      'The Golden Temple is open through the night and the quietest, best hours are between about midnight and dawn, which is worth knowing because it changes when you want the car. Jallianwala Bagh is next door and the Partition Museum a short walk; the Wagah border ceremony is a drive out and back in the late afternoon and needs you there well before it starts. Langar at the temple feeds tens of thousands a day and anyone may eat.',
    bestTime: 'October to March. Baisakhi in April is the big one.',
    from: [...PUNJAB, 'chandigarh', 'delhi', 'jammu', 'hoshiarpur'],
  },
  {
    name: 'Anandpur Sahib',
    state: 'Punjab',
    slug: 'anandpur-sahib',
    kind: 'pilgrimage',
    tradition: 'sikh',
    sets: ['sikh-takht'],
    knownFor: 'Takht Keshgarh Sahib, where the Khalsa was founded',
    blurb:
      'Keshgarh Sahib is where the Khalsa was founded, and the town around it sits in the Shivalik foothills above the Sutlej — a prettier setting than most people expect of a Punjab pilgrimage. The Virasat-e-Khalsa museum beside it is genuinely good and takes a couple of hours. Hola Mohalla, the day after Holi, is when the place fills with Nihang processions and the roads in are solid.',
    bestTime: 'October to March; Hola Mohalla in March.',
    from: [...PUNJAB, 'chandigarh', 'mohali', 'delhi', 'shimla'],
  },
  {
    name: 'Talwandi Sabo',
    state: 'Punjab',
    slug: 'talwandi-sabo',
    kind: 'pilgrimage',
    tradition: 'sikh',
    sets: ['sikh-takht'],
    knownFor: 'Takht Damdama Sahib, in the Malwa plains',
    blurb:
      'Damdama Sahib at Talwandi Sabo is where Guru Gobind Singh prepared the final recension of the Guru Granth Sahib, and it is the quietest and least visited of the five Takhts — which is exactly why people who are completing the set remember it. It is flat, easy driving from Bathinda. Baisakhi is the one day it is crowded.',
    bestTime: 'October to March. Summer here is plains heat.',
    from: ['bathinda', 'patiala', 'ludhiana', 'firozpur', 'moga', 'sri-ganganagar', 'delhi'],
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

  // ── The Himachal Shakti Peetha circuit ────────────────────────────────────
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

  // ── Jammu ─────────────────────────────────────────────────────────────────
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

  // ── Buddhist Himachal ─────────────────────────────────────────────────────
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
];
