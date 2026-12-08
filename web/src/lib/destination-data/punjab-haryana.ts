import type { Destination } from './types';
import { NCR, PUNJAB } from './feeders';

export const PUNJAB_HARYANA: Destination[] = [
  // ── Punjab ────────────────────────────────────────────────────────────────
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
    name: 'Wagah Border',
    state: 'Punjab',
    slug: 'wagah-border',
    kind: 'heritage',
    knownFor: 'The evening beating-retreat ceremony on the Pakistan border',
    blurb:
      'Wagah is the daily flag-lowering ceremony at the only road crossing between the two countries, and it is a stadium event — seating fills well before the start, bags are not allowed in, and the time shifts with the season. The drive out from Amritsar is short and straight. It is almost always paired with the Golden Temple on the same hire: the ceremony in the late afternoon, the temple after dark.',
    bestTime: 'October to March. Check the day’s timing; it moves with sunset.',
    from: ['amritsar', 'jalandhar', 'ludhiana', 'pathankot', 'chandigarh', 'delhi'],
  },

  // ── Haryana ───────────────────────────────────────────────────────────────
  {
    name: 'Kurukshetra',
    state: 'Haryana',
    kind: 'pilgrimage',
    tradition: 'hindu',
    knownFor: 'Brahma Sarovar and Jyotisar, where the Gita was spoken',
    blurb:
      'Kurukshetra is the Mahabharata battlefield, and the sites are spread across the town rather than gathered: Brahma Sarovar, the Sthaneshwar temple, the Krishna museum, and Jyotisar on the Pehowa road where the Gita is held to have been spoken. The spread is why a car for the day matters here. Gita Jayanti in December brings a week-long mela to the Sarovar; on the Somavati Amavasya the tank draws lakhs for the bathing.',
    bestTime: 'October to March. Gita Jayanti in November or December.',
    from: [...NCR, 'karnal', 'panipat', 'ambala', 'yamunanagar', 'chandigarh', 'sonipat'],
  },
  {
    name: 'Morni Hills',
    state: 'Haryana',
    slug: 'morni-hills',
    kind: 'hill',
    knownFor: "Haryana's only hill station, above Panchkula",
    blurb:
      'Morni is the one piece of hill Haryana has — a short climb above Panchkula into the Shivaliks, with two small lakes, a fort at the top and very little else. It works as a half day from Chandigarh rather than a stay, and that is how almost everyone does it. The road up is narrow with blind bends and is better not driven after dark.',
    bestTime: 'October to March, and the monsoon for the green.',
    from: ['chandigarh', 'panchkula', 'ambala', 'delhi', 'gurugram', 'ludhiana', 'patiala'],
  },
  {
    name: 'Sultanpur Bird Sanctuary',
    state: 'Haryana',
    slug: 'sultanpur-bird-sanctuary',
    kind: 'wildlife',
    knownFor: 'Winter migratory birds, on the Gurugram side of Delhi',
    blurb:
      'Sultanpur is a small wetland on the Gurugram–Farrukhnagar road and the closest real birding to Delhi — flamingos, pelicans, storks and a long list of waders through the winter, walked rather than driven, on a path round the jheel. It is at its best early morning between November and February and close to empty the rest of the year. Tuesdays it is shut.',
    bestTime: 'November to February, at first light.',
    from: [...NCR, 'rohtak', 'sonipat', 'bahadurgarh', 'panipat', 'jaipur'],
  },
  {
    name: 'Fatehgarh Sahib',
    state: 'Punjab',
    kind: 'pilgrimage',
    tradition: 'sikh',
    knownFor: 'Gurdwara Fatehgarh Sahib, where Guru Gobind Singh’s sons were killed',
    blurb:
      'Fatehgarh Sahib is where the two younger sons of Guru Gobind Singh were bricked alive, and the gurdwara stands on that spot with the Jyoti Swarup memorial nearby. The Shaheedi Jor Mela in late December brings lakhs of people and is the one time the roads around it are closed. It is near Sirhind on the Ludhiana–Ambala road and is usually driven with Anandpur Sahib on the same trip.',
    bestTime: 'October to March. The Jor Mela is in late December.',
    from: [...PUNJAB, 'chandigarh', 'ambala', 'mohali', 'delhi'],
  },
  {
    name: 'Bhakra Nangal',
    state: 'Punjab',
    slug: 'bhakra-nangal',
    kind: 'heritage',
    knownFor: 'One of the highest gravity dams in the world, on the Sutlej',
    blurb:
      'Bhakra is the dam Nehru called a temple of modern India, holding the Sutlej back into Gobind Sagar, and the wall itself is on a restricted site — access to the crest needs permission arranged in advance through the BBMB, which most visitors do not know until they arrive. The viewpoints and the Nangal lake below it are open to anyone. Naina Devi is on the hill above and is usually the same trip.',
    bestTime: 'October to March.',
    from: [...PUNJAB, 'chandigarh', 'mohali', 'ambala', 'delhi'],
  },
  {
    name: 'Pinjore Gardens',
    state: 'Haryana',
    slug: 'pinjore',
    kind: 'heritage',
    knownFor: 'A seven-terrace Mughal garden below the Kasauli hills',
    blurb:
      'Pinjore, also called Yadavindra Gardens, is a Mughal charbagh dropping down seven terraces with the water channel running the whole length of it, laid out by Fidai Khan and later taken over by the Patiala house. It is lit in the evening and there is a small zoo and a plant nursery on the site. It sits on the Chandigarh–Shimla road, so it is the natural first or last stop on a Himachal drive.',
    bestTime: 'October to March. The Baisakhi festival is in April.',
    from: ['chandigarh', 'panchkula', 'ambala', 'mohali', 'ludhiana', 'patiala', 'delhi'],
  },
];
